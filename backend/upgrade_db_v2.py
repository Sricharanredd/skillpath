from sqlalchemy import create_engine, text
import os
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

def upgrade_db_v2():
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        # Add is_active to problems
        try:
            print("Adding is_active column to problems...")
            conn.execute(text("ALTER TABLE problems ADD COLUMN is_active BOOLEAN DEFAULT TRUE;"))
            print("is_active added.")
        except Exception as e:
            print(f"is_active might already exist: {e}")

        # Create user_roadmaps table
        try:
            print("Creating user_roadmaps table...")
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS user_roadmaps (
                    user_id INT NOT NULL,
                    roadmap_id INT NOT NULL,
                    status VARCHAR(50) DEFAULT 'active',
                    enrolled_at VARCHAR(50),
                    PRIMARY KEY (user_id, roadmap_id),
                    FOREIGN KEY (user_id) REFERENCES users(id),
                    FOREIGN KEY (roadmap_id) REFERENCES roadmaps(id)
                );
            """))
            print("user_roadmaps table created.")
        except Exception as e:
            print(f"Error creating user_roadmaps: {e}")

if __name__ == "__main__":
    upgrade_db_v2()
