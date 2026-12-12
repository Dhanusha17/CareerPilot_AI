from typing import Literal
from pydantic import BaseModel, Field


class InterviewRequest(BaseModel):

    role: str = Field(
        min_length=2, max_length=200
    )

    topic: str = Field(
        min_length=2, max_length=200
    )

    difficulty: Literal[
        "Beginner",
        "Intermediate",
        "Advanced"
    ] = "Beginner"

    interview_type: Literal[
        "Technical",
        "HR",
        "Scenario",
        "Behavioral"
    ] = "Technical"

    previous_questions: list[str] = Field(
        default_factory=list,
        max_length=20
    )


class InterviewAnswer(BaseModel):

    role: str = Field(
        min_length=2, max_length=200
    )

    question: str = Field(
        min_length=3, max_length=5000
    )

    answer: str = Field(
        min_length=1, max_length=10000
    )


class InterviewQuestionResponse(BaseModel):

    question: str


class InterviewFeedbackResponse(BaseModel):

    feedback: str