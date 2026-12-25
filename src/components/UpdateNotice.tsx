import { useRegisterSW } from 'virtual:pwa-register/react'
import { useMessages } from '../store/preferences'
import controls from '../styles/controls.module.scss'

export function UpdateNotice({ isHidden }: { isHidden: boolean }) {
  const { update } = useMessages()
  const {
    needRefresh: [needsRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needsRefresh || isHidden) return null

  return (
    <div className={controls.notice} role="status">
      <p>{update.available}</p>
      <button type="button" className={controls.primary} onClick={() => updateServiceWorker(true)}>
        {update.reload}
      </button>
    </div>
  )
}
