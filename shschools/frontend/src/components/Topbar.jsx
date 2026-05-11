const PAGE_TITLES = {
  dashboard:  'Dashboard',
  students:   'Students',
  teachers:   'Teachers',
  attendance: 'Attendance',
  exams:      'Examinations',
  events:     'School Events',
}

export default function Topbar({ activePage, onSearch }) {
  return (
    <header className="topbar">
      <span className="topbar-title">{PAGE_TITLES[activePage] ?? 'Dashboard'}</span>

      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input
          placeholder="Search students, teachers, events…"
          onChange={e => onSearch?.(e.target.value)}
        />
      </div>

      <div className="topbar-actions">
        <button className="icon-btn" title="Notifications">
          🔔
          <span className="notif-dot" />
        </button>
        <button className="icon-btn" title="Messages">📩</button>
        <div className="avatar" title="Admin User">A</div>
      </div>
    </header>
  )
}