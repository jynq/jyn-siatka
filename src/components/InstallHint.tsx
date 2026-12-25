import { useInstall } from '../hooks/useInstall'
import { useMessages, usePreferences } from '../store/preferences'
import controls from '../styles/controls.module.scss'

export function InstallHint() {
  const { install: text } = useMessages()
  const { install, needsManualInstall } = useInstall()
  const isDismissed = usePreferences((state) => state.isInstallHintDismissed)
  const dismiss = usePreferences((state) => state.dismissInstallHint)

  if (isDismissed || (!install && !needsManualInstall)) return null

  return (
    <section className={controls.panel}>
      <h2>{text.title}</h2>
      <p className={controls.hint}>{install ? text.text : text.manualText}</p>
      <div className={controls.actions}>
        <button type="button" className={controls.button} onClick={dismiss}>
          {text.dismiss}
        </button>
        {install && (
          <button type="button" className={controls.primary} onClick={install}>
            {text.install}
          </button>
        )}
      </div>
    </section>
  )
}
