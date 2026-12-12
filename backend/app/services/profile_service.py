
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.profile import Profile
from app.models.user import User
from app.schemas.profile import ProfileUpdate


def get_profile(db: Session, user: User):

    profile = db.execute(
        select(Profile).where(
            Profile.user_id == user.id
        )
    ).scalar_one_or_none()

    result = {
        "user_id": user.id,
        "name": user.name,
        "email": user.email,
        "college": user.college,
        "degree": user.degree,
        "graduation_year": user.graduation_year,
        "role": user.role,
        "status": user.status,
    }

    if profile is not None:
        fields = ProfileUpdate.model_fields.keys()

        for field in fields:
            if hasattr(profile, field):
                result[field] = getattr(profile, field)

    return result


def update_profile(
    db: Session,
    user: User,
    data: ProfileUpdate
):

    profile = db.execute(
        select(Profile).where(
            Profile.user_id == user.id
        )
    ).scalar_one_or_none()

    if profile is None:
        profile = Profile(user_id=user.id)
        db.add(profile)

    values = data.model_dump()

    user_fields = [
        "name",
        "college",
        "degree",
        "graduation_year",
    ]

    for field in user_fields:
        setattr(user, field, values.pop(field))

    for field, value in values.items():
        setattr(profile, field, value)

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(user)
    db.refresh(profile)

    return get_profile(db, user)
