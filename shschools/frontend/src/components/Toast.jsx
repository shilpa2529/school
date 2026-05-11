const ICONS = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' }

export default function Toast({ msg, type = 'info' }) {
  return (
    <div className={`toast ${type}`}>
      <span className="toast-icon">{ICONS[type] ?? ICONS.info}</span>
      <span>{msg}</span>
    </div>
  )
}