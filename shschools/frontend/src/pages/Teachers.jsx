import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from '../components/Modals'

const SUBJECTS = ['Mathematics','Science','English','History','Arts','Computer Science','Physics','Chemistry','Geography','Physical Education']

const SUBJECT_COLORS = {
  Mathematics: { bg: '#f5f3ff', color: '#7c3aed' },
  Science:     { bg: '#f0fdf4', color: '#16a34a' },
  English:     { bg: '#eff6ff', color: '#1e40af' },
  History:     { bg: '#fffbeb', color: '#b45309' },
  Arts:        { bg: '#fdf4ff', color: '#a21caf' },
  Physics:     { bg: '#ecfdf5', color: '#065f46' },
  Chemistry:   { bg: '#fff7ed', color: '#c2410c' },
  Computer:    { bg: '#f0f9ff', color: '#0369a1' },
  default:     { bg: '#f8f7ff', color: '#6b6a8a' },
}

function subjectStyle(subject) {
  return SUBJECT_COLORS[subject] ?? SUBJECT_COLORS.default
}

export default function Teachers({ showToast }) {
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [modal, setModal]       = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm]         = useState({ name: '', subject: '', email: '', phone: '' })

  const load = () => {
    setLoading(true)
    api.getTeachers()
      .then(setTeachers)
      .catch(() => showToast('Failed to load teachers', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const filtered = teachers.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.subject.toLowerCase().includes(search.toLowerCase()) ||
    (t.email ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => { setEditTarget(null); setForm({ name: '', subject: '', email: '', phone: '' }); setModal(true) }
  const openEdit = (t) => { setEditTarget(t); setForm({ name: t.name, subject: t.subject, email: t.email ?? '', phone: t.phone ?? '' }); setModal(true) }

  const handleSave = async () => {
    if (!form.name.trim() || !form.subject) { showToast('Name and Subject are required', 'warning'); return }
    try {
      if (editTarget) {
        await api.updateTeacher(editTarget.id, form)
        showToast('Teacher updated!', 'success')
      } else {
        await api.createTeacher(form)
        showToast(`${form.name} added!`, 'success')
      }
      setModal(false); load()
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleDelete = async (t) => {
    if (!confirm(`Remove ${t.name}?`)) return
    try { await api.deleteTeacher(t.id); showToast(`${t.name} removed`, 'success'); load() }
    catch (e) { showToast(e.message, 'error') }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>👨‍🏫 Teachers</h2>
          <p>{teachers.length} teachers across {[...new Set(teachers.map(t => t.subject))].length} subjects</p>
        </div>
        <button className="btn-primary" onClick={openAdd}>+ Add Teacher</button>
      </div>

      <div className="page-table-wrapper">
        <div className="page-table-header">
          <div className="table-controls">
            <div className="table-search">
              <span>🔍</span>
              <input placeholder="Search by name, subject, email…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{filtered.length} results</span>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">⏳ Loading teachers…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👨‍🏫</div>
            <h3>{search ? 'No results' : 'No teachers yet'}</h3>
            <p>{search ? 'Try another search' : 'Click "Add Teacher" to get started.'}</p>
          </div>
        ) : (
          <table className="full-data-table">
            <thead>
              <tr><th>#</th><th>Name</th><th>Subject</th><th>Email</th><th>Phone</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => {
                const sc = subjectStyle(t.subject)
                return (
                  <tr key={t.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: `hsl(${t.id * 61 % 360}, 55%, 88%)`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 14, fontWeight: 700,
                          color: `hsl(${t.id * 61 % 360}, 55%, 35%)`,
                          flexShrink: 0,
                        }}>{t.name[0]}</div>
                        <span style={{ fontWeight: 600 }}>{t.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className="status-pill" style={{ background: sc.bg, color: sc.color }}>{t.subject}</span>
                    </td>
                    <td>{t.email || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td>{t.phone || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="delete-btn" onClick={() => openEdit(t)}>✏️</button>
                        <button className="delete-btn" onClick={() => handleDelete(t)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)}
        title={editTarget ? 'Edit Teacher' : 'Add New Teacher'}
        subtitle={editTarget ? 'Update teacher information' : 'Register a new teacher'}>
        <div className="form-row"><label className="form-label">Full Name *</label>
          <input className="form-input" placeholder="e.g. Dr. Ramesh Gupta" value={form.name}
            onChange={e => setForm(f => ({...f, name: e.target.value}))} /></div>
        <div className="form-row"><label className="form-label">Subject *</label>
          <select className="form-input form-select" value={form.subject} onChange={e => setForm(f => ({...f, subject: e.target.value}))}>
            <option value="">Select Subject</option>
            {SUBJECTS.map(s => <option key={s}>{s}</option>)}
          </select></div>
        <div className="form-row"><label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="teacher@shschools.edu" value={form.email}
            onChange={e => setForm(f => ({...f, email: e.target.value}))} /></div>
        <div className="form-row"><label className="form-label">Phone</label>
          <input className="form-input" placeholder="e.g. 9876543210" value={form.phone}
            onChange={e => setForm(f => ({...f, phone: e.target.value}))} /></div>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>{editTarget ? 'Save Changes' : 'Add Teacher'}</button>
        </div>
      </Modal>
    </div>
  )
}