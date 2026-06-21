import asyncio
import subprocess
from pathlib import Path

from app.config import settings
from app.utils.logger import logger


async def generate_thumbnail(
    video_path: str, video_id: str, offset: int | None = None
) -> Path | None:
    if offset is None:
        offset = settings.thumbnail_time_offset

    cache_dir = Path(settings.thumbnail_cache_dir)
    cache_dir.mkdir(parents=True, exist_ok=True)

    thumbnail_path = cache_dir / f"{video_id}.jpg"

    if thumbnail_path.exists():
        return thumbnail_path

    try:
        result = await asyncio.to_thread(
            subprocess.run,
            [
                "ffprobe",
                "-v", "quiet",
                "-print_format", "json",
                "-show_format",
                video_path,
            ],
            capture_output=True,
            text=True,
            timeout=10,
        )
        import json
        duration = float(json.loads(result.stdout).get("format", {}).get("duration", 0))
        if duration < offset:
            offset = int(duration / 2)
    except Exception:
        offset = settings.thumbnail_time_offset

    try:
        await asyncio.to_thread(
            subprocess.run,
            [
                "ffmpeg",
                "-ss", str(offset),
                "-i", video_path,
                "-vframes", "1",
                "-q:v", "2",
                "-y",
                str(thumbnail_path),
            ],
            capture_output=True,
            timeout=30,
            check=True,
        )
        logger.info(f"Thumbnail generated: {thumbnail_path}")
        return thumbnail_path
    except subprocess.CalledProcessError as e:
        logger.warning(f"Thumbnail generation failed for {video_path}: {e.stderr}")
        return None
    except FileNotFoundError:
        logger.error("ffmpeg not found, cannot generate thumbnail")
        return None
    except Exception as e:
        logger.warning(f"Thumbnail generation error for {video_path}: {e}")
        return None