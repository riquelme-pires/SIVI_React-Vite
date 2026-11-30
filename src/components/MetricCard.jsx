export function MetricCard({ id, label, value, detail, status, category }) {
  return (
    <article className={`metric-card metric-${category || 'neutral'}`} id={id}>
      <div className="metric-topline">
        <p className="metric-label">{label}</p>
      </div>
      <strong className="metric-value">{value}</strong>
      <div className="metric-bottomline">
        {status && <span className="metric-status">{status}</span>}
        <p className="metric-detail">{detail}</p>
      </div>
    </article>
  )
}
