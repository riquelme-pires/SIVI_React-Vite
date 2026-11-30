import { MetricCard } from '../MetricCard.jsx'
import { StatusBadge } from '../StatusBadge.jsx'
import { createOrderProgress, formatDate } from '../../domain/formatters.js'

const stages = ['Demanda', 'Match', 'Proposta', 'Pedido', 'Qualidade', 'Entrega']

function createAlerts(data) {
  const alerts = []
  data.inspections.filter((item) => item.result === 'Pendente').forEach((item) => {
    const order = data.orders.find((entry) => entry.id === item.orderId)
    alerts.push({
      id: item.id,
      title: 'Inspeção aguardando análise',
      detail: item.lot + (order ? ' · Pedido ' + order.code : ''),
      status: 'Qualidade',
      tone: 'warning',
    })
  })
  data.supplierResources.filter((item) => ['Alerta', 'Crítico'].includes(item.status)).forEach((item) => {
    alerts.push({
      id: item.id,
      title: item.name + ' · recurso reportado pelo fornecedor',
      detail: item.supplier + ' · ' + item.temperature + ' °C informados',
      status: item.status,
      tone: 'warning',
    })
  })
  data.orders.filter((order) => (
    order.expectedAt
    && order.stage !== 'Entregue'
    && new Date(order.expectedAt + 'T23:59:59') < new Date()
  )).forEach((order) => {
    alerts.push({
      id: order.id,
      title: 'Prazo de entrega precisa de atualização',
      detail: order.code + ' · previsão ' + formatDate(order.expectedAt),
      status: 'Atrasada',
      tone: 'danger',
    })
  })
  return alerts.slice(0, 4)
}

export function OverviewPage({ data, onNavigate, session }) {
  const isSupplier = session.role === 'supplier'
  const metrics = [
    {
      id: 'demandas',
      label: isSupplier ? 'Oportunidades compatíveis' : 'Demandas abertas',
      value: data.demands.filter((item) => item.status !== 'Pedido criado').length,
      detail: isSupplier ? 'Demandas alinhadas ao perfil da sua empresa' : 'Necessidades em busca ou comparação de propostas',
    },
    {
      id: 'propostas',
      label: isSupplier ? 'Propostas enviadas' : 'Propostas recebidas',
      value: data.proposals.filter((item) => item.status === 'Recebida').length,
      detail: isSupplier ? 'Condições enviadas para as compradoras' : 'Condições comerciais disponíveis para comparação',
    },
    {
      id: 'pedidos',
      label: 'Pedidos em andamento',
      value: data.orders.filter((item) => item.stage !== 'Entregue').length,
      detail: 'Etapas informadas no fluxo do fornecedor',
    },
    {
      id: 'qualidade',
      label: 'Inspeções pendentes',
      value: data.inspections.filter((item) => item.result === 'Pendente').length,
      detail: 'Lotes que aguardam registro de qualidade',
    },
  ]
  const alerts = createAlerts(data)
  const recentOrders = data.orders.slice(0, 3)

  return (
    <>
      <section className="overview-hero">
        <div className="hero-copy">
          <p className="eyebrow">PAINEL COMERCIAL</p>
          <h1>Visão geral</h1>
          <p>Organize necessidades de compra, compare propostas e acompanhe os pedidos e lotes vinculados.</p>
          <div className="hero-actions">
            {!isSupplier && <button className="button button-outline" type="button" onClick={() => onNavigate('catalogo')}>Comprar peças</button>}
            <button className="button button-primary" type="button" onClick={() => onNavigate(isSupplier ? 'fornecedores' : 'demandas')}>
              {isSupplier ? 'Explorar oportunidades' : 'Nova demanda'}
            </button>
            <span className="hero-caption">{session.company} · {isSupplier ? 'perfil de fornecedor' : 'perfil de comprador'} · dados demonstrativos</span>
          </div>
        </div>
        <div className="hero-mascot-card">
          <img src="/assets/full-character.png" alt="Raposa mascote do SIVI" />
        </div>
      </section>


      <section className="metrics-section" aria-labelledby="metrics-title">
        <div className="section-heading">
          <div>
            <p className="section-kicker">ACOMPANHAMENTO DA OPERAÇÃO</p>
            <h2 id="metrics-title">Resumo do fluxo</h2>
          </div>
          <button className="quiet-button" type="button" onClick={() => onNavigate('pedidos')}>Abrir pedidos <span aria-hidden="true">→</span></button>
        </div>
        <div className="metric-grid">
          {metrics.map((metric) => (
            <MetricCard key={metric.id} category={metric.id} label={metric.label}
              value={String(metric.value).padStart(2, '0')} detail={metric.detail} />
          ))}
        </div>
      </section>

      <div className="dashboard-columns">
        <section className="panel order-panel" aria-labelledby="orders-title">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">EXECUÇÃO COMPARTILHADA</p>
              <h2 id="orders-title">Pedidos em acompanhamento</h2>
            </div>
            <button className="text-link" type="button" onClick={() => onNavigate('pedidos')}>Ver jornada <span aria-hidden="true">→</span></button>
          </div>
          <p className="panel-description">Estoque e produção permanecem sob responsabilidade do fornecedor; o SIVI organiza os marcos compartilhados.</p>
          <ul className="order-list">
            {recentOrders.map((order) => {
              const progress = createOrderProgress(order.stage)
              return (
                <li className="order-item" key={order.id}>
                  <div className="order-item-main">
                    <div className="order-identification">
                      <span className="order-code">{order.code}</span>
                      <StatusBadge status={order.stage} />
                    </div>
                    <p className="order-parties">{order.buyer} <span aria-hidden="true">→</span> {order.supplier}</p>
                    <div className="order-progress" aria-label={'Etapa atual: ' + order.stage}>
                      {stages.map((step, index) => (
                        <span className={'progress-step' + (index <= progress ? ' is-complete' : '')} key={step} />
                      ))}
                    </div>
                    <p className="order-update">{order.product} · lote {order.lot}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="panel activity-panel" aria-labelledby="activity-title">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">PONTOS DE ATENÇÃO</p>
              <h2 id="activity-title">Acompanhe estes registros</h2>
            </div>
            <span className="activity-count">{String(alerts.length).padStart(2, '0')}</span>
          </div>
          <p className="panel-description">Pendências de qualidade, prazo ou recursos informados por fornecedores.</p>
          {alerts.length ? (
            <ul className="activity-list">
              {alerts.map((alert) => (
                <li className="activity-item" key={alert.id}>
                  <div className="activity-copy">
                    <div className="activity-titleline">
                      <strong className="activity-title">{alert.title}</strong>
                      <StatusBadge status={alert.status} tone={alert.tone} />
                    </div>
                    <p className="activity-detail">{alert.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="empty-inline">Nenhuma pendência demonstrativa no momento.</p>}
          <button className="text-link panel-bottom-link" type="button" onClick={() => onNavigate('qualidade')}>Ver qualidade e recursos <span aria-hidden="true">→</span></button>
        </section>
      </div>

      <section className="workflow-panel">
        <div className="panel-heading">
          <div>
            <p className="section-kicker">RASTREABILIDADE COMERCIAL</p>
            <h2>Da necessidade ao acompanhamento da entrega</h2>
          </div>
          <button className="quiet-button" type="button" onClick={() => onNavigate('rastreabilidade')}>Abrir rastreabilidade <span aria-hidden="true">→</span></button>
        </div>
        <ol className="workflow-list">
          {stages.map((step, index) => (
            <li className="workflow-step" key={step}>
              <span className="workflow-number">{String(index + 1).padStart(2, '0')}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
