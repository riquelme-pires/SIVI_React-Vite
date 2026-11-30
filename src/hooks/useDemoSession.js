import { companiesByRole } from '../data/demoCompanies.js'
import { useCallback, useEffect, useState } from 'react'

export const DEMO_SESSION_KEY = 'sivi-demo-session-v1'

function isValidSession(value) {
  return Boolean(
    value
    && typeof value.displayName === 'string'
    && value.displayName.trim()
    && typeof value.company === 'string'
    && ['buyer', 'supplier'].includes(value.role),
  )
}

function readStoredSession() {
  if (typeof window === 'undefined') return null
  try {
    const saved = window.localStorage.getItem(DEMO_SESSION_KEY)
    if (!saved) return null
    const parsed = JSON.parse(saved)
    return isValidSession(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function useDemoSession(options = companiesByRole) {
  const [session, setSession] = useState(readStoredSession)
  const ready = true

  useEffect(() => {
    if (!ready) return
    try {
      if (session) window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session))
      else window.localStorage.removeItem(DEMO_SESSION_KEY)
    } catch {
      // The selected profile remains active in memory if storage is unavailable.
    }
  }, [ready, session])

  const signIn = useCallback((profile) => {
    setSession({
      displayName: profile.displayName.trim(),
      role: profile.role,
      company: profile.company,
      startedAt: new Date().toISOString(),
    })
  }, [])

  const updateAccount = useCallback(({ displayName, role, company }) => {
    const name = displayName.trim()
    if (!name || name.length > 60 || !options[role]?.includes(company)) return
    setSession(current => current ? { ...current, displayName: name, role, company } : current)
  }, [options])

  const signOut = useCallback(() => setSession(null), [])

  return { session, ready, signIn, signOut, updateAccount }
}
