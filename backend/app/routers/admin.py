
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Literal
from pydantic import BaseModel

from app.core.database import get_db
from app.models.user import User
from app.dependencies.auth import require_admin

router = APIRouter(
    prefix="/api/admin",
    tags=["Administration"],
    dependencies=[Depends(require_admin)]
)


class StatusUpdate(BaseModel):
    status: Literal[
        "approved",
        "rejected",
        "revoked"
    ]


@router.get("/students")
def get_students(db: Session = Depends(get_db)):
    students = db.query(User).filter(
        User.role == "student"
    ).all()

    return [
        {
            "id": student.id,
            "name": student.name,
            "email": student.email,
            "college": student.college,
            "degree": student.degree,
            "graduation_year": student.graduation_year,
            "status": student.status
        }
        for student in students
    ]


@router.get("/statistics")
def get_statistics(db: Session = Depends(get_db)):
    students = db.query(User).filter(
        User.role == "student"
    ).all()

    return {
        "total": len(students),
        "pending": sum(
            s.status == "pending" for s in students
        ),
        "approved": sum(
            s.status == "approved" for s in students
        ),
        "rejected": sum(
            s.status == "rejected" for s in students
        ),
        "revoked": sum(
            s.status == "revoked" for s in students
        )
    }


@router.patch("/students/{student_id}/status")
def update_student_status(
    student_id: int,
    data: StatusUpdate,
    db: Session = Depends(get_db)
):
    student = db.query(User).filter(
        User.id == student_id,
        User.role == "student"
    ).first()

    if student is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    student.status = data.status

    db.commit()
    db.refresh(student)

    return {
        "message": "Student status updated",
        "student_id": student.id,
        "status": student.status
    }
