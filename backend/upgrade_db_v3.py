from sqlalchemy import create_engine, text
from app.database import SQLALCHEMY_DATABASE_URL

def upgrade_db_v3():
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
    with engine.connect() as connection:
        print("Starting V3 Database Upgrade (Topics -> Modules)...")
        
        # 1. Drop existing association table if it exists
        try:
            connection.execute(text("DROP TABLE IF EXISTS roadmap_topic"))
            print("Dropped 'roadmap_topic' table.")
        except Exception as e:
            print(f"Error dropping table: {e}")

        # 2. Add roadmap_id to topics
        try:
            connection.execute(text("ALTER TABLE topics ADD COLUMN roadmap_id INTEGER"))
            connection.execute(text("ALTER TABLE topics ADD CONSTRAINT fk_topic_roadmap FOREIGN KEY (roadmap_id) REFERENCES roadmaps(id)"))
            print("Added 'roadmap_id' to topics.")
        except Exception as e:
            print(f"Column 'roadmap_id' might already exist: {e}")

        # 3. Add order_index to topics
        try:
            connection.execute(text("ALTER TABLE topics ADD COLUMN order_index INTEGER DEFAULT 0"))
            print("Added 'order_index' to topics.")
        except Exception as e:
            print(f"Column 'order_index' might already exist: {e}")

        connection.commit()
        print("V3 Upgrade Complete!")

if __name__ == "__main__":
    upgrade_db_v3()
