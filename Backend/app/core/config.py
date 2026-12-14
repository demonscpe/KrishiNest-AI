from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_env: Literal["development", "test", "staging", "production"] = "development"
    app_name: str = "KrishiNest AI API"
    api_prefix: str = "/api/v1"
    log_level: str = "INFO"
    cors_origins: str = ""
    rate_limit_per_minute: int = Field(default=120, ge=1, le=10000)
    max_upload_size_bytes: int = Field(default=10 * 1024 * 1024, ge=1)

    firebase_project_id: str | None = None
    firebase_web_api_key: str | None = None
    google_application_credentials: str | None = None
    firestore_emulator_host: str | None = None
    firebase_auth_emulator_host: str | None = None
    allow_production_writes: bool = False

    openrouter_api_key: str | None = None
    openrouter_chat_model: str = "google/gemini-3-flash-preview"
    openrouter_vision_model: str = "google/gemini-3-flash-preview"
    openrouter_speech_model: str = "fish-audio/s3-pro:free"

    supabase_url: str | None = None
    supabase_service_role_key: str | None = None
    supabase_secret_key: str | None = None

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def firebase_configured(self) -> bool:
        if self.google_application_credentials:
            return Path(self.google_application_credentials).expanduser().is_file()
        return bool(self.firebase_project_id)

    @property
    def supabase_configured(self) -> bool:
        return bool(self.supabase_url and self.supabase_admin_key)

    @property
    def supabase_admin_key(self) -> str | None:
        return self.supabase_secret_key or self.supabase_service_role_key


@lru_cache
def get_settings() -> Settings:
    return Settings()
