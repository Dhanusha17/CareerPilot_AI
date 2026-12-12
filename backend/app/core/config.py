from pathlib import Path
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL

ROOT_DIR = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):

    DATABASE_URL: str = ""
    DB_SSLMODE: str = "prefer"
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = "careerpilot_db"
    DB_USER: str = "careerpilot_user"
    DB_PASSWORD: str = ""
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    ADZUNA_APP_ID: str = ""
    ADZUNA_APP_KEY: str = ""
    ADZUNA_COUNTRY: str = "in"
    APP_ENV: str = "development"
    FRONTEND_URL: str = "http://localhost:5173"
    AI_DAILY_LIMIT: int = 20
    JWT_SECRET_KEY: str = Field(min_length=32)
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    model_config = SettingsConfigDict(
        env_file=ROOT_DIR / ".env",
        extra="ignore"
    )

    @property
    def database_url(self):
        if self.DATABASE_URL:
            from sqlalchemy.engine import make_url
            return make_url(self.DATABASE_URL).set(drivername="postgresql+psycopg")
        return URL.create(
            drivername="postgresql+psycopg",
            username=self.DB_USER,
            password=self.DB_PASSWORD,
            host=self.DB_HOST,
            port=self.DB_PORT,
            database=self.DB_NAME,
            query={"sslmode": self.DB_SSLMODE}
        )


settings = Settings()