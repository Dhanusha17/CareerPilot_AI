from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


ApplicationStatus = Literal[
    "Saved",
    "Applied",
    "Shortlisted",
    "Assessment",
    "Interview",
    "Offer",
    "Accepted",
    "Rejected",
    "Withdrawn"
]


class ApplicationCreate(BaseModel):
    job_id: int = Field(gt=0)
    status: ApplicationStatus = "Saved"

    applied_date: date | None = None
    assessment_date: date | None = None
    interview_date: date | None = None
    follow_up_date: date | None = None

    notes: str | None = Field(
        default=None,
        max_length=10000
    )


class ApplicationUpdate(BaseModel):
    status: ApplicationStatus

    applied_date: date | None = None
    assessment_date: date | None = None
    interview_date: date | None = None
    follow_up_date: date | None = None

    notes: str | None = Field(
        default=None,
        max_length=10000
    )


class ApplicationResponse(ApplicationCreate):
    id: int
    company: str
    title: str
    location: str
    application_url: str

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)