export function Footer({ systemName, year }) {
  return (
    <footer className="app-footer" aria-label="Informações do sistema">
      <div className="footer-brand">
        <img src="/assets/head-mark.png" alt="" />
        <span>
          <strong>{systemName}</strong>
          <small>Plataforma de operações B2B</small>
        </span>
      </div>
      <span className="footer-copyright">© {year} {systemName} · Projeto acadêmico</span>
    </footer>
  )
}
