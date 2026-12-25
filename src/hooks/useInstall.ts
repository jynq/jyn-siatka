import { useSyncExternalStore } from 'react'

type InstallPrompt = Event & { prompt: () => Promise<unknown> }

const listeners = new Set<() => void>()
let installPrompt: InstallPrompt | null = null

const setInstallPrompt = (nextPrompt: InstallPrompt | null) => {
  installPrompt = nextPrompt
  listeners.forEach((listener) => listener())
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  setInstallPrompt(event as InstallPrompt)
})
window.addEventListener('appinstalled', () => setInstallPrompt(null))

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches

const isAppleTouchDevice = () =>
  /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

export function useInstall() {
  const availablePrompt = useSyncExternalStore(subscribe, () => installPrompt)

  return {
    needsManualInstall: !isInstalled() && isAppleTouchDevice(),
    install: availablePrompt && (() => availablePrompt.prompt().finally(() => setInstallPrompt(null))),
  }
}
