import { useSyncExternalStore } from 'react'

export const SCREENS = ['crew', 'teams', 'matches'] as const

export type Screen = (typeof SCREENS)[number]

export const screenPath = (screen: Screen) => `#/${screen}`

const subscribe = (listener: () => void) => {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

export const matchPath = (matchId: string) => `${screenPath('matches')}/${matchId}`

const currentPath = () => window.location.hash

export function useRoute(): { screen: Screen; matchId: string | undefined } {
  const [, screenName, matchId] = useSyncExternalStore(subscribe, currentPath).split('/')
  const screen = SCREENS.find((name) => name === screenName) ?? 'crew'
  return { screen, matchId: screen === 'matches' ? matchId : undefined }
}
