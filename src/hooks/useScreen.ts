import { useSyncExternalStore } from 'react'

export const SCREENS = ['crew', 'teams', 'matches'] as const

export type Screen = (typeof SCREENS)[number]

export const screenPath = (screen: Screen) => `#/${screen}`

const subscribe = (listener: () => void) => {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

const currentScreen = (): Screen => SCREENS.find((screen) => screenPath(screen) === window.location.hash) ?? 'crew'

export const useScreen = () => useSyncExternalStore(subscribe, currentScreen)
