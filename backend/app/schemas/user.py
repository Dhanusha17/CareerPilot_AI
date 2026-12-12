from pydantic import BaseModel, EmailStr, Field, ConfigDict
from datetime import datetime


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
    college: str = Field(min_length=2, max_length=255)
    degree: str = Field(min_length=2, max_length=100)
    graduation_year: int = Field(ge=2020, le=2035)


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    college: str
    degree: str
    graduation_year: int
    role: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)