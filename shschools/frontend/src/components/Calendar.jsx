import { useState } from 'react'

const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December']
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

export default function Calendar({ eventDates = [], showToast }) {
  const today = new Date()
  const [cur, setCur] = useState(new Date(today.getFullYear(), today.getMonth(), 1))

  const year  = cur.getFullYear()
  const month = cur.getMonth()

  const firstDay    = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const prevDays    = new Date(year, month, 0).getDate()

  const cells = []
  for (let i = firstDay - 1; i >= 0; i--)
    cells.push({ day: prevDays - i, cur: false })
  for (let d = 1; d <= daysInMonth; d++)
    cells.push({ day: d, cur: true })
  while (cells.length % 7 !== 0)
    cells.push({ day: cells.length - firstDay - daysInMonth + 1, cur: false })

  const isToday    = (d) => today.getFullYear() === year && today.getMonth() === month && today.getDate() === d
  const isEvent    = (d) => eventDates.includes(d)

  return (
    <div>
      {/* Nav */}
      <div className="cal-nav">
        <button className="cal-nav-btn" onClick={() => setCur(new Date(year, month - 1, 1))}>‹</button>
        <span className="cal-month">{MONTHS[month]} {year}</span>
        <button className="cal-nav-btn" onClick={() => setCur(new Date(year, month + 1, 1))}>›</button>
      </div>

      {/* Day headers */}
      <div className="cal-grid">
        {DAYS.map(d => <div key={d} className="cal-day-header">{d}</div>)}

        {cells.map((cell, i) => {
          let cls = 'cal-day'
          if (!cell.cur)        cls += ' other-month'
          else if (isToday(cell.day))  cls += ' today'
          else if (isEvent(cell.day))  cls += ' event-day'
          return (
            <button
              key={i}
              className={cls}
              onClick={() => cell.cur && showToast?.(`${MONTHS[month]} ${cell.day}, ${year}`, 'info')}
            >
              {String(cell.day).padStart(2, '0')}
            </button>
          )
        })}
      </div>
    </div>
  )
}