export interface Tag {
  id: string
  name: string
  color: string
  created_at: string
}

export interface Video {
  id: string
  file_path: string
  file_name: string
  file_size: number
  duration: number | null
  width: number | null
  height: number | null
  video_codec: string | null
  audio_codec: string | null
  frame_rate: number | null
  bit_rate: number | null
  rating: number | null
  thumbnail_path: string | null
  is_missing: boolean
  tags: Tag[]
  created_at: string
  updated_at: string
}

export interface VideoListOut {
  total: number
  page: number
  page_size: number
  items: Video[]
}

export interface StatsOut {
  total_videos: number
  rated_count: number
  total_tags: number
  average_rating: number | null
}

export interface ConfigOut {
  video_formats: string[]
  thumbnail_time_offset: number
  thumbnail_cache_dir: string
  log_level: string
}

export interface HealthOut {
  status: string
  ffmpeg_available: boolean
  ffprobe_available: boolean
  database_connected: boolean
}

export interface ScanRequest {
  folder_path: string
}

export interface ScanProgress {
  scanned: number
  total: number
  current_file: string | null
  finished: boolean
}

export interface RatingUpdate {
  rating: number | null
}

export interface VideoTagUpdate {
  tag_ids: string[]
}

export type PageType = 'home' | 'detail' | 'tags' | 'settings' | 'loading' | 'empty' | 'error' | 'noresults'

export type ViewMode = 'grid' | 'list'