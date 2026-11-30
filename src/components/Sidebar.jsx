import { useRef, useState } from 'react'
import { MenuIcon } from './MenuIcon.jsx'

const buyerItems = [
  { id: 'overview', label: 'Painel de compras' },
  { id: 'catalogo', label: 'Comprar peças' },
  { id: 'pedidos', label: 'Meus pedidos' },
  { id: 'demandas', label: 'Minhas demandas' },
  { id: 'fornecedores', label: 'Buscar fornecedores' },
  { id: 'propostas', label: 'Propostas recebidas' },
  { id: 'esclarecimentos', label: 'Esclarecimentos' },
  { id: 'perfil', label: 'Perfil da compradora' },
]

const supplierItems = [
  { id: 'overview', label: 'Painel de vendas' },
  { id: 'pedidos', label: 'Pedidos recebidos' },
  { id: 'fornecedores', label: 'Oportunidades de cotação', icon: 'oportunidades' },
  { id: 'propostas', label: 'Propostas enviadas' },
  { id: 'esclarecimentos', label: 'Esclarecimentos' },
  { id: 'perfil', label: 'Perfil industrial' },
]

const trackingItems = [
  { id: 'qualidade', label: 'Qualidade' },
  { id: 'rastreabilidade', label: 'Rastreabilidade' },
]
const buyerTracking = [...trackingItems, { id: 'recebimentos', label: 'Recebimentos' }]
const settingsItem = { id: 'configuracoes', label: 'Configurações' }

function MenuButton({ item, activeItem, onNavigate }) {
  const active = item.id === activeItem
  return (
    <button className={'nav-link' + (active ? ' is-active' : '')} type="button"
      onClick={() => onNavigate(item.id)} aria-current={active ? 'page' : undefined}>
      <MenuIcon name={item.icon || item.id} />
      <span>{item.label}</span>
    </button>
  )
}

function MenuGroup({ id, label, icon, items, activeItem, onNavigate }) {
  const compact = () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 61.99rem)').matches
  const [expanded, setExpanded] = useState(() => !compact())
  const toggle = useRef(null)

  function selectItem(view) {
    onNavigate(view)
    if (compact()) {
      toggle.current?.focus()
      setExpanded(false)
    }
  }

  return (
    <div className="nav-group">
      <h2 className="nav-group-title">
        <button className="nav-toggle" id={'nav-' + id} ref={toggle} type="button" aria-expanded={expanded}
          aria-controls={'links-' + id} onClick={() => setExpanded(!expanded)}>
          <MenuIcon name={icon} /><span>{label}</span><span className="nav-chevron" aria-hidden="true" />
        </button>
      </h2>
      <ul className="nav-list" id={'links-' + id} aria-labelledby={'nav-' + id} hidden={!expanded}>
        {items.map((item) => <li key={item.id}><MenuButton item={item} activeItem={activeItem} onNavigate={selectItem} /></li>)}
      </ul>
    </div>
  )
}

export function Sidebar({ activeItem = 'overview', onNavigate, session }) {
  const isSupplier = session.role === 'supplier'
  return (
    <aside className="sidebar">
      <div className="sidebar-heading">
        <span className="sidebar-kicker">{isSupplier ? 'EMPRESA FORNECEDORA' : 'EMPRESA COMPRADORA'}</span>
        <span className="workspace-name">{session.company}</span>
      </div>
      <nav className="sidebar-groups" aria-label="Navegação principal">
        <MenuGroup key={session.role} id={isSupplier ? 'vendas' : 'compras'} label={isSupplier ? 'Vendas' : 'Compras'}
          icon={isSupplier ? 'vendas' : 'compras'} items={isSupplier ? supplierItems : buyerItems} activeItem={activeItem} onNavigate={onNavigate} />
        <MenuGroup id="lotes" label="Lotes e entregas" icon="recebimentos" items={isSupplier ? trackingItems : buyerTracking}
          activeItem={activeItem} onNavigate={onNavigate} />
        <div className="nav-group nav-settings">
          <MenuButton item={settingsItem} activeItem={activeItem} onNavigate={onNavigate} />
        </div>
      </nav>
    </aside>
  )
}
