from fastapi import APIRouter, Depends

from app.config import settings
from app.database import check_db_connection
from app.schemas.video import ConfigOut, ConfigUpdate, HealthOut
from app.services.metadata import check_ffmpeg_available, check_ffprobe_available

router = APIRouter(prefix="/api", tags=["system"])


@router.get("/health", response_model=HealthOut)
async def health_check():
    db_connected = await check_db_connection()
    return HealthOut(
        status="ok" if db_connected else "degraded",
        ffmpeg_available=check_ffmpeg_available(),
        ffprobe_available=check_ffprobe_available(),
        database_connected=db_connected,
    )


@router.get("/config", response_model=ConfigOut)
async def get_config():
    return ConfigOut(
        video_formats=settings.video_formats,
        thumbnail_time_offset=settings.thumbnail_time_offset,
        thumbnail_cache_dir=settings.thumbnail_cache_dir,
        log_level=settings.log_level,
    )


@router.put("/config", response_model=ConfigOut)
async def update_config(config_update: ConfigUpdate):
    if config_update.video_formats is not None:
        settings.video_formats = config_update.video_formats
    if config_update.thumbnail_time_offset is not None:
        settings.thumbnail_time_offset = config_update.thumbnail_time_offset
    if config_update.thumbnail_cache_dir is not None:
        settings.thumbnail_cache_dir = config_update.thumbnail_cache_dir
    if config_update.log_level is not None:
        settings.log_level = config_update.log_level

    return ConfigOut(
        video_formats=settings.video_formats,
        thumbnail_time_offset=settings.thumbnail_time_offset,
        thumbnail_cache_dir=settings.thumbnail_cache_dir,
        log_level=settings.log_level,
    )