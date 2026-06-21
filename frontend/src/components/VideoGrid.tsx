import type { FC } from 'react'
import type { Video } from '../types'
import VideoCard from './VideoCard'

interface VideoGridProps {
  videos: Video[]
  onVideoClick: (id: string) => void
  onRatingChange: (id: string, rating: number | null) => void
}

const VideoGrid: FC<VideoGridProps> = ({ videos, onVideoClick, onRatingChange }) => (
  <div className="video-grid">
    {videos.map((v) => (
      <VideoCard key={v.id} video={v} onClick={onVideoClick} onRatingChange={onRatingChange} />
    ))}
  </div>
)

export default VideoGrid