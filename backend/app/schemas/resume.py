from datetime import datetime

from pydantic import BaseModel, Field, ConfigDict


class ResumeCreate(BaseModel):

    title: str = Field(min_length=1, max_length=200)

    target_role: str | None = Field(
        default=None, max_length=200
    )

    job_description: str | None = Field(
        default=None, max_length=20000
    )

    content: str = Field(
        min_length=1, max_length=30000
    )


class ResumeUpdate(ResumeCreate):
    pass


class ResumeResponse(ResumeCreate):

    id: int

    ai_feedback: str | None = None

    keyword_match: dict | None = None

    created_at: datetime

    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ResumeAIRequest(BaseModel):

    content: str = Field(
        min_length=10, max_length=30000
    )

    target_role: str = Field(
        min_length=1, max_length=200
    )

    job_description: str = Field(
        default="", max_length=20000
    )

    consent: bool = False


class ResumeKeywordRequest(BaseModel):

    content: str = Field(
        min_length=1, max_length=30000
    )

    keywords: list[str] = Field(
        min_length=1, max_length=100
    )