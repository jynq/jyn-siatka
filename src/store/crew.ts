import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Player } from '../domain/player'
import { mergeRoster, type RosterEntry } from '../domain/roster'
import { drawTeams, MIN_TEAMS, swapTeamMembers, type TeamIds } from '../domain/teams'

type PlayerDetails = Pick<Player, 'name' | 'level'>

type Crew = {
  players: Player[]
  teamCount: number
  teams: TeamIds
  addPlayer: (details: PlayerDetails) => void
  updatePlayer: (id: string, changes: Partial<Omit<Player, 'id'>>) => void
  removePlayer: (id: string) => void
  importRoster: (entries: RosterEntry[]) => { added: number; updated: number }
  draw: (teamCount: number) => void
  swapPlayers: (firstId: string, secondId: string) => void
  addToTeam: (playerId: string, teamIndex: number) => void
}

const createId = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), (value) => value.toString(36)).join('-')

export const presentPlayers = (players: Player[]) => players.filter((player) => player.isPresent)

export const useCrew = create<Crew>()(
  persist(
    (set, get) => ({
      players: [],
      teamCount: MIN_TEAMS,
      teams: [],
      addPlayer: (details) =>
        set(({ players }) => ({ players: [...players, { ...details, id: createId(), isPresent: true }] })),
      updatePlayer: (id, changes) =>
        set(({ players }) => ({
          players: players.map((player) => (player.id === id ? { ...player, ...changes } : player)),
        })),
      removePlayer: (id) => set(({ players }) => ({ players: players.filter((player) => player.id !== id) })),
      importRoster: (entries) => {
        const { players, added, updated } = mergeRoster(get().players, entries, createId)
        set({ players })
        return { added, updated }
      },
      draw: (teamCount) =>
        set(({ players, teams }) => ({ teamCount, teams: drawTeams(presentPlayers(players), teamCount, teams) })),
      swapPlayers: (firstId, secondId) => set(({ teams }) => ({ teams: swapTeamMembers(teams, firstId, secondId) })),
      addToTeam: (playerId, teamIndex) =>
        set(({ teams }) => ({
          teams: teams.map((team, index) => (index === teamIndex ? [...team, playerId] : team)),
        })),
    }),
    { name: 'jyn-siatka-crew', version: 1 },
  ),
)
