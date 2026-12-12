from datetime import date

from sqlalchemy import select, func, or_
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.job import Job
from app.models.profile import Profile
from app.models.application import Application

from app.services.application_service import get_applications


def get_dashboard(db: Session, user: User):

    applications = get_applications(db, user.id)

    statuses = [
        "Saved",
        "Applied",
        "Shortlisted",
        "Assessment",
        "Interview",
        "Offer",
        "Accepted",
        "Rejected",
        "Withdrawn"
    ]

    counts = {
        status.lower(): sum(
            item["status"] == status
            for item in applications
        )
        for status in statuses
    }

    available_jobs = db.scalar(
        select(func.count(Job.id)).where(
            Job.is_active.is_(True),
            Job.is_verified.is_(True),
            Job.min_experience == 0,
            or_(
                Job.application_deadline.is_(None),
                Job.application_deadline >= date.today()
            )
        )
    ) or 0

    profile = db.execute(
        select(Profile).where(
            Profile.user_id == user.id
        )
    ).scalar_one_or_none()

    fields = [
        user.name,
        user.email,
        user.college,
        user.degree,
        user.graduation_year,
        profile.department if profile else None,
        profile.cgpa if profile else None,
        profile.skills if profile else None,
        profile.target_roles if profile else None,
        profile.preferred_locations if profile else None,
        profile.work_modes if profile else None,
        profile.github_url if profile else None,
        profile.linkedin_url if profile else None,
    ]

    completed = sum(
        value is not None
        and value != ""
        and value != []
        for value in fields
    )

    profile_completion = round(
        completed / len(fields) * 100
    )

    upcoming = []

    for item in applications:

        if item["status"] in [
            "Rejected", "Withdrawn", "Accepted"
        ]:
            continue

        for field, event_type in [
            ("assessment_date", "Assessment"),
            ("interview_date", "Interview"),
            ("follow_up_date", "Follow-up")
        ]:

            event_date = item.get(field)

            if event_date and event_date >= date.today():
                upcoming.append({
                    "company": item["company"],
                    "title": item["title"],
                    "type": event_type,
                    "date": event_date
                })

    upcoming.sort(key=lambda item: item["date"])

    return {
        "name": user.name,
        "available_jobs": available_jobs,
        "total_applications": len(applications),
        "profile_completion": profile_completion,
        "statistics": counts,
        "recent_applications": applications[:5],
        "upcoming_events": upcoming[:10]
    }