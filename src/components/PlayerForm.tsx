import { useId, useState, type FormEvent } from 'react'
import { DEFAULT_LEVEL, MAX_LEVEL, MAX_NAME_LENGTH, MIN_LEVEL, type Player } from '../domain/player'
import { cleanName, findByName } from '../domain/roster'
import { useCrew } from '../store/crew'
import { useMessages } from '../store/preferences'
import controls from '../styles/controls.module.scss'

type PlayerFormProps = {
  player?: Player
  submitLabel: string
  onSubmit: (details: Pick<Player, 'name' | 'level'>) => void
}

export function PlayerForm({ player, submitLabel, onSubmit }: PlayerFormProps) {
  const messages = useMessages()
  const players = useCrew((state) => state.players)
  const [name, setName] = useState(player?.name ?? '')
  const [level, setLevel] = useState(player?.level ?? DEFAULT_LEVEL)
  const errorId = useId()

  const namesake = findByName(players, name)
  const isTaken = namesake !== undefined && namesake.id !== player?.id

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!cleanName(name) || isTaken) return
    onSubmit({ name: cleanName(name), level })
    if (!player) {
      setName('')
      setLevel(DEFAULT_LEVEL)
    }
  }

  return (
    <form className={controls.panel} onSubmit={submit}>
      <label className={controls.field}>
        {messages.crew.playerName}
        <input
          type="text"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="off"
          enterKeyHint="done"
          required
          aria-invalid={isTaken}
          aria-describedby={isTaken ? errorId : undefined}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      {isTaken && (
        <p id={errorId} className={controls.error}>
          {messages.crew.nameTaken}
        </p>
      )}
      <label className={controls.field}>
        <span className={controls.fieldValue}>
          {messages.crew.level}
          <output>{level}</output>
        </span>
        <input
          type="range"
          aria-label={messages.crew.level}
          min={MIN_LEVEL}
          max={MAX_LEVEL}
          value={level}
          onChange={(event) => setLevel(Number(event.target.value))}
        />
      </label>
      <button type="submit" className={controls.primary}>
        {submitLabel}
      </button>
    </form>
  )
}
