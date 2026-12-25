import { useMemo } from 'react'
import { renderSVG } from 'uqr'
import { useMessages } from '../store/preferences'
import styles from './DesktopPanel.module.scss'

export function DesktopPanel() {
  const { desktop, appName } = useMessages()
  const address = window.location.origin + window.location.pathname
  const qrCode = useMemo(() => `data:image/svg+xml,${encodeURIComponent(renderSVG(address))}`, [address])

  return (
    <aside className={styles.panel}>
      <p className={styles.title}>{desktop.title}</p>
      <p className={styles.text}>{desktop.text}</p>
      <img className={styles.code} src={qrCode} width={200} height={200} alt={desktop.qrCode(appName)} />
    </aside>
  )
}
