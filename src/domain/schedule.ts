import type { Match } from './match'

export const ROUND_COUNTS = [1, 2, 3] as const

type Pairing = Pick<Match, 'home' | 'away'>

function allPairings(teamCount: number): Pairing[] {
  const teams = Array.from({ length: teamCount }, (_, index) => index)
  return teams.flatMap((home) => teams.slice(home + 1).map((away) => ({ home, away })))
}

const hasTeam = ({ home, away }: Pairing, team: number) => home === team || away === team

const restBefore = (schedule: Pairing[], team: number) => {
  const lastIndex = schedule.findLastIndex((pairing) => hasTeam(pairing, team))
  return lastIndex === -1 ? Infinity : schedule.length - lastIndex - 1
}

function byLongestRest(schedule: Pairing[], pairings: Pairing[]) {
  return pairings
    .map((pairing) => {
      const rests = [restBefore(schedule, pairing.home), restBefore(schedule, pairing.away)]
      return { pairing, shortestRest: Math.min(...rests), longestRest: Math.max(...rests) }
    })
    .sort((first, second) => {
      if (first.shortestRest !== second.shortestRest) return second.shortestRest - first.shortestRest
      return first.longestRest === second.longestRest ? 0 : second.longestRest - first.longestRest
    })
}

function arrange(schedule: Pairing[], remaining: Pairing[], minimumRest: number): Pairing[] | null {
  if (remaining.length === 0) return schedule
  for (const { pairing, shortestRest } of byLongestRest(schedule, remaining)) {
    if (shortestRest < minimumRest) break
    const others = remaining.filter((other) => other !== pairing)
    const arranged = arrange([...schedule, pairing], others, minimumRest)
    if (arranged) return arranged
  }
  return null
}

export function createSchedule(teamCount: number, roundCount: number): Match[] {
  let schedule: Pairing[] = []
  for (let round = 0; round < roundCount; round++) {
    const pairings = allPairings(teamCount)
    schedule = arrange(schedule, pairings, 1) ?? arrange(schedule, pairings, 0) ?? schedule
  }

  const pairingsPerRound = schedule.length / roundCount
  return schedule.map(({ home, away }, index) => {
    const isReversed = Math.floor(index / pairingsPerRound) % 2 === 1
    return {
      id: String(index + 1),
      home: isReversed ? away : home,
      away: isReversed ? home : away,
      firstServer: null,
      rallies: [],
    }
  })
}
