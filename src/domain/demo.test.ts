import { describe, expect, it } from 'vitest'
import { LANGUAGES, messagesByLanguage } from '../i18n'
import { createDemo } from './demo'
import { scoreMatch } from './match'

describe('createDemo', () => {
  it.each(LANGUAGES)('stops in the middle of the fourth match (%s)', (language) => {
    const { players, matches } = createDemo(messagesByLanguage[language].demoNames)
    expect(new Set(players.map((player) => player.name)).size).toBe(18)
    expect(players.every((player) => player.name)).toBe(true)

    const scores = matches.map((match) => scoreMatch(match, 'setTo25'))
    expect(scores.map(({ winner }) => winner)).toEqual(['home', 'away', 'home', null, null, null])
    expect(scores[2].finishedSets).toEqual([{ home: 27, away: 25 }])
    expect(scores[3].currentSet).toEqual({ home: 14, away: 12 })
  })
})
