from app.database import SessionLocal, engine, Base
from app.models.user import User, UserRole
from app.core.security import get_password_hash
# Ensure tables utilize the metadata
from app.models import * 

def seed_db():
    db = SessionLocal()
    
    # Check if admin exists
    admin = db.query(User).filter(User.email == "admin@skillpath.com").first()
    if not admin:
        print("Creating admin user...")
        admin_user = User(
            email="admin@skillpath.com",
            hashed_password=get_password_hash("admin123"),
            role=UserRole.ADMIN,
            is_active=True
        )
        db.add(admin_user)
        db.commit()
        print("Admin user created: admin@skillpath.com / admin123")
    else:
        print("Admin user already exists.")

    db.close()

if __name__ == "__main__":
    # Create tables if not exist (though main.py does it too)
    Base.metadata.create_all(bind=engine)
    seed_db()
