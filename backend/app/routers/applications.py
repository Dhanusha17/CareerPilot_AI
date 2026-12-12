from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.application import (
    ApplicationCreate,
    ApplicationUpdate,
    ApplicationResponse
)

from app.services.application_service import (
    get_applications,
    create_application,
    update_application,
    delete_application,
    get_statistics
)


router = APIRouter(
    prefix="/api/applications",
    tags=["Applications"]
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


@router.get(
    "/",
    response_model=list[ApplicationResponse]
)
def list_applications(
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):
    return get_applications(db, user.id)


@router.get("/statistics")
def statistics(
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):
    return get_statistics(db, user.id)


@router.post(
    "/",
    response_model=ApplicationResponse,
    status_code=201
)
def add_application(
    data: ApplicationCreate,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):
    return create_application(db, user.id, data)


@router.put(
    "/{application_id}",
    response_model=ApplicationResponse
)
def edit_application(
    application_id: int,
    data: ApplicationUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):
    return update_application(
        db,
        application_id,
        user.id,
        data
    )


@router.delete("/{application_id}")
def remove_application(
    application_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):
    return delete_application(
        db,
        application_id,
        user.id
    )