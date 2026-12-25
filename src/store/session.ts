import { createDemo, DEMO_ROUND_COUNT, DEMO_TEAM_COUNT } from '../domain/demo'
import { MIN_TEAMS } from '../domain/teams'
import { useCrew } from './crew'
import { useTournament } from './tournament'

export function loadDemo(names: string[]) {
  const { players, teams, matches } = createDemo(names)
  useCrew.setState({ players, teams, teamCount: DEMO_TEAM_COUNT })
  useTournament.setState({ matches, format: 'setTo25', roundCount: DEMO_ROUND_COUNT })
}

export function clearEverything() {
  useCrew.setState({ players: [], teams: [], teamCount: MIN_TEAMS })
  useTournament.getState().clearMatches()
}
