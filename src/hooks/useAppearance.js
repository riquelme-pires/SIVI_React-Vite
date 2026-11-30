import { useLayoutEffect, useState } from 'react'

export const APPEARANCE_KEY = 'sivi-appearance-v1'
const defaultAppearance = { theme: 'light', reduceMotion: false, colorBlindMode: false }

export function readAppearance() {
  try {
    const value = JSON.parse(window.localStorage.getItem(APPEARANCE_KEY))
    return {
      theme: ['light', 'dark', 'system'].includes(value?.theme) ? value.theme : 'light',
      reduceMotion: value?.reduceMotion === true,
      colorBlindMode: value?.colorBlindMode === true,
    }
  } catch {
    return defaultAppearance
  }
}

export function useAppearance() {
  const [appearance, setAppearance] = useState(readAppearance)

  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    function applyTheme() {
      const dark = appearance.theme === 'dark' || (appearance.theme === 'system' && media.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      document.documentElement.dataset.reduceMotion = String(appearance.reduceMotion)
      document.documentElement.dataset.colorBlind = String(appearance.colorBlindMode)
      const meta = document.querySelector('meta[name="theme-color"]')
      meta?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim())
    }
    applyTheme()
    if (appearance.theme === 'system') media.addEventListener('change', applyTheme)
    try {
      window.localStorage.setItem(APPEARANCE_KEY, JSON.stringify(appearance))
    } catch {
      // Preferences still apply to this page when browser storage is unavailable.
    }
    return () => media.removeEventListener('change', applyTheme)
  }, [appearance])

  return [appearance, setAppearance]
}
