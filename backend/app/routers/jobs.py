
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.services.eligibility_service import evaluate_job

from app.schemas.job import (
    JobCreate,
    JobUpdate,
    JobResponse
)

from app.services.job_service import (
    create_job,
    get_job,
    get_jobs,
    update_job,
    delete_job,
    publish_job,
    unpublish_job
)


router = APIRouter(
    prefix="/api/jobs",
    tags=["Jobs"]
)


def approved_user(
    user: User = Depends(get_current_user)
):
    if user.status != "approved":
        raise HTTPException(
            status_code=403,
            detail="Account not approved"
        )

    return user


def admin_user(
    user: User = Depends(approved_user)
):
    if user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Administrator access required"
        )

    return user


def find_job(db: Session, job_id: int):
    job = get_job(db, job_id)

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    return job


# Student and administrator job search

@router.get("/", response_model=list[JobResponse])
def list_jobs(
    search: str | None = None,
    location: str | None = None,
    work_mode: str | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):
    return get_jobs(
        db,
        admin=False,
        search=search,
        location=location,
        work_mode=work_mode
    )


# Administrator job management

@router.get("/admin/all", response_model=list[JobResponse])
def list_admin_jobs(
    db: Session = Depends(get_db),
    user: User = Depends(admin_user)
):
    return get_jobs(db, admin=True)


@router.post("/", response_model=JobResponse, status_code=201)
def add_job(
    data: JobCreate,
    db: Session = Depends(get_db),
    user: User = Depends(admin_user)
):
    return create_job(db, data, user.id)


@router.get("/{job_id}", response_model=JobResponse)
def job_details(
    job_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):
    job = find_job(db, job_id)

    if user.role != "admin":
        unavailable = (
            not job.is_active
            or not job.is_verified
            or job.min_experience != 0
            or (
                job.application_deadline is not None
                and job.application_deadline < date.today()
            )
        )

        if unavailable:
            raise HTTPException(
                status_code=404,
                detail="Job not available"
            )

    return job


@router.put("/{job_id}", response_model=JobResponse)
def edit_job(
    job_id: int,
    data: JobUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(admin_user)
):
    job = find_job(db, job_id)

    return update_job(db, job, data)


@router.delete("/{job_id}")
def remove_job(
    job_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(admin_user)
):
    job = find_job(db, job_id)

    delete_job(db, job)

    return {
        "message": "Job removed from public listings"
    }


@router.patch("/{job_id}/publish", response_model=JobResponse)
def publish(
    job_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(admin_user)
):
    job = find_job(db, job_id)

    if not job.is_verified:
        raise HTTPException(
            status_code=400,
            detail="Verify the job before publishing"
        )

    if job.min_experience != 0:
        raise HTTPException(
            status_code=400,
            detail="Only fresher jobs are supported"
        )

    if (
        job.application_deadline
        and job.application_deadline < date.today()
    ):
        raise HTTPException(
            status_code=400,
            detail="Application deadline has passed"
        )

    return publish_job(db, job)


@router.patch("/{job_id}/unpublish", response_model=JobResponse)
def unpublish(
    job_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(admin_user)
):
    job = find_job(db, job_id)

    return unpublish_job(db, job)

@router.get("/{job_id}/eligibility")
def check_eligibility(
    job_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):
    job = job_details(job_id, db, user)

    return evaluate_job(db, user, job)
