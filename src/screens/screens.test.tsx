import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../App'
import { messagesByLanguage } from '../i18n'
import { useCrew } from '../store/crew'
import { usePreferences } from '../store/preferences'
import { useTournament } from '../store/tournament'

const { crew, teams, matches, scoreboard, screens } = messagesByLanguage.pl

const button = (name: string) => screen.getByRole('button', { name })

const pasteRoster = async (roster: string) => {
  await userEvent.click(button(crew.paste))
  const dialog = within(screen.getByRole('dialog'))
  fireEvent.change(dialog.getByRole('textbox'), { target: { value: roster } })
  await userEvent.click(dialog.getByRole('button', { name: crew.add }))
}

const openTeams = async () => {
  await userEvent.click(screen.getByRole('link', { name: screens.teams.name }))
  await screen.findByRole('heading', { level: 1, name: screens.teams.name })
}

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
  usePreferences.setState({ language: 'pl', theme: null })
  useCrew.setState({ players: [], teams: [], teamCount: 2 })
  useTournament.setState({ matches: [], format: 'setTo25', roundCount: 1 })
  render(<App />)
})

describe('crew', () => {
  it('adds, edits and removes a player', async () => {
    await userEvent.type(screen.getByRole('textbox', { name: crew.playerName }), 'Ania')
    fireEvent.change(screen.getByRole('slider'), { target: { value: '7' } })
    await userEvent.click(button(crew.add))
    expect(screen.getByRole('heading', { name: crew.present(1, 1) })).toBeInTheDocument()

    await userEvent.click(button(crew.editPlayer('Ania', 7)))
    fireEvent.change(within(screen.getByRole('dialog')).getByRole('slider'), { target: { value: '9' } })
    await userEvent.click(button(crew.save))
    expect(localStorage.getItem('jyn-siatka-crew')).toContain('"level":9')

    await userEvent.click(button(crew.editPlayer('Ania', 9)))
    await userEvent.click(button(crew.remove))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('heading', { name: crew.emptyTitle })).toBeInTheDocument()
  })

  it('does not add the same name twice', async () => {
    await pasteRoster('Ania 7')
    await userEvent.type(screen.getByRole('textbox', { name: crew.playerName }), 'ania')
    expect(screen.getByText(crew.nameTaken)).toBeInTheDocument()
    await userEvent.click(button(crew.add))
    expect(useCrew.getState().players).toHaveLength(1)
  })

  it('pastes and copies a roster', async () => {
    const user = userEvent.setup()
    await pasteRoster('Ania 7\nBartek 5')
    expect(screen.getByText(crew.pasted(2, 0))).toBeInTheDocument()
    await user.click(button(crew.copy))
    expect(await screen.findByText(crew.copied)).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe('Ania 7\nBartek 5')
  })
})

describe('teams', () => {
  it('needs four present players', async () => {
    await pasteRoster('Ania 7\nBartek 5\nCelina 9\nDarek 4')
    await userEvent.click(screen.getByRole('checkbox', { name: 'Ania' }))
    await openTeams()
    expect(screen.getByRole('heading', { name: teams.emptyTitle })).toBeInTheDocument()
  })

  it('draws teams, swaps players and notices crew changes', async () => {
    await pasteRoster('Ania 10\nBartek 6\nCelina 5\nDarek 1')
    await openTeams()
    await userEvent.click(button(teams.draw))
    expect(screen.getByText(teams.difference('0,0'))).toBeInTheDocument()

    await userEvent.click(button(teams.drawAgain))
    expect(screen.getByText(teams.onlyDivision)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /^Ania/ }))
    await userEvent.click(screen.getByRole('button', { name: /^Celina/ }))
    expect(screen.getByText(teams.difference('5,0'))).toBeInTheDocument()

    useCrew.getState().addPlayer({ name: 'Ewa', level: 8 })
    expect(await screen.findByText(teams.outdated)).toBeInTheDocument()
  })
})

describe('matches', () => {
  const openMatches = async () => {
    await pasteRoster('Ania 10\nBartek 6\nCelina 5\nDarek 1')
    await openTeams()
    await userEvent.click(button(teams.draw))
    await userEvent.click(screen.getByRole('link', { name: teams.next }))
    await userEvent.click(await screen.findByRole('radio', { name: matches.formats.setTo15 }))
    await userEvent.click(button(matches.create(1)))
  }

  const addPointTo = (team: string, points: number) =>
    fireEvent.click(button(scoreboard.addPoint(teams.team(team), points)))

  it('scores a match, undoes a point and updates the standings', async () => {
    await openMatches()
    await userEvent.click(screen.getByRole('link', { name: /czeka/ }))
    await userEvent.click(await screen.findByRole('button', { name: teams.team('A') }))

    addPointTo('B', 0)
    expect(button(scoreboard.addPoint(teams.team('B'), 1))).toHaveTextContent(scoreboard.serve)
    await userEvent.click(button(scoreboard.undo))
    expect(button(scoreboard.addPoint(teams.team('A'), 0))).toHaveTextContent(scoreboard.serve)

    for (let points = 0; points < 15; points++) addPointTo('B', points)
    expect(screen.getByText(scoreboard.winner(teams.team('B')))).toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: scoreboard.finish }))
    const [, firstRow] = within(await screen.findByRole('table')).getAllByRole('row')
    expect(firstRow).toHaveTextContent('B1115:0+15')
  })

  it('applies theme changes while a match is open', async () => {
    await openMatches()
    await userEvent.click(screen.getByRole('link', { name: /czeka/ }))
    await screen.findByRole('button', { name: teams.team('A') })
    act(() => usePreferences.setState({ theme: 'dark' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('locks teams after the first point but lets latecomers in', async () => {
    await openMatches()
    useTournament.getState().addPoint('1', 'home')
    useCrew.getState().addPlayer({ name: 'Ewa', level: 8 })
    await openTeams()
    expect(screen.queryByRole('button', { name: teams.drawAgain })).toBeNull()
    const latecomer = within(screen.getByRole('group', { name: teams.assign('Ewa') }))
    await userEvent.click(latecomer.getByRole('button', { name: teams.team('B') }))
    expect(within(screen.getByRole('region', { name: teams.team('B') })).getByText('Ewa')).toBeInTheDocument()
  })

  it('loads the example and clears it', async () => {
    await userEvent.click(button(crew.loadDemo))
    expect(within(await screen.findByRole('table')).getAllByRole('row')).toHaveLength(4)
    await userEvent.click(screen.getByRole('link', { name: screens.crew.name }))
    await userEvent.click(await screen.findByRole('button', { name: crew.clear }))
    await userEvent.click(button(crew.clearConfirm))
    expect(screen.getByRole('heading', { name: crew.emptyTitle })).toBeInTheDocument()
    expect(useTournament.getState().matches).toEqual([])
  })

  it('starts a new tournament after confirmation', async () => {
    await openMatches()
    await userEvent.click(button(matches.restart))
    await userEvent.click(button(matches.restartConfirm))
    await userEvent.click(button(matches.create(1)))
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
