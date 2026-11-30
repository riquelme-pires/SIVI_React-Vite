import { EmptyState } from '../EmptyState.jsx'
import { PageHeading } from '../PageHeading.jsx'
import { StatusBadge } from '../StatusBadge.jsx'
import { formatDate, formatQuantity } from '../../domain/formatters.js'

export function ReceiptsPage({ orders, onConfirm, onNavigate }) {
  const deliveries = orders.filter((order) => ['Liberado para expedição', 'Em transporte', 'Entregue'].includes(order.stage))

  return (
    <>
      <PageHeading eyebrow="OPERAÇÃO" title="Recebimentos"
        description="Acompanhe os lotes liberados para expedição e confirme a quantidade recebida após a entrega." />
      <section className="panel list-panel" aria-labelledby="receipt-title">
        <div className="panel-heading"><h2 id="receipt-title">Conferência de lotes</h2><span className="activity-count">{deliveries.length}</span></div>
        {deliveries.length ? (
          <ul className="record-list">
            {deliveries.map((order) => (
              <li className="record-card" key={order.id}>
                <div className="record-heading">
                  <div><span className="record-code">{order.code} · {order.lot}</span><h3>{order.product}</h3></div>
                  <StatusBadge status={order.receivedAt ? 'Recebimento confirmado' : order.stage} tone={order.receivedAt ? 'success' : undefined} />
                </div>
                <p className="record-description">{order.supplier} · {formatQuantity(order.quantity, order.unit)}</p>
                {order.receivedAt ? (
                  <p className="record-meta">Recebimento integral confirmado em {formatDate(order.receivedAt)}.</p>
                ) : order.stage === 'Entregue' ? (
                  <button className="button button-primary" type="button" onClick={() => onConfirm(order.id)}>Confirmar recebimento integral</button>
                ) : (
                  <p className="record-meta">Previsão informada para {formatDate(order.expectedAt)}. A conferência abre quando o fornecedor registrar a entrega.</p>
                )}
                <div className="record-meta">
                  <button className="quiet-button" type="button" onClick={() => onNavigate('rastreabilidade', order.id)}>Ver histórico do lote</button>
                </div>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="Nenhum lote liberado para expedição" detail="Os pedidos da sua empresa aparecem aqui após a aprovação da inspeção." />}
      </section>
    </>
  )
}
