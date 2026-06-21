import type { FC } from 'react'

interface SidebarProps {
  currentPage: string
  onNavigate: (page: string) => void
  videoCount: number
}

const Sidebar: FC<SidebarProps> = ({ currentPage, onNavigate, videoCount }) => {
  const navItems = [
    { page: 'home', icon: '🎬', label: '视频库', badge: videoCount },
    { page: 'tags', icon: '🏷️', label: '标签管理' },
    { page: 'settings', icon: '⚙️', label: '设置' },
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🎬</div>
        <div className="sidebar-logo-text">Video<span>Scorer</span></div>
      </div>
      <nav className="nav-section">
        <div className="nav-label">主菜单</div>
        {navItems.map((item) => (
          <button
            key={item.page}
            className={`nav-item ${currentPage === item.page ? 'active' : ''}`}
            onClick={() => onNavigate(item.page)}
          >
            <span className="icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span className="nav-badge">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="nav-spacer" />
      <div className="nav-footer">
        <div className="text-sm text-muted">v1.0.0</div>
      </div>
    </aside>
  )
}

export default Sidebar