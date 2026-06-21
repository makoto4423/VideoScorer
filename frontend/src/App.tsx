import { useState, useCallback, useRef } from 'react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import { ToastProvider } from './components/Toast'
import HomePage from './pages/HomePage'
import DetailPage from './pages/DetailPage'
import TagsPage from './pages/TagsPage'
import SettingsPage from './pages/SettingsPage'

type Page = 'home' | 'detail' | 'tags' | 'settings'

interface PageState {
  page: Page
  params?: Record<string, string>
}

const PAGE_TITLES: Record<Page, string> = {
  home: '视频库',
  detail: '视频详情',
  tags: '标签管理',
  settings: '系统设置',
}

function App() {
  const [pageState, setPageState] = useState<PageState>({ page: 'home' })
  const [videoCount, setVideoCount] = useState(0)
  const homeRef = useRef<{ openScan: () => void; checkFiles: () => void }>(null)

  const navigate = useCallback((page: string, params?: Record<string, string>) => {
    setPageState({ page: page as Page, params })
  }, [])

  const renderPage = () => {
    switch (pageState.page) {
      case 'home':
        return <HomePage onNavigate={navigate} onVideoCountChange={setVideoCount} ref={homeRef} />
      case 'detail':
        return (
          <DetailPage
            videoId={pageState.params?.id || ''}
            onBack={() => navigate('home')}
          />
        )
      case 'tags':
        return <TagsPage />
      case 'settings':
        return <SettingsPage />
      default:
        return <HomePage onNavigate={navigate} onVideoCountChange={setVideoCount} ref={homeRef} />
    }
  }

  const showActions = pageState.page === 'home'

  return (
    <ToastProvider>
      <div className="app">
        <Sidebar currentPage={pageState.page} onNavigate={(p) => navigate(p)} videoCount={videoCount} />
        <div className="main">
          <Topbar
            title={PAGE_TITLES[pageState.page]}
            showActions={showActions}
            onScan={() => homeRef.current?.openScan()}
            onCheckFiles={() => homeRef.current?.checkFiles()}
          />
          <div className="content">
            {renderPage()}
          </div>
        </div>
      </div>
    </ToastProvider>
  )
}

export default App