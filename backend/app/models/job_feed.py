from sqlalchemy import Column, Integer, JSON, DateTime, String
from app.core.database import Base

class JobFeed(Base):
    __tablename__ = 'job_feed'
    id = Column(Integer, primary_key=True)
    jobs = Column(JSON, nullable=False, default=list)
    attempted_at = Column(DateTime(timezone=True))
    updated_at = Column(DateTime(timezone=True))
    status = Column(String(40), nullable=False, default='pending')
