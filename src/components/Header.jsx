function getInitials(name) {
  return String(name || 'SIVI')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase('pt-BR') || '')
    .join('')
}

export function Header({ systemName, productName, contextLabel, dataMode, session, onLogout }) {
  const roleLabel = session.role === 'supplier' ? 'Fornecedor' : 'Comprador'
  return (
    <header className="topbar">
      <a className="skip-link" href="#conteudo-sivi">Pular para o conteúdo</a>
      <a className="brand-lockup" href="#inicio" aria-label={systemName + ' — início'}>
        <img src="/assets/head-mark.png" alt="" className="brand-mark-image" />
        <span className="sr-only">{productName}</span>
        <span className="brand-copy">
          <strong>{systemName}</strong>
          <small>{contextLabel}</small>
        </span>
      </a>
      <div className="topbar-meta">
        <span className="data-disclosure"><span className="status-dot" aria-hidden="true" />{dataMode}</span>
        <div className="signed-user">
          <span className="profile-avatar" aria-hidden="true">{getInitials(session.displayName)}</span>
          <span className="signed-user-copy"><strong>{session.displayName}</strong><small>{roleLabel} · {session.company}</small></span>
        </div>
        <button className="logout-button" type="button" onClick={onLogout}>Sair</button>
      </div>
    </header>
  )
}
