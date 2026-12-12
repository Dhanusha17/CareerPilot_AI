from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.dependencies.auth import require_approved_user
from app.models.user import User
from app.schemas.profile import ProfileUpdate, ProfileResponse
from app.services.profile_service import get_profile, update_profile
from app.core.security import verify_password, hash_password
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/users", tags=["Users"])

@router.get("/profile", response_model=ProfileResponse)
def read_profile(db: Session = Depends(get_db), user: User = Depends(require_approved_user)):
    return get_profile(db, user)

@router.put("/profile", response_model=ProfileResponse)
def save_profile(data: ProfileUpdate, db: Session = Depends(get_db), user: User = Depends(require_approved_user)):
    return update_profile(db, user, data)

class PasswordChange(BaseModel):
    current_password: str = Field(max_length=128)
    new_password: str = Field(min_length=12, max_length=128)

@router.post("/password")
def change_password(data: PasswordChange, db: Session = Depends(get_db), user: User = Depends(require_approved_user)):
    if not verify_password(data.current_password, user.password_hash):
        raise HTTPException(400, "Current password is incorrect")
    user.password_hash = hash_password(data.new_password)
    db.commit()
    return {"message": "Password updated"}
