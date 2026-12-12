
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from jose import JWTError, jwt

from app.core.config import settings
from app.core.database import get_db
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/auth/login"
)


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    error = HTTPException(
        status_code=401,
        detail="Invalid or expired access token",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )

        user_id = int(payload["sub"])

    except (JWTError, ValueError, KeyError, TypeError):
        raise error

    user = db.get(User, user_id)

    if user is None:
        raise error

    return user


def require_admin(
    user: User = Depends(get_current_user)
):
    if user.role != "admin" or user.status != "approved":
        raise HTTPException(
            status_code=403,
            detail="Administrator access required"
        )

    return user


def require_approved_user(
    user: User = Depends(get_current_user)
):
    if user.status != "approved":
        raise HTTPException(
            status_code=403,
            detail="Account is not approved"
        )

    return user
