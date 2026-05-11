export default function Sidebar({ activePage, setActivePage }) {
  const navMain = [
    { id: 'dashboard', icon: '⊞',  label: 'Dashboard' },
    { id: 'students',  icon: '🎓', label: 'Students' },
    { id: 'teachers',  icon: '👨‍🏫', label: 'Teachers' },
    { id: 'attendance',icon: '✅',  label: 'Attendance' },
    { id: 'exams',     icon: '📝',  label: 'Exams' },
    { id: 'events',    icon: '📅',  label: 'Events',    badge: 'New' },
  ]

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">🏫</div>
        <div>
          <div className="logo-text">SHSchools</div>
          <div className="logo-sub">Management</div>
        </div>
      </div>

      {/* Main nav */}
      <nav className="nav-section">
        <div className="nav-label">Main Menu</div>
        {navMain.map(item => (
          <button
            key={item.id}
            className={`nav-item${activePage === item.id ? ' active' : ''}`}
            onClick={() => setActivePage(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
            {item.badge && <span className="nav-badge">{item.badge}</span>}
          </button>
        ))}
      </nav>

      {/* Footer / user */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="avatar" style={{ width: 34, height: 34, fontSize: 13 }}>A</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">Admin User</div>
            <div className="sidebar-user-role">Super Administrator</div>
          </div>
        </div>
      </div>
    </aside>
  )
}