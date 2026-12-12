
from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user

from app.models.user import User
from app.models.job import Job

from app.schemas.discovery import (
    DiscoveryRequest,
    DiscoveredJob
)

from app.services.discovery_service import (
    search_external_jobs,
    mark_existing_jobs
)


router = APIRouter(
    prefix="/api/discovery",
    tags=["Job Discovery"]
)


def admin_user(
    user: User = Depends(get_current_user)
):

    if (
        user.role != "admin"
        or user.status != "approved"
    ):

        raise HTTPException(
            status_code=403,
            detail="Administrator access required."
        )

    return user


@router.post("/search")
def discover_jobs(
    data: DiscoveryRequest,
    db: Session = Depends(get_db),
    user: User = Depends(admin_user)
):

    jobs = search_external_jobs(data)

    return mark_existing_jobs(db, jobs)


@router.post("/import", status_code=201)
def import_job(
    data: DiscoveredJob,
    db: Session = Depends(get_db),
    user: User = Depends(admin_user)
):

    application_url = str(data.application_url)

    if not application_url.startswith("https://"):

        raise HTTPException(
            status_code=422,
            detail="HTTPS application URL required."
        )

    existing = db.execute(
        select(Job).where(
            Job.application_url == application_url
        ).limit(1)
    ).scalar_one_or_none()

    if existing:

        raise HTTPException(
            status_code=409,
            detail="This job is already imported."
        )

    job = Job(

        company=data.company[:200],

        title=data.title[:200],

        location=data.location[:200],

        description=data.description[:20000],

        work_mode="Not specified",

        employment_type="Not specified",

        eligible_batches=[],

        eligible_degrees=[],

        eligible_departments=[],

        required_skills=[],

        preferred_skills=[],

        min_experience=0,

        application_url=application_url,

        source_url=application_url,

        is_verified=False,

        is_active=False,

        created_by=user.id
    )

    try:

        db.add(job)
        db.commit()
        db.refresh(job)

    except Exception:

        db.rollback()
        raise

    return {
        "message": "Job imported as an unverified draft.",
        "job_id": job.id
    }
