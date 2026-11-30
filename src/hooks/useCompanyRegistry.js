import { useEffect, useMemo, useState } from 'react'
import { COMPANY_REGISTRY_KEY, companyOptions, persistRegistration, readRegistrations } from '../domain/companyRegistration.js'

function restore() {
  if (typeof window !== 'undefined') {
    try { return readRegistrations(window.localStorage) } catch { /* Demo companies remain available. */ }
  }
  return []
}

export function useCompanyRegistry() {
  const [registrations, setRegistrations] = useState(restore)
  const options = useMemo(() => companyOptions(registrations), [registrations])
  useEffect(() => {
    function synchronize(event) {
      if (event.key === COMPANY_REGISTRY_KEY || event.key === null) setRegistrations(restore())
    }
    window.addEventListener('storage', synchronize)
    return () => window.removeEventListener('storage', synchronize)
  }, [])

  async function register(role, draft) {
    function save() {
      const result = persistRegistration(window.localStorage, role, draft)
      if (result.registrations) setRegistrations(result.registrations)
      return result
    }
    try {
      return window.navigator.locks ? await window.navigator.locks.request(COMPANY_REGISTRY_KEY, save) : save()
    } catch {
      return { message: 'Não foi possível salvar neste navegador. Verifique se o armazenamento local está disponível e tente novamente.' }
    }
  }
  return { registrations, options, register }
}
