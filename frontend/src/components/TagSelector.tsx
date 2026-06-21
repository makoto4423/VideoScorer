import { useState, useRef, useEffect, type FC } from 'react'
import type { Tag } from '../types'

interface TagSelectorProps {
  allTags: Tag[]
  selectedTags: Tag[]
  onAddTag: (tagId: string) => void
  onRemoveTag: (tagId: string) => void
}

const TagSelector: FC<TagSelectorProps> = ({ allTags, selectedTags, onAddTag, onRemoveTag }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const available = allTags.filter((t) => !selectedTags.some((s) => s.id === t.id))

  return (
    <div className="detail-tags">
      {selectedTags.map((tag) => (
        <span key={tag.id} className="detail-tag" style={{ background: `${tag.color}26`, color: tag.color }}>
          {tag.name}
          <button className="remove-tag" onClick={() => onRemoveTag(tag.id)}>×</button>
        </span>
      ))}
      <div className="tag-selector" ref={ref}>
        <button className="detail-add-tag" onClick={() => setOpen(!open)}>+ 添加标签</button>
        {open && available.length > 0 && (
          <div className="tag-selector-dropdown">
            {available.map((tag) => (
              <div
                key={tag.id}
                className="tag-selector-item"
                onClick={() => { onAddTag(tag.id); setOpen(false) }}
              >
                <span className="tag-selector-color" style={{ background: tag.color }} />
                {tag.name}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default TagSelector