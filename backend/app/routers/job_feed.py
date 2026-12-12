from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.dependencies.auth import require_approved_user
from app.models.user import User
from app.models.profile import Profile
from app.models.job_feed import JobFeed
from app.services.job_feed import configured, refresh_feed, recommendations

router = APIRouter(prefix='/api/job-feed', tags=['Automatic Job Discovery'])

@router.get('/')
def feed(db: Session = Depends(get_db), user: User = Depends(require_approved_user)):
    row = db.get(JobFeed, 1)
    profile = db.scalar(select(Profile).where(Profile.user_id == user.id))
    return {'configured': configured(), 'status': row.status if row else 'pending', 'updated_at': row.updated_at if row else None, 'jobs': recommendations(row.jobs, profile, user) if row else []}

@router.post('/refresh', status_code=202)
def refresh(tasks: BackgroundTasks, force: bool = False, user: User = Depends(require_approved_user)):
    if configured():
        tasks.add_task(refresh_feed, force)
    return {'configured': configured(), 'message': 'Refresh requested; cached results and provider cooldown apply.'}
