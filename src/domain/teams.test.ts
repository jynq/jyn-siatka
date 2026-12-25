import { describe, expect, it } from 'vitest'
import { divisionKey, drawTeams, largestTeamCount, levelSpread, swapTeamMembers } from './teams'

function seededRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

const createPlayers = (levels: number[]) => levels.map((level, index) => ({ id: `player-${index}`, level }))

const eighteenPlayers = createPlayers([1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10])

describe('drawTeams', () => {
  it.each([
    [18, 3],
    [13, 2],
    [17, 4],
    [4, 2],
  ])('puts each of %i players in one of %i teams of similar size', (playerCount, teamCount) => {
    const players = eighteenPlayers.slice(0, playerCount)
    const teams = drawTeams(players, teamCount, [], seededRandom(1))
    const sizes = teams.map((team) => team.length)
    expect(teams).toHaveLength(teamCount)
    expect(teams.flat().sort()).toEqual(players.map((player) => player.id).sort())
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1)
  })

  it('finds an even division when there is one', () => {
    const players = createPlayers([10, 1, 9, 2, 8, 3, 7, 4, 6, 5, 6, 5])
    const levels = new Map(players.map((player) => [player.id, player]))
    const teams = drawTeams(players, 2, [], seededRandom(2))
    expect(levelSpread(teams.map((team) => team.map((id) => levels.get(id)!)))).toBeCloseTo(0)
  })

  it('gives a different division when drawing again', () => {
    const random = seededRandom(3)
    let teams = drawTeams(eighteenPlayers, 3, [], random)
    for (let attempt = 0; attempt < 10; attempt++) {
      const nextTeams = drawTeams(eighteenPlayers, 3, teams, random)
      expect(divisionKey(nextTeams)).not.toBe(divisionKey(teams))
      teams = nextTeams
    }
  })

  it('repeats the division when no other is as even', () => {
    const players = createPlayers([10, 6, 5, 1])
    const teams = drawTeams(players, 2, [], seededRandom(4))
    expect(divisionKey(drawTeams(players, 2, teams, seededRandom(5)))).toBe(divisionKey(teams))
  })
})

describe('swapTeamMembers', () => {
  it('swaps two players between teams', () => {
    const teams = [
      ['a', 'b'],
      ['c', 'd'],
    ]
    expect(swapTeamMembers(teams, 'b', 'c')).toEqual([
      ['a', 'c'],
      ['b', 'd'],
    ])
  })
})

describe('largestTeamCount', () => {
  it.each([
    [3, 1],
    [5, 2],
    [12, 6],
    [30, 6],
  ])('allows %i players to form up to %i teams', (playerCount, teamCount) => {
    expect(largestTeamCount(playerCount)).toBe(teamCount)
  })
})
