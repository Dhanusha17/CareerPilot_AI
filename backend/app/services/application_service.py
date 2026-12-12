from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException

from app.models.application import Application
from app.models.job import Job

from app.schemas.application import (
    ApplicationCreate,
    ApplicationUpdate
)


def serialize_application(application, job):
    return {
        "id": application.id,
        "job_id": application.job_id,
        "company": job.company,
        "title": job.title,
        "location": job.location,
        "application_url": job.application_url,
        "status": application.status,
        "applied_date": application.applied_date,
        "assessment_date": application.assessment_date,
        "interview_date": application.interview_date,
        "follow_up_date": application.follow_up_date,
        "notes": application.notes,
        "created_at": application.created_at,
        "updated_at": application.updated_at
    }


def get_applications(db: Session, user_id: int):
    query = (
        select(Application, Job)
        .join(Job, Application.job_id == Job.id)
        .where(Application.user_id == user_id)
        .order_by(Application.created_at.desc())
    )

    rows = db.execute(query).all()

    return [
        serialize_application(application, job)
        for application, job in rows
    ]


def get_owned_application(
    db: Session,
    application_id: int,
    user_id: int
):
    query = select(Application).where(
        Application.id == application_id,
        Application.user_id == user_id
    )

    application = db.execute(
        query
    ).scalar_one_or_none()

    if application is None:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    return application


def create_application(
    db: Session,
    user_id: int,
    data: ApplicationCreate
):
    job = db.get(Job, data.job_id)

    if (
        job is None
        or not job.is_active
        or not job.is_verified
        or job.min_experience != 0
        or (
            job.application_deadline
            and job.application_deadline < date.today()
        )
    ):
        raise HTTPException(
            status_code=404,
            detail="Job unavailable"
        )

    values = data.model_dump()

    if (
        data.status == "Applied"
        and data.applied_date is None
    ):
        values["applied_date"] = date.today()

    application = Application(
        user_id=user_id,
        **values
    )

    db.add(application)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Job already exists in your tracker"
        )

    db.refresh(application)

    return serialize_application(application, job)


def update_application(
    db: Session,
    application_id: int,
    user_id: int,
    data: ApplicationUpdate
):
    application = get_owned_application(
        db, application_id, user_id
    )

    values = data.model_dump()

    if (
        data.status == "Applied"
        and data.applied_date is None
    ):
        values["applied_date"] = (
            application.applied_date or date.today()
        )

    for field, value in values.items():
        setattr(application, field, value)

    db.commit()
    db.refresh(application)

    job = db.get(Job, application.job_id)

    return serialize_application(application, job)


def delete_application(
    db: Session,
    application_id: int,
    user_id: int
):
    application = get_owned_application(
        db, application_id, user_id
    )

    db.delete(application)
    db.commit()

    return {"message": "Application removed"}


def get_statistics(db: Session, user_id: int):
    applications = get_applications(db, user_id)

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

    result = {
        status.lower(): sum(
            item["status"] == status
            for item in applications
        )
        for status in statuses
    }

    result["total"] = len(applications)

    return result