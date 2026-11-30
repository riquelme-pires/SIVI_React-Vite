export function LoadingSpinner() {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <div>
        <strong>Preparando o painel</strong>
        <p>Carregando dados demonstrativos do SIVI.</p>
      </div>
      <img src="/assets/em-pe.png" alt="" className="loading-mascot" />
    </div>
  )
}
