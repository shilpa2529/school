import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from '../components/Modals'

const SUBJECTS = ['Mathematics','Science','English','History','Arts','Computer Science','Physics','Chemistry']

function gradeClass(score) {
  if (!score || score === 0) return { bg: '#f5f3ff', color: '#7c3aed', label: 'N/A' }
  if (score >= 90) return { bg: '#dcfce7', color: '#16a34a', label: 'A+' }
  if (score >= 80) return { bg: '#dcfce7', color: '#16a34a', label: 'A'  }
  if (score >= 70) return { bg: '#fffbeb', color: '#d97706', label: 'B+' }
  if (score >= 60) return { bg: '#fffbeb', color: '#d97706', label: 'B'  }
  return { bg: '#fee2e2', color: '#dc2626', label: 'C' }
}

export default function Exams({ showToast }) {
  const [exams, setExams]     = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [modal, setModal]     = useState(false)
  const [form, setForm]       = useState({ name: '', subject: '', date: '', avg_score: '' })

  const load = () => {
    setLoading(true)
    api.getExams()
      .then(setExams)
      .catch(() => showToast('Failed to load exams', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const filtered = exams.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.subject.toLowerCase().includes(search.toLowerCase())
  )

  const handleSchedule = async () => {
    if (!form.name.trim() || !form.subject || !form.date) {
      showToast('Name, subject and date are required', 'warning'); return
    }
    try {
      await api.createExam({
        name: form.name,
        subject: form.subject,
        date: form.date,
        avg_score: parseFloat(form.avg_score) || 0,
      })
      showToast('Exam scheduled!', 'success')
      setModal(false)
      load()
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleDelete = async (exam) => {
    if (!confirm(`Delete "${exam.name}"?`)) return
    try { await api.deleteExam(exam.id); showToast('Exam deleted', 'success'); load() }
    catch (e) { showToast(e.message, 'error') }
  }

  // Subject distribution for mini summary
  const bySubject = SUBJECTS.reduce((acc, s) => {
    acc[s] = exams.filter(e => e.subject === s).length
    return acc
  }, {})
  const maxCount = Math.max(...Object.values(bySubject), 1)

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>📝 Examinations</h2>
          <p>{exams.length} exams scheduled across {[...new Set(exams.map(e => e.subject))].length} subjects</p>
        </div>
        <button className="btn-primary" onClick={() => { setForm({ name: '', subject: '', date: '', avg_score: '' }); setModal(true) }}>
          + Schedule Exam
        </button>
      </div>

      {/* Subject overview */}
      {exams.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header"><span className="card-title">📊 Exams by Subject</span></div>
          <div className="card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', paddingTop: 12 }}>
            {SUBJECTS.filter(s => bySubject[s] > 0).map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 160 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{s}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--purple)' }}>{bySubject[s]}</span>
                  </div>
                  <div style={{ background: 'var(--border)', borderRadius: 4, height: 6 }}>
                    <div style={{
                      background: 'var(--purple)', borderRadius: 4, height: 6,
                      width: `${(bySubject[s] / maxCount) * 100}%`,
                      transition: 'width 0.4s',
                    }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="page-table-wrapper">
        <div className="page-table-header">
          <div className="table-controls">
            <div className="table-search">
              <span>🔍</span>
              <input placeholder="Search by exam name or subject…" value={search}
                onChange={e => setSearch(e.target.value)} />
            </div>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{filtered.length} results</span>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">⏳ Loading exams…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>{search ? 'No results' : 'No exams scheduled'}</h3>
            <p>{search ? 'Try another search' : 'Click "Schedule Exam" to add the first exam.'}</p>
          </div>
        ) : (
          <table className="full-data-table">
            <thead>
              <tr><th>#</th><th>Exam Name</th><th>Subject</th><th>Date</th><th>Avg Score</th><th>Grade</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((exam, i) => {
                const g = gradeClass(exam.avg_score)
                return (
                  <tr key={exam.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{exam.name}</td>
                    <td>
                      <span className="status-pill" style={{ background: '#f5f3ff', color: '#7c3aed' }}>{exam.subject}</span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {exam.date
                        ? new Date(exam.date + 'T00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                        : '—'}
                    </td>
                    <td>
                      {exam.avg_score > 0
                        ? <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700 }}>{exam.avg_score}%</span>
                        : <span style={{ color: 'var(--text-muted)' }}>Pending</span>}
                    </td>
                    <td>
                      {exam.avg_score > 0
                        ? <span className="status-pill" style={{ background: g.bg, color: g.color }}>{g.label}</span>
                        : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>}
                    </td>
                    <td><button className="delete-btn" onClick={() => handleDelete(exam)}>🗑️</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Schedule Exam" subtitle="Create a new exam or test">
        <div className="form-row">
          <label className="form-label">Exam Name *</label>
          <input className="form-input" placeholder="e.g. Mid-Term Mathematics" value={form.name}
            onChange={e => setForm(f => ({...f, name: e.target.value}))} />
        </div>
        <div className="form-row">
          <label className="form-label">Subject *</label>
          <select className="form-input form-select" value={form.subject}
            onChange={e => setForm(f => ({...f, subject: e.target.value}))}>
            <option value="">Select Subject</option>
            {SUBJECTS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="form-row">
          <label className="form-label">Exam Date *</label>
          <input className="form-input" type="date" value={form.date}
            onChange={e => setForm(f => ({...f, date: e.target.value}))} />
        </div>
        <div className="form-row">
          <label className="form-label">Average Score (optional)</label>
          <input className="form-input" type="number" min="0" max="100" placeholder="e.g. 82.5"
            value={form.avg_score}
            onChange={e => setForm(f => ({...f, avg_score: e.target.value}))} />
        </div>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={handleSchedule}>Schedule Exam</button>
        </div>
      </Modal>
    </div>
  )
}