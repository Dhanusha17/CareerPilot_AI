from pydantic import BaseModel, Field


class AIRequest(BaseModel):

    prompt: str = Field(
        min_length=3,
        max_length=20000
    )


class AIResponse(BaseModel):

    response: str
    provider: str = "Google Gemini"


class AIStatus(BaseModel):

    configured: bool
    provider: str
    model: str