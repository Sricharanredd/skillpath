from sqlalchemy import create_engine, text, inspect
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

def get_foreign_key_name(conn, table_name, column_name):
    try:
        query = text(f"""
            SELECT CONSTRAINT_NAME 
            FROM information_schema.KEY_COLUMN_USAGE 
            WHERE TABLE_NAME = '{table_name}' 
            AND COLUMN_NAME = '{column_name}' 
            AND TABLE_SCHEMA = DATABASE()
            AND REFERENCED_TABLE_NAME IS NOT NULL;
        """)
        result = conn.execute(query).first()
        return result[0] if result else None
    except Exception as e:
        print(f"Error getting FK for {table_name}: {e}")
        return None

def migrate():
    with engine.connect() as conn:
        trans = conn.begin()
        try:
            print("Starting migration...")
            conn.execute(text("SET FOREIGN_KEY_CHECKS=0;"))

            # 1. Rename topics -> modules
            inspector = inspect(engine)
            existing_tables = inspector.get_table_names()
            if 'modules' in existing_tables:
                print("Table 'modules' already exists. Assuming previous partial run. Proceeding cautiously.")
            else:
                if 'topics' in existing_tables:
                    print("Renaming 'topics' to 'modules'...")
                    conn.execute(text("RENAME TABLE topics TO modules;"))
                else:
                    print("Error: 'topics' table not found and 'modules' does not exist.")
                    return

            # 2. Create new topics table
            print("Creating new 'topics' table...")
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS topics (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    module_id INT NOT NULL,
                    title VARCHAR(255) NOT NULL,
                    slug VARCHAR(255) UNIQUE,
                    description TEXT,
                    order_index INT DEFAULT 0,
                    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
                ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
            """))

            # 3. Create default topics and map IDs
            print("Migrating content to new topics...")
            modules = conn.execute(text("SELECT id, title, description FROM modules")).fetchall()
            
            id_map = {} # old_module_id -> new_topic_id

            for m in modules:
                # Generate slug since it doesn't exist in modules
                sanitized_title = "".join(c for c in m.title if c.isalnum() or c in (' ', '-')).strip().replace(' ', '-').lower()
                new_slug = f"{sanitized_title}-intro"
                
                # Check exist
                existing = conn.execute(text("SELECT id FROM topics WHERE slug = :slug"), {"slug": new_slug}).first()
                if existing:
                    new_topic_id = existing[0]
                else:
                    # Create default topic
                    # Use param queries for safety
                    stmt = text("""
                        INSERT INTO topics (module_id, title, slug, description, order_index)
                        VALUES (:mid, 'Getting Started', :slug, :desc, 0)
                    """)
                    result = conn.execute(stmt, {"mid": m.id, "slug": new_slug, "desc": f"Core concepts for {m.title}"})
                    new_topic_id = result.lastrowid
                
                id_map[m.id] = new_topic_id

            # 4. Update dependent tables safely
            dependent_tables = [
                'topic_blocks', 'problems', 'articles', 'video_resources', 'interview_questions'
            ]

            for table in dependent_tables:
                print(f"Processing {table}...")
                
                # Check for temp column, creates if needed to store original ID
                # We use 'temp_old_module_id'
                # Check if column exists
                cols = [c['name'] for c in inspector.get_columns(table)]
                if 'temp_old_module_id' not in cols:
                    print(f"Adding temp column to {table}...")
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN temp_old_module_id INT;"))
                    # Copy current topic_id (which is module_id) to temp
                    conn.execute(text(f"UPDATE {table} SET temp_old_module_id = topic_id;"))
                
                # Now update topic_id based on temp_old_module_id mapping
                # We can do this in Python loop or SQL case. Python loop is fine for migration script.
                for old_mid, new_tid in id_map.items():
                    stmt = text(f"UPDATE {table} SET topic_id = :new_tid WHERE temp_old_module_id = :old_mid")
                    conn.execute(stmt, {"new_tid": new_tid, "old_mid": old_mid})

                # Drop temp column
                print(f"Cleaning up {table}...")
                conn.execute(text(f"ALTER TABLE {table} DROP COLUMN temp_old_module_id;"))

                # Fix FKs
                print(f"Fixing FKs for {table}...")
                # Try to drop old FK
                # We know the column is topic_id. 
                # Note: Rename Table might have renamed the index/constraint or kept it. 
                # We search for any FK on topic_id.
                fk_name = get_foreign_key_name(conn, table, 'topic_id')
                if fk_name:
                     try:
                        conn.execute(text(f"ALTER TABLE {table} DROP FOREIGN KEY {fk_name};"))
                     except Exception as e:
                        print(f"Warning dropping FK {fk_name}: {e}")

                # Add new FK
                new_fk_name = f"fk_{table}_topics_new"
                try:
                    conn.execute(text(f"ALTER TABLE {table} ADD CONSTRAINT {new_fk_name} FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE;"))
                except Exception as e:
                     print(f"Warning adding FK {new_fk_name}: {e}")


            # 5. UserTopicProgress table
            print("Creating user_topic_progress table...")
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS user_topic_progress (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_id INT NOT NULL,
                    topic_id INT NOT NULL,
                    completed_blocks_json JSON,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
                ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
            """))

            conn.execute(text("SET FOREIGN_KEY_CHECKS=1;"))
            trans.commit()
            print("Migration completed successfully!")

        except Exception as e:
            trans.rollback()
            print(f"Migration FAILED: {e}")
            raise

if __name__ == "__main__":
    import sys
    # Redirect stdout and stderr to a file with utf-8 encoding
    with open('migration_log.txt', 'w', encoding='utf-8') as f:
        sys.stdout = f
        sys.stderr = f
        try:
            migrate()
        except Exception as e:
            print(f"CRITICAL ERROR: {e}")
            import traceback
            traceback.print_exc()

