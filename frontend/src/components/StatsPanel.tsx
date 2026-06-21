import type { FC } from 'react'
import type { StatsOut } from '../types'

interface StatsPanelProps {
  stats: StatsOut
}

const StatsPanel: FC<StatsPanelProps> = ({ stats }) => (
  <div className="stats-panel">
    <div className="stat-card">
      <div className="stat-icon purple">🎬</div>
      <div className="stat-info">
        <div className="stat-value">{stats.total_videos}</div>
        <div className="stat-label">视频总数</div>
      </div>
    </div>
    <div className="stat-card">
      <div className="stat-icon amber">⭐</div>
      <div className="stat-info">
        <div className="stat-value">{stats.rated_count}</div>
        <div className="stat-label">已评分</div>
      </div>
    </div>
    <div className="stat-card">
      <div className="stat-icon blue">🏷️</div>
      <div className="stat-info">
        <div className="stat-value">{stats.total_tags}</div>
        <div className="stat-label">标签总数</div>
      </div>
    </div>
    <div className="stat-card">
      <div className="stat-icon green">📊</div>
      <div className="stat-info">
        <div className="stat-value">{stats.average_rating?.toFixed(1) ?? '—'}</div>
        <div className="stat-label">平均评分</div>
      </div>
    </div>
  </div>
)

export default StatsPanel