import { describe, expect, it } from 'vitest'
import { scoreMatch, type Match, type Side } from './match'
import { createSchedule } from './schedule'
import { createStandings } from './standings'

const points = (side: Side, count: number) => Array.from({ length: count }, () => side)

const createMatch = (rallies: Side[], pairing: Partial<Match> = {}): Match => ({
  id: '1',
  home: 0,
  away: 1,
  firstServer: 'home',
  rallies,
  ...pairing,
})

const playSet = (home: number, away: number): Side[] => [
  ...Array.from({ length: Math.min(home, away) }, (): Side[] => ['home', 'away']).flat(),
  ...points(home > away ? 'home' : 'away', Math.abs(home - away)),
]

describe('scoreMatch', () => {
  it('needs a two point lead to finish a set', () => {
    const tied = [...points('home', 24), ...points('away', 24)]
    expect(scoreMatch(createMatch([...tied, 'home']), 'setTo25').winner).toBeNull()
    expect(scoreMatch(createMatch([...tied, 'home', 'away', 'away', 'away']), 'setTo25')).toMatchObject({
      winner: 'away',
      finishedSets: [{ home: 25, away: 27 }],
    })
  })

  it('gives the serve to the side that won the last rally', () => {
    expect(scoreMatch(createMatch([]), 'setTo25').server).toBe('home')
    expect(scoreMatch(createMatch(['home', 'away']), 'setTo25').server).toBe('away')
  })

  it('plays the third set to 15 and alternates the first serve', () => {
    const firstSet = playSet(25, 20)
    const twoSets = [...firstSet, ...playSet(18, 25)]
    expect(scoreMatch(createMatch(firstSet), 'bestOfThree')).toMatchObject({ server: 'away', winner: null })
    expect(scoreMatch(createMatch(twoSets), 'bestOfThree')).toMatchObject({
      server: 'home',
      setsWon: { home: 1, away: 1 },
    })
    expect(scoreMatch(createMatch([...twoSets, ...playSet(15, 9)]), 'bestOfThree')).toMatchObject({
      winner: 'home',
      setsWon: { home: 2, away: 1 },
    })
  })

  it('ignores rallies after the match is over', () => {
    const score = scoreMatch(createMatch([...playSet(15, 3), 'away']), 'setTo15')
    expect(score.finishedSets).toEqual([{ home: 15, away: 3 }])
    expect(score.currentSet).toEqual({ home: 0, away: 0 })
  })
})

describe('createSchedule', () => {
  it.each([2, 3, 4, 5, 6])('lets every pair of %i teams meet once in each round', (teamCount) => {
    const pairs = createSchedule(teamCount, 3).map(({ home, away }) => [home, away].sort().join())
    const pairCount = (teamCount * (teamCount - 1)) / 2
    expect(pairs).toHaveLength(pairCount * 3)
    expect(new Set(pairs.slice(0, pairCount)).size).toBe(pairCount)
    expect(new Set(pairs.slice(pairCount, 2 * pairCount)).size).toBe(pairCount)
  })

  it.each([
    [3, 2],
    [4, 2],
    [5, 1],
    [6, 1],
  ])('keeps %i teams from playing more than %i matches in a row', (teamCount, limit) => {
    const schedule = createSchedule(teamCount, teamCount > 3 ? 3 : 1)
    for (let team = 0; team < teamCount; team++) {
      let streak = 0
      for (const { home, away } of schedule) {
        streak = home === team || away === team ? streak + 1 : 0
        expect(streak).toBeLessThanOrEqual(limit)
      }
    }
  })
})

describe('createStandings', () => {
  it('orders by wins, then by point difference', () => {
    const matches = [
      createMatch(playSet(25, 20), { home: 0, away: 1 }),
      createMatch(playSet(25, 10), { home: 1, away: 2 }),
      createMatch(playSet(20, 25), { home: 0, away: 2 }),
      createMatch(playSet(5, 3), { home: 0, away: 1 }),
    ]
    expect(createStandings(matches, 3, 'setTo25')).toEqual([
      { team: 1, played: 2, won: 1, pointsFor: 45, pointsAgainst: 35 },
      { team: 0, played: 2, won: 1, pointsFor: 45, pointsAgainst: 45 },
      { team: 2, played: 2, won: 1, pointsFor: 35, pointsAgainst: 45 },
    ])
  })

  it('settles a full tie with the direct match', () => {
    const tiedPair = [
      createMatch(playSet(15, 17), { home: 0, away: 1 }),
      createMatch(playSet(17, 15), { home: 0, away: 2 }),
      createMatch(playSet(17, 15), { home: 3, away: 1 }),
    ]
    expect(createStandings(tiedPair, 4, 'setTo15').map(({ team }) => team)).toEqual([3, 1, 0, 2])
  })
})
