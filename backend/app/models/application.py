from sqlalchemy import (
    Column, Integer, String, Text,
    Date, DateTime, ForeignKey,
    UniqueConstraint, func
)

from app.core.database import Base


class Application(Base):
    __tablename__ = "applications"

    __table_args__ = (
        UniqueConstraint(
            "user_id", "job_id",
            name="uq_user_job_application"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    job_id = Column(
        Integer,
        ForeignKey("jobs.id"),
        nullable=False
    )

    status = Column(
        String(50),
        default="Saved",
        nullable=False
    )

    applied_date = Column(Date, nullable=True)
    assessment_date = Column(Date, nullable=True)
    interview_date = Column(Date, nullable=True)
    follow_up_date = Column(Date, nullable=True)

    notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )