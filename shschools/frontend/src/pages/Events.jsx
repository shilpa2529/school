import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from '../components/Modals'

const CATEGORIES = ['general','sports','academic','meeting','cultural']

const CATEGORY_META = {
  sports:   { label: 'Sports',   emoji: '🏃' },
  academic: { label: 'Academic', emoji: '📚' },
  meeting:  { label: 'Meeting',  emoji: '🤝' },
  cultural: { label: 'Cultural', emoji: '🎭' },
  general:  { label: 'General',  emoji: '📌' },
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr + 'T00:00').toLocaleDateString('en-GB', {
    day: '2-digit', month: 'long', year: 'numeric'
  })
}

function daysUntil(dateStr) {
  const d = new Date(dateStr + 'T00:00')
  const now = new Date(); now.setHours(0,0,0,0)
  const diff = Math.round((d - now) / 86400000)
  if (diff < 0)  return { label: `${Math.abs(diff)}d ago`, color: '#a09fc0' }
  if (diff === 0) return { label: 'Today',                 color: '#22c55e' }
  if (diff <= 7)  return { label: `In ${diff}d`,           color: '#f59e0b' }
  return { label: `In ${diff}d`,                           color: '#7c3aed' }
}

export default function Events({ showToast }) {
  const [events, setEvents]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [modal, setModal]         = useState(false)
  const [form, setForm]           = useState({ name: '', date: '', description: '', category: 'general' })

  const load = () => {
    setLoading(true)
    api.getEvents()
      .then(setEvents)
      .catch(() => showToast('Failed to load events', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const filtered = events.filter(e =>
    (e.name.toLowerCase().includes(search.toLowerCase()) ||
     (e.description ?? '').toLowerCase().includes(search.toLowerCase())) &&
    (!catFilter || e.category === catFilter)
  )

  const handleAdd = async () => {
    if (!form.name.trim() || !form.date) { showToast('Name and date are required', 'warning'); return }
    try {
      await api.createEvent(form)
      showToast('Event added!', 'success')
      setModal(false)
      load()
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleDelete = async (ev) => {
    if (!confirm(`Delete "${ev.name}"?`)) return
    try { await api.deleteEvent(ev.id); showToast('Event deleted', 'success'); load() }
    catch (e) { showToast(e.message, 'error') }
  }

  // Upcoming sort — soonest first
  const sorted = [...filtered].sort((a, b) => new Date(a.date) - new Date(b.date))

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>📅 School Events</h2>
          <p>{events.length} events — {events.filter(e => new Date(e.date + 'T00:00') >= new Date()).length} upcoming</p>
        </div>
        <button className="btn-primary" onClick={() => { setForm({ name: '', date: '', description: '', category: 'general' }); setModal(true) }}>
          + Add Event
        </button>
      </div>

      {/* Category summary strips */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        <button
          style={{
            border: `1.5px solid ${catFilter === '' ? 'var(--purple)' : 'var(--border)'}`,
            background: catFilter === '' ? '#f5f3ff' : 'var(--card)',
            color: catFilter === '' ? 'var(--purple)' : 'var(--text-secondary)',
            borderRadius: 10, padding: '6px 14px',
            fontSize: 12, fontWeight: 600, cursor: 'pointer',
          }}
          onClick={() => setCatFilter('')}
        >All ({events.length})</button>
        {CATEGORIES.filter(c => events.some(e => e.category === c)).map(c => {
          const count = events.filter(e => e.category === c).length
          const m = CATEGORY_META[c]
          const active = catFilter === c
          return (
            <button key={c}
              style={{
                border: `1.5px solid ${active ? 'var(--purple)' : 'var(--border)'}`,
                background: active ? '#f5f3ff' : 'var(--card)',
                color: active ? 'var(--purple)' : 'var(--text-secondary)',
                borderRadius: 10, padding: '6px 14px',
                fontSize: 12, fontWeight: 600, cursor: 'pointer',
              }}
              onClick={() => setCatFilter(c === catFilter ? '' : c)}
            >{m.emoji} {m.label} ({count})</button>
          )
        })}
      </div>

      {/* Search */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
        <div className="table-search">
          <span>🔍</span>
          <input placeholder="Search events…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 'auto' }}>{sorted.length} events</span>
      </div>

      {/* Events grid */}
      {loading ? (
        <div className="loading-spinner">⏳ Loading events…</div>
      ) : sorted.length === 0 ? (
        <div className="empty-state" style={{ background: 'var(--card)', borderRadius: 18, border: '1.5px solid var(--border)' }}>
          <div className="empty-icon">📅</div>
          <h3>{search || catFilter ? 'No results' : 'No events yet'}</h3>
          <p>{search || catFilter ? 'Try adjusting your filters' : 'Click "Add Event" to schedule the first school event.'}</p>
        </div>
      ) : (
        <div className="events-grid">
          {sorted.map(ev => {
            const meta  = CATEGORY_META[ev.category] ?? CATEGORY_META.general
            const until = daysUntil(ev.date)
            return (
              <div key={ev.id} className="event-card">
                <div className="event-card-header">
                  <span className={`event-tag ${ev.category ?? 'general'}`}>{meta.emoji} {meta.label}</span>
                  <button className="delete-btn" onClick={() => handleDelete(ev)}>🗑️</button>
                </div>

                <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 15, marginBottom: 6, color: 'var(--text-primary)' }}>
                  {ev.name}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>📅 {formatDate(ev.date)}</span>
                  <span style={{
                    marginLeft: 'auto',
                    fontSize: 11, fontWeight: 700,
                    color: until.color,
                    background: `${until.color}18`,
                    padding: '2px 8px', borderRadius: 20,
                  }}>{until.label}</span>
                </div>

                {ev.description && (
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {ev.description}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Add School Event" subtitle="Schedule a new event on the academic calendar">
        <div className="form-row">
          <label className="form-label">Event Name *</label>
          <input className="form-input" placeholder="e.g. Annual Sports Day" value={form.name}
            onChange={e => setForm(f => ({...f, name: e.target.value}))} />
        </div>
        <div className="form-row">
          <label className="form-label">Category</label>
          <select className="form-input form-select" value={form.category}
            onChange={e => setForm(f => ({...f, category: e.target.value}))}>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{CATEGORY_META[c].emoji} {CATEGORY_META[c].label}</option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <label className="form-label">Date *</label>
          <input className="form-input" type="date" value={form.date}
            onChange={e => setForm(f => ({...f, date: e.target.value}))} />
        </div>
        <div className="form-row">
          <label className="form-label">Description</label>
          <textarea className="form-input" rows={3} placeholder="Brief description of the event…" value={form.description}
            onChange={e => setForm(f => ({...f, description: e.target.value}))} />
        </div>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={handleAdd}>Add Event</button>
        </div>
      </Modal>
    </div>
  )
}