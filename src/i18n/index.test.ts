import { describe, expect, it } from 'vitest'
import { detectLanguage } from '.'

describe('detectLanguage', () => {
  it.each([
    [['pl-PL', 'en'], 'pl'],
    [['en-GB', 'pl'], 'en'],
    [['de-DE', 'pl'], 'pl'],
    [['de-DE'], 'en'],
    [[], 'en'],
  ])('picks a language for %j', (preferredLanguages, expected) => {
    expect(detectLanguage(preferredLanguages)).toBe(expected)
  })
})
