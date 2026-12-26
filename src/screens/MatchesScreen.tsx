import { useState } from 'react'
import { Dialog } from '../components/Dialog'
import { MATCH_FORMATS, isStarted, scoreMatch, type Match } from '../domain/match'
import { ROUND_COUNTS } from '../domain/schedule'
import { createStandings } from '../domain/standings'
import { TEAM_LETTERS } from '../domain/teams'
import { matchPath, screenPath } from '../hooks/useRoute'
import { useCrew } from '../store/crew'
import { useMessages } from '../store/preferences'
import { useTournament } from '../store/tournament'
import controls from '../styles/controls.module.scss'
import styles from './MatchesScreen.module.scss'

const signed = (value: number) => (value > 0 ? `+${value}` : String(value).replace('-', '−'))

function TournamentSetup({ teamCount }: { teamCount: number }) {
  const { matches: text } = useMessages()
  const { format, roundCount, setFormat, setRoundCount, createMatches } = useTournament()
  const matchCount = ((teamCount * (teamCount - 1)) / 2) * roundCount

  return (
    <>
      <fieldset className={controls.choices}>
        <legend>{text.format}</legend>
        {MATCH_FORMATS.map((option) => (
          <label key={option} className={styles.format}>
            <input type="radio" name="format" checked={option === format} onChange={() => setFormat(option)} />
            {text.formats[option]}
          </label>
        ))}
      </fieldset>
      <fieldset className={controls.choices}>
        <legend>{text.roundCount}</legend>
        {ROUND_COUNTS.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name="roundCount"
              checked={option === roundCount}
              onChange={() => setRoundCount(option)}
            />
            {option}
          </label>
        ))}
      </fieldset>
      <button type="button" className={controls.primary} onClick={() => createMatches(teamCount)}>
        {text.create(matchCount)}
      </button>
    </>
  )
}

export function MatchesScreen() {
  const { matches: text, teams: teamText } = useMessages()
  const teamCount = useCrew((state) => state.teams.length)
  const { matches, format, clearMatches } = useTournament()
  const [isRestarting, setIsRestarting] = useState(false)

  const restart = () => {
    clearMatches()
    setIsRestarting(false)
  }

  if (teamCount === 0) {
    return (
      <section className={controls.panel}>
        <h2>{text.emptyTitle}</h2>
        <p className={controls.hint}>{text.emptyText}</p>
        <a href={screenPath('teams')} className={controls.primary}>
          {text.goToTeams}
        </a>
      </section>
    )
  }

  if (matches.length === 0) return <TournamentSetup teamCount={teamCount} />

  const teamName = (team: number) => teamText.team(TEAM_LETTERS[team])
  const describeResult = (match: Match) => {
    const { winner, finishedSets, currentSet } = scoreMatch(match, format)
    if (!isStarted(match)) return text.waiting
    const sets = winner ? finishedSets : [...finishedSets, currentSet]
    return sets.map((set) => `${set.home}:${set.away}`).join(', ')
  }
  const nextMatch = matches.find((match) => !scoreMatch(match, format).winner)

  return (
    <>
      <section className={styles.section}>
        <h2>{text.schedule}</h2>
        <ol className={styles.schedule}>
          {matches.map((match) => {
            const result = describeResult(match)
            return (
              <li key={match.id}>
                <a
                  href={matchPath(match.id)}
                  className={styles.match}
                  aria-current={match === nextMatch ? 'step' : undefined}
                  aria-label={text.openMatch(teamName(match.home), teamName(match.away), result)}
                >
                  <span>{text.pairing(TEAM_LETTERS[match.home], TEAM_LETTERS[match.away])}</span>
                  <span className={isStarted(match) ? styles.result : controls.hint}>{result}</span>
                </a>
              </li>
            )
          })}
        </ol>
      </section>

      <section className={styles.section}>
        <h2 id="standings">{text.standings}</h2>
        <table className={styles.standings} aria-labelledby="standings">
          <thead>
            <tr>
              <th scope="col">{text.team}</th>
              <th scope="col">{text.played}</th>
              <th scope="col">{text.won}</th>
              <th scope="col">{text.points}</th>
              <th scope="col">{text.difference}</th>
            </tr>
          </thead>
          <tbody>
            {createStandings(matches, teamCount, format).map(({ team, played, won, pointsFor, pointsAgainst }) => (
              <tr key={team}>
                <th scope="row">{TEAM_LETTERS[team]}</th>
                <td>{played}</td>
                <td>{won}</td>
                <td>
                  {pointsFor}:{pointsAgainst}
                </td>
                <td>{signed(pointsFor - pointsAgainst)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <button type="button" className={controls.button} onClick={() => setIsRestarting(true)}>
        {text.restart}
      </button>
      {isRestarting && (
        <Dialog title={text.restart} onClose={() => setIsRestarting(false)}>
          <p>{text.restartText}</p>
          <button type="button" className={controls.danger} onClick={restart}>
            {text.restartConfirm}
          </button>
        </Dialog>
      )}
    </>
  )
}
