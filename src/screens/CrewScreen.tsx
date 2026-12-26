import { useState } from 'react'
import { Dialog } from '../components/Dialog'
import { InstallHint } from '../components/InstallHint'
import { PasteDialog } from '../components/PasteDialog'
import { PlayerForm } from '../components/PlayerForm'
import { formatRoster } from '../domain/roster'
import { screenPath } from '../hooks/useRoute'
import { presentPlayers, useCrew } from '../store/crew'
import { useMessages } from '../store/preferences'
import { clearEverything, loadDemo } from '../store/session'
import controls from '../styles/controls.module.scss'
import styles from './CrewScreen.module.scss'

export function CrewScreen() {
  const { crew, demoNames } = useMessages()
  const { players, addPlayer, updatePlayer, removePlayer } = useCrew()
  const [editedId, setEditedId] = useState<string | null>(null)
  const [isPasting, setIsPasting] = useState(false)
  const [isClearing, setIsClearing] = useState(false)
  const [notice, setNotice] = useState('')
  const [hasCopyFailed, setHasCopyFailed] = useState(false)
  const editedPlayer = players.find((player) => player.id === editedId)

  const openDemo = () => {
    loadDemo(demoNames)
    window.location.hash = screenPath('matches')
  }

  const copyRoster = async () => {
    try {
      await navigator.clipboard.writeText(formatRoster(players))
      setNotice(crew.copied)
      setHasCopyFailed(false)
    } catch {
      setNotice(crew.copyFailed)
      setHasCopyFailed(true)
    }
  }

  return (
    <>
      <PlayerForm submitLabel={crew.add} onSubmit={addPlayer} />

      <div className={controls.actions}>
        <button type="button" className={controls.button} onClick={() => setIsPasting(true)}>
          {crew.paste}
        </button>
        {players.length > 0 && (
          <button type="button" className={controls.button} onClick={copyRoster}>
            {crew.copy}
          </button>
        )}
      </div>
      <p role="status" className={hasCopyFailed ? controls.error : styles.notice}>
        {notice}
      </p>

      {players.length === 0 ? (
        <section className={styles.empty}>
          <h2>{crew.emptyTitle}</h2>
          <p className={controls.hint}>{crew.emptyText}</p>
          <button type="button" className={controls.button} onClick={openDemo}>
            {crew.loadDemo}
          </button>
        </section>
      ) : (
        <section className={styles.roster}>
          <h2>{crew.present(presentPlayers(players).length, players.length)}</h2>
          <ul className={styles.players}>
            {players.map((player) => (
              <li key={player.id} className={styles.player}>
                <label className={styles.presence}>
                  <input
                    type="checkbox"
                    checked={player.isPresent}
                    onChange={(event) => updatePlayer(player.id, { isPresent: event.target.checked })}
                  />
                  <span>{player.name}</span>
                </label>
                <button
                  type="button"
                  className={styles.level}
                  aria-label={crew.editPlayer(player.name, player.level)}
                  onClick={() => setEditedId(player.id)}
                >
                  {player.level}
                </button>
              </li>
            ))}
          </ul>
          <a href={screenPath('teams')} className={controls.primary}>
            {crew.next}
          </a>
          <InstallHint />
          <button type="button" className={controls.danger} onClick={() => setIsClearing(true)}>
            {crew.clear}
          </button>
        </section>
      )}

      {isClearing && (
        <Dialog title={crew.clear} onClose={() => setIsClearing(false)}>
          <p>{crew.clearText}</p>
          <button
            type="button"
            className={controls.danger}
            onClick={() => {
              clearEverything()
              setNotice('')
              setHasCopyFailed(false)
              setIsClearing(false)
            }}
          >
            {crew.clearConfirm}
          </button>
        </Dialog>
      )}
      {isPasting && (
        <PasteDialog
          onClose={() => setIsPasting(false)}
          onImported={(added, updated) => {
            setNotice(crew.pasted(added, updated))
            setHasCopyFailed(false)
          }}
        />
      )}
      {editedPlayer && (
        <Dialog title={crew.editTitle} onClose={() => setEditedId(null)}>
          <PlayerForm
            player={editedPlayer}
            submitLabel={crew.save}
            onSubmit={(details) => {
              updatePlayer(editedPlayer.id, details)
              setEditedId(null)
            }}
          />
          <button type="button" className={controls.danger} onClick={() => removePlayer(editedPlayer.id)}>
            {crew.remove}
          </button>
        </Dialog>
      )}
    </>
  )
}
