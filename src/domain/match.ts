export const MATCH_FORMATS = ['setTo15', 'setTo21', 'setTo25', 'bestOfThree'] as const
export type MatchFormat = (typeof MATCH_FORMATS)[number]

export type Side = 'home' | 'away'
export type SetScore = Record<Side, number>

export type Match = {
  id: string
  home: number
  away: number
  firstServer: Side | null
  rallies: Side[]
}

export type MatchScore = {
  finishedSets: SetScore[]
  currentSet: SetScore
  setsWon: SetScore
  server: Side | null
  winner: Side | null
}

const MIN_LEAD = 2
const RULES: Record<MatchFormat, { setsToWin: number; targets: number[] }> = {
  setTo15: { setsToWin: 1, targets: [15] },
  setTo21: { setsToWin: 1, targets: [21] },
  setTo25: { setsToWin: 1, targets: [25] },
  bestOfThree: { setsToWin: 2, targets: [25, 25, 15] },
}

const createScore = (): SetScore => ({ home: 0, away: 0 })
export const otherSide = (side: Side): Side => (side === 'home' ? 'away' : 'home')

export function scoreMatch({ firstServer, rallies }: Match, format: MatchFormat): MatchScore {
  const { setsToWin, targets } = RULES[format]
  const score: MatchScore = {
    finishedSets: [],
    currentSet: createScore(),
    setsWon: createScore(),
    server: firstServer,
    winner: null,
  }

  for (const side of rallies) {
    if (score.winner) break
    const points = ++score.currentSet[side]
    score.server = side

    const hasReachedTarget = points >= targets[score.finishedSets.length]
    if (hasReachedTarget && points - score.currentSet[otherSide(side)] >= MIN_LEAD) {
      score.finishedSets.push(score.currentSet)
      score.currentSet = createScore()
      if (++score.setsWon[side] === setsToWin) {
        score.winner = side
        score.server = null
      } else {
        score.server = firstServer && (score.finishedSets.length % 2 === 0 ? firstServer : otherSide(firstServer))
      }
    }
  }

  return score
}

export const isStarted = (match: Match) => match.rallies.length > 0
