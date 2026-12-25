import { useState } from 'react'
import type { Player } from '../domain/player'
import { averageLevel, divisionKey, largestTeamCount, levelSpread, MAX_TEAMS, MIN_TEAMS } from '../domain/teams'
import { screenPath } from '../hooks/useScreen'
import { presentPlayers, useCrew } from '../store/crew'
import { useMessages, usePreferences } from '../store/preferences'
import controls from '../styles/controls.module.scss'
import styles from './TeamsScreen.module.scss'

const TEAM_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const TEAM_COUNTS = Array.from({ length: MAX_TEAMS - MIN_TEAMS + 1 }, (_, index) => MIN_TEAMS + index)

export function TeamsScreen() {
  const { teams: text } = useMessages()
  const language = usePreferences((state) => state.language)
  const { players, teamCount: chosenTeamCount, teams, draw, swapPlayers } = useCrew()
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null)
  const [isOnlyDivision, setIsOnlyDivision] = useState(false)

  const present = presentPlayers(players)
  const teamLimit = largestTeamCount(present.length)
  const teamCount = Math.min(chosenTeamCount, teamLimit)
  const playersById = new Map(players.map((player) => [player.id, player]))
  const members = teams.map((team) => team.flatMap((playerId) => playersById.get(playerId) ?? []))
  const isOutdated = divisionKey([teams.flat()]) !== divisionKey([present.map((player) => player.id)])
  const formatLevel = (level: number) =>
    level.toLocaleString(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 })

  if (teamLimit < MIN_TEAMS) {
    return (
      <section className={controls.panel}>
        <h2>{text.emptyTitle}</h2>
        <p className={controls.hint}>{text.emptyText}</p>
        <a href={screenPath('crew')} className={controls.primary}>
          {text.goToCrew}
        </a>
      </section>
    )
  }

  const drawNewTeams = (nextTeamCount: number) => {
    draw(nextTeamCount)
    setSelectedPlayer(null)
    setIsOnlyDivision(teams.length > 0 && divisionKey(useCrew.getState().teams) === divisionKey(teams))
  }

  const selectPlayer = (player: Player, team: Player[]) => {
    setIsOnlyDivision(false)
    if (!selectedPlayer || team.includes(selectedPlayer)) {
      setSelectedPlayer(player === selectedPlayer ? null : player)
      return
    }
    swapPlayers(selectedPlayer.id, player.id)
    setSelectedPlayer(null)
  }

  return (
    <>
      <fieldset className={styles.teamCount}>
        <legend>{text.teamCount}</legend>
        {TEAM_COUNTS.map((count) => (
          <label key={count}>
            <input
              type="radio"
              name="teamCount"
              checked={count === teamCount}
              disabled={count > teamLimit}
              onChange={() => drawNewTeams(count)}
            />
            {count}
          </label>
        ))}
      </fieldset>
      <button type="button" className={controls.primary} onClick={() => drawNewTeams(teamCount)}>
        {teams.length > 0 ? text.drawAgain : text.draw}
      </button>
      <p role="status" className={styles.notice}>
        {teams.length > 0 && isOutdated ? text.outdated : isOnlyDivision && text.onlyDivision}
      </p>

      {teams.length > 0 && (
        <>
          <div>
            <p className={styles.difference}>{text.difference(formatLevel(levelSpread(members)))}</p>
            <p className={controls.hint} aria-live="polite">
              {selectedPlayer ? text.swapSelected(selectedPlayer.name) : text.swapHint}
            </p>
          </div>
          {members.map((team, teamIndex) => {
            const letter = TEAM_LETTERS[teamIndex]
            return (
              <section key={letter} className={styles.team} aria-labelledby={`team-${letter}`}>
                <div className={styles.heading}>
                  <h2 id={`team-${letter}`}>{text.team(letter)}</h2>
                  <span className={controls.hint}>{text.average(formatLevel(averageLevel(team)))}</span>
                </div>
                <ul className={styles.members}>
                  {team.map((player) => (
                    <li key={player.id}>
                      <button
                        type="button"
                        className={styles.member}
                        aria-pressed={player === selectedPlayer}
                        onClick={() => selectPlayer(player, team)}
                      >
                        <span>{player.name}</span>
                        <span className={styles.memberLevel}>{player.level}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </>
      )}
    </>
  )
}
