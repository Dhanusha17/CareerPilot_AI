
from getpass import getpass

from sqlalchemy import select
from pydantic import EmailStr, TypeAdapter

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User


def create_admin():
    print("\n=== CareerPilot AI Admin Setup ===\n")

    name = input("Enter admin name: ").strip()
    email = input("Enter admin email: ").strip().lower()

    if not name:
        print("Name cannot be empty.")
        return

    try:
        email = str(TypeAdapter(EmailStr).validate_python(email))
    except ValueError:
        print("Invalid email address.")
        return

    password = getpass("Enter admin password: ")
    confirm_password = getpass("Confirm admin password: ")

    if password != confirm_password:
        print("Passwords do not match.")
        return

    if len(password) < 12:
        print("Password must contain at least 12 characters.")
        return

    db = SessionLocal()

    try:
        existing_user = db.execute(
            select(User).where(User.email == email)
        ).scalar_one_or_none()

        if existing_user:
            print("This email is already registered.")
            return

        admin = User(
            name=name,
            email=email,
            password_hash=hash_password(password),
            college="Administration",
            degree="Administration",
            graduation_year=2027,
            role="admin",
            status="approved"
        )

        db.add(admin)
        db.commit()

        print("\nAdmin account created successfully!")
        print(f"Email: {email}")
        print("Role: admin")
        print("Status: approved")

    except Exception as error:
        db.rollback()
        print(f"Error: {error}")

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
