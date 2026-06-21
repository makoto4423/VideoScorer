import uuid
from datetime import datetime

from pydantic import BaseModel, Field


class TagOut(BaseModel):
    id: uuid.UUID
    name: str
    color: str
    created_at: datetime

    model_config = {"from_attributes": True}


class TagCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    color: str | None = Field(default=None, pattern=r"^#[0-9a-fA-F]{6}$")


class TagUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    color: str | None = Field(default=None, pattern=r"^#[0-9a-fA-F]{6}$")


class VideoOut(BaseModel):
    id: uuid.UUID
    file_path: str
    file_name: str
    file_size: int
    duration: float | None
    width: int | None
    height: int | None
    video_codec: str | None
    audio_codec: str | None
    frame_rate: float | None
    bit_rate: int | None
    rating: int | None
    thumbnail_path: str | None
    is_missing: bool
    tags: list[TagOut] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class VideoListOut(BaseModel):
    total: int
    page: int
    page_size: int
    items: list[VideoOut]


class ScanRequest(BaseModel):
    folder_path: str = Field(..., min_length=1)


class ScanProgress(BaseModel):
    scanned: int
    total: int
    current_file: str | None = None
    finished: bool = False


class RatingUpdate(BaseModel):
    rating: int | None = Field(default=None, ge=1, le=5)


class VideoTagUpdate(BaseModel):
    tag_ids: list[uuid.UUID]


class StatsOut(BaseModel):
    total_videos: int
    rated_count: int
    total_tags: int
    average_rating: float | None


class ConfigOut(BaseModel):
    video_formats: list[str]
    thumbnail_time_offset: int
    thumbnail_cache_dir: str
    log_level: str


class ConfigUpdate(BaseModel):
    video_formats: list[str] | None = None
    thumbnail_time_offset: int | None = Field(default=None, ge=1, le=60)
    thumbnail_cache_dir: str | None = None
    log_level: str | None = None


class HealthOut(BaseModel):
    status: str
    ffmpeg_available: bool
    ffprobe_available: bool
    database_connected: bool