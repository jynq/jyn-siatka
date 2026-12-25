import { scoreMatch, type Match, type MatchFormat } from './match'

export type Standing = {
  team: number
  played: number
  won: number
  pointsFor: number
  pointsAgainst: number
}

const pointDifference = ({ pointsFor, pointsAgainst }: Standing) => pointsFor - pointsAgainst

export function createStandings(matches: Match[], teamCount: number, format: MatchFormat): Standing[] {
  const standings: Standing[] = Array.from({ length: teamCount }, (_, team) => ({
    team,
    played: 0,
    won: 0,
    pointsFor: 0,
    pointsAgainst: 0,
  }))
  const directWins = standings.map(() => standings.map(() => 0))

  for (const match of matches) {
    const { winner, finishedSets } = scoreMatch(match, format)
    if (!winner) continue
    const home = standings[match.home]
    const away = standings[match.away]
    for (const set of finishedSets) {
      home.pointsFor += set.home
      home.pointsAgainst += set.away
      away.pointsFor += set.away
      away.pointsAgainst += set.home
    }
    home.played++
    away.played++
    const [winningTeam, losingTeam] = winner === 'home' ? [match.home, match.away] : [match.away, match.home]
    standings[winningTeam].won++
    directWins[winningTeam][losingTeam]++
  }

  const isTied = (first: Standing, second: Standing) =>
    first.won === second.won && first.pointsFor === second.pointsFor && first.pointsAgainst === second.pointsAgainst
  const directWinsInTie = standings.map((standing) =>
    standings
      .filter((rival) => isTied(standing, rival))
      .reduce((wins, rival) => wins + directWins[standing.team][rival.team], 0),
  )

  return standings.sort(
    (first, second) =>
      second.won - first.won ||
      pointDifference(second) - pointDifference(first) ||
      second.pointsFor - first.pointsFor ||
      directWinsInTie[second.team] - directWinsInTie[first.team] ||
      first.team - second.team,
  )
}
