import { useState } from 'react'
import { EmptyState } from '../EmptyState.jsx'
import { PageHeading } from '../PageHeading.jsx'
import { StatusBadge } from '../StatusBadge.jsx'
import { formatDate, formatQuantity } from '../../domain/formatters.js'
import { supplierDirectory } from '../../domain/companyProfiles.js'
import { findMatchingDemands, findMatchingSuppliers } from '../../domain/supplierMatching.js'

function BuyerDirectory({ data, selectedDemandId, onSelectDemand, onNavigate }) {
  const openDemands = data.demands.filter((demand) => demand.status !== 'Pedido criado')
  const [activeDemandId, setActiveDemandId] = useState(selectedDemandId || openDemands[0]?.id || '')
  const selectedDemand = openDemands.find((demand) => demand.id === activeDemandId) || openDemands[0]
  const matches = selectedDemand ? findMatchingSuppliers(selectedDemand, supplierDirectory(data)) : []

  function selectDemand(event) {
    setActiveDemandId(event.target.value)
    onSelectDemand(event.target.value)
  }

  return (
    <>
      <PageHeading
        eyebrow="MATCH EXPLICÁVEL · BASE DE FORNECEDORES"
        title="Fornecedores e compatibilidade"
        description="Consulte os fornecedores e veja quais produtos, materiais e processos coincidem com a demanda."
      />
      <section className="panel match-selector">
        <label className="field">
          Demanda para analisar
          <select value={selectedDemand?.id || ''} onChange={selectDemand}>
            {openDemands.map((demand) => <option value={demand.id} key={demand.id}>{demand.code} · {demand.product}</option>)}
          </select>
        </label>
        {selectedDemand ? (
          <div className="match-demand-summary">
            <div><span className="record-code">{selectedDemand.code}</span><strong>{selectedDemand.product}</strong></div>
            <span>{formatQuantity(selectedDemand.quantity, selectedDemand.unit)} · até {formatDate(selectedDemand.deadline)}</span>
            <p>{selectedDemand.specifications}</p>
          </div>
        ) : null}
        <p className="match-method-note">Compatibilidade demonstrativa por palavras-chave cadastradas; sem IA ou consulta externa.</p>
      </section>

      {selectedDemand ? (
        <section className="supplier-directory" aria-label="Fornecedores compatíveis">
          {matches.map((match, index) => {
            const supplier = match.supplier
            const count = data.proposals.filter((proposal) => (
              proposal.demandId === selectedDemand.id && proposal.supplier === supplier.company
            )).length
            return (
              <article className="panel supplier-match-card" key={supplier.id}>
                <div className="supplier-card-top">
                  <span className="supplier-rank">0{index + 1}</span>
                  <StatusBadge status={supplier.approved ? 'Aprovado' : 'Cadastrado'} tone={supplier.approved ? 'success' : 'neutral'} />
                </div>
                <p className="section-kicker">{supplier.region}</p>
                <h2>{supplier.company}</h2>
                <p className="supplier-description">{supplier.description}</p>
                <div className="supplier-capabilities">
                  {supplier.capabilities.map((capability) => <span key={capability}>{capability}</span>)}
                </div>
                <div className="match-reasons">
                  <strong>{match.matchCount ? match.matchCount + (match.matchCount === 1 ? ' termo relacionado' : ' termos relacionados') : 'Nenhum termo coincidente'}</strong>
                  {match.matchedTerms.length ? (
                    <ul>{match.matchedTerms.map((term) => <li key={term}>{term}</li>)}</ul>
                  ) : <p>Revise as especificações ou consulte a empresa manualmente.</p>}
                </div>
                <div className="supplier-card-footer">
                  <span>{count ? count + (count === 1 ? ' proposta registrada' : ' propostas registradas') : 'Aguardando propostas'}</span>
                  <button className="button button-outline" type="button" onClick={() => onNavigate('propostas', selectedDemand.id)}>
                    Ver propostas <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            )
          })}
        </section>
      ) : <EmptyState title="Sem demandas abertas para comparar" detail="Cadastre uma demanda e ela aparecerá para análise de compatibilidade." mascot />}
    </>
  )
}

function SupplierOpportunities({ data, session, onNavigate, onSelectDemand }) {
  const supplier = supplierDirectory(data).find((item) => item.company === session.company)
  const opportunities = supplier ? findMatchingDemands(data.demands, supplier) : []

  return (
    <>
      <PageHeading
        eyebrow="ÁREA DO FORNECEDOR · OPORTUNIDADES"
        title="Oportunidades compatíveis"
        description="Veja demandas abertas com termos relacionados às capacidades demonstrativas da sua empresa."
      />
      {supplier ? (
        <section className="supplier-profile-banner">
          <div className="supplier-profile-mark">S</div>
          <div><span className="section-kicker">{supplier.approved ? 'PERFIL DEMONSTRATIVO APROVADO' : 'FORNECEDOR CADASTRADO'}</span><h2>{supplier.company}</h2><p>{supplier.capabilities.join(' · ')}</p></div>
          <span className="profile-region">{supplier.region}</span>
        </section>
      ) : null}
      {opportunities.length ? (
        <section className="opportunity-grid" aria-label="Demandas compatíveis">
          {opportunities.map(({ demand, matchedTerms, matchCount }) => (
            <article className="panel opportunity-card" key={demand.id}>
              <div className="record-heading">
                <div><span className="record-code">{demand.code}</span><h2>{demand.product}</h2></div>
                <StatusBadge status={demand.status} />
              </div>
              <p className="record-description">{demand.specifications}</p>
              <div className="record-meta">
                <span>{demand.buyer}</span>
                <span>{formatQuantity(demand.quantity, demand.unit)}</span>
                <span>Até {formatDate(demand.deadline)}</span>
              </div>
              <div className="match-reasons opportunity-reasons">
                <strong>{matchCount} {matchCount === 1 ? 'termo relacionado' : 'termos relacionados'}</strong>
                <ul>{matchedTerms.map((term) => <li key={term}>{term}</li>)}</ul>
              </div>
              <button
                className="button button-primary"
                type="button"
                onClick={() => {
                  onSelectDemand(demand.id)
                  onNavigate('propostas', demand.id)
                }}
              >
                Preparar proposta <span aria-hidden="true">→</span>
              </button>
              <button className="quiet-button" onClick={() => onNavigate('esclarecimentos', demand.id)}>Esclarecimentos da demanda</button>
            </article>
          ))}
        </section>
      ) : (
        <EmptyState title="Nenhuma oportunidade compatível" detail="Novas demandas aparecerão quando os termos cadastrados coincidirem com as capacidades do fornecedor." mascot />
      )}
    </>
  )
}

export function SuppliersPage({ data, session, selectedDemandId, onSelectDemand, onNavigate }) {
  return session.role === 'supplier'
    ? <SupplierOpportunities data={data} session={session} onNavigate={onNavigate} onSelectDemand={onSelectDemand} />
    : <BuyerDirectory data={data} selectedDemandId={selectedDemandId} onSelectDemand={onSelectDemand} onNavigate={onNavigate} />
}
