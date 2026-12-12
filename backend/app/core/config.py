"""Application configuration loaded from environment variables."""

from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
PROJECT_ROOT = BACKEND_DIR.parent
KNOWLEDGE_BASE_DIR = PROJECT_ROOT / "knowledge_base"
DATA_DIR = BACKEND_DIR / "app" / "data"

load_dotenv(PROJECT_ROOT / ".env")


class Settings:
    APP_NAME: str = "CraveCart 2.0 AI API"
    APP_VERSION: str = "2.0.0"
    MAX_REQUEST_BYTES: int = 16_384

    ALLOWED_ORIGINS: list[str] = [
        o.strip()
        for o in os.environ.get(
            "ALLOWED_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
        ).split(",")
        if o.strip()
    ]

    EMBEDDING_PROVIDER: str = os.environ.get("EMBEDDING_PROVIDER", "local_lsa").strip().lower()
    LLM_PROVIDER: str = os.environ.get("LLM_PROVIDER", "none").strip().lower()
    GEMINI_API_KEY: str = os.environ.get("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL: str = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash").strip()
    OPENAI_API_KEY: str = os.environ.get("OPENAI_API_KEY", "").strip()
    OPENAI_BASE_URL: str = os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1").strip().rstrip("/")
    OPENAI_MODEL: str = os.environ.get("OPENAI_MODEL", "gpt-4o-mini").strip()


settings = Settings()
