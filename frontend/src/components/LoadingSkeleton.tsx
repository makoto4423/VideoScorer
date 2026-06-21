import type { FC } from 'react'

interface LoadingSkeletonProps {
  type: 'stats' | 'grid' | 'detail'
}

const LoadingSkeleton: FC<LoadingSkeletonProps> = ({ type }) => {
  if (type === 'stats') {
    return (
      <div className="stats-panel">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="stat-card">
            <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 'var(--radius)' }} />
            <div>
              <div className="skeleton skeleton-text" style={{ width: 60, height: 24 }} />
              <div className="skeleton skeleton-text short" style={{ width: 40, height: 14, marginTop: 4 }} />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (type === 'grid') {
    return (
      <div className="video-grid">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i}>
            <div className="skeleton skeleton-thumb" style={{ height: 140 }} />
            <div className="skeleton skeleton-text" style={{ marginTop: 12 }} />
            <div className="skeleton skeleton-text short" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="detail-container">
      <div className="detail-player">
        <div className="skeleton" style={{ aspectRatio: '16/9', borderRadius: 'var(--radius)' }} />
      </div>
      <div className="detail-sidebar">
        <div className="detail-section">
          <div className="skeleton skeleton-text" style={{ height: 24 }} />
          <div className="skeleton skeleton-text short" style={{ marginTop: 8 }} />
        </div>
        <div className="detail-section">
          <div className="skeleton skeleton-text" style={{ height: 24 }} />
          <div className="skeleton skeleton-text short" style={{ marginTop: 8 }} />
          <div className="skeleton skeleton-text short" />
        </div>
      </div>
    </div>
  )
}

export default LoadingSkeleton