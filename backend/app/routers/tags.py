import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.video import Tag
from app.schemas.video import TagCreate, TagOut, TagUpdate
from app.utils.logger import logger

router = APIRouter(prefix="/api/tags", tags=["tags"])

PRESET_COLORS = [
    "#e74c3c", "#e67e22", "#f1c40f", "#2ecc71", "#1abc9c",
    "#3498db", "#9b59b6", "#e91e63", "#00bcd4", "#ff5722",
    "#795548", "#607d8b", "#8bc34a", "#ff9800", "#3f51b5",
]


@router.get("", response_model=list[TagOut])
async def list_tags(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Tag).order_by(Tag.name))
    tags = result.scalars().all()
    return [TagOut.model_validate(t) for t in tags]


@router.post("", response_model=TagOut, status_code=status.HTTP_201_CREATED)
async def create_tag(
    tag_data: TagCreate,
    db: AsyncSession = Depends(get_db),
):
    existing = await db.execute(select(Tag).where(Tag.name == tag_data.name))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="标签名称已存在")

    color = tag_data.color
    if color is None:
        count_result = await db.execute(
            select(Tag).order_by(Tag.created_at.desc()).limit(1)
        )
        last_tag = count_result.scalar_one_or_none()
        if last_tag and last_tag.color in PRESET_COLORS:
            idx = PRESET_COLORS.index(last_tag.color)
            color = PRESET_COLORS[(idx + 1) % len(PRESET_COLORS)]
        else:
            color = PRESET_COLORS[0]

    tag = Tag(name=tag_data.name, color=color)
    db.add(tag)
    await db.commit()
    await db.refresh(tag)
    logger.info(f"Tag created: {tag.name}")
    return TagOut.model_validate(tag)


@router.put("/{tag_id}", response_model=TagOut)
async def update_tag(
    tag_id: uuid.UUID,
    tag_data: TagUpdate,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Tag).where(Tag.id == tag_id))
    tag = result.scalar_one_or_none()
    if tag is None:
        raise HTTPException(status_code=404, detail="标签不存在")

    if tag_data.name is not None:
        existing = await db.execute(
            select(Tag).where(Tag.name == tag_data.name, Tag.id != tag_id)
        )
        if existing.scalar_one_or_none():
            raise HTTPException(status_code=409, detail="标签名称已存在")
        tag.name = tag_data.name

    if tag_data.color is not None:
        tag.color = tag_data.color

    await db.commit()
    await db.refresh(tag)
    return TagOut.model_validate(tag)


@router.delete("/{tag_id}")
async def delete_tag(
    tag_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Tag).where(Tag.id == tag_id))
    tag = result.scalar_one_or_none()
    if tag is None:
        raise HTTPException(status_code=404, detail="标签不存在")

    await db.delete(tag)
    await db.commit()
    logger.info(f"Tag deleted: {tag.name}")
    return {"message": "标签已删除", "id": str(tag_id)}