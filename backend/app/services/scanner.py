import asyncio
import uuid
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.video import Video
from app.services.metadata import extract_metadata, is_video_file
from app.utils.logger import logger


_scan_progress: dict[str, dict] = {}


def get_scan_progress(scan_id: str) -> dict | None:
    return _scan_progress.get(scan_id)


async def scan_folder(
    folder_path: str,
    db: AsyncSession,
    scan_id: str | None = None,
) -> dict:
    if scan_id is None:
        scan_id = str(uuid.uuid4())

    folder = Path(folder_path).resolve()
    if not folder.exists():
        return {"error": "文件夹不存在，请检查路径", "scan_id": scan_id}
    if not folder.is_dir():
        return {"error": "路径不是文件夹", "scan_id": scan_id}

    video_files = []
    for fmt in settings.video_formats:
        video_files.extend(folder.rglob(f"*.{fmt}"))
    video_files = sorted(set(video_files), key=lambda p: p.name)

    if not video_files:
        return {"imported": 0, "skipped": 0, "total": 0, "scan_id": scan_id}

    _scan_progress[scan_id] = {
        "scanned": 0,
        "total": len(video_files),
        "current_file": None,
        "finished": False,
    }

    imported = 0
    skipped = 0

    for i, file_path in enumerate(video_files):
        _scan_progress[scan_id]["scanned"] = i
        _scan_progress[scan_id]["current_file"] = file_path.name

        existing = await db.execute(
            select(Video).where(Video.file_path == str(file_path))
        )
        if existing.scalar_one_or_none():
            skipped += 1
            continue

        metadata = await asyncio.to_thread(extract_metadata, file_path)

        video = Video(
            file_path=str(file_path),
            file_name=metadata["file_name"],
            file_size=metadata["file_size"],
            duration=metadata["duration"],
            width=metadata["width"],
            height=metadata["height"],
            video_codec=metadata["video_codec"],
            audio_codec=metadata["audio_codec"],
            frame_rate=metadata["frame_rate"],
            bit_rate=metadata["bit_rate"],
        )
        db.add(video)
        imported += 1

        await asyncio.sleep(0)

    await db.commit()

    _scan_progress[scan_id] = {
        "scanned": len(video_files),
        "total": len(video_files),
        "current_file": None,
        "finished": True,
    }

    logger.info(
        f"Scan completed: {imported} imported, {skipped} skipped, "
        f"{len(video_files)} total"
    )
    return {
        "imported": imported,
        "skipped": skipped,
        "total": len(video_files),
        "scan_id": scan_id,
    }