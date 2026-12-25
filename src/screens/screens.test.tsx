import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../App'
import { messagesByLanguage } from '../i18n'
import { useCrew } from '../store/crew'
import { usePreferences } from '../store/preferences'

const { crew, teams, screens } = messagesByLanguage.pl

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
