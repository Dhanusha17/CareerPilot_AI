from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services.dashboard_service import get_dashboard


router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)


@router.get("/summary")
def dashboard_summary(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    if user.status != "approved":
        raise HTTPException(
            status_code=403,
            detail="Account access not approved"
        )

    return get_dashboard(db, user)