from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.video import Tag, Video
from app.schemas.video import StatsOut

router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("", response_model=StatsOut)
async def get_stats(db: AsyncSession = Depends(get_db)):
    total_result = await db.execute(select(func.count(Video.id)))
    total_videos = total_result.scalar() or 0

    rated_result = await db.execute(
        select(func.count(Video.id)).where(Video.rating.isnot(None))
    )
    rated_count = rated_result.scalar() or 0

    avg_result = await db.execute(
        select(func.avg(Video.rating)).where(Video.rating.isnot(None))
    )
    avg_rating = avg_result.scalar()

    tags_result = await db.execute(select(func.count(Tag.id)))
    total_tags = tags_result.scalar() or 0

    return StatsOut(
        total_videos=total_videos,
        rated_count=rated_count,
        total_tags=total_tags,
        average_rating=round(float(avg_rating), 2) if avg_rating else None,
    )