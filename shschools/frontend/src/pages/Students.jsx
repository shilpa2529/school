import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from '../components/Modals'

const CLASSES = ['8-A','8-B','9-A','9-B','10-A','10-B','10-C','11-A','11-B','11-C','12-A','12-B']

export default function Students({ showToast }) {
  const [students, setStudents]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [modal, setModal]         = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm]           = useState({ name: '', class_name: '', parent_name: '' })

  const load = () => {
    setLoading(true)
    api.getStudents()
      .then(setStudents)
      .catch(() => showToast('Failed to load students', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.class_name.toLowerCase().includes(search.toLowerCase()) ||
    (s.parent_name ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => {
    setEditTarget(null)
    setForm({ name: '', class_name: '', parent_name: '' })
    setModal(true)
  }

  const openEdit = (student) => {
    setEditTarget(student)
    setForm({ name: student.name, class_name: student.class_name, parent_name: student.parent_name ?? '' })
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.name.trim() || !form.class_name) { showToast('Name and Class are required', 'warning'); return }
    try {
      if (editTarget) {
        await api.updateStudent(editTarget.id, form)
        showToast('Student updated!', 'success')
      } else {
        await api.createStudent(form)
        showToast(`${form.name} registered!`, 'success')
      }
      setModal(false)
      load()
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleDelete = async (student) => {
    if (!confirm(`Delete ${student.name}?`)) return
    try {
      await api.deleteStudent(student.id)
      showToast(`${student.name} removed`, 'success')
      load()
    } catch (e) { showToast(e.message, 'error') }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>🎓 Students</h2>
          <p>{students.length} students enrolled across all classes</p>
        </div>
        <button className="btn-primary" onClick={openAdd}>+ Add Student</button>
      </div>

      <div className="page-table-wrapper">
        <div className="page-table-header">
          <div className="table-controls">
            <div className="table-search">
              <span>🔍</span>
              <input
                placeholder="Search by name, class, parent…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{filtered.length} results</span>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">⏳ Loading students…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎓</div>
            <h3>{search ? 'No results found' : 'No students yet'}</h3>
            <p>{search ? 'Try a different search term' : 'Click "Add Student" to register the first student.'}</p>
          </div>
        ) : (
          <table className="full-data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Class</th>
                <th>Parent / Guardian</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: '50%',
                        background: `hsl(${s.id * 47 % 360}, 60%, 88%)`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 14, fontWeight: 700,
                        color: `hsl(${s.id * 47 % 360}, 60%, 35%)`,
                        flexShrink: 0,
                      }}>{s.name[0]}</div>
                      <span style={{ fontWeight: 600 }}>{s.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="status-pill grade-a" style={{ background: '#f5f3ff', color: 'var(--purple)' }}>
                      Grade {s.class_name}
                    </span>
                  </td>
                  <td>{s.parent_name || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="delete-btn" onClick={() => openEdit(s)} title="Edit">✏️</button>
                      <button className="delete-btn" onClick={() => handleDelete(s)} title="Delete">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editTarget ? 'Edit Student' : 'Add New Student'}
        subtitle={editTarget ? 'Update student information' : 'Fill in the details to register a new student'}
      >
        <div className="form-row">
          <label className="form-label">Full Name *</label>
          <input className="form-input" placeholder="e.g. Jane Cooper" value={form.name}
            onChange={e => setForm(f => ({...f, name: e.target.value}))} />
        </div>
        <div className="form-row">
          <label className="form-label">Class *</label>
          <select className="form-input form-select" value={form.class_name}
            onChange={e => setForm(f => ({...f, class_name: e.target.value}))}>
            <option value="">Select Class</option>
            {CLASSES.map(c => <option key={c} value={c}>Grade {c}</option>)}
          </select>
        </div>
        <div className="form-row">
          <label className="form-label">Parent / Guardian</label>
          <input className="form-input" placeholder="Parent name" value={form.parent_name}
            onChange={e => setForm(f => ({...f, parent_name: e.target.value}))} />
        </div>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>
            {editTarget ? 'Save Changes' : 'Register Student'}
          </button>
        </div>
      </Modal>
    </div>
  )
}