import type { FC, MouseEvent } from 'react'
import type { Video } from '../types'
import StarRating from './StarRating'
import { getThumbnailUrl } from '../api'

function formatDuration(seconds: number | null): string {
  if (!seconds) return '--:--'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(1)} GB`
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${bytes} B`
}

interface VideoCardProps {
  video: Video
  onClick: (id: string) => void
  onRatingChange: (id: string, rating: number | null) => void
}

const VideoCard: FC<VideoCardProps> = ({ video, onClick, onRatingChange }) => (
  <div
    className={`video-card ${video.is_missing ? 'lost' : ''}`}
    onClick={() => onClick(video.id)}
  >
    <div className="video-card-thumb">
      <img src={getThumbnailUrl(video.id)} alt="" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
      {video.is_missing && <span className="lost-badge">⚠ 文件丢失</span>}
      <span className="duration">{formatDuration(video.duration)}</span>
    </div>
    <div className="video-card-body">
      <div className="video-card-title" title={video.file_name}>{video.file_name}</div>
      <div className="video-card-meta">
        {video.width && video.height ? <span>{video.width}×{video.height}</span> : <span>未知</span>}
        <span>·</span>
        <span>{formatFileSize(video.file_size)}</span>
      </div>
      <div onClick={(e: MouseEvent) => e.stopPropagation()}>
        <StarRating
          rating={video.rating}
          onChange={(r) => onRatingChange(video.id, r)}
          size="small"
        />
      </div>
      <div className="video-card-tags">
        {video.tags.slice(0, 3).map((tag) => (
          <span key={tag.id} className="video-card-tag" style={{ background: `${tag.color}26`, color: tag.color }}>
            {tag.name}
          </span>
        ))}
      </div>
    </div>
  </div>
)

export default VideoCard