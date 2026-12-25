import { Icon } from '../components/Icon'
import { scoreMatch, type Match, type Side } from '../domain/match'
import { TEAM_LETTERS } from '../domain/teams'
import { matchPath, screenPath } from '../hooks/useRoute'
import { isWakeLockSupported, useWakeLock } from '../hooks/useWakeLock'
import { useMessages } from '../store/preferences'
import { useTournament } from '../store/tournament'
import controls from '../styles/controls.module.scss'
import styles from './Scoreboard.module.scss'

const SIDES: Side[] = ['home', 'away']

export function Scoreboard({ match }: { match: Match }) {
  const { scoreboard: text, teams: teamText } = useMessages()
  const { format, matches, setFirstServer, addPoint, undoPoint } = useTournament()
  useWakeLock()
  const { finishedSets, currentSet, setsWon, server, winner } = scoreMatch(match, format)
  const teamName = (side: Side) => teamText.team(TEAM_LETTERS[match[side]])
  const visibleSet = winner ? finishedSets[finishedSets.length - 1] : currentSet
  const previousSets = winner ? finishedSets.slice(0, -1) : finishedSets
  const nextMatch = matches.find((other) => !scoreMatch(other, format).winner)

  return (
    <main className={styles.scoreboard}>
      <div className={styles.bar}>
        <a href={screenPath('matches')} className={styles.back} aria-label={text.back}>
          <Icon name="back" />
        </a>
        <p className={styles.status} role="status">
          {winner
            ? text.winner(teamName(winner))
            : match.firstServer
              ? previousSets.map((set) => `${set.home}:${set.away}`).join('  ')
              : text.whoServes}
        </p>
        {match.firstServer && (
          <button type="button" className={controls.button} onClick={() => undoPoint(match.id)}>
            {text.undo}
          </button>
        )}
      </div>

      <div className={styles.sides}>
        {SIDES.map((side) =>
          match.firstServer ? (
            <button
              key={side}
              type="button"
              className={styles.side}
              data-highlighted={side === (winner ?? server)}
              disabled={winner !== null}
              aria-label={text.addPoint(teamName(side), visibleSet[side])}
              onClick={() => addPoint(match.id, side)}
            >
              <span className={styles.team}>{teamName(side)}</span>
              <span className={styles.points}>{visibleSet[side]}</span>
              <span className={styles.details}>
                {format === 'bestOfThree' && <span>{text.sets(setsWon[side])}</span>}
                {side === server && <span>{text.serve}</span>}
              </span>
            </button>
          ) : (
            <button key={side} type="button" className={styles.side} onClick={() => setFirstServer(match.id, side)}>
              <span className={styles.starter}>{teamName(side)}</span>
            </button>
          ),
        )}
      </div>

      {!match.firstServer && !isWakeLockSupported() && <p className={controls.hint}>{text.keepScreenOn}</p>}
      {winner && (
        <a href={nextMatch ? matchPath(nextMatch.id) : screenPath('matches')} className={controls.primary}>
          {nextMatch ? text.next : text.finish}
        </a>
      )}
    </main>
  )
}
