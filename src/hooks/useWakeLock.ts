import { useEffect } from 'react'

export const isWakeLockSupported = () => 'wakeLock' in navigator

export function useWakeLock() {
  useEffect(() => {
    if (!isWakeLockSupported()) return
    let isActive = true
    let wakeLock: WakeLockSentinel | null = null

    const requestLock = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const nextLock = await navigator.wakeLock.request('screen')
        if (isActive) wakeLock = nextLock
        else await nextLock.release()
      } catch {
        wakeLock = null
      }
    }

    void requestLock()
    document.addEventListener('visibilitychange', requestLock)
    return () => {
      isActive = false
      document.removeEventListener('visibilitychange', requestLock)
      void wakeLock?.release()
    }
  }, [])
}
