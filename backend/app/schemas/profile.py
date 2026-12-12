
from pydantic import BaseModel, Field, ConfigDict, model_validator


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    college: str = Field(min_length=1, max_length=255)
    degree: str = Field(min_length=1, max_length=100)
    graduation_year: int = Field(ge=2000, le=2100)

    phone: str | None = Field(default=None, max_length=20)
    department: str | None = Field(default=None, max_length=100)
    cgpa: float | None = Field(default=None, ge=0, le=10)

    skills: list[str] = Field(default_factory=list)
    target_roles: list[str] = Field(default_factory=list)
    preferred_locations: list[str] = Field(default_factory=list)
    work_modes: list[str] = Field(default_factory=list)

    experience_type: str = Field(default="Fresher", max_length=50)

    expected_salary_min: float | None = Field(default=None, ge=0)
    expected_salary_max: float | None = Field(default=None, ge=0)

    github_url: str | None = Field(default=None, max_length=500)
    linkedin_url: str | None = Field(default=None, max_length=500)
    portfolio_url: str | None = Field(default=None, max_length=500)

    availability: str | None = Field(default=None, max_length=100)
    bio: str | None = Field(default=None, max_length=2000)

    tenth_percentage: float | None = Field(default=None, ge=0, le=100)
    twelfth_percentage: float | None = Field(default=None, ge=0, le=100)
    experience_years: float = Field(default=0, ge=0)

    @model_validator(mode="after")
    def validate_salary(self):
        if (
            self.expected_salary_min is not None
            and self.expected_salary_max is not None
            and self.expected_salary_min > self.expected_salary_max
        ):
            raise ValueError(
                "Minimum salary cannot exceed maximum salary."
            )

        return self


class ProfileResponse(ProfileUpdate):
    user_id: int
    email: str
    role: str
    status: str

    model_config = ConfigDict(from_attributes=True)
