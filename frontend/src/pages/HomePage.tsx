import { useState, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react'
import type { VideoListOut, StatsOut, Tag, ViewMode } from '../types'
import { fetchVideos, fetchStats, fetchTags, updateRating, checkFiles } from '../api'
import StatsPanel from '../components/StatsPanel'
import FilterBar from '../components/FilterBar'
import TagChips from '../components/TagChips'
import VideoGrid from '../components/VideoGrid'
import VideoTable from '../components/VideoTable'
import Pagination from '../components/Pagination'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ScanDialog from '../components/ScanDialog'
import { useToast } from '../components/Toast'

const PAGE_SIZE = 20

interface HomePageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void
  onVideoCountChange: (count: number) => void
}

const HomePage = forwardRef<{ openScan: () => void; checkFiles: () => void }, HomePageProps>(
  ({ onNavigate, onVideoCountChange }, ref) => {
    const [videos, setVideos] = useState<VideoListOut | null>(null)
    const [stats, setStats] = useState<StatsOut | null>(null)
    const [tags, setTags] = useState<Tag[]>([])
    const [initLoading, setInitLoading] = useState(true)
    const [listLoading, setListLoading] = useState(false)
    const [error, setError] = useState('')
    const [viewMode, setViewMode] = useState<ViewMode>('grid')
    const [keyword, setKeyword] = useState('')
    const [minRating, setMinRating] = useState('')
    const [sortBy, setSortBy] = useState('created_at')
    const [sortOrder, setSortOrder] = useState('desc')
    const [selectedTagId, setSelectedTagId] = useState<string | null>(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [scanOpen, setScanOpen] = useState(false)
    const { showToast } = useToast()

    const loadBaseData = useCallback(async () => {
      try {
        const [sData, tData] = await Promise.all([fetchStats(), fetchTags()])
        setStats(sData)
        setTags(tData)
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载失败')
      }
    }, [])

    const loadVideos = useCallback(async (showLoading = true) => {
      if (showLoading) setListLoading(true)
      setError('')
      try {
        const vData = await fetchVideos({
          page: currentPage,
          page_size: PAGE_SIZE,
          min_rating: minRating === 'unrated' ? undefined : (minRating ? Number(minRating) : undefined),
          tag_ids: selectedTagId || undefined,
          keyword: keyword || undefined,
          sort_by: sortBy,
          sort_order: sortOrder,
        })
        setVideos(vData)
        onVideoCountChange(vData.total)
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载失败')
      } finally {
        if (showLoading) setListLoading(false)
      }
    }, [currentPage, keyword, minRating, sortBy, sortOrder, selectedTagId, onVideoCountChange])

    const loadAll = useCallback(async (showInitLoading = true) => {
      if (showInitLoading) setInitLoading(true)
      setError('')
      try {
        const [vData, sData, tData] = await Promise.all([
          fetchVideos({ page: 1, page_size: PAGE_SIZE, sort_by: 'created_at', sort_order: 'desc' }),
          fetchStats(),
          fetchTags(),
        ])
        setVideos(vData)
        setStats(sData)
        setTags(tData)
        onVideoCountChange(vData.total)
        setKeyword('')
        setMinRating('')
        setSortBy('created_at')
        setSortOrder('desc')
        setSelectedTagId(null)
        setCurrentPage(1)
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载失败')
      } finally {
        if (showInitLoading) setInitLoading(false)
      }
    }, [onVideoCountChange])

    useEffect(() => { loadAll() }, []) // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
      if (videos !== null) {
        loadVideos()
      }
    }, [currentPage, keyword, minRating, sortBy, sortOrder, selectedTagId]) // eslint-disable-line react-hooks/exhaustive-deps

    const handleRatingChange = async (id: string, rating: number | null) => {
      try {
        await updateRating(id, rating)
        showToast('评分已更新', 'success')
        loadVideos(false)
        loadBaseData()
      } catch {
        showToast('评分更新失败', 'error')
      }
    }

    const handleCheckFiles = async () => {
      try {
        const res = await checkFiles()
        showToast(`检查完成：${res.missing} 个丢失，${res.recovered} 个恢复`, 'info')
        loadAll(false)
      } catch {
        showToast('检查失败', 'error')
      }
    }

    useImperativeHandle(ref, () => ({
      openScan: () => setScanOpen(true),
      checkFiles: handleCheckFiles,
    }))

    if (error) return <ErrorState title="加载失败" description="无法连接到后端服务，请检查服务器是否正常运行" onRetry={loadAll} />
    if (initLoading) return <><LoadingSkeleton type="stats" /><LoadingSkeleton type="grid" /></>

    const totalPages = videos ? Math.ceil(videos.total / PAGE_SIZE) : 0
    const noVideos = !videos || videos.total === 0
    const isSearching = keyword || minRating || selectedTagId

    return (
      <>
        {stats && <StatsPanel stats={stats} />}
        <FilterBar
          keyword={keyword} onKeywordChange={(v) => { setKeyword(v); setCurrentPage(1) }}
          minRating={minRating} onMinRatingChange={(v) => { setMinRating(v); setCurrentPage(1) }}
          sortBy={sortBy} onSortByChange={setSortBy}
          sortOrder={sortOrder} onSortOrderChange={setSortOrder}
          viewMode={viewMode} onViewModeChange={setViewMode}
        />
        <TagChips tags={tags} selectedTagId={selectedTagId} onSelectTag={(id) => { setSelectedTagId(id); setCurrentPage(1) }} />

        {listLoading && <LoadingSkeleton type="grid" />}

        {!listLoading && noVideos && isSearching ? (
          <EmptyState icon="🔍" title="没有找到匹配的视频" description="尝试调整搜索关键词或筛选条件" small />
        ) : !listLoading && noVideos ? (
          <EmptyState
            icon="📂" title="视频库为空" description="还没有导入任何视频，点击下方按钮扫描本地文件夹，将视频文件添加到库中"
            action={{ label: '📂 扫描文件夹导入视频', onClick: () => setScanOpen(true) }}
          />
        ) : !listLoading && videos ? (
          <>
            {viewMode === 'grid' ? (
              <VideoGrid videos={videos.items} onVideoClick={(id) => onNavigate('detail', { id })} onRatingChange={handleRatingChange} />
            ) : (
              <VideoTable videos={videos.items} onVideoClick={(id) => onNavigate('detail', { id })} onRatingChange={handleRatingChange} />
            )}
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          </>
        ) : null}

        <ScanDialog isOpen={scanOpen} onClose={() => setScanOpen(false)} onScanned={() => loadAll(false)} />
      </>
    )
  }
)

export default HomePage