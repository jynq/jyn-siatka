import type { Messages } from './pl'

export const en: Messages = {
  appName: 'Volleyball Organizer',
  navigation: 'Main navigation',
  language: 'Language',
  switchToLight: 'Switch to light theme',
  switchToDark: 'Switch to dark theme',
  screens: {
    crew: {
      name: 'Crew',
      emptyTitle: 'Who is playing today?',
      emptyText: 'Your list of players, rated from 1 to 10, will live here.',
    },
    teams: {
      name: 'Teams',
      emptyTitle: 'Crew first',
      emptyText: 'Once the player list is ready, you will draw balanced teams here.',
    },
    matches: {
      name: 'Matches',
      emptyTitle: 'No matches yet',
      emptyText: 'After the draw, the schedule, score keeper and standings will show up here.',
    },
  },
}
