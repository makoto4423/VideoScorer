import { useState, type FC } from 'react'

interface StarRatingProps {
  rating: number | null
  onChange: (rating: number | null) => void
  size?: 'small' | 'large'
}

const StarRating: FC<StarRatingProps> = ({ rating, onChange, size = 'small' }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const starSize = size === 'large' ? { fontSize: 22 } : { fontSize: 14 }

  return (
    <div className={size === 'large' ? 'detail-rating' : 'video-card-rating'}>
      {[1, 2, 3, 4, 5].map((idx) => {
        const filled = hoverIdx !== null ? idx <= hoverIdx : rating !== null && idx <= rating
        return (
          <button
            key={idx}
            className={`star ${filled ? 'filled' : ''}`}
            style={starSize}
            onClick={() => onChange(rating === idx ? null : idx)}
            onMouseEnter={() => setHoverIdx(idx)}
            onMouseLeave={() => setHoverIdx(null)}
            type="button"
          >
            ★
          </button>
        )
      })}
    </div>
  )
}

export default StarRating