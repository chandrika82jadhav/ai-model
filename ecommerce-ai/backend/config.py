import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(ENV_PATH)


@dataclass(frozen=True)
class Settings:
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite")
    max_output_tokens: int = int(os.getenv("MAX_OUTPUT_TOKENS", "300"))
    max_message_length: int = int(os.getenv("MAX_MESSAGE_LENGTH", "1000"))
    requests_per_minute: int = int(os.getenv("AI_REQUESTS_PER_MINUTE", "10"))
    requests_per_day: int = int(os.getenv("AI_REQUESTS_PER_DAY", "100"))
    gemini_timeout: int = int(os.getenv("GEMINI_TIMEOUT", "30"))
    frontend_origin: str = os.getenv("FRONTEND_ORIGIN", "http://127.0.0.1:5500")


settings = Settings()
