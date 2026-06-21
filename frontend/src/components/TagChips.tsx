import type { FC } from 'react'
import type { Tag } from '../types'

interface TagChipsProps {
  tags: Tag[]
  selectedTagId: string | null
  onSelectTag: (tagId: string | null) => void
}

const TagChips: FC<TagChipsProps> = ({ tags, selectedTagId, onSelectTag }) => {
  if (tags.length === 0) return null

  return (
    <div className="tag-chips">
      <span
        className={`tag-chip ${selectedTagId === null ? 'active' : ''}`}
        style={selectedTagId === null ? { color: '#ef4444', background: 'rgba(239,68,68,.12)' } : {}}
        onClick={() => onSelectTag(null)}
      >
        全部
      </span>
      {tags.map((tag) => (
        <span
          key={tag.id}
          className={`tag-chip ${selectedTagId === tag.id ? 'active' : ''}`}
          style={selectedTagId === tag.id ? { color: tag.color, background: `${tag.color}1a` } : { color: tag.color }}
          onClick={() => onSelectTag(selectedTagId === tag.id ? null : tag.id)}
        >
          {tag.name}
        </span>
      ))}
    </div>
  )
}

export default TagChips