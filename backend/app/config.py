import math
import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

BACKEND_DIR = Path(__file__).resolve().parents[1]


def _positive_int(name: str, default: int) -> int:
    value = os.getenv(name)
    if value is None:
        return default
    try:
        parsed = int(value)
    except ValueError as error:
        raise ValueError(f"{name} must be a positive integer.") from error
    if parsed <= 0:
        raise ValueError(f"{name} must be a positive integer.")
    return parsed


def _positive_float(name: str, default: float) -> float:
    value = os.getenv(name)
    if value is None:
        return default
    try:
        parsed = float(value)
    except ValueError as error:
        raise ValueError(f"{name} must be a positive number.") from error
    if not math.isfinite(parsed) or parsed <= 0:
        raise ValueError(f"{name} must be a positive number.")
    return parsed


def _resolve_resume_path() -> Path:
    configured_path = os.getenv("RESUME_PDF_PATH")
    if configured_path:
        path = Path(configured_path).expanduser()
        if not path.is_absolute():
            path = BACKEND_DIR / path
        return path.resolve()
    return BACKEND_DIR / "Ayush_Jaiswal_Resume_2026.pdf"


@dataclass(frozen=True)
class Settings:
    groq_api_key: str | None
    groq_model: str
    groq_timeout_seconds: float
    resume_pdf_path: Path
    portfolio_context_path: Path
    cors_origins: tuple[str, ...]
    rate_limit_requests: int
    rate_limit_window_seconds: int
    conversation_ttl_seconds: int
    conversation_max_turns: int

    @classmethod
    def from_environment(cls) -> "Settings":
        api_key = os.getenv("GROQ_API_KEY", "").strip() or None
        cors_origins = tuple(
            origin.strip()
            for origin in os.getenv(
                "CORS_ORIGINS",
                "http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173",
            ).split(",")
            if origin.strip()
        )
        return cls(
            groq_api_key=api_key,
            groq_model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"),
            groq_timeout_seconds=_positive_float("GROQ_TIMEOUT_SECONDS", 30.0),
            resume_pdf_path=_resolve_resume_path(),
            portfolio_context_path=BACKEND_DIR / "portfolio_context.json",
            cors_origins=cors_origins,
            rate_limit_requests=_positive_int("RATE_LIMIT_REQUESTS", 30),
            rate_limit_window_seconds=_positive_int(
                "RATE_LIMIT_WINDOW_SECONDS",
                60,
            ),
            conversation_ttl_seconds=_positive_int(
                "CONVERSATION_TTL_SECONDS",
                1800,
            ),
            conversation_max_turns=_positive_int(
                "CONVERSATION_MAX_TURNS",
                6,
            ),
        )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings.from_environment()


def get_resume_path() -> Path:
    return get_settings().resume_pdf_path
