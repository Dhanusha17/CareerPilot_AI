
from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from app.dependencies.auth import get_current_user
from app.models.user import User
from app.core.ai_limiter import check_ai_limit
from app.schemas.ai import (
    AIRequest,
    AIResponse,
    AIStatus
)

from app.services.ai_service import (
    generate_ai_response,
    check_ai_configuration,
    AIServiceError
)


router = APIRouter(
    prefix="/api/ai",
    tags=["Artificial Intelligence"]
)


def approved_user(
    user: User = Depends(get_current_user)
):

    if user.status != "approved":

        raise HTTPException(
            status_code=403,
            detail="Account access not approved."
        )

    return user


def admin_user(
    user: User = Depends(approved_user)
):

    if user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="Administrator access required."
        )

    return user


@router.get(
    "/status",
    response_model=AIStatus
)
def ai_status(
    user: User = Depends(admin_user)
):

    return check_ai_configuration()


@router.post(
    "/generate",
    response_model=AIResponse
)
def generate(
    data: AIRequest,
    user: User = Depends(admin_user)
):

    try:
        check_ai_limit(user.id)
        result = generate_ai_response(
            prompt=data.prompt
        )

        return AIResponse(
            response=result
        )

    except AIServiceError as error:

        raise HTTPException(
            status_code=503,
            detail=str(error)
        )
