from sqlalchemy import Column, Integer, Date, ForeignKey
from app.core.database import Base

class AIUsage(Base):
    __tablename__ = "ai_usage"
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    usage_day = Column(Date, primary_key=True)
    requests = Column(Integer, nullable=False)
