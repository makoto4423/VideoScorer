import { useState, useEffect, useCallback, type FC, type FormEvent } from 'react'
import type { Tag } from '../types'
import { fetchTags, createTag, updateTag, deleteTag } from '../api'
import { useToast } from '../components/Toast'
import ErrorState from '../components/ErrorState'
import LoadingSkeleton from '../components/LoadingSkeleton'

const PRESET_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#22c55e', '#14b8a6',
  '#3b82f6', '#a855f7', '#ec4899',
]

const TagsPage: FC = () => {
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(PRESET_COLORS[0])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')
  const { showToast } = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchTags()
      setTags(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    try {
      const tag = await createTag(newName.trim(), newColor)
      setTags((prev) => [...prev, tag])
      setNewName('')
      setNewColor(PRESET_COLORS[0])
      showToast('标签已创建', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : '创建失败', 'error')
    }
  }

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return
    try {
      const tag = await updateTag(id, { name: editName.trim(), color: editColor })
      setTags((prev) => prev.map((t) => (t.id === id ? tag : t)))
      setEditingId(null)
      showToast('标签已更新', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : '更新失败', 'error')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此标签吗？')) return
    try {
      await deleteTag(id)
      setTags((prev) => prev.filter((t) => t.id !== id))
      showToast('标签已删除', 'info')
    } catch {
      showToast('删除失败', 'error')
    }
  }

  if (error) return <ErrorState title="加载失败" description={error} onRetry={load} />
  if (loading) return <LoadingSkeleton type="grid" />

  return (
    <>
      <div className="tag-page-header">
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>标签管理</h2>
        <span className="text-muted text-sm">共 {tags.length} 个标签</span>
      </div>

      <form className="tag-create-form" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="输入新标签名称..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          maxLength={100}
        />
        <div className="color-picker">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className={`color-dot ${newColor === c ? 'selected' : ''}`}
              style={{ background: c }}
              onClick={() => setNewColor(c)}
            />
          ))}
        </div>
        <button className="btn btn-primary" type="submit">创建标签</button>
      </form>

      <div className="tag-list">
        {tags.map((tag) => (
          <div key={tag.id} className="tag-list-item">
            {editingId === tag.id ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  style={{ flex: 1, padding: '6px 10px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: 13, fontFamily: 'inherit', outline: 'none' }}
                />
                <div className="color-picker">
                  {PRESET_COLORS.map((c) => (
                    <button key={c} type="button" className={`color-dot ${editColor === c ? 'selected' : ''}`} style={{ background: c }} onClick={() => setEditColor(c)} />
                  ))}
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => handleUpdate(tag.id)}>保存</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>取消</button>
              </div>
            ) : (
              <>
                <div className="tag-list-info">
                  <div className="tag-list-color" style={{ background: tag.color }} />
                  <span className="tag-list-name">{tag.name}</span>
                </div>
                <div className="tag-list-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditingId(tag.id); setEditName(tag.name); setEditColor(tag.color) }}>✏️</button>
                  <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(tag.id)}>🗑</button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </>
  )
}

export default TagsPage