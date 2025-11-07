# backend/app/core/config.py

import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "ShegerTrade"
    DATABASE_URL: str = os.getenv("DATABASE_URL")
    JWT_SECRET: str = os.getenv("JWT_SECRET")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24

    # Split comma-separated origins into a list, fallback to "*"
    # Convert env string to list
    CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()] or ["*"]

    def __post_init__(self):
        if not self.JWT_SECRET:
            raise ValueError("JWT_SECRET is missing! Set it in .env or environment variables.")

settings = Settings()
