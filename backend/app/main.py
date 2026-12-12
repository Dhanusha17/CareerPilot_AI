from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from fastapi import HTTPException
from app.core.config import settings
from app.routers import users
from app.routers import auth, admin
from app.routers import jobs
from app.routers import applications
from app.routers import dashboard
from app.routers import ai
from app.routers import resumes
from app.routers import interviews
from app.routers import skills
from app.routers import analytics, system_settings
from app.core.security_headers import SecurityHeadersMiddleware
from app.core.database import engine
import asyncio
import logging
from contextlib import asynccontextmanager, suppress
from app.routers import job_feed
from app.services.job_feed import refresh_feed

@asynccontextmanager
async def lifespan(app):
    async def periodic():
        while True:
            try:
                await asyncio.to_thread(refresh_feed)
            except Exception:
                logging.getLogger(__name__).warning("Automatic job refresh failed")
            await asyncio.sleep(3600)
    task = asyncio.create_task(periodic())
    try:
        yield
    finally:
        task.cancel()
        with suppress(asyncio.CancelledError):
            await task

app = FastAPI(
    lifespan=lifespan,
    title="CareerPilot AI",
    description="AI-powered career assistance platform for freshers",
    version="1.0.0"
)

app.include_router(job_feed.router)
app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(users.router)
app.include_router(jobs.router)
app.include_router(applications.router)
app.include_router(dashboard.router)
app.include_router(ai.router)
app.include_router(resumes.router)
app.include_router(interviews.router)
app.include_router(skills.router)
app.include_router(analytics.router)
app.include_router(system_settings.router)
app.add_middleware(SecurityHeadersMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL.rstrip("/")
    ],
    allow_credentials=True,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],
    allow_headers=[
        "Authorization",
        "Content-Type"
    ],
)

@app.get("/")
def root():
    return {
        "application": "CareerPilot AI",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/api/health/database")
def database_health():

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "PostgreSQL",
            "connection": "successful"
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )
    
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "CareerPilot AI Backend"
    }