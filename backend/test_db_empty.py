from sqlalchemy import create_engine
from sqlalchemy.exc import OperationalError

# Try empty password
DATABASE_URL_EMPTY = "mysql+pymysql://root:@localhost:3306/skillpath"

def test_connection():
    try:
        engine = create_engine(DATABASE_URL_EMPTY)
        with engine.connect() as connection:
            print("Successfully connected with empty password!")
            return True
    except OperationalError as e:
        print(f"Failed to connect with empty password: {e}")
        return False
    except Exception as e:
        print(f"An error occurred: {e}")
        return False

if __name__ == "__main__":
    if test_connection():
        # Update .env if successful?
        # Maybe just print success.
        pass
