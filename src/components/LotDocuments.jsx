import { FormField } from './FormField.jsx'
import { useState } from 'react'
import { documentTypes } from '../domain/lotRecords.js'
import { formatDateTime } from '../domain/formatters.js'

export function LotDocuments({ order, onRegister }) {
  const initial = { type: documentTypes[0], title: '', reference: '' }
  const [form, setForm] = useState(initial)
  const [saved, setSaved] = useState(false)
  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setSaved(false)
  }
  return <section className="panel form-panel">
    <div className="panel-heading"><h2>Documentos do lote</h2><span className="local-data-tag">Simulados</span></div>
    <p className="panel-description">Registre os dados do documento de {order.lot}. As duas empresas podem consultar a referência.</p>
    {order.documents?.length ? <ul className="record-list">{order.documents.map((item) =>
      <li className="record-card" key={item.id}><span className="record-code">{item.type}</span><h3>{item.title}</h3>
        <p className="record-description">{item.reference}</p><div className="record-meta">{item.author} · {formatDateTime(item.at)}</div>
      </li>)}</ul> : <p className="role-note-box">Nenhum documento registrado.</p>}
    <form className="form-grid" onSubmit={(event) => {
      event.preventDefault()
      if (!form.title.trim() || !form.reference.trim()) return
      onRegister(order.id, form)
      setForm(initial)
      setSaved(true)
    }}>
      <label className="field">Tipo de documento<select name="type" value={form.type} onChange={update}>
        {documentTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
      <FormField className="field">Referência ou revisão<input required name="reference" maxLength={100} value={form.reference} onChange={update} /></FormField>
      <FormField className="field field-wide">Título do documento<input required name="title" maxLength={140} value={form.title} onChange={update} /></FormField>
      <div className="form-actions field-wide"><button className="button button-outline" disabled={!form.title.trim() || !form.reference.trim()}>Registrar documento</button>
        <span className="form-success" role="status">{saved ? 'Documento vinculado ao lote.' : ''}</span></div>
    </form>
  </section>
}
