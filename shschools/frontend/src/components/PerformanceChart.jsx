export default function PerformanceChart({ data = [] }) {
  const max = 100
  const scale = (v) => (v / max) * 140

  return (
    <div>
      <div className="perf-legend">
        <div className="legend-item"><span className="legend-dot" style={{ background: '#7c3aed' }} />Govt Schools</div>
        <div className="legend-item"><span className="legend-dot" style={{ background: '#f59e0b' }} />Private Schools</div>
        <div className="legend-item"><span className="legend-dot" style={{ background: '#22c55e' }} />District Avg</div>
      </div>

      <div style={{ display: 'flex' }}>
        <div className="y-axis">
          {['100%','75%','50%','25%','0%'].map(l => <span key={l}>{l}</span>)}
        </div>
        <div style={{ flex: 1 }}>
          <div className="chart-wrap">
            {data.map(q => (
              <div key={q.label} className="chart-bar-group">
                <div className="bar" style={{ height: scale(q.govt),    background: '#7c3aed' }} title={`Govt: ${q.govt}%`} />
                <div className="bar" style={{ height: scale(q.private), background: '#f59e0b' }} title={`Private: ${q.private}%`} />
                <div className="bar" style={{ height: scale(q.avg),     background: '#22c55e' }} title={`Avg: ${q.avg}%`} />
              </div>
            ))}
          </div>
          <div className="chart-labels">
            {data.map(q => <div key={q.label} className="chart-label">{q.label}</div>)}
          </div>
        </div>
      </div>
    </div>
  )
}