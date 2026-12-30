import { useEffect, type ComponentType } from 'react'
import { version } from '../package.json'
import styles from './App.module.scss'
import { DesktopPanel } from './components/DesktopPanel'
import { Header } from './components/Header'
import { TabBar } from './components/TabBar'
import { UpdateNotice } from './components/UpdateNotice'
import { useRoute, type Screen } from './hooks/useRoute'
import { useApplyTheme } from './hooks/useTheme'
import { CrewScreen } from './screens/CrewScreen'
import { MatchesScreen } from './screens/MatchesScreen'
import { Scoreboard } from './screens/Scoreboard'
import { TeamsScreen } from './screens/TeamsScreen'
import { useMessages, usePreferences } from './store/preferences'
import { useTournament } from './store/tournament'

const YEAR = new Date().getFullYear()
const SCREEN_COMPONENTS: Record<Screen, ComponentType> = {
  crew: CrewScreen,
  teams: TeamsScreen,
  matches: MatchesScreen,
}

export function App() {
  const { screen, matchId } = useRoute()
  const match = useTournament((state) => state.matches.find(({ id }) => id === matchId))
  const messages = useMessages()
  const language = usePreferences((state) => state.language)
  const { name } = messages.screens[screen]
  const ActiveScreen = SCREEN_COMPONENTS[screen]
  useApplyTheme()

  useEffect(() => {
    document.documentElement.lang = language
    document.querySelector('link[rel="manifest"]')?.setAttribute('href', `./manifest.${language}.webmanifest`)
    document.querySelector('meta[name="description"]')?.setAttribute('content', messages.description)
    document.title = `${name} · ${messages.appName}`
  }, [language, name, messages])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, matchId])

  return (
    <div className={styles.layout}>
      <DesktopPanel />
      <div className={styles.app}>
        {match ? (
          <Scoreboard key={match.id} match={match} />
        ) : (
          <>
            <Header />
            <main className={styles.main}>
              <h1>{name}</h1>
              <ActiveScreen />
            </main>
            <footer className={styles.rights}>
              © {YEAR} Łukasz Filip Jyn. {messages.rights} v{version}
            </footer>
            <TabBar activeScreen={screen} />
          </>
        )}
        <UpdateNotice isHidden={match !== undefined} />
      </div>
    </div>
  )
}
