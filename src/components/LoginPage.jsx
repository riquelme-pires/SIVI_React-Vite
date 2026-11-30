import { useEffect, useRef, useState } from 'react'
import { Container } from './Container.jsx'
import { Footer } from './Footer.jsx'
import { FormField } from './FormField.jsx'
import { MenuIcon } from './MenuIcon.jsx'
import { RegistrationForm } from './RegistrationForm.jsx'
import { companiesByRole, demoCompanies } from '../data/demoCompanies.js'
import { formatCnpj, loginCnpjError } from '../domain/companyRegistration.js'

export function LoginPage({ onLogin, registrations = [], options = companiesByRole, onRegister }) {
  const [view, setView] = useState('choose')
  const [registered, setRegistered] = useState(false)
  const [cnpj, setCnpj] = useState('')
  const [cnpjError, setCnpjError] = useState('')
  const heading = useRef(null)
  const previousView = useRef(view)
  useEffect(() => {
    if (previousView.current !== view) heading.current?.focus()
    previousView.current = view
  }, [view])
  const [form, setForm] = useState({
    displayName: '',
    role: 'buyer',
    company: options.buyer[0],
  })
  const selectedDemo = demoCompanies.find(item => item.role === form.role && item.company === form.company)

  function clearCnpj() {
    setCnpj('')
    setCnpjError('')
  }

  function selectCompany(role, company) {
    clearCnpj()
    const record = registrations.find(item => item.role === role && item.company === company)
    setForm(current => {
      const previous = registrations.find(item => item.company === current.company)
      const typedName = current.displayName === previous?.contact ? '' : current.displayName
      return { role, company, displayName: record?.contact || typedName }
    })
  }

  function openLogin() {
    const role = registrations[0]?.role || 'buyer'
    selectCompany(role, options[role][0])
    setRegistered(false)
    setView('login')
  }

  function finishRegistration(company) {
    clearCnpj()
    setForm({ displayName: company.contact, role: company.role, company: company.company })
    setRegistered(true)
    setView('login')
  }

  function changeField(event) {
    const { name, value } = event.target
    setRegistered(false)
    if (name === 'role') selectCompany(value, options[value][0])
    else if (name === 'company') selectCompany(form.role, value)
    else setForm((current) => ({ ...current, [name]: value }))
  }

  function submitLogin(event) {
    event.preventDefault()
    const record = registrations.find(item => item.role === form.role && item.company === form.company) || selectedDemo
    const error = loginCnpjError(cnpj, record?.cnpj)
    if (error) {
      setCnpjError(error)
      event.currentTarget.elements.namedItem('cnpj').focus()
      return
    }
    if (!form.displayName.trim()) return
    onLogin(form)
  }

  return (
    <Container>
      <header className="login-topbar">
        <a className="brand-lockup" href="#acesso-sivi" aria-label="SIVI — início" onClick={() => setView('choose')}>
          <img src="/assets/head-mark.png" alt="" className="brand-mark-image" />
          <span className="brand-copy"><strong>SIVI</strong><small>Vendas industriais conectadas</small></span>
        </a>
        <span className="data-disclosure"><span className="status-dot" aria-hidden="true" />Modo demo</span>
      </header>
      <main className="login-main" id="acesso-sivi" data-view={view}>
        <section className="login-story">
          <p className="eyebrow">SISTEMA INTEGRADO DE VENDAS INDUSTRIAIS</p>
          <h1>Conecte a necessidade certa ao fornecedor adequado.</h1>
          <p>Explore a jornada de compra industrial do SIVI em um ambiente fictício, com perfis de comprador e fornecedor.</p>
          <div className="login-mascot"><img src="/assets/full-character.png" alt="Mascote raposa do SIVI" /></div>
          <div className="login-flow">
            <span>Demanda</span><b aria-hidden="true">→</b><span>Proposta</span><b aria-hidden="true">→</b><span>Pedido e lote</span>
          </div>
        </section>
        <section className="panel login-card" aria-labelledby="login-title">
          {view === 'choose' ? <>
            <div className="login-card-brand">
              <img src="/assets/head-mark.png" alt="" />
              <h2 id="login-title" ref={heading} tabIndex={-1}>Cadastre sua empresa</h2>
            </div>
            <p className="login-description">Escolha como sua empresa participa da jornada de compra.</p>
            <div className="registration-options">
              <button type="button" onClick={() => setView('supplier')}>
                <MenuIcon name="fornecedores" /><span><strong>Cadastra-se como fornecedor</strong><small>Ofereça produtos e envie propostas.</small></span>
                <span aria-hidden="true">→</span>
              </button>
              <button type="button" onClick={() => setView('buyer')}>
                <MenuIcon name="perfil" /><span><strong>Cadastra-se como Empresa compradora</strong><small>Publique demandas e compare fornecedores.</small></span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="entry-login"><span>Já tem cadastro?</span>
              <button type="button" className="button button-outline" onClick={openLogin}>Entrar no SIVI</button>
            </div>
          </> : null}
          {(view === 'supplier' || view === 'buyer') && <RegistrationForm key={view} role={view}
            registrations={registrations} onRegister={onRegister} onBack={() => setView('choose')} onComplete={finishRegistration} />}
          {view === 'login' && <>
            <div className="login-card-brand">
              <img src="/assets/head-mark.png" alt="" />
              <h2 id="login-title" ref={heading} tabIndex={-1}>Entrar com CNPJ</h2>
            </div>
            {registered ? <p className="form-success" role="status">Cadastro salvo. Informe o CNPJ que você cadastrou para entrar.</p>
              : <p className="login-description">Selecione uma empresa cadastrada neste navegador ou use uma das empresas de exemplo.</p>}
            <form className="login-form" onSubmit={submitLogin}>
              <div className="login-company-fields">
                <label className="field">
                  Perfil demonstrativo
                  <select name="role" value={form.role} onChange={changeField}>
                    <option value="buyer">Comprador</option>
                    <option value="supplier">Fornecedor</option>
                  </select>
                </label>
                <label className="field">
                  Empresa
                  <select name="company" value={form.company} onChange={changeField}>
                    {options[form.role].map((company) => <option value={company} key={company}>{company}</option>)}
                  </select>
                </label>
              </div>
              <div className="field">
                <label htmlFor="login-cnpj">CNPJ da empresa</label>
                <input id="login-cnpj" name="cnpj" type="text" value={cnpj} required maxLength={18}
                  autoCapitalize="characters" autoComplete="off" spellCheck={false}
                  aria-invalid={cnpjError ? true : undefined}
                  aria-describedby={[selectedDemo && 'demo-cnpj-hint', cnpjError && 'login-cnpj-error'].filter(Boolean).join(' ') || undefined}
                  onInvalid={() => setCnpjError('Informe o CNPJ da empresa.')}
                  onChange={event => { setCnpj(event.target.value); setCnpjError('') }} />
                {selectedDemo && <small className="login-cnpj-hint" id="demo-cnpj-hint">CNPJ de exemplo: {formatCnpj(selectedDemo.cnpj)}</small>}
                {cnpjError && <span className="field-error" id="login-cnpj-error" role="alert">{cnpjError}</span>}
              </div>
              <FormField className="field">
                Nome para exibição
                <input name="displayName" value={form.displayName} onChange={changeField} placeholder="Como devemos chamar você?" required pattern=".*\S.*" maxLength="60" autoComplete="name" />
              </FormField>
              <div className="registration-actions">
                <button className="button button-outline" type="button" onClick={() => setView('choose')}>Voltar</button>
                <button className="button button-primary" type="submit">Entrar no SIVI <span aria-hidden="true">→</span></button>
              </div>
            </form>
          </>}
          {(view === 'choose' || view === 'login') && (
            <section className="demo-entry" aria-labelledby="demo-entry-title">
              <h3 id="demo-entry-title">Entrar na demonstração</h3>
              <p className="login-description">Escolha um perfil para abrir o painel sem preencher o cadastro.</p>
              <div className="demo-entry-actions">
                <button type="button" className="button button-outline"
                  onClick={() => onLogin({ role: 'buyer', company: 'Indústria Aurora', displayName: 'Demonstração' })}>
                  <MenuIcon name="compras" />Comprador
                </button>
                <button type="button" className="button button-outline"
                  onClick={() => onLogin({ role: 'supplier', company: 'Usinagem Central', displayName: 'Demonstração' })}>
                  <MenuIcon name="vendas" />Fornecedor
                </button>
              </div>
            </section>
          )}
        </section>
      </main>
      <Footer systemName="SIVI" year="2026" />
    </Container>
  )
}
