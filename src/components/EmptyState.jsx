export function EmptyState({ title, detail, mascot = false }) {
  return (
    <div className="empty-state">
      {mascot ? <img src="/assets/em-pe.png" alt="" /> : null}
      <div>
        <strong>{title}</strong>
        <p>{detail}</p>
      </div>
    </div>
  )
}
