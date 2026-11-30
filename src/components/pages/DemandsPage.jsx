import { FormField } from '../FormField.jsx'
import { useState } from 'react'
import { EmptyState } from '../EmptyState.jsx'
import { PageHeading } from '../PageHeading.jsx'
import { StatusBadge } from '../StatusBadge.jsx'
import { formatDate, formatQuantity } from '../../domain/formatters.js'

function createInitialForm(buyerCompany) {
  return {
    buyer: buyerCompany,
    product: '',
    specifications: '',
    quantity: '',
    unit: 'un.',
    deadline: '',
  }
}

export function DemandsPage({ demands, buyerCompany, initialProduct, onCreateDemand, onNavigate }) {
  const [form, setForm] = useState(() => ({
    ...createInitialForm(buyerCompany),
    product: initialProduct?.product || '',
    specifications: initialProduct?.specifications || '',
  }))
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')

  function changeField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function submitDemand(event) {
    event.preventDefault()
    onCreateDemand(form)
    setForm(createInitialForm(buyerCompany))
    setMessage('Demanda adicionada ao ambiente demonstrativo.')
  }

  const normalizedSearch = search.trim().toLocaleLowerCase('pt-BR')
  const visibleDemands = demands.filter((demand) => (
    [demand.code, demand.product, demand.buyer, demand.status]
      .some((value) => value.toLocaleLowerCase('pt-BR').includes(normalizedSearch))
  ))

  return (
    <>
      <PageHeading
        eyebrow="COMPRAS · NECESSIDADES INDUSTRIAIS"
        title="Demandas"
        description="Registre o que sua indústria precisa comprar e acompanhe o recebimento de propostas."
      />
      <div className="page-columns">
        <section className="panel form-panel" aria-labelledby="new-demand-title">
          <div className="panel-heading">
            <div><p className="section-kicker">NOVA SOLICITAÇÃO</p><h2 id="new-demand-title">Cadastrar demanda</h2></div>
          </div>
          <form className="form-grid" onSubmit={submitDemand}>
            <label className="field field-wide">
              Empresa compradora
              <input name="buyer" value={form.buyer} readOnly aria-readonly="true" />
            </label>
            <FormField className="field field-wide">
              Produto ou serviço
              <input name="product" value={form.product} onChange={changeField} placeholder="Ex.: eixo usinado para redutor" required maxLength="90" />
            </FormField>
            <FormField className="field field-wide">
              Especificações principais
              <textarea name="specifications" value={form.specifications} onChange={changeField} placeholder="Material, norma, desenho ou tolerância" required rows="3" maxLength="220" />
            </FormField>
            <FormField className="field">
              Quantidade
              <input type="number" name="quantity" value={form.quantity} onChange={changeField} min="1" step="1" required />
            </FormField>
            <label className="field">
              Unidade
              <select name="unit" value={form.unit} onChange={changeField}>
                <option>un.</option><option>kg</option><option>m</option><option>lote</option>
              </select>
            </label>
            <FormField className="field field-wide">
              Data desejada
              <input type="date" name="deadline" value={form.deadline} onChange={changeField} required />
            </FormField>
            <div className="form-actions field-wide">
              <button className="button button-primary" type="submit">Publicar demanda</button>
              {message ? <span className="form-success" role="status">{message}</span> : null}
            </div>
          </form>
          <p className="form-footnote">Demonstração local: a publicação não envia dados a fornecedores reais.</p>
        </section>

        <section className="panel list-panel" aria-labelledby="demands-list-title">
          <div className="panel-heading">
            <div><p className="section-kicker">FLUXO DE COMPRA · {buyerCompany}</p><h2 id="demands-list-title">Demandas registradas</h2></div>
            <span className="activity-count">{String(demands.length).padStart(2, '0')}</span>
          </div>
          <label className="search-field">
            <span className="sr-only">Buscar demandas</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por produto ou código" />
          </label>
          {visibleDemands.length ? (
            <ul className="record-list">
              {visibleDemands.map((demand) => (
                <li className="record-card" key={demand.id}>
                  <div className="record-heading">
                    <div><span className="record-code">{demand.code}</span><h3>{demand.product}</h3></div>
                    <StatusBadge status={demand.status} />
                  </div>
                  <p className="record-description">{demand.specifications}</p>
                  <div className="record-meta">
                    <span>{formatQuantity(demand.quantity, demand.unit)}</span>
                    <span>Até {formatDate(demand.deadline)}</span>
                  </div>
                  <button className="quiet-button" onClick={() => onNavigate('esclarecimentos', demand.id)}>Ver esclarecimentos ({demand.questions?.length || 0})</button>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="Nenhuma demanda encontrada" detail="Ajuste a busca ou cadastre uma nova necessidade." />}
        </section>
      </div>
    </>
  )
}
