import { DEFAULT_LEVEL, MAX_NAME_LENGTH, type Player } from './player'

export type RosterEntry = { name: string; level: number | null }

const LIST_MARKER = /^\s*(?:\d+[.)]|[-–—*•])\s*/
const TRAILING_LEVEL = /[\s,;:(–—-]+(10|[1-9])(?:\s*\/\s*10)?\)?\s*$/
const LETTER = /\p{L}/u

export const cleanName = (name: string) => name.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH).trim()

const isSameName = (first: string, second: string) => first.toLocaleLowerCase() === second.toLocaleLowerCase()

export const findByName = (players: Player[], name: string) =>
  players.find((player) => isSameName(player.name, cleanName(name)))

export function parseRoster(text: string): RosterEntry[] {
  return text.split(/\r?\n/).flatMap((line) => {
    const content = line.replace(LIST_MARKER, '')
    const level = content.match(TRAILING_LEVEL)
    const name = cleanName(content.replace(TRAILING_LEVEL, ''))
    return LETTER.test(name) ? [{ name, level: level ? Number(level[1]) : null }] : []
  })
}

export const formatRoster = (players: Player[]) => players.map(({ name, level }) => `${name} ${level}`).join('\n')

export function mergeRoster(players: Player[], entries: RosterEntry[], createId: () => string) {
  const merged = [...players]
  const updatedIds = new Set<string>()
  const addedIds = new Set<string>()

  for (const { name, level } of entries) {
    const existing = findByName(merged, name)
    if (existing) {
      merged[merged.indexOf(existing)] = { ...existing, level: level ?? existing.level, isPresent: true }
      if (!addedIds.has(existing.id)) updatedIds.add(existing.id)
    } else {
      const id = createId()
      merged.push({ id, name, level: level ?? DEFAULT_LEVEL, isPresent: true })
      addedIds.add(id)
    }
  }

  return { players: merged, added: addedIds.size, updated: updatedIds.size }
}
