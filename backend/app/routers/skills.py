from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.core.ai_limiter import check_ai_limit
from app.schemas.skill import (
    SkillGapRequest,
    SkillRoadmapRequest
)

from app.services.skill_service import (
    get_role_skills,
    analyze_skill_gap,
    generate_learning_roadmap
)

from app.services.ai_service import AIServiceError


router = APIRouter(
    prefix="/api/skills",
    tags=["Skill Gap Analysis"]
)


def approved_user(
    user: User = Depends(get_current_user)
):
    if user.status != "approved":
        raise HTTPException(
            status_code=403,
            detail="Account access not approved"
        )

    return user


@router.get("/roles")
def list_roles(
    user: User = Depends(approved_user)
):
    return get_role_skills()


@router.post("/analyze")
def analyze(
    data: SkillGapRequest,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):
    return analyze_skill_gap(db, user, data)


@router.post("/roadmap")
def roadmap(
    data: SkillRoadmapRequest,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):
    if user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="AI roadmap is currently admin-only"
        )
    
    check_ai_limit(user.id)

    try:
        return generate_learning_roadmap(
            db, user, data
        )

    except AIServiceError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )
