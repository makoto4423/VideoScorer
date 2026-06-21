import type { FC } from 'react'

interface ErrorStateProps {
  title: string
  description: string
  onRetry: () => void
}

const ErrorState: FC<ErrorStateProps> = ({ title, description, onRetry }) => (
  <div className="error-state">
    <div className="error-state-icon">⚠️</div>
    <div className="error-state-title">{title}</div>
    <div className="error-state-desc">{description}</div>
    <button className="btn btn-primary" onClick={onRetry}>🔄 重试</button>
  </div>
)

export default ErrorState