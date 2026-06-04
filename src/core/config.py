from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite:///./data/debates.db"
    mock_llm: bool = True
    app_env: str = "development"
    summary_threshold: int = 10

    yandex_api_key: str = ""
    yandex_folder_id: str = ""
    yandex_base_url: str = "https://ai.api.cloud.yandex.net/v1"

    char_model: str = "yandexgpt-5-pro/latest"
    char_fallback_model: str = "yandexgpt-lite/latest"
    arbitrator_model: str = "yandexgpt-5-lite/latest"
    arbitrator_fallback_model: str = "yandexgpt-5-lite/latest"
    summarizer_model: str = "yandexgpt-5-lite/latest"
    summarizer_fallback_model: str = "yandexgpt-5-lite/latest"

    char_temperature: float = 0.7
    arbitrator_temperature: float = 0.1
    summarizer_temperature: float = 0.3

    char_max_tokens: int = 800
    arbitrator_max_tokens: int = 400
    summarizer_max_tokens: int = 500

    reasoning_effort: str = "none"

    jwt_secret: str = "change-me-in-production"
    jwt_access_expire_minutes: int = 30

    model_config = {"env_file": ".env"}


settings = Settings()
