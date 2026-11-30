import { useState } from 'react'
import { StatusBadge } from '../StatusBadge.jsx'
import { PageHeading } from '../PageHeading.jsx'
import { FormField } from '../FormField.jsx'
import { companiesByRole } from '../../data/demoCompanies.js'

export function SettingsPage({ session, options = companiesByRole, onSaveAccount, appearance, onAppearance, librasStatus, onLoadLibras }) {
  const [draft, setDraft] = useState(() => ({
    displayName: session.displayName, role: session.role, company: session.company,
  }))
  const [saved, setSaved] = useState(false)

  function changeAccount(event) {
    const { name, value } = event.target
    setDraft((current) => ({
      ...current, [name]: value,
      ...(name === 'role' ? { company: options[value][0] } : {}),
    }))
    setSaved(false)
  }

  function saveAccount(event) {
    event.preventDefault()
    const displayName = draft.displayName.trim()
    if (!displayName) return
    onSaveAccount({ ...draft, displayName })
    setDraft({ ...draft, displayName })
    setSaved(true)
  }

  return <>
    <PageHeading eyebrow="CONTA E PREFERÊNCIAS" title="Configurações" description="Gerencie sua conta demonstrativa e personalize o SIVI neste navegador." />
    <div className="settings-layout">
      <section className="panel form-panel" aria-labelledby="settings-account">
        <h2 id="settings-account">Minha conta</h2>
        <form className="form-grid" onSubmit={saveAccount}>
          <FormField className="field field-wide">Nome para exibição
            <input name="displayName" required maxLength={60} autoComplete="name" value={draft.displayName} onChange={changeAccount} />
          </FormField>
          <label className="field">Perfil demonstrativo
            <select name="role" value={draft.role} onChange={changeAccount}>
              <option value="buyer">Comprador</option><option value="supplier">Fornecedor</option>
            </select>
          </label>
          <label className="field">Empresa
            <select name="company" value={draft.company} onChange={changeAccount}>
              {options[draft.role].map(company => <option key={company}>{company}</option>)}
            </select>
          </label>
          <p className="form-footnote field-wide">O perfil e a empresa determinam as telas e os registros que você verá após salvar.</p>
          <div className="form-actions field-wide">
            <button className="button button-primary" disabled={!draft.displayName.trim()}>Salvar conta</button>
            <span role="status" className="form-success">{saved ? 'Conta atualizada.' : ''}</span>
          </div>
        </form>
      </section>
      <section className="panel form-panel" aria-labelledby="settings-display">
        <h2 id="settings-display">Aparência</h2>
        <fieldset className="theme-options"><legend>Tema do site</legend>
          {[['light', 'Claro'], ['dark', 'Escuro'], ['system', 'Automático']].map(([value, label]) =>
            <label key={value}>
              <input type="radio" name="theme" value={value} checked={appearance.theme === value}
                onChange={() => onAppearance(current => ({ ...current, theme: value }))} />
              {label}
            </label>)}
        </fieldset>
        <p className="form-footnote">O tema automático acompanha a preferência do dispositivo.</p>
      </section>
      <section className="panel form-panel settings-access" aria-labelledby="settings-access">
        <h2 id="settings-access">Acessibilidade</h2>
        <label className="settings-check">
          <input type="checkbox" checked={appearance.reduceMotion}
            onChange={event => { const checked = event.target.checked; onAppearance(current => ({ ...current, reduceMotion: checked })) }} />
          Reduzir animações do SIVI
        </label>
        <div className="settings-color-vision">
          <label className="settings-check">
            <input type="checkbox" name="colorBlindMode" checked={appearance.colorBlindMode}
              aria-describedby="color-vision-help" onChange={event => {
                const checked = event.target.checked
                onAppearance(current => ({ ...current, colorBlindMode: checked }))
              }} />
            Modo para daltonismo
          </label>
          <p id="color-vision-help" className="form-footnote">Usa azul e âmbar e diferencia os status por formas. A etapa atual de cada pedido ganha uma marca hachurada.</p>
          {appearance.colorBlindMode && <div className="status-examples" role="group" aria-label="Exemplos de status">
            <StatusBadge status="Aprovado" /><StatusBadge status="Pendente" /><StatusBadge status="Reprovado" />
          </div>}
        </div>
        <div className="settings-libras">
          <h3>Tradutor de Libras</h3>
          <p className="panel-description">O VLibras usa a internet para traduzir textos do site para a Língua Brasileira de Sinais.</p>
          {librasStatus !== 'ready' && <button type="button" className="button button-outline" onClick={onLoadLibras} disabled={librasStatus === 'loading'}>
            {librasStatus === 'loading' ? 'Carregando VLibras…' : librasStatus === 'error' ? 'Tentar carregar novamente' : 'Ativar VLibras'}
          </button>}
          <p role="status" className="form-footnote">{librasStatus === 'ready'
            ? 'VLibras disponível. Use o botão flutuante de Libras para abrir o tradutor.'
            : librasStatus === 'error' ? 'Não foi possível carregar o tradutor. Verifique a conexão e tente novamente.' : ''}</p>
        </div>
      </section>
    </div>
  </>
}
