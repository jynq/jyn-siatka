import { en } from './locales/en'
import { pl, type Messages } from './locales/pl'

export const messagesByLanguage = { pl, en } satisfies Record<string, Messages>

export type Language = keyof typeof messagesByLanguage

export const LANGUAGES = Object.keys(messagesByLanguage) as Language[]

export function detectLanguage(preferredLanguages: readonly string[]): Language {
  for (const preferredLanguage of preferredLanguages) {
    const match = LANGUAGES.find((language) => preferredLanguage.toLowerCase().split('-')[0] === language)
    if (match) return match
  }
  return 'en'
}

export type { Messages }
