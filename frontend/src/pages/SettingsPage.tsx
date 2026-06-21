import { useState, useEffect, useCallback, type FC } from 'react'
import type { ConfigOut, HealthOut } from '../types'
import { fetchConfig, updateConfig, fetchHealth } from '../api'
import { useToast } from '../components/Toast'
import ErrorState from '../components/ErrorState'
import LoadingSkeleton from '../components/LoadingSkeleton'

const SettingsPage: FC = () => {
  const [config, setConfig] = useState<ConfigOut | null>(null)
  const [health, setHealth] = useState<HealthOut | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [thumbOffset, setThumbOffset] = useState(5)
  const [logLevel, setLogLevel] = useState('INFO')
  const { showToast } = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [c, h] = await Promise.all([fetchConfig(), fetchHealth()])
      setConfig(c)
      setHealth(h)
      setThumbOffset(c.thumbnail_time_offset)
      setLogLevel(c.log_level)
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleSave = async () => {
    try {
      const updated = await updateConfig({ thumbnail_time_offset: thumbOffset, log_level: logLevel })
      setConfig(updated)
      showToast('设置已保存', 'success')
    } catch {
      showToast('保存失败', 'error')
    }
  }

  const handleReset = () => {
    if (config) {
      setThumbOffset(config.thumbnail_time_offset)
      setLogLevel(config.log_level)
    }
  }

  if (error) return <ErrorState title="加载失败" description={error} onRetry={load} />
  if (loading) return <LoadingSkeleton type="grid" />

  return (
    <>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>⚙️ 系统设置</h2>

      <div className="settings-section">
        <div className="settings-section-title">扫描设置</div>
        <div className="settings-row">
          <div>
            <div className="settings-label">支持的视频格式</div>
            <div className="settings-desc">扫描时识别的视频文件扩展名</div>
          </div>
          <div className="settings-format-tags">
            {config?.video_formats.map((fmt) => (
              <span key={fmt} className="settings-format-tag enabled">.{fmt}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">缩略图设置</div>
        <div className="settings-row">
          <div>
            <div className="settings-label">截取时间点</div>
            <div className="settings-desc">从视频的第几秒截取缩略图</div>
          </div>
          <input className="settings-input" type="number" value={thumbOffset} min={1} max={60} onChange={(e) => setThumbOffset(Number(e.target.value))} />
        </div>
        <div className="settings-row">
          <div>
            <div className="settings-label">缩略图缓存路径</div>
            <div className="settings-desc">缩略图本地缓存存储位置</div>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{config?.thumbnail_cache_dir}</span>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">日志设置</div>
        <div className="settings-row">
          <div>
            <div className="settings-label">日志级别</div>
            <div className="settings-desc">控制日志输出详细程度</div>
          </div>
          <select className="filter-select" style={{ width: 120 }} value={logLevel} onChange={(e) => setLogLevel(e.target.value)}>
            <option>DEBUG</option>
            <option>INFO</option>
            <option>WARNING</option>
            <option>ERROR</option>
          </select>
        </div>
        <div className="settings-row">
          <div>
            <div className="settings-label">日志保留天数</div>
            <div className="settings-desc">超过天数的日志自动删除</div>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>7 天</span>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">系统状态</div>
        <div className="settings-row">
          <div className="settings-label">后端状态</div>
          <span style={{ color: health?.status === 'ok' ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>
            {health?.status === 'ok' ? '● 运行中' : '● 降级运行'}
          </span>
        </div>
        <div className="settings-row">
          <div className="settings-label">ffmpeg 可用性</div>
          <span style={{ color: health?.ffmpeg_available ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
            {health?.ffmpeg_available ? '● 已安装' : '● 未安装'}
          </span>
        </div>
        <div className="settings-row">
          <div className="settings-label">ffprobe 可用性</div>
          <span style={{ color: health?.ffprobe_available ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
            {health?.ffprobe_available ? '● 已安装' : '● 未安装'}
          </span>
        </div>
        <div className="settings-row">
          <div className="settings-label">数据库</div>
          <span style={{ color: health?.database_connected ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
            {health?.database_connected ? '● PostgreSQL (连接正常)' : '● 连接失败'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
        <button className="btn btn-secondary" onClick={handleReset}>恢复默认</button>
        <button className="btn btn-primary" onClick={handleSave}>保存设置</button>
      </div>
    </>
  )
}

export default SettingsPage