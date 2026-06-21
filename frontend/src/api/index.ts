import type {
  ConfigOut,
  HealthOut,
  ScanProgress,
  StatsOut,
  Tag,
  Video,
  VideoListOut,
} from '../types'

const BASE = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

export async function fetchVideos(params: {
  page?: number
  page_size?: number
  min_rating?: number
  tag_ids?: string
  keyword?: string
  sort_by?: string
  sort_order?: string
}): Promise<VideoListOut> {
  const sp = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') sp.set(k, String(v))
  })
  return request<VideoListOut>(`/videos?${sp.toString()}`)
}

export async function fetchVideo(id: string): Promise<Video> {
  return request<Video>(`/videos/${id}`)
}

export async function deleteVideo(id: string): Promise<void> {
  await request(`/videos/${id}`, { method: 'DELETE' })
}

export async function scanVideos(folderPath: string): Promise<{ imported: number; skipped: number; total: number; scan_id: string }> {
  return request('/videos/scan', {
    method: 'POST',
    body: JSON.stringify({ folder_path: folderPath }),
  })
}

export async function getScanProgress(scanId: string): Promise<ScanProgress> {
  return request<ScanProgress>(`/videos/scan/${scanId}/progress`)
}

export async function updateRating(id: string, rating: number | null): Promise<Video> {
  return request<Video>(`/videos/${id}/rating`, {
    method: 'PUT',
    body: JSON.stringify({ rating }),
  })
}

export async function addVideoTags(id: string, tagIds: string[]): Promise<Video> {
  return request<Video>(`/videos/${id}/tags`, {
    method: 'POST',
    body: JSON.stringify({ tag_ids: tagIds }),
  })
}

export async function removeVideoTag(videoId: string, tagId: string): Promise<Video> {
  return request<Video>(`/videos/${videoId}/tags/${tagId}`, { method: 'DELETE' })
}

export async function fetchTags(): Promise<Tag[]> {
  return request<Tag[]>('/tags')
}

export async function createTag(name: string, color?: string): Promise<Tag> {
  return request<Tag>('/tags', {
    method: 'POST',
    body: JSON.stringify({ name, color }),
  })
}

export async function updateTag(id: string, data: { name?: string; color?: string }): Promise<Tag> {
  return request<Tag>(`/tags/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function deleteTag(id: string): Promise<void> {
  await request(`/tags/${id}`, { method: 'DELETE' })
}

export async function fetchStats(): Promise<StatsOut> {
  return request<StatsOut>('/stats')
}

export async function fetchConfig(): Promise<ConfigOut> {
  return request<ConfigOut>('/config')
}

export async function updateConfig(data: Partial<ConfigOut>): Promise<ConfigOut> {
  return request<ConfigOut>('/config', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function fetchHealth(): Promise<HealthOut> {
  return request<HealthOut>('/health')
}

export async function checkFiles(): Promise<{ missing: number; recovered: number }> {
  return request('/videos/check-files')
}

export function getStreamUrl(id: string): string {
  return `${BASE}/videos/${id}/stream`
}

export function getThumbnailUrl(id: string): string {
  return `${BASE}/videos/${id}/thumbnail`
}