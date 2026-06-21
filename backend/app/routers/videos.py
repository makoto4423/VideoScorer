import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models.video import Tag, Video, VideoTag
from app.schemas.video import (
    RatingUpdate,
    ScanProgress,
    ScanRequest,
    VideoListOut,
    VideoOut,
    VideoTagUpdate,
)
from app.services.metadata import check_ffprobe_available
from app.services.scanner import get_scan_progress, scan_folder
from app.services.thumbnail import generate_thumbnail
from app.utils.logger import logger

router = APIRouter(prefix="/api/videos", tags=["videos"])


@router.post("/scan", response_model=dict)
async def scan_videos(
    request: ScanRequest,
    db: AsyncSession = Depends(get_db),
):
    if not check_ffprobe_available():
        logger.warning("Scan requested but ffprobe not available")
        return {"error": "需要 ffmpeg 支持", "scan_id": str(uuid.uuid4())}

    result = await scan_folder(request.folder_path, db)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result


@router.get("/scan/{scan_id}/progress", response_model=ScanProgress)
async def scan_progress(scan_id: str):
    progress = get_scan_progress(scan_id)
    if progress is None:
        return ScanProgress(scanned=0, total=0, finished=True)
    return ScanProgress(**progress)


@router.get("", response_model=VideoListOut)
async def list_videos(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    min_rating: int | None = Query(default=None, ge=1, le=5),
    tag_ids: str | None = Query(default=None),
    keyword: str | None = Query(default=None),
    sort_by: str = Query(default="created_at", pattern=r"^(created_at|rating|duration|file_size|file_name)$"),
    sort_order: str = Query(default="desc", pattern=r"^(asc|desc)$"),
    db: AsyncSession = Depends(get_db),
):
    base_query = select(Video)

    if min_rating is not None:
        base_query = base_query.where(Video.rating >= min_rating)

    if tag_ids:
        tag_id_list = [uuid.UUID(tid) for tid in tag_ids.split(",")]
        base_query = (
            base_query
            .join(Video.tags)
            .where(Video.tags.any(Tag.id.in_(tag_id_list)))
        )

    if keyword:
        base_query = base_query.where(Video.file_name.ilike(f"%{keyword}%"))

    count_subq = base_query.with_only_columns(Video.id).subquery()
    count_query = select(func.count()).select_from(count_subq)
    total = (await db.execute(count_query)).scalar() or 0

    sort_column = getattr(Video, sort_by, Video.created_at)
    if sort_by == "rating":
        sort_column = case((Video.rating.is_(None), 0), else_=Video.rating)
    if sort_order == "desc":
        sort_column = sort_column.desc()
    else:
        sort_column = sort_column.asc()

    data_query = (
        base_query
        .order_by(sort_column)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )

    result = await db.execute(data_query)
    videos = result.unique().scalars().all()

    return VideoListOut(
        total=total,
        page=page,
        page_size=page_size,
        items=[VideoOut.model_validate(v) for v in videos],
    )


@router.get("/check-files", response_model=dict)
async def check_files(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Video))
    videos = result.scalars().all()

    missing_count = 0
    recovered_count = 0
    for video in videos:
        exists = Path(video.file_path).exists()
        if not exists and not video.is_missing:
            video.is_missing = True
            missing_count += 1
        elif exists and video.is_missing:
            video.is_missing = False
            recovered_count += 1

    await db.commit()
    logger.info(f"File check: {missing_count} missing, {recovered_count} recovered")
    return {"missing": missing_count, "recovered": recovered_count}


@router.get("/{video_id}", response_model=VideoOut)
async def get_video(
    video_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Video).where(Video.id == video_id))
    video = result.scalar_one_or_none()
    if video is None:
        raise HTTPException(status_code=404, detail="视频不存在")
    return VideoOut.model_validate(video)


@router.delete("/{video_id}")
async def delete_video(
    video_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Video).where(Video.id == video_id))
    video = result.scalar_one_or_none()
    if video is None:
        raise HTTPException(status_code=404, detail="视频不存在")
    await db.delete(video)
    await db.commit()
    logger.info(f"Video removed: {video.file_name}")
    return {"message": "视频已移除", "id": str(video_id)}


@router.put("/{video_id}/rating", response_model=VideoOut)
async def update_rating(
    video_id: uuid.UUID,
    rating_update: RatingUpdate,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Video).where(Video.id == video_id))
    video = result.scalar_one_or_none()
    if video is None:
        raise HTTPException(status_code=404, detail="视频不存在")

    video.rating = rating_update.rating
    if rating_update.rating is None:
        video.rating = None
    await db.commit()
    await db.refresh(video)
    return VideoOut.model_validate(video)


@router.post("/{video_id}/tags", response_model=VideoOut)
async def add_video_tags(
    video_id: uuid.UUID,
    tag_update: VideoTagUpdate,
    db: AsyncSession = Depends(get_db),
):
    from app.models.video import Tag

    result = await db.execute(select(Video).where(Video.id == video_id))
    video = result.scalar_one_or_none()
    if video is None:
        raise HTTPException(status_code=404, detail="视频不存在")

    for tid in tag_update.tag_ids:
        tag_result = await db.execute(select(Tag).where(Tag.id == tid))
        tag = tag_result.scalar_one_or_none()
        if tag and tag not in video.tags:
            video.tags.append(tag)

    await db.commit()
    await db.refresh(video)
    return VideoOut.model_validate(video)


@router.delete("/{video_id}/tags/{tag_id}", response_model=VideoOut)
async def remove_video_tag(
    video_id: uuid.UUID,
    tag_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    from app.models.video import Tag

    result = await db.execute(select(Video).where(Video.id == video_id))
    video = result.scalar_one_or_none()
    if video is None:
        raise HTTPException(status_code=404, detail="视频不存在")

    tag_result = await db.execute(select(Tag).where(Tag.id == tag_id))
    tag = tag_result.scalar_one_or_none()
    if tag and tag in video.tags:
        video.tags.remove(tag)

    await db.commit()
    await db.refresh(video)
    return VideoOut.model_validate(video)


@router.get("/{video_id}/stream")
async def stream_video(
    video_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Video).where(Video.id == video_id))
    video = result.scalar_one_or_none()
    if video is None:
        raise HTTPException(status_code=404, detail="视频不存在")

    video_path = Path(video.file_path)
    if not video_path.exists():
        raise HTTPException(status_code=404, detail="视频文件不存在")

    file_size = video_path.stat().st_size

    def iterfile():
        CHUNK_SIZE = 1024 * 1024
        with open(video_path, "rb") as f:
            while chunk := f.read(CHUNK_SIZE):
                yield chunk

    ext = video_path.suffix.lower()
    media_type_map = {
        ".mp4": "video/mp4",
        ".mkv": "video/x-matroska",
        ".avi": "video/x-msvideo",
        ".mov": "video/quicktime",
        ".wmv": "video/x-ms-wmv",
        ".flv": "video/x-flv",
        ".webm": "video/webm",
    }
    media_type = media_type_map.get(ext, "application/octet-stream")

    return StreamingResponse(
        iterfile(),
        media_type=media_type,
        headers={
            "Content-Disposition": f'inline; filename="{video.file_name}"',
            "Content-Length": str(file_size),
            "Accept-Ranges": "bytes",
        },
    )


@router.get("/{video_id}/thumbnail")
async def get_thumbnail(
    video_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    from fastapi.responses import FileResponse

    result = await db.execute(select(Video).where(Video.id == video_id))
    video = result.scalar_one_or_none()
    if video is None:
        raise HTTPException(status_code=404, detail="视频不存在")

    thumb_path = await generate_thumbnail(video.file_path, str(video_id))
    if thumb_path and thumb_path.exists():
        return FileResponse(thumb_path, media_type="image/jpeg")

    placeholder = Path(settings.thumbnail_cache_dir) / "placeholder.svg"
    if not placeholder.exists():
        placeholder.parent.mkdir(parents=True, exist_ok=True)
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" '
            'fill="#1a1a2e"><rect width="320" height="180"/><text x="160" y="90" '
            'text-anchor="middle" fill="#666" font-size="14">No Thumbnail</text></svg>'
        )
        placeholder.write_text(svg)

    return FileResponse(placeholder, media_type="image/svg+xml")