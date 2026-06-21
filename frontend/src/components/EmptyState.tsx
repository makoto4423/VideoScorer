import type { FC } from 'react'

interface EmptyStateProps {
  icon: string
  title: string
  description: string
  action?: { label: string; onClick: () => void }
  small?: boolean
}

const EmptyState: FC<EmptyStateProps> = ({ icon, title, description, action, small }) => (
  <div className={`empty-state ${small ? 'empty-state-small' : ''}`}>
    <div className="empty-state-icon">{icon}</div>
    <div className="empty-state-title">{title}</div>
    <div className="empty-state-desc">{description}</div>
    {action && (
      <button className="btn btn-primary btn-lg" onClick={action.onClick}>{action.label}</button>
    )}
  </div>
)

export default EmptyState