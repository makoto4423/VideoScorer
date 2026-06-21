import { useState, useRef, useEffect, type FC, type FormEvent } from 'react'
import { scanVideos, getScanProgress } from '../api'
import { useToast } from './Toast'

interface ScanDialogProps {
  isOpen: boolean
  onClose: () => void
  onScanned: () => void
}

const ScanDialog: FC<ScanDialogProps> = ({ isOpen, onClose, onScanned }) => {
  const [folderPath, setFolderPath] = useState('')
  const [scanning, setScanning] = useState(false)
  const [progress, setProgress] = useState({ scanned: 0, total: 0, currentFile: '', finished: false })
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null)
  const [error, setError] = useState('')
  const intervalRef = useRef<ReturnType<typeof setInterval>>()
  const { showToast } = useToast()

  useEffect(() => {
    if (isOpen) {
      setFolderPath('')
      setScanning(false)
      setProgress({ scanned: 0, total: 0, currentFile: '', finished: false })
      setResult(null)
      setError('')
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isOpen])

  const handleScan = async (e: FormEvent) => {
    e.preventDefault()
    if (!folderPath.trim()) {
      setError('请输入文件夹路径')
      return
    }
    setScanning(true)
    setError('')
    try {
      const res = await scanVideos(folderPath.trim())
      if ('error' in res) {
        setError((res as { error: string }).error)
        setScanning(false)
        return
      }
      const scanId = res.scan_id
      intervalRef.current = setInterval(async () => {
        try {
          const p = await getScanProgress(scanId)
          setProgress({ scanned: p.scanned, total: p.total, currentFile: p.current_file || '', finished: p.finished })
          if (p.finished) {
            clearInterval(intervalRef.current)
            setScanning(false)
            setResult({ imported: res.imported, skipped: res.skipped })
            showToast(`扫描完成！导入 ${res.imported} 个，跳过 ${res.skipped} 个`, 'success')
            onScanned()
          }
        } catch {
          clearInterval(intervalRef.current)
          setScanning(false)
        }
      }, 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : '扫描失败')
      setScanning(false)
    }
  }

  if (!isOpen) return null

  const pct = progress.total > 0 ? Math.round((progress.scanned / progress.total) * 100) : 0

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">📂 扫描导入视频</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleScan}>
          <div className="modal-body">
            <div className="scan-path-input">
              <input
                type="text"
                placeholder="输入文件夹路径，如 /Users/kami/Movies"
                value={folderPath}
                onChange={(e) => setFolderPath(e.target.value)}
                disabled={scanning}
              />
              <button className="btn btn-primary" type="submit" disabled={scanning}>
                {scanning ? '扫描中...' : '开始扫描'}
              </button>
            </div>
            <div className="text-sm text-muted">
              系统将递归扫描目录下的所有视频文件（mp4、mkv、avi、mov、wmv、flv、webm）
            </div>

            {(scanning || progress.scanned > 0) && (
              <div className="scan-progress">
                <div className="scan-progress-bar">
                  <div className="scan-progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="scan-progress-info">
                  <span>已扫描 {progress.scanned} / {progress.total} 个文件</span>
                  <span>{pct}%</span>
                </div>
                {progress.currentFile && (
                  <div className="scan-current-file">正在处理：{progress.currentFile}</div>
                )}
              </div>
            )}

            {error && <div className="scan-result error">{error}</div>}
            {result && (
              <div className="scan-result success">
                ✅ 扫描完成！成功导入 {result.imported} 个新视频，跳过 {result.skipped} 个已存在的文件。
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" type="button" onClick={onClose}>关闭</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ScanDialog