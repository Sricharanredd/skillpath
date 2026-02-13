from sqlalchemy import create_engine, text
from app.database import SQLALCHEMY_DATABASE_URL

def upgrade_db_v5():
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
    with engine.connect() as connection:
        print("Starting V5 Database Upgrade (Universal Learning Content)...")
        
        # 1. Create Articles Table
        try:
            connection.execute(text("""
                CREATE TABLE IF NOT EXISTS articles (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    topic_id INTEGER NOT NULL,
                    title VARCHAR(255) NOT NULL,
                    content TEXT NOT NULL,
                    order_index INTEGER DEFAULT 0,
                    is_published BOOLEAN DEFAULT 1,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (topic_id) REFERENCES topics(id)
                )
            """))
            print("Created 'articles' table.")
        except Exception as e:
            print(f"Error creating 'articles' table: {e}")

        # 2. Create VideoResources Table
        try:
            connection.execute(text("""
                CREATE TABLE IF NOT EXISTS video_resources (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    topic_id INTEGER NOT NULL,
                    title VARCHAR(255) NOT NULL,
                    youtube_url VARCHAR(512) NOT NULL,
                    order_index INTEGER DEFAULT 0,
                    FOREIGN KEY (topic_id) REFERENCES topics(id)
                )
            """))
            print("Created 'video_resources' table.")
        except Exception as e:
            print(f"Error creating 'video_resources' table: {e}")

        # 3. Create InterviewQuestions Table
        try:
            connection.execute(text("""
                CREATE TABLE IF NOT EXISTS interview_questions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    topic_id INTEGER NOT NULL,
                    question TEXT NOT NULL,
                    answer TEXT NOT NULL,
                    order_index INTEGER DEFAULT 0,
                    FOREIGN KEY (topic_id) REFERENCES topics(id)
                )
            """))
            print("Created 'interview_questions' table.")
        except Exception as e:
            print(f"Error creating 'interview_questions' table: {e}")

        connection.commit()
        print("V5 Upgrade Complete!")

if __name__ == "__main__":
    upgrade_db_v5()
