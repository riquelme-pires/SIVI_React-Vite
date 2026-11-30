import { EmptyState } from '../EmptyState.jsx'
import { PageHeading } from '../PageHeading.jsx'
import { StatusBadge } from '../StatusBadge.jsx'
import { createOrderProgress, formatDate, formatQuantity } from '../../domain/formatters.js'

const nextAction = {
  'Aguardando programação': 'Registrar início da produção',
  'Em produção': 'Enviar lote para inspeção',
  'Aguardando correção': 'Retomar produção após correção',
  'Liberado para expedição': 'Registrar expedição',
  'Em transporte': 'Registrar entrega',
}

const progressLabels = ['Programação', 'Produção', 'Inspeção', 'Expedição', 'Transporte', 'Entrega']

export function OrdersPage({ data, onAdvanceOrder, onNavigate, canReportStage = false }) {
  return (
    <>
      <PageHeading
        eyebrow={canReportStage ? 'EXECUÇÃO DO FORNECEDOR' : 'ACOMPANHAMENTO DE PEDIDOS'}
        title="Pedidos"
        description={canReportStage ? 'Registre os marcos de execução que sua empresa informa à compradora.' : 'Acompanhe os marcos comerciais e as atualizações comunicadas pelos fornecedores.'}
      />
      {data.orders.length ? (
        <div className="order-cards">
          {data.orders.map((order) => {
            const progress = createOrderProgress(order.stage)
            const resource = data.supplierResources.find((item) => item.linkedOrderId === order.id)
            const action = nextAction[order.stage]
            return (
              <article className="panel order-detail-card" key={order.id}>
                <div className="order-card-heading">
                  <div>
                    <p className="section-kicker">{order.code} · {order.lot}</p>
                    <h2>{order.product}</h2>
                    <p className="order-parties">{order.buyer} <span aria-hidden="true">→</span> {order.supplier}</p>
                  </div>
                  <StatusBadge status={order.stage} />
                </div>
                <div className="order-card-meta">
                  <span><strong>Quantidade</strong>{formatQuantity(order.quantity, order.unit)}</span>
                  <span><strong>Previsão informada</strong>{formatDate(order.expectedAt)}</span>
                  <span><strong>Etapas registradas</strong>{(order.timeline || []).length}</span>
                </div>
                <div className="order-stepper">
                  {progressLabels.map((label, index) => (
                    <div className={'stepper-item' + (index <= progress ? ' is-complete' : '')} key={label}>
                      <span className="stepper-dot">{String(index + 1).padStart(2, '0')}</span>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
                {resource ? (
                  <div className="resource-callout">
                    <div><strong>{resource.name}</strong><p>Capacidade informada por {resource.supplier} · {resource.temperature} °C · {resource.rpm} rpm</p></div>
                    <StatusBadge status={resource.status} />
                  </div>
                ) : null}
                <div className="order-card-footer">
                  {order.stage === 'Aguardando inspeção' ? (
                    canReportStage
                      ? <span className="role-note-box">Lote enviado; aguardando avaliação de qualidade.</span>
                      : <button className="button button-outline" type="button" onClick={() => onNavigate('qualidade', order.id)}>Registrar inspeção do lote</button>
                  ) : action && canReportStage ? (
                    <button className="button button-primary" type="button" onClick={() => onAdvanceOrder(order.id)}>{action}</button>
                  ) : action ? (
                    <span className="role-note-box">A próxima atualização será informada pelo fornecedor.</span>
                  ) : order.stage === 'Entregue' && !order.receivedAt && !canReportStage ? (
                    <button className="button button-outline" type="button" onClick={() => onNavigate('recebimentos')}>Conferir recebimentos</button>
                  ) : <span className="inline-confirmation">{order.receivedAt ? 'Recebimento confirmado pela compradora' : 'Entrega informada pelo fornecedor'}</span>}
                  <button className="button button-outline" onClick={() => onNavigate('detalhe', order.id)}>Detalhe do pedido e do lote</button>
                  <button className="quiet-button" type="button" onClick={() => onNavigate('rastreabilidade', order.id)}>Ver rastreabilidade <span aria-hidden="true">→</span></button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState title="Nenhum pedido em acompanhamento" detail="Aceite uma proposta para gerar um pedido vinculado." mascot />
      )}
    </>
  )
}
