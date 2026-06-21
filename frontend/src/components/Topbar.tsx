import type { FC } from 'react'

interface TopbarProps {
  title: string
  showActions?: boolean
  onScan?: () => void
  onCheckFiles?: () => void
}

const Topbar: FC<TopbarProps> = ({ title, showActions = false, onScan, onCheckFiles }) => (
  <div className="topbar">
    <div className="topbar-left">
      <h1 className="topbar-title">{title}</h1>
    </div>
    {showActions && (
      <div className="topbar-actions">
        <button className="btn btn-secondary btn-sm" onClick={onScan}>📂 扫描导入</button>
        <button className="btn btn-primary btn-sm" onClick={onCheckFiles}>🔄 刷新检查</button>
      </div>
    )}
  </div>
)

export default Topbar