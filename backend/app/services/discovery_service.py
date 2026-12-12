
import re
import httpx

from fastapi import HTTPException

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.job import Job

from app.schemas.discovery import (
    DiscoveryRequest
)


def search_external_jobs(
    data: DiscoveryRequest
):

    if (
        not settings.ADZUNA_APP_ID
        or not settings.ADZUNA_APP_KEY
    ):

        raise HTTPException(
            status_code=503,
            detail="Job discovery API is not configured."
        )

    url = (
        "https://api.adzuna.com/v1/api/jobs/"
        f"{settings.ADZUNA_COUNTRY}/search/"
        f"{data.page}"
    )

    params = {
        "app_id": settings.ADZUNA_APP_ID,
        "app_key": settings.ADZUNA_APP_KEY,
        "results_per_page": 20,
        "what": data.keyword,
        "sort_by": "date",
        "max_days_old": 30
    }

    if data.location.strip():
        params["where"] = data.location.strip()

    try:

        with httpx.Client(timeout=30) as client:

            response = client.get(
                url,
                params=params
            )

            response.raise_for_status()

            payload = response.json()

    except (httpx.HTTPError, ValueError):

        raise HTTPException(
            status_code=502,
            detail="Job provider unavailable. Check API access and limits."
        ) from None

    jobs = []

    for item in payload.get("results", []):

        title = item.get("title") or ""

        description = item.get("description") or ""

        application_url = item.get("redirect_url") or ""

        if not application_url.startswith("https://"):
            continue

        if not title.strip():
            continue

        combined = (
            title + " " + description
        ).lower()

        fresher_hint = bool(
            re.search(
                r"\b(fresher|freshers|graduate|trainee|entry.level|0.1 years)\b",
                combined
            )
        )

        jobs.append({

            "external_id": str(item.get("id", "")),

            "title": title[:200],

            "company": (
                item.get("company", {}).get(
                    "display_name"
                ) or "Unknown company"
            )[:200],

            "location": (
                item.get("location", {}).get(
                    "display_name"
                ) or "Not specified"
            )[:200],

            "description": description[:20000],

            "application_url": application_url,

            "source": "Adzuna",

            "published_at": item.get("created"),

            "fresher_hint": fresher_hint
        })

    return jobs


def mark_existing_jobs(
    db: Session,
    jobs: list
):

    urls = [
        job["application_url"]
        for job in jobs
    ]

    if not urls:
        return []

    existing = set(
        db.execute(
            select(Job.application_url).where(
                Job.application_url.in_(urls)
            )
        ).scalars().all()
    )

    for job in jobs:

        job["already_imported"] = (
            job["application_url"] in existing
        )

    return jobs
