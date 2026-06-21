import { useState, type FC, type ChangeEvent, type KeyboardEvent } from 'react'
import type { ViewMode } from '../types'

interface FilterBarProps {
  keyword: string
  onKeywordChange: (v: string) => void
  minRating: string
  onMinRatingChange: (v: string) => void
  sortBy: string
  onSortByChange: (v: string) => void
  sortOrder: string
  onSortOrderChange: (v: string) => void
  viewMode: ViewMode
  onViewModeChange: (v: ViewMode) => void
}

const SORT_OPTIONS = [
  { value: 'created_at_desc', label: '导入时间 ↓', sortBy: 'created_at', sortOrder: 'desc' },
  { value: 'created_at_asc', label: '导入时间 ↑', sortBy: 'created_at', sortOrder: 'asc' },
  { value: 'rating_desc', label: '评分 ↓', sortBy: 'rating', sortOrder: 'desc' },
  { value: 'rating_asc', label: '评分 ↑', sortBy: 'rating', sortOrder: 'asc' },
  { value: 'duration_desc', label: '时长 ↓', sortBy: 'duration', sortOrder: 'desc' },
  { value: 'duration_asc', label: '时长 ↑', sortBy: 'duration', sortOrder: 'asc' },
  { value: 'file_size_desc', label: '文件大小 ↓', sortBy: 'file_size', sortOrder: 'desc' },
  { value: 'file_size_asc', label: '文件大小 ↑', sortBy: 'file_size', sortOrder: 'asc' },
  { value: 'file_name_asc', label: '文件名 A-Z', sortBy: 'file_name', sortOrder: 'asc' },
  { value: 'file_name_desc', label: '文件名 Z-A', sortBy: 'file_name', sortOrder: 'desc' },
]

const FilterBar: FC<FilterBarProps> = ({
  keyword, onKeywordChange, minRating, onMinRatingChange,
  sortBy, sortOrder, onSortByChange, onSortOrderChange,
  viewMode, onViewModeChange,
}) => {
  const currentSortValue = `${sortBy}_${sortOrder}`
  const [inputValue, setInputValue] = useState(keyword)

  const handleSearch = () => {
    onKeywordChange(inputValue)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleSortChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const opt = SORT_OPTIONS.find((o) => o.value === e.target.value)
    if (opt) {
      onSortByChange(opt.sortBy)
      onSortOrderChange(opt.sortOrder)
    }
  }

  return (
    <div className="filter-bar">
      <div className="search-box">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="搜索文件名..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>
      <button className="btn btn-primary btn-sm" onClick={handleSearch}>
        搜索
      </button>
      <select className="filter-select" value={minRating} onChange={(e) => onMinRatingChange(e.target.value)}>
        <option value="">全部评分</option>
        <option value="5">≥ 5 星</option>
        <option value="4">≥ 4 星</option>
        <option value="3">≥ 3 星</option>
        <option value="2">≥ 2 星</option>
        <option value="1">≥ 1 星</option>
        <option value="unrated">未评分</option>
      </select>
      <select className="filter-select" value={currentSortValue} onChange={handleSortChange}>
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>排序：{o.label}</option>
        ))}
      </select>
      <div className="view-toggle">
        <button className={viewMode === 'grid' ? 'active' : ''} onClick={() => onViewModeChange('grid')} title="网格视图">⊞</button>
        <button className={viewMode === 'list' ? 'active' : ''} onClick={() => onViewModeChange('list')} title="列表视图">☰</button>
      </div>
    </div>
  )
}

export default FilterBar