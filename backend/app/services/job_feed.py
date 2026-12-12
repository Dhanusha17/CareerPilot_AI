import re
from datetime import datetime, timezone, timedelta
from sqlalchemy import select, text
from app.core.config import settings
from app.core.database import SessionLocal
from app.models.job_feed import JobFeed
from app.schemas.discovery import DiscoveryRequest
from app.services.discovery_service import search_external_jobs

SEARCHES = ('graduate engineer trainee', 'fresher software engineer', 'linux support', 'cloud support', 'devops trainee', 'IT support fresher', 'NOC engineer')
CITIES = ('Chennai', 'Hyderabad', 'Bengaluru', 'Remote')

def configured():
    return bool(settings.ADZUNA_APP_ID and settings.ADZUNA_APP_KEY)

def candidate(job):
    body = job['title'] + ' ' + job['description']
    if re.search(r'\b(senior|principal|lead|manager|architect)\b', job['title'], re.I):
        return False
    if re.search(r'\b[2-9]\d*\s*\+?\s*(?:years|yrs)\b', body, re.I):
        return False
    return bool(job['fresher_hint'] or re.search(r'\b(junior|associate|entry.level|trainee|0\s*[-–]\s*1)\b', body, re.I))

def refresh_feed(force=False):
    if not configured():
        return
    # PostgreSQL session advisory lock prevents overlapping refreshes across workers.
    with SessionLocal() as db:
        conn = db.connection()
        if not conn.execute(text('SELECT pg_try_advisory_xact_lock(81220261)')).scalar():
            return
        row = db.get(JobFeed, 1)
        if row is None:
            return
        now = datetime.now(timezone.utc)
        cooldown = timedelta(hours=1 if force or row.status != 'ready' else 24)
        if row.attempted_at and now - row.attempted_at < cooldown:
            return
        found = {}; failures = 0
        for keyword in SEARCHES:
            for city in CITIES:
                try:
                    for job in search_external_jobs(DiscoveryRequest(keyword=keyword, location=city)):
                        if candidate(job):
                            key = job['external_id'] or job['application_url']
                            found[key] = job
                except Exception:
                    failures += 1
                    if failures >= 3:
                        break
            if failures >= 3:
                break
        row.attempted_at = now
        if not failures:
            row.jobs = list(found.values())
            row.updated_at = datetime.now(timezone.utc)
            row.status = 'ready'
        elif found:
            merged = {j['external_id'] or j['application_url']: j for j in row.jobs}
            merged.update(found)
            row.jobs = list(merged.values())
            row.updated_at = datetime.now(timezone.utc)
            row.status = 'partial'
        else:
            row.status = 'provider_error'
        db.commit()

def recommendations(jobs, profile, user):
    roles = (profile.target_roles or []) if profile else []
    locations = (profile.preferred_locations or []) if profile else []
    locations = locations or list(CITIES)
    result = []
    for job in jobs:
        try:
            published = datetime.fromisoformat((job.get('published_at') or '').replace('Z', '+00:00'))
            if published.tzinfo and datetime.now(timezone.utc)-published > timedelta(days=30):
                continue
        except ValueError:
            pass
        location = job['location'].lower()
        body = (job['title'] + ' ' + job['description']).lower()
        locmatch = any(str(city).lower() in location or (str(city).lower() == 'bengaluru' and 'bangalore' in location) for city in locations)
        if not locmatch and 'remote' not in body and 'work from home' not in body:
            continue
        if re.search(r'\b(?:20[12][0-9])\s+batch\s+only\b', body) and f'{user.graduation_year} batch only' not in body:
            continue
        tokens = {word for role in roles for word in re.findall(r'[a-z]+', str(role).lower()) if word not in {'engineer','associate','junior','fresher','trainee'}}
        score = sum(word in body for word in tokens)
        result.append(dict(job, match_reason='Potential fresher match; confirm batch, degree, experience and deadline on source.', rank=score + int(locmatch)))
    return sorted(result, key=lambda j: -j['rank'])[:100]
