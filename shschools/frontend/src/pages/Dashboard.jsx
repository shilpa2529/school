import { useEffect, useState } from 'react'
import { api } from '../api'
import Calendar from '../components/Calendar'
import PerformanceChart from '../components/PerformanceChart'
import Modal from '../components/Modals'

const GRADE_CLASS = (g) => g?.startsWith('A') ? 'grade-a' : 'grade-b'

function useCounter(target, duration = 1200) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!target) return
    let start = 0
    const step = Math.ceil(target / (duration / 16))
    const timer = setInterval(() => {
      start = Math.min(start + step, target)
      setVal(start)
      if (start >= target) clearInterval(timer)
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return val
}

function StatCard({ label, icon, color, value, change }) {
  const animated = useCounter(value)
  return (
    <div className={`stat-card ${color}`}>
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{animated.toLocaleString()}</div>
        {change && <div className="stat-change">{change}</div>}
      </div>
    </div>
  )
}

export default function Dashboard({ showToast, onNavigate }) {
  const [stats, setStats] = useState(null)
  const [events, setEvents] = useState([])
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // 'student' | 'teacher' | 'exam' | 'event'
  const [form, setForm] = useState({})

  useEffect(() => {
    Promise.all([api.getStats(), api.getEvents(), api.getAttendance()])
      .then(([s, ev, att]) => { setStats(s); setEvents(ev.slice(0, 4)); setAttendance(att.slice(0, 5)) })
      .catch(() => showToast('Failed to load dashboard data', 'error'))
      .finally(() => setLoading(false))
  }, [])

  const openModal = (name) => { setModal(name); setForm({}) }
  const closeModal = () => setModal(null)

  const handleAddStudent = async () => {
    if (!form.name || !form.class_name) { showToast('Please fill all required fields', 'warning'); return }
    try {
      await api.createStudent({ name: form.name, class_name: form.class_name, parent_name: form.parent || '' })
      showToast(`${form.name} registered successfully!`, 'success')
      closeModal()
      const s = await api.getStats(); setStats(s)
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleAddTeacher = async () => {
    if (!form.name || !form.subject) { showToast('Please fill all required fields', 'warning'); return }
    try {
      await api.createTeacher({ name: form.name, subject: form.subject, email: form.email || '' })
      showToast(`${form.name} added successfully!`, 'success')
      closeModal()
      const s = await api.getStats(); setStats(s)
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleAddExam = async () => {
    if (!form.name || !form.subject || !form.date) { showToast('Please fill all fields', 'warning'); return }
    try {
      await api.createExam({ name: form.name, subject: form.subject, date: form.date })
      showToast('Exam scheduled successfully!', 'success')
      closeModal()
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleAddEvent = async () => {
    if (!form.name || !form.date) { showToast('Event name and date required', 'warning'); return }
    try {
      const ev = await api.createEvent({ name: form.name, date: form.date, description: form.desc || '' })
      setEvents(prev => [...prev.slice(-3), ev])
      showToast('Event added!', 'success')
      closeModal()
    } catch (e) { showToast(e.message, 'error') }
  }

  const eventDays = events.map(e => new Date(e.date).getDate())

  if (loading) return <div className="loading-spinner">⏳ Loading dashboard…</div>

  return (
    <div>
      {/* Stat cards */}
      <div className="stats-grid">
        
        <StatCard label="Total Students" icon="🎓" color="purple" value={stats?.students ?? 0} change="↑ 12% enrolled"  />
        <StatCard label="Total Teachers" icon="👨‍🏫" color="amber"  value={stats?.teachers ?? 0} change="↑ 8 new this month" />
        <StatCard label="Parent Accounts"icon="👪" color="green"  value={stats?.parents  ?? 0} change="↑ 6.7% active"  />
      </div>

      {/* Main grid */}
      <div className="grid-main">
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Calendar + Events */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">📅 Academic Calendar</span>
              <button className="view-all-btn" onClick={() => onNavigate?.('events')}>View All</button>
            </div>
            <div className="card-body">
              <Calendar eventDates={eventDays} showToast={showToast} />
            </div>
          </div>

          {/* Upcoming events */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">🗓 Upcoming Events</span>
              <button className="view-all-btn" onClick={() => openModal('event')}>+ Add</button>
            </div>
            <div className="card-body">
              {events.length === 0
                ? <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No events scheduled.</p>
                : events.map(ev => (
                  <div key={ev.id} className="event-item">
                    <div className="event-name">{ev.name}</div>
                    <div className="event-date">📅 {new Date(ev.date + 'T00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                    {ev.description && <div className="event-desc">{ev.description}</div>}
                  </div>
                ))
              }
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="right-col">
          {/* Performance chart */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">📊 Performance</span>
              <span className="section-filter">2024 – 2025 ▾</span>
            </div>
            <div className="card-body">
              <PerformanceChart data={stats?.performance ?? []} />
            </div>
          </div>

          {/* Top scorers */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">🏆 Top Scorers</span>
            </div>
            <div className="card-body">
              <div className="scorer-grid">
                {(stats?.top_scorers ?? []).map((s) => (
                  <div key={s.rank} className={`scorer-card rank${s.rank}`}>
                    <div className="scorer-avatar">{s.name[0]}</div>
                    <div className="scorer-name">{s.name}</div>
                    <div className="scorer-school">{s.school}</div>
                    <div className="scorer-score">{s.score}%</div>
                    <div className="scorer-rank">#{s.rank} Rank</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom grid */}
      <div className="bottom-grid">
        {/* Attendance */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Attendance</span>
            <button className="view-all-btn" onClick={() => onNavigate?.('attendance')}>View All</button>
          </div>
          <div className="card-body" style={{ paddingTop: 12 }}>
            <table className="data-table">
              <thead><tr><th>Student</th><th>Class</th><th>Status</th></tr></thead>
              <tbody>
                {attendance.map(a => (
                  <tr key={a.id}>
                    <td>{a.student_name}</td>
                    <td>{a.class_name}</td>
                    <td><span className={`status-pill ${a.status}`}>● {a.status.charAt(0).toUpperCase() + a.status.slice(1)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Exam results */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Exam Results</span>
            <button className="view-all-btn" onClick={() => onNavigate?.('exams')}>View All</button>
          </div>
          <div className="card-body" style={{ paddingTop: 12 }}>
            <table className="data-table">
              <thead><tr><th>Subject</th><th>Avg</th><th>Grade</th></tr></thead>
              <tbody>
                {(stats?.exam_results ?? []).map(r => (
                  <tr key={r.subject}>
                    <td>{r.subject}</td><td>{r.avg}</td>
                    <td><span className={`status-pill ${GRADE_CLASS(r.grade)}`}>{r.grade}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick actions */}
        <div className="card">
          <div className="card-header"><span className="card-title">Quick Actions</span></div>
          <div className="card-body">
            <div className="actions-grid">
              <button className="action-btn" onClick={() => openModal('student')}><span className="ab-icon">➕</span>Add Student</button>
              <button className="action-btn" onClick={() => openModal('teacher')}><span className="ab-icon">👨‍🏫</span>Add Teacher</button>
              <button className="action-btn" onClick={() => openModal('exam')}><span className="ab-icon">📝</span>New Exam</button>
              <button className="action-btn" onClick={() => openModal('event')}><span className="ab-icon">📅</span>Add Event</button>
              <button className="action-btn" onClick={() => showToast('Generating report…', 'info')}><span className="ab-icon">📊</span>Report</button>
              <button className="action-btn" onClick={() => showToast('Settings coming soon', 'info')}><span className="ab-icon">⚙️</span>Settings</button>
            </div>
          </div>
        </div>
      </div>

      {/* ── MODALS ── */}
      <Modal open={modal === 'student'} onClose={closeModal} title="Add New Student" subtitle="Fill in the details to register a new student">
        <div className="form-row"><label className="form-label">Full Name *</label>
          <input className="form-input" placeholder="e.g. Jane Cooper" onChange={e => setForm(f => ({...f, name: e.target.value}))} /></div>
        <div className="form-row"><label className="form-label">Class *</label>
          <select className="form-input form-select" onChange={e => setForm(f => ({...f, class_name: e.target.value}))}>
            <option value="">Select Class</option>
            {['8-A','8-B','9-A','9-B','10-A','10-B','10-C','11-A','11-B','11-C','12-A','12-B'].map(c =>
              <option key={c} value={c}>Grade {c}</option>)}
          </select></div>
        <div className="form-row"><label className="form-label">Parent Name</label>
          <input className="form-input" placeholder="Parent / Guardian" onChange={e => setForm(f => ({...f, parent: e.target.value}))} /></div>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={closeModal}>Cancel</button>
          <button className="btn-primary" onClick={handleAddStudent}>Register Student</button>
        </div>
      </Modal>

      <Modal open={modal === 'teacher'} onClose={closeModal} title="Add New Teacher" subtitle="Register a new teacher to the system">
        <div className="form-row"><label className="form-label">Full Name *</label>
          <input className="form-input" placeholder="e.g. Dr. Smith" onChange={e => setForm(f => ({...f, name: e.target.value}))} /></div>
        <div className="form-row"><label className="form-label">Subject *</label>
          <select className="form-input form-select" onChange={e => setForm(f => ({...f, subject: e.target.value}))}>
            <option value="">Select Subject</option>
            {['Mathematics','Science','English','History','Arts','Computer','Physics','Chemistry'].map(s =>
              <option key={s}>{s}</option>)}
          </select></div>
        <div className="form-row"><label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="teacher@shschools.edu" onChange={e => setForm(f => ({...f, email: e.target.value}))} /></div>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={closeModal}>Cancel</button>
          <button className="btn-primary" onClick={handleAddTeacher}>Add Teacher</button>
        </div>
      </Modal>

      <Modal open={modal === 'exam'} onClose={closeModal} title="Schedule Exam" subtitle="Create a new exam or test">
        <div className="form-row"><label className="form-label">Exam Name *</label>
          <input className="form-input" placeholder="e.g. Mid-Term Mathematics" onChange={e => setForm(f => ({...f, name: e.target.value}))} /></div>
        <div className="form-row"><label className="form-label">Subject *</label>
          <select className="form-input form-select" onChange={e => setForm(f => ({...f, subject: e.target.value}))}>
            <option value="">Select Subject</option>
            {['Mathematics','Science','English','History','Arts'].map(s => <option key={s}>{s}</option>)}
          </select></div>
        <div className="form-row"><label className="form-label">Exam Date *</label>
          <input className="form-input" type="date" onChange={e => setForm(f => ({...f, date: e.target.value}))} /></div>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={closeModal}>Cancel</button>
          <button className="btn-primary" onClick={handleAddExam}>Schedule Exam</button>
        </div>
      </Modal>

      <Modal open={modal === 'event'} onClose={closeModal} title="Add Event" subtitle="Create a new school event">
        <div className="form-row"><label className="form-label">Event Name *</label>
          <input className="form-input" placeholder="Event title" onChange={e => setForm(f => ({...f, name: e.target.value}))} /></div>
        <div className="form-row"><label className="form-label">Date *</label>
          <input className="form-input" type="date" onChange={e => setForm(f => ({...f, date: e.target.value}))} /></div>
        <div className="form-row"><label className="form-label">Description</label>
          <textarea className="form-input" rows={3} placeholder="Event description…" onChange={e => setForm(f => ({...f, desc: e.target.value}))} /></div>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={closeModal}>Cancel</button>
          <button className="btn-primary" onClick={handleAddEvent}>Add Event</button>
        </div>
      </Modal>
    </div>
  )
}