import type { Match, Side } from './match'
import type { Player } from './player'
import { createSchedule } from './schedule'
import { drawTeams } from './teams'

export const DEMO_TEAM_COUNT = 3
export const DEMO_ROUND_COUNT = 2
const LEVELS = [7, 5, 9, 4, 8, 6, 3, 10, 5, 2, 7, 6, 8, 4, 1, 9, 6, 5]
const SCORES = [
  { home: 25, away: 21 },
  { home: 22, away: 25 },
  { home: 27, away: 25 },
  { home: 14, away: 12 },
]

function createRallies({ home, away }: { home: number; away: number }): Side[] {
  const winner: Side = home > away ? 'home' : 'away'
  const loser: Side = home > away ? 'away' : 'home'
  const sharedPoints = Math.min(home, away)
  const shared = Array.from({ length: sharedPoints }, (_, index): Side[] =>
    index % 3 === 0 ? [winner, loser] : [loser, winner],
  ).flat()
  return [...shared, ...Array.from({ length: Math.abs(home - away) }, () => winner)]
}

export function createDemo(names: string[]) {
  const players: Player[] = LEVELS.map((level, index) => ({
    id: `demo-${index}`,
    name: names[index],
    level,
    isPresent: true,
  }))
  const matches: Match[] = createSchedule(DEMO_TEAM_COUNT, DEMO_ROUND_COUNT).map((match, index) =>
    SCORES[index] ? { ...match, firstServer: 'home', rallies: createRallies(SCORES[index]) } : match,
  )
  return { players, teams: drawTeams(players, DEMO_TEAM_COUNT), matches }
}
