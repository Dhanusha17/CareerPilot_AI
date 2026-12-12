from pydantic import BaseModel, Field, HttpUrl


class DiscoveryRequest(BaseModel):

    keyword: str = Field(
        min_length=2,
        max_length=200
    )

    location: str = Field(
        default="Chennai",
        max_length=100
    )

    page: int = Field(
        default=1,
        ge=1,
        le=10
    )


class DiscoveredJob(BaseModel):

    external_id: str

    title: str

    company: str

    location: str

    description: str

    application_url: HttpUrl

    source: str = "Adzuna"

    published_at: str | None = None

    fresher_hint: bool = False