from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from app.dependencies.auth import get_current_user
from app.models.user import User
from app.core.ai_limiter import check_ai_limit
from app.schemas.interview import (
    InterviewRequest,
    InterviewAnswer,
    InterviewQuestionResponse,
    InterviewFeedbackResponse
)

from app.services.interview_service import (
    generate_question,
    evaluate_answer
)

from app.services.ai_service import AIServiceError


router = APIRouter(
    prefix="/api/interviews",
    tags=["Interview Preparation"]
)


def interview_user(
    user: User = Depends(get_current_user)
):

    if user.status != "approved":

        raise HTTPException(
            status_code=403,
            detail="Account access not approved"
        )

    if user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="AI interview practice is currently admin-only"
        )

    return user


@router.post(
    "/question",
    response_model=InterviewQuestionResponse
)
def interview_question(
    data: InterviewRequest,
    user: User = Depends(interview_user)
):

    check_ai_limit(user.id)

    try:

        return generate_question(data)

    except AIServiceError as error:

        raise HTTPException(
            status_code=503,
            detail=str(error)
        )


@router.post(
    "/evaluate",
    response_model=InterviewFeedbackResponse
)
def interview_evaluation(
    data: InterviewAnswer,
    user: User = Depends(interview_user)
):

    check_ai_limit(user.id)
    try:

        return evaluate_answer(data)

    except AIServiceError as error:

        raise HTTPException(
            status_code=503,
            detail=str(error)
        )