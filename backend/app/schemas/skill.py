from pydantic import BaseModel, Field


class SkillGapRequest(BaseModel):

    target_role: str = Field(
        min_length=2,
        max_length=200
    )

    required_skills: list[str] = Field(
        default_factory=list,
        max_length=100
    )


class SkillRoadmapRequest(SkillGapRequest):

    available_hours: int = Field(
        default=2,
        ge=1,
        le=12
    )

    duration_days: int = Field(
        default=30,
        ge=7,
        le=180
    )

    consent: bool = False