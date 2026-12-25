import { useState, type FormEvent } from 'react'
import { parseRoster } from '../domain/roster'
import { useCrew } from '../store/crew'
import { useMessages } from '../store/preferences'
import controls from '../styles/controls.module.scss'
import { Dialog } from './Dialog'

type PasteDialogProps = { onClose: () => void; onImported: (added: number, updated: number) => void }

export function PasteDialog({ onClose, onImported }: PasteDialogProps) {
  const { crew } = useMessages()
  const importRoster = useCrew((state) => state.importRoster)
  const [text, setText] = useState('')
  const [isEmpty, setIsEmpty] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const entries = parseRoster(text)
    if (entries.length === 0) {
      setIsEmpty(true)
      return
    }
    const { added, updated } = importRoster(entries)
    onImported(added, updated)
    onClose()
  }

  return (
    <Dialog title={crew.paste} onClose={onClose}>
      <form className={controls.panel} onSubmit={submit}>
        <label className={controls.field}>
          {crew.pasteHint}
          <textarea
            rows={7}
            value={text}
            placeholder={crew.pasteExample}
            onChange={(event) => {
              setText(event.target.value)
              setIsEmpty(false)
            }}
          />
        </label>
        <p role="alert" className={controls.error} hidden={!isEmpty}>
          {isEmpty && crew.pasteEmpty}
        </p>
        <button type="submit" className={controls.primary}>
          {crew.add}
        </button>
      </form>
    </Dialog>
  )
}
