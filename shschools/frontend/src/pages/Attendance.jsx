import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from '../components/Modals'

const TODAY = new Date().toISOString().split('T')[0]

export default function Attendance({ showToast }) {
  const [records, setRecords]   = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [filter, setFilter]     = useState({ date: '', class_name: '', status: '' })
  const [form, setForm]         = useState({ student_name: '', class_name: '', date: TODAY, status: 'present' })

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filter.date) params.date = filter.date
      if (filter.class_name) params.class_name = filter.class_name
      const [rec, stu] = await Promise.all([api.getAttendance(params), api.getStudents()])
      setRecords(rec)
      setStudents(stu)
    } catch { showToast('Failed to load attendance', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [filter.date, filter.class_name])

  const filtered = records.filter(r =>
    !filter.status || r.status === filter.status
  )

  // Summary counts
  const present = records.filter(r => r.status === 'present').length
  const absent  = records.filter(r => r.status === 'absent').length
  const late    = records.filter(r => r.status === 'late').length

  const handleMark = async () => {
    if (!form.student_name || !form.date) { showToast('Student and date are required', 'warning'); return }
    try {
      await api.createAttendance(form)
      showToast('Attendance marked!', 'success')
      setModal(false)
      load()
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleDelete = async (id) => {
    try { await api.deleteAttendance(id); showToast('Record deleted', 'success'); load() }
    catch (e) { showToast(e.message, 'error') }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>✅ Attendance</h2>
          <p>Track and manage daily student attendance records</p>
        </div>
        <button className="btn-primary" onClick={() => { setForm({ student_name: '', class_name: '', date: TODAY, status: 'present' }); setModal(true) }}>
          + Mark Attendance
        </button>
      </div>

      {/* Summary pills */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Present', count: present, color: '#dcfce7', text: '#16a34a' },
          { label: 'Absent',  count: absent,  color: '#fee2e2', text: '#dc2626' },
          { label: 'Late',    count: late,    color: '#fffbeb', text: '#d97706' },
          { label: 'Total',   count: records.length, color: '#f5f3ff', text: '#7c3aed' },
        ].map(s => (
          <div key={s.label} style={{
            background: s.color, color: s.text,
            border: `1.5px solid ${s.color}`,
            borderRadius: 12, padding: '14px 20px',
            fontFamily: 'Sora, sans-serif',
          }}>
            <div style={{ fontSize: 24, fontWeight: 800 }}>{s.count}</div>
            <div style={{ fontSize: 11, fontWeight: 600, opacity: 0.8 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <input className="form-input" type="date" style={{ width: 180 }} value={filter.date}
          onChange={e => setFilter(f => ({...f, date: e.target.value}))} />
        <select className="form-input form-select" style={{ width: 160 }} value={filter.status}
          onChange={e => setFilter(f => ({...f, status: e.target.value}))}>
          <option value="">All Statuses</option>
          <option value="present">Present</option>
          <option value="absent">Absent</option>
          <option value="late">Late</option>
        </select>
        <button className="btn-secondary" style={{ padding: '10px 16px', height: 42 }}
          onClick={() => setFilter({ date: '', class_name: '', status: '' })}>
          Clear Filters
        </button>
        <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 'auto' }}>
          {filtered.length} records
        </span>
      </div>

      <div className="page-table-wrapper">
        {loading ? (
          <div className="loading-spinner">⏳ Loading attendance…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✅</div>
            <h3>No records found</h3>
            <p>Mark attendance or adjust filters to see records.</p>
          </div>
        ) : (
          <table className="full-data-table">
            <thead>
              <tr><th>#</th><th>Student</th><th>Class</th><th>Date</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td style={{ fontWeight: 600 }}>{r.student_name}</td>
                  <td>{r.class_name || '—'}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {new Date(r.date + 'T00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td><span className={`status-pill ${r.status}`}>● {r.status.charAt(0).toUpperCase() + r.status.slice(1)}</span></td>
                  <td><button className="delete-btn" onClick={() => handleDelete(r.id)}>🗑️</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Mark Attendance" subtitle="Record today's attendance for a student">
        <div className="form-row">
          <label className="form-label">Student *</label>
          <select className="form-input form-select" value={form.student_name}
            onChange={e => {
              const stu = students.find(s => s.name === e.target.value)
              setForm(f => ({...f, student_name: e.target.value, class_name: stu?.class_name ?? ''}))
            }}>
            <option value="">Select Student</option>
            {students.map(s => <option key={s.id} value={s.name}>{s.name} (Grade {s.class_name})</option>)}
          </select>
        </div>
        <div className="form-row">
          <label className="form-label">Class</label>
          <input className="form-input" value={form.class_name} readOnly placeholder="Auto-filled" />
        </div>
        <div className="form-row">
          <label className="form-label">Date *</label>
          <input className="form-input" type="date" value={form.date}
            onChange={e => setForm(f => ({...f, date: e.target.value}))} />
        </div>
        <div className="form-row">
          <label className="form-label">Status *</label>
          <select className="form-input form-select" value={form.status}
            onChange={e => setForm(f => ({...f, status: e.target.value}))}>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="late">Late</option>
          </select>
        </div>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={handleMark}>Save Attendance</button>
        </div>
      </Modal>
    </div>
  )
}