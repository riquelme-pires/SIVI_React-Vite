import { useEffect, useRef, useState } from 'react'
import { exampleCnpj, formatCnpj, registrationFields, stepErrors } from '../domain/companyRegistration.js'

export function RegistrationForm({ role, registrations, onRegister, onComplete, onBack }) {
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState({})
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const heading = useRef(null)
  const form = useRef(null)
  const invalidField = useRef('')
  const fields = registrationFields(role)
  const steps = ['Identificação', role === 'buyer' ? 'Compras' : 'Fornecimento', 'Revisão']
  useEffect(() => { heading.current?.focus() }, [step])
  useEffect(() => {
    const field = invalidField.current
    if (field) form.current?.elements.namedItem(field)?.focus()
    invalidField.current = ''
  }, [errors])

  function update(name, value) {
    setDraft(current => ({ ...current, [name]: value }))
    if (errors[name]) setErrors(current => {
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  async function advance(event) {
    event.preventDefault()
    if (saving) return
    if (step < 2) {
      const issues = stepErrors(role, step, draft, registrations)
      invalidField.current = Object.keys(issues)[0]
      setErrors(issues)
      if (!Object.keys(issues).length) setStep(step + 1)
      return
    }
    setSaving(true)
    setMessage('')
    const result = await onRegister(role, draft)
    setSaving(false)
    if (result.company) onComplete(result.company)
    else if (result.errors) {
      invalidField.current = Object.keys(result.errors)[0]
      setStep(result.step)
      setErrors(result.errors)
    } else setMessage(result.message)
  }

  function back() {
    if (step === 0) onBack()
    else {
      setMessage('')
      setErrors({})
      setStep(step - 1)
    }
  }

  return <>
    <div className="registration-heading">
      <p className="section-kicker">{role === 'buyer' ? 'Cadastro de empresa compradora' : 'Cadastro de fornecedor'}</p>
      <h2 id="login-title" tabIndex={-1} ref={heading}><span className="sr-only">Etapa {step + 1} de 3. </span>{steps[step]}</h2>
    </div>
    <ol className="registration-steps" aria-label="Etapas do cadastro">
      {steps.map((label, i) => <li key={label} data-complete={i < step} aria-current={i === step ? 'step' : undefined}>
        <span>{String(i + 1).padStart(2, '0')}</span> {label}
      </li>)}
    </ol>
    <form className="login-form registration-form" ref={form} noValidate onSubmit={advance}>
      {step < 2 ? <div key={step} className="registration-fields">
        {fields[step].map(field => <div className="field" key={field.name}>
          <div className="registration-label"><label htmlFor={'reg-' + field.name}>{field.label}{!field.required && <small> (opcional)</small>}</label>
            {field.name === 'cnpj' && <button type="button" className="quiet-button" onClick={() => update('cnpj', exampleCnpj())}>Gerar CNPJ de exemplo</button>}
          </div>
          <input id={'reg-' + field.name} name={field.name} type={field.type || 'text'} maxLength={field.max} required={field.required}
            autoComplete={field.autoComplete || 'off'} autoCapitalize={field.name === 'cnpj' ? 'characters' : undefined}
            value={draft[field.name] || ''} placeholder={field.placeholder}
            aria-invalid={errors[field.name] ? true : undefined} aria-describedby={errors[field.name] ? field.name + '-error' : undefined}
            onChange={event => update(field.name, event.target.value)} />
          {errors[field.name] && <span className="field-error" id={field.name + '-error'}>{errors[field.name]}</span>}
        </div>)}
      </div> : <dl className="registration-review">
        {fields.flat().filter(({ name }) => draft[name]?.trim()).map(field =>
          <div key={field.name}><dt>{field.label}</dt><dd>{field.name === 'cnpj' ? formatCnpj(draft.cnpj) : draft[field.name].trim()}</dd></div>)}
      </dl>}
      {step === 2 && <p className="login-description">Confira os dados antes de salvar. O cadastro ficará disponível neste navegador.</p>}
      {message && <p className="field-error" role="alert">{message}</p>}
      <div className="registration-actions">
        <button className="button button-outline" type="button" disabled={saving} onClick={back}>Voltar</button>
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? 'Salvando…' : step === 2 ? 'Concluir cadastro' : 'Continuar'}
        </button>
      </div>
    </form>
  </>
}
