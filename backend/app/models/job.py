from sqlalchemy import (
    Column, Integer, String, Text,
    Float, Boolean, Date, DateTime,
    JSON, ForeignKey, func
)

from app.core.database import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)

    company = Column(String(200), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)

    location = Column(String(200), nullable=False)
    work_mode = Column(String(50), nullable=False)
    employment_type = Column(String(50), default="Full-time")

    eligible_batches = Column(JSON, default=list)
    eligible_degrees = Column(JSON, default=list)
    eligible_departments = Column(JSON, default=list)

    required_skills = Column(JSON, default=list)
    preferred_skills = Column(JSON, default=list)

    min_cgpa = Column(Float, nullable=True)
    min_10th_percentage = Column(Float, nullable=True)
    min_12th_percentage = Column(Float, nullable=True)

    min_experience = Column(Float, default=0)
    max_experience = Column(Float, nullable=True)

    salary_min = Column(Float, nullable=True)
    salary_max = Column(Float, nullable=True)

    application_url = Column(String(2000), nullable=False)
    source_url = Column(String(2000), nullable=True)

    application_deadline = Column(Date, nullable=True)

    is_active = Column(Boolean, default=False, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)

    created_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )