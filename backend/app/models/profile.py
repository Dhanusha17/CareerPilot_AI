
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Text,
    ForeignKey,
    DateTime,
    JSON,
    func,
)

from app.core.database import Base


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    phone = Column(String(20), nullable=True)

    department = Column(String(100), nullable=True)

    cgpa = Column(Float, nullable=True)

    skills = Column(JSON, default=list, nullable=False)

    target_roles = Column(JSON, default=list, nullable=False)

    preferred_locations = Column(
        JSON, default=list, nullable=False
    )

    work_modes = Column(JSON, default=list, nullable=False)

    experience_type = Column(
        String(50), default="Fresher", nullable=False
    )

    expected_salary_min = Column(Float, nullable=True)

    expected_salary_max = Column(Float, nullable=True)

    github_url = Column(String(500), nullable=True)

    linkedin_url = Column(String(500), nullable=True)

    portfolio_url = Column(String(500), nullable=True)

    availability = Column(String(100), nullable=True)

    bio = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )
    tenth_percentage = Column(Float, nullable=True)

    twelfth_percentage = Column(Float, nullable=True)

    experience_years = Column(Float, default=0)
