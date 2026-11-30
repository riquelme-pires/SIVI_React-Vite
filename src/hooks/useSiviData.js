import { useCallback, useEffect, useState } from 'react'
import { cloneDemoData } from '../data/demoData.js'
import { loadDemoData } from '../services/siviApi.js'

export const STORAGE_KEY = 'sivi-demo-data-v1'

function hasValidShape(value) {
  return value
    && Array.isArray(value.demands)
    && Array.isArray(value.proposals)
    && Array.isArray(value.orders)
    && Array.isArray(value.inspections)
    && Array.isArray(value.supplierResources)
}

export function useSiviData() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true

    async function restoreDemo() {
      setLoading(true)
      setError('')
      try {
        let saved = null
        try {
          saved = window.localStorage.getItem(STORAGE_KEY)
        } catch {
          saved = null
        }

        if (saved) {
          try {
            const parsed = JSON.parse(saved)
            if (hasValidShape(parsed)) {
              if (active) setData(parsed)
              return
            }
          } catch {
            // A saved snapshot that cannot be read falls back to the demo seed.
          }
        }

        const seed = await loadDemoData()
        if (active) setData(seed)
      } catch {
        if (active) setError('Não foi possível carregar os dados demonstrativos.')
      } finally {
        if (active) setLoading(false)
      }
    }

    restoreDemo()
    return () => {
      active = false
    }
  }, [attempt])

  useEffect(() => {
    if (!data || loading) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // The current session remains usable when browser storage is unavailable.
    }
  }, [data, loading])

  const reload = useCallback(() => setAttempt((current) => current + 1), [])
  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Clearing storage is optional; the in-memory reset still works.
    }
    setData(cloneDemoData())
    setError('')
    setLoading(false)
  }, [])

  return { data, setData, loading, error, reload, resetDemo }
}
