import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://kami@localhost:5432/postgres"

    video_formats: list[str] = ["mp4", "mkv", "avi", "mov", "wmv", "flv", "webm"]

    thumbnail_time_offset: int = 5
    thumbnail_cache_dir: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "thumbnails")

    log_level: str = "INFO"
    log_dir: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "logs")
    log_retention_days: int = 7

    app_host: str = "0.0.0.0"
    app_port: int = 8000

    class Config:
        env_prefix = "VS_"
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()