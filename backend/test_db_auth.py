import urllib.parse
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError

# 1. Try with the URL as is from env (checking if it works)
# 2. Try with raw password 'Charan@33' to see if encoding is the issue
# 3. Try to connect to 'mysql' system db to check if 'skillpath' db existence is the issue

def test_url(url, description):
    print(f"\n--- Testing {description} ---")
    try:
        engine = create_engine(url)
        with engine.connect() as connection:
            print("  [SUCCESS] Connection successful!")
            result = connection.execute(text("SELECT 1"))
            print(f"  [SUCCESS] Query result: {result.scalar()}")
            return True
    except OperationalError as e:
        print(f"  [FAILED] OperationalError: {e}")
        return False
    except Exception as e:
        print(f"  [FAILED] Error: {e}")
        return False

if __name__ == "__main__":
    # Test 1: Current Env
    current_url = "mysql+pymysql://root:Charan%4033@localhost:3306/skillpath"
    test_url(current_url, "Current Env URL (Charan%4033)")

    # Test 2: Raw password assuming quoting needed or not
    # If the password is "Charan@33", formatting it into the URL:
    password = "Charan@33"
    encoded_pass = urllib.parse.quote_plus(password)
    # Reconstruct URL
    url_with_encoded = f"mysql+pymysql://root:{encoded_pass}@localhost:3306/skillpath"
    test_url(url_with_encoded, f"Constructed URL with encoded 'Charan@33' -> {encoded_pass}")

    # Test 3: Connect to no DB (or mysql DB) to check credentials only
    url_no_db = f"mysql+pymysql://root:{encoded_pass}@localhost:3306/mysql"
    test_url(url_no_db, "Connection to 'mysql' DB (checking if 'skillpath' missing is the cause)")
