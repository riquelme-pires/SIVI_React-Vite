const icons = {
  compras: <><path d="M2 3h3l2.7 12h11.6L22 7H6" /><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /></>,
  vendas: <><path d="M3 10l2-6h14l2 6M3 10c0 3 4 3 4.5 0 .5 3 4 3 4.5 0 .5 3 4 3 4.5 0 .5 3 4.5 3 4.5 0M5 13v7h14v-7M9 20v-5h5v5" /></>,
  catalogo: <><path d="M3 4h6a4 4 0 0 1 3 1.5A4 4 0 0 1 15 4h6v15h-6a4 4 0 0 0-3 1.5A4 4 0 0 0 9 19H3zM12 5.5v15" /></>,
  recebimentos: <><path d="M3 12h5l2 3h4l2-3h5l-2 8H5zM12 3v8m-3-3 3 3 3-3" /></>,
  overview: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  demandas: <><path d="M8 5H5v16h14V5h-3" /><rect x="8" y="3" width="8" height="4" rx="1.5" /><path d="M8 12h8m-8 4h5" /></>,
  fornecedores: <><path d="M3 21V10l6 3V9l6 3V4h4l2 17H3Z" /><path d="M6 17h1m4 0h1m4 0h1" /></>,
  oportunidades: <><circle cx="10" cy="10" r="6.5" /><path d="m15 15 5.5 5.5M7 10h6m-3-3v6" /></>,
  esclarecimentos: <><path d="M4 4h13a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-5 4v-4H3V6a2 2 0 0 1 1-2Z" /><path d="M7 8h8m-8 3h5" /></>,
  propostas: <><path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h5" /></>,
  pedidos: <><path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5" /></>,
  qualidade: <><path d="m12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5z" /><path d="m8.5 11.5 2.5 2.5 4.5-5" /></>,
  rastreabilidade: <><circle cx="5" cy="5" r="2" /><circle cx="19" cy="19" r="2" /><path d="M7 5h9a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 0 0 0 7h9" /></>,
  perfil: <><path d="M4 21V3h12v18M16 9h4v12M2 21h20M8 7h1m3 0h1m-5 4h1m3 0h1m-5 4h1m2 6v-4h2v4" /></>,
  configuracoes: <><path d="m10 3 .6-1h2.8l.6 2 2 .9 2.1-.6 1.7 2.4-1.2 1.8.5 2.2 1.9 1v2.7l-2 .8-.9 2 1 1.9-2.2 1.8-2-.9-2 .7-.8 1.6H9.6l-.7-2-2-.9-2 .6-1.7-2.3 1.2-1.9-.5-2.1-1.9-1v-2.6l2-.9.9-2-.8-1.9 2.1-1.8 2 .9 1.8-.7Z" /><circle cx="11.8" cy="12" r="3.1" /></>,
}

export function MenuIcon({ name }) {
  return <svg className="menu-icon" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" focusable="false">{icons[name]}</svg>
}
