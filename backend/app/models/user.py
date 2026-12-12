from sqlalchemy import String, Integer, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from datetime import datetime

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True
    )

    name: Mapped[str] = mapped_column(String(100))

    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True
    )

    password_hash: Mapped[str] = mapped_column(
        String(255)
    )

    college: Mapped[str] = mapped_column(String(255))

    degree: Mapped[str] = mapped_column(String(100))

    graduation_year: Mapped[int] = mapped_column(Integer)

    role: Mapped[str] = mapped_column(
        String(20), default="student"
    )

    status: Mapped[str] = mapped_column(
        String(20), default="pending"
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )