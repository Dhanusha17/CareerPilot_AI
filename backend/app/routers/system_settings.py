from fastapi import APIRouter, Depends, HTTPException

from app.core.config import settings
from app.dependencies.auth import get_current_user
from app.models.user import User


router = APIRouter(
    prefix="/api/system-settings",
    tags=["System Settings"]
)


@router.get("/")
def get_system_settings(
    user: User = Depends(get_current_user)
):

    if user.role != "admin" or user.status != "approved":
        raise HTTPException(
            status_code=403,
            detail="Administrator access required"
        )

    return {
        "application": "CareerPilot AI",
        "environment": settings.APP_ENV,
        "frontend_url": settings.FRONTEND_URL,
        "ai_provider": "Google Gemini",
        "ai_model": settings.GEMINI_MODEL,
        "ai_configured": bool(settings.GEMINI_API_KEY),
        "ai_daily_limit": settings.AI_DAILY_LIMIT
    }