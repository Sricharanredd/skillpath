from sqlalchemy import create_engine, text
import os
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

def upgrade_db():
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        try:
            print("Adding full_name column...")
            conn.execute(text("ALTER TABLE users ADD COLUMN full_name VARCHAR(255) NULL;"))
            print("full_name added.")
        except Exception as e:
            print(f"full_name might already exist: {e}")

        try:
            print("Adding learning_goal column...")
            conn.execute(text("ALTER TABLE users ADD COLUMN learning_goal VARCHAR(255) NULL;"))
            print("learning_goal added.")
        except Exception as e:
            print(f"learning_goal might already exist: {e}")

if __name__ == "__main__":
    upgrade_db()
