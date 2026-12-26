import { describe, expect, it } from 'vitest'
import type { Player } from './player'
import { formatRoster, mergeRoster, parseRoster } from './roster'

const ania: Player = { id: 'ania', name: 'Ania', level: 7, isPresent: false }

describe('parseRoster', () => {
  it.each([
    ['Ania 7', 'Ania', 7],
    ['Bartek 10', 'Bartek', 10],
    ['1. Celina: 3', 'Celina', 3],
    ['10) Darek - 4', 'Darek', 4],
    ['- Ewa (8/10)', 'Ewa', 8],
    ['Filip — 6', 'Filip', 6],
    ['— Gosia 9', 'Gosia', 9],
    ['Jan Nowak', 'Jan Nowak', null],
    ['Łukasz F. 12', 'Łukasz F. 12', null],
    ['  Anna-Maria   Żak   6 ', 'Anna-Maria Żak', 6],
  ])('reads "%s"', (line, name, level) => {
    expect(parseRoster(line)).toEqual([{ name, level }])
  })

  it('skips lines without a name', () => {
    expect(parseRoster('Ania 7\r\n\n12\n---\nBartek')).toEqual([
      { name: 'Ania', level: 7 },
      { name: 'Bartek', level: null },
    ])
  })

  it('reads back a copied roster', () => {
    expect(parseRoster(formatRoster([ania]))).toEqual([{ name: 'Ania', level: 7 }])
  })
})

describe('mergeRoster', () => {
  it('adds new players and updates known ones without duplicates', () => {
    const entries = parseRoster('ania\nBartek 4\nbartek 6\nCelina')
    let nextId = 0
    expect(mergeRoster([ania], entries, () => `new-${nextId++}`)).toEqual({
      players: [
        { ...ania, isPresent: true },
        { id: 'new-0', name: 'Bartek', level: 6, isPresent: true },
        { id: 'new-1', name: 'Celina', level: 5, isPresent: true },
      ],
      added: 2,
      updated: 1,
    })
  })
})
