import { useState } from 'react'
import { PageHeading } from '../PageHeading.jsx'
import { companyProfile, supplierDirectory } from '../../domain/companyProfiles.js'
import { formatCnpj } from '../../domain/companyRegistration.js'
import { findMatchingDemands, findMatchingSuppliers } from '../../domain/supplierMatching.js'

export function CompanyProfilePage({ data, session, onSave }) {
  const buyer = session.role === 'buyer'
  const [form, setForm] = useState(() => companyProfile(data, session))
  const [saved, setSaved] = useState(false)
  const directory = supplierDirectory(data)
  const current = companyProfile(data, session)
  const registration = data.registrations?.find(item => item.company === session.company && item.role === session.role)
  const preferences = [current.products, current.sectors, current.materials, current.processes, current.certifications, current.regions, current.priorities].join(' ')
  const matches = buyer
    ? findMatchingSuppliers({ specifications: preferences }, directory).filter((item) => item.matched)
    : findMatchingDemands(data.demands, directory.find((item) => item.company === session.company))
  const fields = [
    ['sectors', buyer ? 'Setores de interesse' : 'Setores atendidos'],
    ['regions', buyer ? 'Regiões de compra' : 'Regiões de atendimento'],
    ['materials', buyer ? 'Materiais procurados' : 'Materiais fornecidos'],
    ['processes', buyer ? 'Processos procurados' : 'Processos oferecidos'],
    ['certifications', buyer ? 'Certificações exigidas' : 'Certificações da empresa'],
    buyer ? ['priorities', 'Requisitos frequentes'] : ['keywords', 'Outros termos de compatibilidade'],
  ]
  const filled = fields.filter(([key]) => form[key].trim()).length

  return <>
    <PageHeading eyebrow="CADASTRO EMPRESARIAL" title="Perfil da empresa" description={session.company} />
    <div className="profile-layout">
      <form className="panel form-panel" onSubmit={(event) => { event.preventDefault(); onSave(form); setSaved(true) }}>
        <div className="panel-heading"><h2>{buyer ? 'Preferências de compra' : 'Capacidades de fornecimento'}</h2><span className="local-data-tag">{buyer ? 'Comprador' : 'Fornecedor'}</span></div>
        <p className="panel-description">Separe os itens de cada campo por vírgulas.</p>
        <div className="form-grid">
          {fields.map(([key, label]) => <label className="field" key={key}>{label}
            <textarea rows="2" maxLength={500} value={form[key]} onChange={(event) => {
              setForm({ ...form, [key]: event.target.value })
              setSaved(false)
            }} />
          </label>)}
        </div>
        <div className="form-actions"><button className="button button-primary">Salvar perfil</button>
          <span className="form-success" role="status">{saved ? 'Perfil salvo.' : ''}</span></div>
      </form>
      <aside className="panel profile-aside">
        {registration && <>
          <h2>Dados do cadastro</h2>
          <dl className="registration-review">
            <div><dt>CNPJ</dt><dd>{formatCnpj(registration.cnpj)}</dd></div>
            <div><dt>Responsável</dt><dd>{registration.contact}</dd></div>
            {registration.email && <div><dt>E-mail de contato</dt><dd>{registration.email}</dd></div>}
            <div><dt>{buyer ? 'Produtos que procura' : 'Produtos que fabrica ou fornece'}</dt><dd>{registration.products}</dd></div>
          </dl>
        </>}
        <div className="panel-heading"><h2>Preenchimento do perfil</h2><span>{filled} de {fields.length}</span></div>
        <progress value={filled} max={fields.length} aria-label="Campos preenchidos" />
        <h2>{buyer ? 'Fornecedores relacionados' : 'Demandas relacionadas'}</h2>
        <p className="panel-description">{buyer ? 'Termos do perfil salvo que coincidem com capacidades de fornecedores.' : 'Termos do perfil salvo encontrados nas demandas em aberto.'}</p>
        {matches.length ? <ul className="record-list">{matches.map((item) =>
          <li className="record-card" key={item.demand?.id || item.supplier.id}>
            <strong>{buyer ? item.supplier.company : item.demand.product}</strong>
            <div className="supplier-capabilities">{item.matchedTerms.map((term) => <span key={term}>{term}</span>)}</div>
          </li>)}</ul> : <p className="role-note-box">Nenhuma coincidência com o perfil salvo.</p>}
      </aside>
    </div>
  </>
}
