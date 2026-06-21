import { useState, useEffect, useCallback, type FC } from 'react'
import type { Video, Tag } from '../types'
import { fetchVideo, fetchTags, deleteVideo, updateRating, addVideoTags, removeVideoTag } from '../api'
import VideoPlayer from '../components/VideoPlayer'
import StarRating from '../components/StarRating'
import TagSelector from '../components/TagSelector'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorState from '../components/ErrorState'
import { useToast } from '../components/Toast'

function formatDuration(s: number | null): string {
  if (!s) return '未知'
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  return `${m}:${String(sec).padStart(2, '0')}`
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(2)} GB`
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${bytes} B`
}

function formatBitRate(bps: number | null): string {
  if (!bps) return '未知'
  if (bps >= 1000000) return `${(bps / 1000000).toFixed(1)} Mbps`
  if (bps >= 1000) return `${(bps / 1000).toFixed(0)} Kbps`
  return `${bps} bps`
}

function formatDate(d: string): string {
  return new Date(d).toLocaleDateString('zh-CN')
}

interface DetailPageProps {
  videoId: string
  onBack: () => void
}

const DetailPage: FC<DetailPageProps> = ({ videoId, onBack }) => {
  const [video, setVideo] = useState<Video | null>(null)
  const [allTags, setAllTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { showToast } = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [v, t] = await Promise.all([fetchVideo(videoId), fetchTags()])
      setVideo(v)
      setAllTags(t)
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }, [videoId])

  useEffect(() => { load() }, [load])

  const handleRating = async (r: number | null) => {
    try {
      const updated = await updateRating(videoId, r)
      setVideo(updated)
      showToast('评分已更新', 'success')
    } catch { showToast('评分更新失败', 'error') }
  }

  const handleAddTag = async (tagId: string) => {
    try {
      const updated = await addVideoTags(videoId, [tagId])
      setVideo(updated)
      showToast('标签已添加', 'success')
    } catch { showToast('添加标签失败', 'error') }
  }

  const handleRemoveTag = async (tagId: string) => {
    try {
      const updated = await removeVideoTag(videoId, tagId)
      setVideo(updated)
      showToast('标签已移除', 'info')
    } catch { showToast('移除标签失败', 'error') }
  }

  const handleDelete = async () => {
    if (!confirm('确定要从库中移除该视频吗？（不会删除原始文件）')) return
    try {
      await deleteVideo(videoId)
      showToast('视频已移除', 'info')
      onBack()
    } catch { showToast('移除失败', 'error') }
  }

  if (loading) return <LoadingSkeleton type="detail" />
  if (error) return <ErrorState title="加载失败" description={error} onRetry={load} />
  if (!video) return null

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← 返回视频库</button>
      </div>
      <div className="detail-container">
        <div className="detail-player">
          <VideoPlayer videoId={videoId} video={video} />
        </div>
        <div className="detail-sidebar">
          <div className="detail-section">
            <div className="detail-filename">{video.file_name}</div>
            <div className="detail-filepath">{video.file_path}</div>
            <StarRating rating={video.rating} onChange={handleRating} size="large" />
          </div>

          <div className="detail-section">
            <div className="detail-section-title">📋 视频元数据</div>
            <div className="detail-meta-grid">
              <div className="detail-meta-item">
                <div className="detail-meta-label">时长</div>
                <div className="detail-meta-value">{formatDuration(video.duration)}</div>
              </div>
              <div className="detail-meta-item">
                <div className="detail-meta-label">文件大小</div>
                <div className="detail-meta-value">{formatFileSize(video.file_size)}</div>
              </div>
              <div className="detail-meta-item">
                <div className="detail-meta-label">分辨率</div>
                <div className="detail-meta-value">{video.width && video.height ? `${video.width} × ${video.height}` : <span className="detail-meta-value unknown">未知</span>}</div>
              </div>
              <div className="detail-meta-item">
                <div className="detail-meta-label">帧率</div>
                <div className="detail-meta-value">{video.frame_rate ? `${video.frame_rate} fps` : <span className="detail-meta-value unknown">未知</span>}</div>
              </div>
              <div className="detail-meta-item">
                <div className="detail-meta-label">视频编码</div>
                <div className="detail-meta-value">{video.video_codec || <span className="detail-meta-value unknown">未知</span>}</div>
              </div>
              <div className="detail-meta-item">
                <div className="detail-meta-label">音频编码</div>
                <div className="detail-meta-value">{video.audio_codec || <span className="detail-meta-value unknown">未知</span>}</div>
              </div>
              <div className="detail-meta-item">
                <div className="detail-meta-label">比特率</div>
                <div className="detail-meta-value">{formatBitRate(video.bit_rate)}</div>
              </div>
              <div className="detail-meta-item">
                <div className="detail-meta-label">导入时间</div>
                <div className="detail-meta-value">{formatDate(video.created_at)}</div>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">🏷️ 标签</div>
            <TagSelector allTags={allTags} selectedTags={video.tags} onAddTag={handleAddTag} onRemoveTag={handleRemoveTag} />
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary flex-1" onClick={handleDelete}>🗑 从库中移除</button>
            <button className="btn btn-primary flex-1" onClick={() => { navigator.clipboard.writeText(video.file_path); showToast('路径已复制', 'info') }}>📋 复制路径</button>
          </div>
        </div>
      </div>
    </>
  )
}

export default DetailPage