from datetime import date, datetime

from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    HttpUrl,
    model_validator
)


class JobCreate(BaseModel):

    company: str = Field(min_length=1, max_length=200)
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)

    location: str = Field(min_length=1, max_length=200)
    work_mode: str = Field(max_length=50)
    employment_type: str = "Full-time"

    eligible_batches: list[int] = Field(default_factory=list)
    eligible_degrees: list[str] = Field(default_factory=list)
    eligible_departments: list[str] = Field(default_factory=list)

    required_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)

    min_cgpa: float | None = Field(default=None, ge=0, le=10)

    min_10th_percentage: float | None = Field(
        default=None, ge=0, le=100
    )

    min_12th_percentage: float | None = Field(
        default=None, ge=0, le=100
    )

    min_experience: float = Field(default=0, ge=0)
    max_experience: float | None = Field(default=None, ge=0)

    salary_min: float | None = Field(default=None, ge=0)
    salary_max: float | None = Field(default=None, ge=0)

    application_url: HttpUrl
    source_url: HttpUrl | None = None

    application_deadline: date | None = None

    is_active: bool = False
    is_verified: bool = False

    @model_validator(mode="after")
    def validate_ranges(self):

        if (
            self.salary_min is not None
            and self.salary_max is not None
            and self.salary_min > self.salary_max
        ):
            raise ValueError("Invalid salary range")

        if (
            self.max_experience is not None
            and self.min_experience > self.max_experience
        ):
            raise ValueError("Invalid experience range")

        return self


class JobUpdate(JobCreate):
    pass


class JobResponse(JobCreate):

    id: int
    created_by: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)