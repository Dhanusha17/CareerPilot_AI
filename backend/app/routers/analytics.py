from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user

from app.models.user import User
from app.models.job import Job
from app.models.application import Application
from app.models.resume import Resume


router = APIRouter(
    prefix="/api/analytics",
    tags=["Admin Analytics"]
)


@router.get("/summary")
def analytics_summary(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    if user.role != "admin" or user.status != "approved":
        raise HTTPException(
            status_code=403,
            detail="Administrator access required"
        )

    def count(model, *conditions):

        query = select(func.count()).select_from(model)

        if conditions:
            query = query.where(*conditions)

        return db.scalar(query) or 0

    return {
        "total_students": count(
            User, User.role == "student"
        ),
        "approved_students": count(
            User,
            User.role == "student",
            User.status == "approved"
        ),
        "pending_students": count(
            User,
            User.role == "student",
            User.status == "pending"
        ),
        "total_jobs": count(Job),
        "published_jobs": count(
            Job,
            Job.is_active.is_(True),
            Job.is_verified.is_(True)
        ),
        "total_applications": count(Application),
        "total_resumes": count(Resume),
        "total_offers": count(
            Application,
            Application.status.in_(["Offer", "Accepted"])
        )
    }