import { FormField } from '../FormField.jsx'
import { useState } from 'react'
import { EmptyState } from '../EmptyState.jsx'
import { PageHeading } from '../PageHeading.jsx'
import { StatusBadge } from '../StatusBadge.jsx'
import { formatCurrency, formatDate } from '../../domain/formatters.js'
import { supplierDirectory } from '../../domain/companyProfiles.js'
import { findMatchingDemands } from '../../domain/supplierMatching.js'

const today = new Date().toISOString().slice(0, 10)

export function ProposalsPage({ data, session, selectedDemandId, onCreateProposal, onAcceptProposal }) {
  const isSupplier = session.role === 'supplier'
  const supplierProfile = isSupplier ? supplierDirectory(data).find((item) => item.company === session.company) : null
  const availableDemands = isSupplier
    ? findMatchingDemands(data.demands, supplierProfile).map((item) => item.demand)
    : data.demands.filter((demand) => demand.status !== 'Pedido criado')
  const [form, setForm] = useState({
    demandId: selectedDemandId || availableDemands[0]?.id || '',
    supplier: isSupplier ? session.company : '',
    unitPrice: '',
    leadTimeDays: '',
    paymentTerms: '',
    validity: '',
    note: '',
  })
  const [message, setMessage] = useState('')
  const formDemandId = availableDemands.some((demand) => demand.id === form.demandId)
    ? form.demandId
    : availableDemands[0]?.id || ''
  const selectedDemand = selectedDemandId
    ? data.demands.find((demand) => demand.id === selectedDemandId)
    : null
  const proposalsToShow = selectedDemand
    ? data.proposals.filter((proposal) => proposal.demandId === selectedDemand.id)
    : data.proposals

  function changeField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function submitProposal(event) {
    event.preventDefault()
    if (!isSupplier || !availableDemands.some((demand) => demand.id === formDemandId)) return
    onCreateProposal({ ...form, demandId: formDemandId, supplier: session.company })
    setForm((current) => ({
      ...current,
      demandId: formDemandId,
      supplier: session.company,
      unitPrice: '',
      leadTimeDays: '',
      paymentTerms: '',
      validity: '',
      note: '',
    }))
    setMessage('Proposta adicionada para comparação demonstrativa.')
  }

  const groupedProposals = proposalsToShow.map((proposal) => ({
    ...proposal,
    demand: data.demands.find((demand) => demand.id === proposal.demandId),
    orderExists: data.orders.some((order) => order.proposalId === proposal.id),
  }))

  return (
    <>
      <PageHeading
        eyebrow={isSupplier ? 'RESPOSTA DO FORNECEDOR' : 'COMPARAÇÃO COMERCIAL'}
        title="Propostas"
        description={isSupplier
          ? 'Prepare condições comerciais para uma oportunidade compatível com sua empresa.'
          : 'Compare preço, prazo e condições recebidos para as demandas da sua empresa.'}
      />
      {selectedDemand ? (
        <div className="selected-demand-strip"><span className="section-kicker">DEMANDA SELECIONADA</span><strong>{selectedDemand.code} · {selectedDemand.product}</strong></div>
      ) : null}
      <div className={isSupplier ? 'page-columns' : 'page-single-column'}>
        {isSupplier ? (
          <section className="panel form-panel" aria-labelledby="new-proposal-title">
            <div className="panel-heading"><div><p className="section-kicker">CONDIÇÃO COMERCIAL</p><h2 id="new-proposal-title">Enviar proposta demonstrativa</h2></div></div>
            {availableDemands.length ? (
              <form className="form-grid" onSubmit={submitProposal}>
                <FormField className="field field-wide">
                  Oportunidade
                  <select name="demandId" value={formDemandId} onChange={changeField} required>
                    {availableDemands.map((demand) => <option key={demand.id} value={demand.id}>{demand.code} · {demand.product}</option>)}
                  </select>
                </FormField>
                <label className="field field-wide">
                  Fornecedor
                  <input name="supplier" value={session.company} readOnly aria-readonly="true" />
                </label>
                <FormField className="field">
                  Preço unitário (R$)
                  <input type="number" name="unitPrice" value={form.unitPrice} onChange={changeField} min="0.01" step="0.01" required />
                </FormField>
                <FormField className="field">
                  Prazo (dias)
                  <input type="number" name="leadTimeDays" value={form.leadTimeDays} onChange={changeField} min="1" step="1" required />
                </FormField>
                <FormField className="field">
                  Condição de pagamento
                  <input name="paymentTerms" value={form.paymentTerms} onChange={changeField} placeholder="Ex.: 28 dias" required maxLength="45" />
                </FormField>
                <FormField className="field">
                  Validade
                  <input type="date" name="validity" value={form.validity} onChange={changeField} min={today} required />
                </FormField>
                <label className="field field-wide">
                  Observação comercial
                  <textarea name="note" value={form.note} onChange={changeField} placeholder="Inclua condições ou documentos considerados" rows="2" maxLength="180" />
                </label>
                <div className="form-actions field-wide">
                  <button className="button button-primary" type="submit">Adicionar para comparação</button>
                  {message ? <span className="form-success" role="status">{message}</span> : null}
                </div>
              </form>
            ) : <EmptyState title="Nenhuma oportunidade compatível" detail="Consulte a tela de Oportunidades para ver as demandas relacionadas ao perfil da empresa." />}
            <p className="form-footnote">O envio altera somente os dados desta demonstração.</p>
          </section>
        ) : null}

        <section className="panel list-panel" aria-labelledby="proposal-list-title">
          <div className="panel-heading">
            <div><p className="section-kicker">{isSupplier ? 'PROPOSTAS DA SUA EMPRESA' : 'CONDIÇÕES RECEBIDAS'}</p><h2 id="proposal-list-title">{isSupplier ? 'Propostas enviadas' : 'Comparar propostas'}</h2></div>
            <span className="activity-count">{String(proposalsToShow.length).padStart(2, '0')}</span>
          </div>
          {groupedProposals.length ? (
            <ul className="record-list proposal-list">
              {groupedProposals.map((proposal) => (
                <li className="record-card proposal-card" key={proposal.id}>
                  <div className="record-heading">
                    <div><span className="record-code">{proposal.code}</span><h3>{proposal.supplier}</h3></div>
                    <StatusBadge status={proposal.status} />
                  </div>
                  <p className="proposal-demand">{proposal.demand ? proposal.demand.code + ' · ' + proposal.demand.product : 'Demanda não encontrada'}</p>
                  <div className="proposal-comparison">
                    <div><span>Preço unitário</span><strong>{formatCurrency(proposal.unitPrice)}</strong></div>
                    <div><span>Prazo</span><strong>{proposal.leadTimeDays} dias</strong></div>
                    <div><span>Pagamento</span><strong>{proposal.paymentTerms}</strong></div>
                    <div><span>Validade</span><strong>{formatDate(proposal.validity)}</strong></div>
                  </div>
                  {proposal.note ? <p className="record-description">{proposal.note}</p> : null}
                  {session.role === 'buyer' && proposal.status === 'Recebida' && !proposal.orderExists ? (
                    <button className="button button-outline" type="button" onClick={() => onAcceptProposal(proposal.id)}>
                      Aceitar e gerar pedido
                    </button>
                  ) : proposal.orderExists ? (
                    <span className="inline-confirmation">Pedido vinculado registrado</span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title={isSupplier ? 'Nenhuma proposta enviada' : 'Nenhuma proposta para esta demanda'}
              detail={isSupplier ? 'Use uma oportunidade compatível para preparar sua primeira proposta.' : 'As condições recebidas para a empresa serão exibidas aqui.'}
            />
          )}
        </section>
      </div>
      {!isSupplier ? <p className="page-footnote">O aceite é uma ação demonstrativa e não cria uma compra real.</p> : null}
    </>
  )
}
