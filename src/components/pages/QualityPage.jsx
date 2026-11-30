import { FormField } from '../FormField.jsx'
import { useState } from 'react'
import { EmptyState } from '../EmptyState.jsx'
import { PageHeading } from '../PageHeading.jsx'
import { StatusBadge } from '../StatusBadge.jsx'
import { formatDate } from '../../domain/formatters.js'

const initialInspection = {
  orderId: '',
  result: 'Aprovado',
  measurement: '',
  note: '',
}

const initialResource = {
  supplier: '',
  name: '',
  type: '',
  temperature: '',
  rpm: '',
  linkedOrderId: '',
}

export function QualityPage({ data, onRecordInspection, onAddResource, onReviewResource, initialOrderId, onNavigate, canInspect = true, canManageResources = true, supplierCompany = '' }) {
  const eligibleOrders = data.orders.filter((order) => (
    ['Aguardando inspeção', 'Aguardando correção'].includes(order.stage)
  ))
  const [inspectionForm, setInspectionForm] = useState({ ...initialInspection, orderId: eligibleOrders.find((order) => order.id === initialOrderId)?.id || '' })
  const [resourceForm, setResourceForm] = useState({ ...initialResource, supplier: supplierCompany })
  const [message, setMessage] = useState('')

  const selectedOrder = eligibleOrders.find((item) => item.id === inspectionForm.orderId) || eligibleOrders[0]
  const hasOpenIssue = selectedOrder?.issues?.some((item) => item.status !== 'Resolvida')
  const blockedApproval = inspectionForm.result === 'Aprovado' && hasOpenIssue

  function changeInspection(event) {
    const { name, value } = event.target
    setInspectionForm((current) => ({ ...current, [name]: value }))
  }

  function changeResource(event) {
    const { name, value } = event.target
    setResourceForm((current) => {
      if (name === 'linkedOrderId' && value) {
        const linkedOrder = data.orders.find((order) => order.id === value)
        if (linkedOrder) return { ...current, linkedOrderId: value, supplier: linkedOrder.supplier }
      }
      return { ...current, [name]: value }
    })
  }

  function submitInspection(event) {
    event.preventDefault()
    const orderId = selectedOrder?.id
    if (!orderId || !inspectionForm.measurement.trim() || blockedApproval || (inspectionForm.result === 'Reprovado' && !inspectionForm.note.trim())) return
    onRecordInspection({ ...inspectionForm, orderId })
    setInspectionForm(initialInspection)
    setMessage('Inspeção registrada e vinculada ao lote selecionado.')
  }

  function submitResource(event) {
    event.preventDefault()
    onAddResource(resourceForm)
    setResourceForm({ ...initialResource, supplier: supplierCompany })
    setMessage('Capacidade adicionada como informação demonstrativa do fornecedor.')
  }

  return (
    <>
      <PageHeading
        eyebrow="CONFORMIDADE · LOTES"
        title="Qualidade"
        description="Registre a inspeção de um lote e consulte recursos produtivos informados pelos fornecedores."
      />
      <div className="quality-layout">
        <section className="panel form-panel" aria-labelledby="inspection-title">
          <div className="panel-heading"><div><p className="section-kicker">INSPEÇÃO VINCULADA AO PEDIDO</p><h2 id="inspection-title">Registrar resultado</h2></div></div>
          {canInspect ? (
            eligibleOrders.length ? (
            <form className="form-grid" onSubmit={submitInspection}>
              <FormField className="field field-wide">
                Pedido e lote
                <select name="orderId" value={selectedOrder.id} onChange={changeInspection} required>
                  {eligibleOrders.map((order) => <option value={order.id} key={order.id}>{order.code} · {order.lot} · {order.product}</option>)}
                </select>
              </FormField>
              <label className="field field-wide">
                Resultado
                <select name="result" value={inspectionForm.result} onChange={changeInspection}>
                  <option value="Aprovado">Aprovado</option>
                  <option value="Reprovado">Reprovado · requer correção</option>
                </select>
              </label>
              <FormField className="field field-wide">
                Medição ou critério verificado
                <input name="measurement" value={inspectionForm.measurement} onChange={changeInspection} placeholder="Ex.: dimensões conforme desenho rev. 03" required maxLength="120" />
              </FormField>
              <FormField className="field field-wide">
                {inspectionForm.result === 'Reprovado' ? 'Problema identificado na inspeção' : 'Observação'}
                <textarea required={inspectionForm.result === 'Reprovado'} name="note" value={inspectionForm.note} onChange={changeInspection} placeholder="Registre uma observação para esta demonstração" rows="2" maxLength="180" />
              </FormField>
              <div className="form-actions field-wide">
                {blockedApproval && <p className="role-note-box">Valide a ação corretiva no detalhe do lote para aprovar a inspeção. <button className="quiet-button" type="button" onClick={() => onNavigate('detalhe', selectedOrder.id)}>Ver não conformidade</button></p>}
                <button disabled={!inspectionForm.measurement.trim() || blockedApproval || (inspectionForm.result === 'Reprovado' && !inspectionForm.note.trim())} className="button button-primary" type="submit">Salvar inspeção demonstrativa</button>
                {message ? <span className="form-success" role="status">{message}</span> : null}
              </div>
            </form>
            ) : (
              <EmptyState title="Nenhum lote aguardando inspeção" detail="Quando um pedido chegar a essa etapa, ele poderá ser selecionado aqui." />
            )
          ) : (
            <p className="role-note-box">A inspeção é registrada pela empresa compradora neste cenário demonstrativo.</p>
          )}
          <p className="form-footnote">Os registros são exemplos acadêmicos, não laudos técnicos ou certificados reais.</p>
        </section>

        <section className="panel list-panel" aria-labelledby="inspection-list-title">
          <div className="panel-heading"><div><p className="section-kicker">HISTÓRICO DO LOTE</p><h2 id="inspection-list-title">Inspeções registradas</h2></div></div>
          {data.inspections.length ? (
            <ul className="record-list">
              {data.inspections.map((inspection) => {
                const order = data.orders.find((item) => item.id === inspection.orderId)
                return (
                  <li className="inspection-row" key={inspection.id}>
                    <div className="record-heading">
                      <div><span className="record-code">{inspection.code}</span><h3>{inspection.lot}</h3></div>
                      <StatusBadge status={inspection.result} />
                    </div>
                    <p className="record-description">{inspection.measurement}</p>
                    <div className="record-meta"><span>{order ? order.code + ' · ' + order.product : 'Pedido indisponível'}</span><span>{formatDate(inspection.createdAt)}</span></div>
                    {order && <button className="quiet-button" onClick={() => onNavigate('detalhe', order.id)}>Ver lote e não conformidades</button>}
                    {inspection.note ? <p className="inspection-note">{inspection.note}</p> : null}
                  </li>
                )
              })}
            </ul>
          ) : <EmptyState title="Sem inspeções registradas" detail="Os resultados serão relacionados a pedidos e lotes." />}
        </section>
      </div>

      <section className="panel capability-panel" aria-labelledby="resources-title">
        <div className="panel-heading">
          <div><p className="section-kicker">CAPACIDADE DO FORNECEDOR</p><h2 id="resources-title">Recursos produtivos informados</h2></div>
          <span className="local-data-tag">Dados didáticos</span>
        </div>
        <p className="panel-description">Temperatura, rotação e condição são referências preenchidas no protótipo. Não há conexão com máquinas ou telemetria.</p>
        <div className="resource-grid">
          {data.supplierResources.map((resource) => {
            const linkedOrder = data.orders.find((order) => order.id === resource.linkedOrderId)
            const highTemperature = resource.temperature > 80
            return (
              <article className="resource-card" key={resource.id}>
                <div className="record-heading">
                  <div><span className="record-code">{resource.supplier}</span><h3>{resource.name}</h3></div>
                  <StatusBadge status={resource.status} />
                </div>
                <p className="record-description">{resource.type}</p>
                <div className="resource-readings">
                  <div className={highTemperature ? 'reading reading-alert' : 'reading'}><span>Temperatura informada</span><strong>{resource.temperature} °C</strong></div>
                  <div className="reading"><span>Rotação informada</span><strong>{resource.rpm} rpm</strong></div>
                </div>
                {highTemperature ? <p className="threshold-note">Referência didática: acima de 80 °C, revisar a condição reportada.</p> : null}
                <div className="record-meta">
                  <span>{linkedOrder ? 'Vinculado a ' + linkedOrder.code + ' · ' + linkedOrder.lot : 'Capacidade sem pedido vinculado'}</span>
                  <span>{resource.maintenanceCount} revisões registradas</span>
                </div>
                {canManageResources ? <button className="button button-subtle" type="button" onClick={() => onReviewResource(resource.id)}>Registrar revisão simulada</button> : null}
              </article>
            )
          })}
        </div>

        {canManageResources ? <div className="resource-form-wrap">
          <div><p className="section-kicker">NOVO RECURSO</p><h3>Adicionar capacidade informada</h3></div>
          <form className="form-grid resource-form" onSubmit={submitResource}>
            <FormField className="field">
              Fornecedor
              <input name="supplier" value={resourceForm.supplier} onChange={changeResource} placeholder="Empresa fornecedora" required maxLength="80" readOnly={Boolean(resourceForm.linkedOrderId || supplierCompany)} />
            </FormField>
            <FormField className="field">
              Equipamento ou recurso
              <input name="name" value={resourceForm.name} onChange={changeResource} placeholder="Ex.: Centro CNC UC-04" required maxLength="70" />
            </FormField>
            <FormField className="field">
              Tipo de capacidade
              <input name="type" value={resourceForm.type} onChange={changeResource} placeholder="Ex.: usinagem de precisão" required maxLength="90" />
            </FormField>
            <FormField className="field">
              Temperatura (°C)
              <input type="number" name="temperature" value={resourceForm.temperature} onChange={changeResource} min="-20" max="300" required />
            </FormField>
            <FormField className="field">
              Rotação (rpm)
              <input type="number" name="rpm" value={resourceForm.rpm} onChange={changeResource} min="0" step="1" required />
            </FormField>
            <label className="field">
              Pedido relacionado (opcional)
              <select name="linkedOrderId" value={resourceForm.linkedOrderId} onChange={changeResource}>
                <option value="">Nenhum pedido</option>
                {data.orders.map((order) => <option value={order.id} key={order.id}>{order.code} · {order.lot}</option>)}
              </select>
            </label>
            <div className="form-actions field-wide"><button className="button button-outline" type="submit">Adicionar recurso de demonstração</button>{message ? <span className="form-success" role="status">{message}</span> : null}</div>
          </form>
        </div> : null}
      </section>
    </>
  )
}
