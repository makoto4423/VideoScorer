import { useRef, useState, useEffect, useCallback, type FC, type KeyboardEvent } from 'react'
import type { Video } from '../types'
import { getStreamUrl } from '../api'

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

interface VideoPlayerProps {
  videoId: string
  video: Video
}

const VideoPlayer: FC<VideoPlayerProps> = ({ videoId, video: _video }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [started, setStarted] = useState(false)

  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) { v.play(); setPlaying(true); setStarted(true) }
    else { v.pause(); setPlaying(false) }
  }, [])

  const seek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current
    if (!v) return
    const rect = e.currentTarget.getBoundingClientRect()
    const pct = (e.clientX - rect.left) / rect.width
    v.currentTime = pct * duration
  }, [duration])

  const toggleFullscreen = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (document.fullscreenElement) document.exitFullscreen()
    else v.requestFullscreen()
  }, [])

  const toggleMute = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }, [])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const onTime = () => setCurrentTime(v.currentTime)
    const onDur = () => setDuration(v.duration)
    const onEnd = () => setPlaying(false)
    v.addEventListener('timeupdate', onTime)
    v.addEventListener('loadedmetadata', onDur)
    v.addEventListener('ended', onEnd)
    return () => {
      v.removeEventListener('timeupdate', onTime)
      v.removeEventListener('loadedmetadata', onDur)
      v.removeEventListener('ended', onEnd)
    }
  }, [])

  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => {
      const v = videoRef.current
      if (!v) return
      switch (e.key) {
        case ' ': e.preventDefault(); togglePlay(); break
        case 'ArrowLeft': v.currentTime = Math.max(0, v.currentTime - 5); break
        case 'ArrowRight': v.currentTime = Math.min(v.duration, v.currentTime + 5); break
        case 'ArrowUp': v.volume = Math.min(1, v.volume + 0.1); setVolume(v.volume); break
        case 'ArrowDown': v.volume = Math.max(0, v.volume - 0.1); setVolume(v.volume); break
        case 'f': case 'F': toggleFullscreen(); break
        case 'm': case 'M': toggleMute(); break
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [togglePlay, toggleFullscreen, toggleMute])

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <>
      <div className="detail-player-box" onClick={togglePlay}>
        {!started ? (
          <div className="detail-player-placeholder">
            <div className="play-btn">▶</div>
            <span style={{ fontSize: 14 }}>点击播放视频</span>
          </div>
        ) : (
          <video
            ref={videoRef}
            src={getStreamUrl(videoId)}
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
        )}
      </div>
      <div className="detail-player-controls">
        <button className="ctrl-btn" onClick={togglePlay}>{playing ? '⏸' : '▶'}</button>
        <span className="time">{formatTime(currentTime)}</span>
        <div className="progress-bar" onClick={seek}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="time">{formatTime(duration)}</span>
        <button className="ctrl-btn" onClick={toggleMute}>{muted ? '🔇' : '🔊'}</button>
        <button className="ctrl-btn" onClick={toggleFullscreen}>⛶</button>
      </div>
      <div className="text-sm text-muted mt-2" style={{ padding: '0 4px' }}>
        快捷键：空格 播放/暂停 · ←→ 快退/快进5秒 · ↑↓ 音量 · F 全屏 · M 静音
      </div>
    </>
  )
}

export default VideoPlayer