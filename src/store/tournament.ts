import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { isStarted, scoreMatch, type Match, type MatchFormat, type Side } from '../domain/match'
import { createSchedule } from '../domain/schedule'

type Tournament = {
  format: MatchFormat
  roundCount: number
  matches: Match[]
  setFormat: (format: MatchFormat) => void
  setRoundCount: (roundCount: number) => void
  createMatches: (teamCount: number) => void
  clearMatches: () => void
  setFirstServer: (matchId: string, side: Side) => void
  addPoint: (matchId: string, side: Side) => void
  undoPoint: (matchId: string) => void
}

const updateMatch = (matches: Match[], matchId: string, update: (match: Match) => Partial<Match>) =>
  matches.map((match) => (match.id === matchId ? { ...match, ...update(match) } : match))

export const useTournament = create<Tournament>()(
  persist(
    (set) => ({
      format: 'setTo25',
      roundCount: 1,
      matches: [],
      setFormat: (format) => set({ format }),
      setRoundCount: (roundCount) => set({ roundCount }),
      createMatches: (teamCount) => set(({ roundCount }) => ({ matches: createSchedule(teamCount, roundCount) })),
      clearMatches: () => set({ matches: [] }),
      setFirstServer: (matchId, firstServer) =>
        set(({ matches }) => ({ matches: updateMatch(matches, matchId, () => ({ firstServer })) })),
      addPoint: (matchId, side) =>
        set(({ matches, format }) => ({
          matches: updateMatch(matches, matchId, (match) =>
            scoreMatch(match, format).winner ? {} : { rallies: [...match.rallies, side] },
          ),
        })),
      undoPoint: (matchId) =>
        set(({ matches }) => ({
          matches: updateMatch(matches, matchId, (match) =>
            isStarted(match) ? { rallies: match.rallies.slice(0, -1) } : { firstServer: null },
          ),
        })),
    }),
    { name: 'jyn-siatka-tournament', version: 1 },
  ),
)

export const useIsTournamentStarted = () => useTournament((state) => state.matches.some(isStarted))
