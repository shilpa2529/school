const BASE = '/api'

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  // Stats
  getStats: ()                 => req('/stats'),

  // Students
  getStudents: ()              => req('/students'),
  createStudent: (data)        => req('/students', { method: 'POST', body: JSON.stringify(data) }),
  updateStudent: (id, data)    => req(`/students/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStudent: (id)          => req(`/students/${id}`, { method: 'DELETE' }),

  // Teachers
  getTeachers: ()              => req('/teachers'),
  createTeacher: (data)        => req('/teachers', { method: 'POST', body: JSON.stringify(data) }),
  updateTeacher: (id, data)    => req(`/teachers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTeacher: (id)          => req(`/teachers/${id}`, { method: 'DELETE' }),

  // Attendance
  getAttendance: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return req(`/attendance${qs ? '?' + qs : ''}`)
  },
  createAttendance: (data)     => req('/attendance', { method: 'POST', body: JSON.stringify(data) }),
  deleteAttendance: (id)       => req(`/attendance/${id}`, { method: 'DELETE' }),

  // Exams
  getExams: ()                 => req('/exams'),
  createExam: (data)           => req('/exams', { method: 'POST', body: JSON.stringify(data) }),
  deleteExam: (id)             => req(`/exams/${id}`, { method: 'DELETE' }),

  // Events
  getEvents: ()                => req('/events'),
  createEvent: (data)          => req('/events', { method: 'POST', body: JSON.stringify(data) }),
  deleteEvent: (id)            => req(`/events/${id}`, { method: 'DELETE' }),
}