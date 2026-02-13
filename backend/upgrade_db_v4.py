from sqlalchemy import create_engine, text
from app.database import SQLALCHEMY_DATABASE_URL

def upgrade_db_v4():
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
    with engine.connect() as connection:
        print("Starting V4 Database Upgrade (Problems Ordering & Progress Tracking)...")
        
        # 1. Add order_index to problems
        try:
            connection.execute(text("ALTER TABLE problems ADD COLUMN order_index INTEGER DEFAULT 0"))
            print("Added 'order_index' to problems table.")
        except Exception as e:
            print(f"Column 'order_index' might already exist: {e}")

        # 2. Add updated_at to user_progress
        try:
            connection.execute(text("ALTER TABLE user_progress ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"))
            print("Added 'updated_at' to user_progress table.")
        except Exception as e:
            print(f"Column 'updated_at' might already exist: {e}")

        # 3. Add unique constraint on user_progress (user_id, problem_id)
        try:
            connection.execute(text("ALTER TABLE user_progress ADD CONSTRAINT unique_user_problem UNIQUE (user_id, problem_id)"))
            print("Added unique constraint 'unique_user_problem' to user_progress.")
        except Exception as e:
            print(f"Constraint might already exist: {e}")

        connection.commit()
        print("V4 Upgrade Complete!")

if __name__ == "__main__":
    upgrade_db_v4()
