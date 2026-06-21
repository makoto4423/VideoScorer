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

interface VideoTableProps {
  videos: Video[]
  onVideoClick: (id: string) => void
  onRatingChange: (id: string, rating: number | null) => void
}

const VideoTable: FC<VideoTableProps> = ({ videos, onVideoClick, onRatingChange }) => (
  <table className="video-table">
    <thead>
      <tr>
        <th style={{ width: 96 }}>缩略图</th>
        <th>文件名</th>
        <th>时长</th>
        <th>分辨率</th>
        <th>大小</th>
        <th>评分</th>
        <th>标签</th>
        <th style={{ width: 80 }}>操作</th>
      </tr>
    </thead>
    <tbody>
      {videos.map((v) => (
        <tr key={v.id} style={v.is_missing ? { opacity: 0.5 } : undefined} onClick={() => onVideoClick(v.id)}>
          <td>
            <div className="thumb-cell">
              <img src={getThumbnailUrl(v.id)} alt="" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
            </div>
          </td>
          <td className="name-cell">
            {v.file_name}
            {v.is_missing && <span style={{ color: '#ef4444', fontSize: 11, marginLeft: 8 }}>⚠ 文件丢失</span>}
          </td>
          <td>{formatDuration(v.duration)}</td>
          <td>{v.width && v.height ? `${v.width}×${v.height}` : <span className="text-muted">未知</span>}</td>
          <td>{formatFileSize(v.file_size)}</td>
          <td>
            <div className="rating-cell" onClick={(e: MouseEvent) => e.stopPropagation()}>
              <StarRating rating={v.rating} onChange={(r) => onRatingChange(v.id, r)} size="small" />
            </div>
          </td>
          <td onClick={(e: MouseEvent) => e.stopPropagation()}>
            {v.tags.slice(0, 2).map((tag) => (
              <span key={tag.id} className="video-card-tag" style={{ background: `${tag.color}26`, color: tag.color }}>
                {tag.name}
              </span>
            ))}
          </td>
          <td className="actions-cell">
            <button className="btn btn-ghost btn-sm" onClick={(e: MouseEvent) => e.stopPropagation()}>⋮</button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
)

export default VideoTable