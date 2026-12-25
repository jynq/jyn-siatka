import type { Player } from './player'

export const MIN_TEAMS = 2
export const MAX_TEAMS = 6
export const TEAM_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const MIN_TEAM_SIZE = 2
const ATTEMPTS = 200
const PRECISION = 1e-9

export type TeamIds = string[][]
type RatedPlayer = Pick<Player, 'id' | 'level'>

export const largestTeamCount = (playerCount: number) => Math.min(MAX_TEAMS, Math.floor(playerCount / MIN_TEAM_SIZE))

export const averageLevel = (players: RatedPlayer[]) =>
  players.length === 0 ? 0 : players.reduce((sum, player) => sum + player.level, 0) / players.length

export function levelSpread(teams: RatedPlayer[][]) {
  const averages = teams.map(averageLevel)
  return Math.max(...averages) - Math.min(...averages)
}

export const divisionKey = (teams: TeamIds) =>
  teams
    .map((team) => [...team].sort().join())
    .sort()
    .join('|')

function shuffle<Item>(items: readonly Item[], random: () => number): Item[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1))
    ;[shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]]
  }
  return shuffled
}

function swapPlayers(first: RatedPlayer[], firstIndex: number, second: RatedPlayer[], secondIndex: number) {
  ;[first[firstIndex], second[secondIndex]] = [second[secondIndex], first[firstIndex]]
}

function balance(teams: RatedPlayer[][]) {
  let spread = levelSpread(teams)
  let hasImproved = true
  while (hasImproved) {
    hasImproved = false
    teams.forEach((first, teamIndex) => {
      for (const second of teams.slice(teamIndex + 1)) {
        for (let firstIndex = 0; firstIndex < first.length; firstIndex++) {
          for (let secondIndex = 0; secondIndex < second.length; secondIndex++) {
            swapPlayers(first, firstIndex, second, secondIndex)
            const nextSpread = levelSpread(teams)
            if (nextSpread < spread - PRECISION) {
              spread = nextSpread
              hasImproved = true
            } else {
              swapPlayers(first, firstIndex, second, secondIndex)
            }
          }
        }
      }
    })
  }
  return spread
}

export function drawTeams(
  players: RatedPlayer[],
  teamCount: number,
  previousTeams: TeamIds = [],
  random: () => number = Math.random,
): TeamIds {
  let bestSpread = Infinity
  let bestDivisions = new Map<string, TeamIds>()

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const teams: RatedPlayer[][] = Array.from({ length: teamCount }, () => [])
    shuffle(players, random).forEach((player, index) => teams[index % teamCount].push(player))
    const spread = balance(teams)

    if (spread < bestSpread - PRECISION) {
      bestSpread = spread
      bestDivisions = new Map()
    }
    if (spread < bestSpread + PRECISION) {
      const teamIds = teams.map((team) => team.map((player) => player.id))
      bestDivisions.set(divisionKey(teamIds), teamIds)
    }
  }

  if (bestDivisions.size > 1) bestDivisions.delete(divisionKey(previousTeams))
  const divisions = [...bestDivisions.values()]
  return divisions[Math.floor(random() * divisions.length)]
}

export function swapTeamMembers(teams: TeamIds, firstId: string, secondId: string): TeamIds {
  return teams.map((team) =>
    team.map((playerId) => (playerId === firstId ? secondId : playerId === secondId ? firstId : playerId)),
  )
}
