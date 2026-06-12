from pydantic_settings import BaseSettings, SettingsConfigDict

PLACEHOLDER_KEYS = {"", "sk-...", "sk-ant-...", "your-key-here"}


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    openai_api_key: str | None = None
    anthropic_api_key: str | None = None
    gemini_api_key: str | None = None
    openai_model: str = "gpt-4o"
    anthropic_model: str = "claude-sonnet-4-20250514"
    gemini_model: str = "gemini-2.5-flash"
    # auto | gemini | openai | anthropic
    ai_provider: str = "auto"
    host: str = "127.0.0.1"
    port: int = 8788


settings = Settings()


def _key_valid(key: str | None) -> bool:
    if not key:
        return False
    return key.strip() not in PLACEHOLDER_KEYS


def ai_is_configured() -> bool:
    return get_active_provider() is not None


def get_active_provider() -> str | None:
    preferred = (settings.ai_provider or "auto").strip().lower()
    order: list[str]
    if preferred == "auto":
        order = ["gemini", "openai", "anthropic"]
    else:
        order = [preferred]

    keys = {
        "gemini": settings.gemini_api_key,
        "openai": settings.openai_api_key,
        "anthropic": settings.anthropic_api_key,
    }
    for name in order:
        if _key_valid(keys.get(name)):
            return name
    return None
