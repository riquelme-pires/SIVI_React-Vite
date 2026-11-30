import { useState } from 'react'
import { EmptyState } from '../EmptyState.jsx'
import { PageHeading } from '../PageHeading.jsx'
import { StatusBadge } from '../StatusBadge.jsx'
import { LotDocuments } from '../LotDocuments.jsx'
import { LotQuality } from '../LotQuality.jsx'
import { formatDate, formatQuantity, formatCurrency } from '../../domain/formatters.js'

function eventDate(value) {
  if (!value) return 'Data não informada'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function TraceabilityPage({ data, session, detail, initialOrderId, onNavigate, onRegister, onOpen, onRespond, onResolve }) {
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId || '')
  const [search, setSearch] = useState('')
  const filteredOrders = data.orders.filter((order) => {
    const query = search.trim().toLocaleLowerCase('pt-BR')
    return !query || [order.code, order.lot, order.product, order.buyer, order.supplier]
      .some((value) => value.toLocaleLowerCase('pt-BR').includes(query))
  })
  const selectedOrder = filteredOrders.find((order) => order.id === selectedOrderId) || (!detail && filteredOrders[0])
  const proposal = selectedOrder && data.proposals.find((item) => item.id === selectedOrder.proposalId)
  const demand = selectedOrder && data.demands.find((item) => item.id === selectedOrder.demandId)
  const inspection = selectedOrder && data.inspections.find((item) => item.orderId === selectedOrder.id)
  const events = selectedOrder
    ? [...(selectedOrder.timeline || [])].sort((a, b) => new Date(a.at) - new Date(b.at))
    : []

  return (
    <>
      <PageHeading
        eyebrow="RASTREABILIDADE COMERCIAL E DE LOTE"
        title={detail ? 'Detalhe do pedido e do lote' : 'Rastreabilidade'}
        description={detail ? selectedOrder?.product : 'Consulte como uma necessidade se conectou à proposta, ao pedido, ao lote e aos registros de qualidade.'}
        action={detail && <button className="button button-outline" onClick={() => onNavigate('pedidos')}>Voltar aos pedidos</button>}
      />
      {!detail && <section className="panel trace-search-panel">
        <label className="search-field">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar pedido, lote, produto ou empresa" aria-label="Buscar pedido ou lote" />
        </label>
        {filteredOrders.length ? (
          <label className="field trace-select">
            Pedido para consultar
            <select value={selectedOrder?.id || ''} onChange={(event) => setSelectedOrderId(event.target.value)}>
              {filteredOrders.map((order) => <option value={order.id} key={order.id}>{order.code} · {order.lot} · {order.product}</option>)}
            </select>
          </label>
        ) : null}
      </section>}

      {!selectedOrder ? (
        <EmptyState title="Nenhum pedido encontrado" detail="Ajuste os termos da busca ou aceite uma proposta para gerar um pedido." mascot />
      ) : (
        <div className="trace-layout">
          <section className="panel trace-panel" aria-labelledby="trace-timeline-title">
            <div className="panel-heading">
              <div><p className="section-kicker">JORNADA DO REGISTRO</p><h2 id="trace-timeline-title">{selectedOrder.code} · {selectedOrder.lot}</h2></div>
              <StatusBadge status={selectedOrder.stage} />
            </div>
            <p className="panel-description">{selectedOrder.product} · {formatQuantity(selectedOrder.quantity, selectedOrder.unit)}</p>
            {events.length ? (
              <ol className="timeline-list">
                {events.map((event, index) => (
                  <li className="timeline-event" key={event.id || event.title + index}>
                    <span className="timeline-marker" aria-hidden="true" />
                    <div className="timeline-copy">
                      <div className="timeline-heading"><strong>{event.title}</strong><time>{eventDate(event.at)}</time></div>
                      <p>{event.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : <EmptyState title="Histórico ainda não registrado" detail="Os marcos serão apresentados quando forem atualizados." />}
          </section>

          <aside className="trace-aside">
            <section className="panel lot-card">
              <p className="section-kicker">IDENTIFICAÇÃO DO LOTE</p>
              <strong className="lot-code">{selectedOrder.lot}</strong>
              <p>Etiqueta demonstrativa para localizar o lote dentro do fluxo deste protótipo.</p>
              <div className="lot-divider" />
              <dl className="trace-facts">
                <div><dt>Compradora</dt><dd>{selectedOrder.buyer}</dd></div>
                <div><dt>Fornecedor</dt><dd>{selectedOrder.supplier}</dd></div>
                <div><dt>Quantidade</dt><dd>{formatQuantity(selectedOrder.quantity, selectedOrder.unit)}</dd></div>
                <div><dt>Previsão informada</dt><dd>{formatDate(selectedOrder.expectedAt)}</dd></div>
              </dl>
            </section>
            <section className="panel trace-links">
              <p className="section-kicker">REGISTROS RELACIONADOS</p>
              <h2>Origem e qualidade</h2>
              {selectedOrder.catalogItemId ? (
                <div className="trace-link-row"><span>Origem do pedido</span><strong>Catálogo de peças</strong></div>
              ) : <>
                <div className="trace-link-row"><span>Demanda</span><strong>{demand?.code || 'Indisponível'}</strong></div>
                <div className="trace-link-row"><span>Proposta</span><strong>{proposal?.code || 'Indisponível'}</strong></div>
              </>}
              <div className="trace-link-row"><span>Inspeção</span><strong>{inspection?.code || 'Pendente de registro'}</strong></div>
              <div className="trace-link-row"><span>Documentos do lote</span><strong>{selectedOrder.documents?.length || 0}</strong></div>
              <div className="trace-link-row"><span>Não conformidades abertas</span><strong>{selectedOrder.issues?.filter((item) => item.status !== 'Resolvida').length || 0}</strong></div>
              {!detail && <button className="button button-outline" onClick={() => onNavigate('detalhe', selectedOrder.id)}>Consultar detalhe do lote</button>}
              {inspection ? <StatusBadge status={inspection.result} /> : null}
            </section>
            {detail && <section className="panel trace-links">
              <h2>Resumo comercial</h2>
              {selectedOrder.catalogItemId ? <>
                <div className="trace-link-row"><span>Preço unitário</span><strong>{formatCurrency(selectedOrder.unitPrice)}</strong></div>
                <div className="trace-link-row"><span>Valor do pedido</span><strong>{formatCurrency(selectedOrder.unitPrice * selectedOrder.quantity)}</strong></div>
                <div className="trace-link-row"><span>Prazo estimado</span><strong>{selectedOrder.leadTimeDays} dias úteis</strong></div>
              </> : proposal ? <>
                <div className="trace-link-row"><span>Preço unitário</span><strong>{formatCurrency(proposal.unitPrice)}</strong></div>
                <div className="trace-link-row"><span>Valor do pedido</span><strong>{formatCurrency(proposal.unitPrice * selectedOrder.quantity)}</strong></div>
                <div className="trace-link-row"><span>Pagamento</span><strong>{proposal.paymentTerms}</strong></div>
                <div className="trace-link-row"><span>Prazo da proposta</span><strong>{proposal.leadTimeDays} dias</strong></div>
              </> : <p>Proposta indisponível.</p>}
            </section>}
            <div className="trace-mascot">
              <img src="/assets/em-pe.png" alt="" />
              <p><strong>Histórico conectado</strong><span>Os vínculos são dados fictícios mantidos neste navegador.</span></p>
            </div>
          </aside>
        </div>
      )}
      {detail && selectedOrder && <div className="lot-records" key={selectedOrder.id}>
        <LotQuality order={selectedOrder} inspections={data.inspections.filter((item) => item.orderId === selectedOrder.id)}
          session={session} onOpen={onOpen} onRespond={onRespond} onResolve={onResolve} />
        <LotDocuments order={selectedOrder} onRegister={onRegister} />
      </div>}
    </>
  )
}
