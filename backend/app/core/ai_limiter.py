from datetime import datetime, timezone
from fastapi import HTTPException
from sqlalchemy import text
from app.core.config import settings
from app.core.database import engine


def check_ai_limit(user_id: int):
    day = datetime.now(timezone.utc).date()
    with engine.begin() as conn:
        count = conn.execute(text("""
            INSERT INTO ai_usage (user_id, usage_day, requests)
            VALUES (:uid, :day, 1)
            ON CONFLICT (user_id, usage_day) DO UPDATE
            SET requests = ai_usage.requests + 1
            WHERE ai_usage.requests < :limit
            RETURNING requests
        """), {"uid": user_id, "day": day, "limit": settings.AI_DAILY_LIMIT}).scalar_one_or_none() if settings.AI_DAILY_LIMIT > 0 else None
        if count is None:
            raise HTTPException(429, "Daily AI usage limit reached.")
