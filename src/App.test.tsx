import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'
import { SCREENS } from './hooks/useRoute'
import { LANGUAGES, messagesByLanguage } from './i18n'
import { usePreferences } from './store/preferences'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
  usePreferences.setState({ language: 'pl', theme: null })
})

describe('App', () => {
  it.each(LANGUAGES)('opens every screen from the tab bar (%s)', async (language) => {
    usePreferences.setState({ language })
    render(<App />)
    for (const screenName of SCREENS) {
      const { name } = messagesByLanguage[language].screens[screenName]
      await userEvent.click(screen.getByRole('link', { name }))
      expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument()
      expect(screen.getByRole('link', { name })).toHaveAttribute('aria-current', 'page')
    }
  })

  it.each(LANGUAGES)('links the logo to the portfolio (%s)', (language) => {
    usePreferences.setState({ language })
    render(<App />)
    const logo = screen.getByRole('link', { name: messagesByLanguage[language].portfolio })
    expect(logo).toHaveAttribute('href', 'https://jyn.com.pl/')
    expect(logo).toHaveTextContent('<JYN/>')
  })

  it('switches and remembers the language', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Crew' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    expect(localStorage.getItem('jyn-siatka-preferences')).toContain('"language":"en"')
  })

  it('switches and remembers the theme', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: messagesByLanguage.pl.switchToDark }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('jyn-siatka-preferences')).toContain('"theme":"dark"')
  })
})
