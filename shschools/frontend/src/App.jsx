import { useState, useCallback } from 'react'
import Sidebar   from './components/Sidebar'
import Topbar    from './components/Topbar'
import Toast     from './components/Toast'
import Dashboard from './pages/Dashboard'
import Students  from './pages/Students'
import Teachers  from './pages/Teachers'
import Attendance from './pages/Attendance'
import Exams     from './pages/Exams'
import Events    from './pages/Events'

const PAGES = {
  dashboard:  Dashboard,
  students:   Students,
  teachers:   Teachers,
  attendance: Attendance,
  exams:      Exams,
  events:     Events,
}

export default function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [toasts, setToasts]         = useState([])
  const [searchQuery, setSearchQuery] = useState('')

  const showToast = useCallback((msg, type = 'info') => {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev, { id, msg, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3300)
  }, [])

  const navigate = useCallback((page) => {
    if (PAGES[page]) setActivePage(page)
  }, [])

  const PageComponent = PAGES[activePage] ?? Dashboard

  return (
    <div className="app">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <div className="main">
        <Topbar activePage={activePage} onSearch={setSearchQuery} />

        <div className="content">
          <PageComponent
            key={activePage}
            showToast={showToast}
            onNavigate={navigate}
            searchQuery={searchQuery}
          />
        </div>
      </div>

      {/* Toast stack */}
      <div className="toast-container">
        {toasts.map(t => (
          <Toast key={t.id} msg={t.msg} type={t.type} />
        ))}
      </div>
    </div>
  )
}