
from sqlalchemy import select, or_
from sqlalchemy.orm import Session
from datetime import date

from app.models.job import Job
from app.schemas.job import JobCreate, JobUpdate


def create_job(db: Session, data: JobCreate, admin_id: int):
    job = Job(
        **data.model_dump(mode="json", exclude={"application_deadline"}),
        application_deadline=data.application_deadline,
        created_by=admin_id
    )

    db.add(job)
    db.commit()
    db.refresh(job)

    return job


def get_job(db: Session, job_id: int):
    return db.get(Job, job_id)


def get_jobs(
    db: Session,
    admin: bool = False,
    search: str | None = None,
    location: str | None = None,
    work_mode: str | None = None
):
    query = select(Job)

    if not admin:
        query = query.where(
            Job.is_active.is_(True),
            Job.is_verified.is_(True),
            Job.min_experience == 0,
            or_(
                Job.application_deadline.is_(None),
                Job.application_deadline >= date.today()
            )
        )

    if search:
        query = query.where(
            or_(
                Job.title.ilike(f"%{search}%"),
                Job.company.ilike(f"%{search}%"),
                Job.description.ilike(f"%{search}%")
            )
        )

    if location:
        query = query.where(
            Job.location.ilike(f"%{location}%")
        )

    if work_mode:
        query = query.where(
            Job.work_mode.ilike(work_mode)
        )

    query = query.order_by(Job.created_at.desc())

    return db.execute(query).scalars().all()


def update_job(db: Session, job: Job, data: JobUpdate):
    values = data.model_dump(
        mode="json",
        exclude={"application_deadline"}
    )

    values["application_deadline"] = data.application_deadline

    for field, value in values.items():
        setattr(job, field, value)

    db.commit()
    db.refresh(job)

    return job


def delete_job(db: Session, job: Job):
    job.is_active = False
    db.commit()


def publish_job(db: Session, job: Job):
    job.is_active = True
    db.commit()
    db.refresh(job)

    return job


def unpublish_job(db: Session, job: Job):
    job.is_active = False
    db.commit()
    db.refresh(job)

    return job
