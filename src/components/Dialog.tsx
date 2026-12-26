import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useMessages } from '../store/preferences'
import styles from './Dialog.module.scss'
import { Icon } from './Icon'

type DialogProps = { title: string; onClose: () => void; children: ReactNode }

export function Dialog({ title, onClose, children }: DialogProps) {
  const messages = useMessages()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const isBackdropPressed = useRef(false)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onPointerDown={(event) => {
        isBackdropPressed.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (isBackdropPressed.current && event.target === event.currentTarget) onClose()
      }}
    >
      <div className={styles.content}>
        <div className={styles.heading}>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className={styles.close} aria-label={messages.close} onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
