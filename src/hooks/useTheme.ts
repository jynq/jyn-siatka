import { useEffect, useSyncExternalStore } from 'react'
import { usePreferences, type Theme } from '../store/preferences'

const THEME_COLORS: Record<Theme, string> = { light: '#ffffff', dark: '#0b0f19' }

const darkScheme = () => window.matchMedia('(prefers-color-scheme: dark)')

const subscribe = (listener: () => void) => {
  const query = darkScheme()
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

export function useTheme() {
  const chosenTheme = usePreferences((state) => state.theme)
  const setTheme = usePreferences((state) => state.setTheme)
  const prefersDark = useSyncExternalStore(subscribe, () => darkScheme().matches)
  const theme: Theme = chosenTheme ?? (prefersDark ? 'dark' : 'light')

  return { theme, toggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark') }
}

export function useApplyTheme() {
  const { theme } = useTheme()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
  }, [theme])
}
