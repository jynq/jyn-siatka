import { useEffect, type ComponentType } from 'react'
import styles from './App.module.scss'
import { Header } from './components/Header'
import { TabBar } from './components/TabBar'
import { useScreen, type Screen } from './hooks/useScreen'
import { CrewScreen } from './screens/CrewScreen'
import { MatchesScreen } from './screens/MatchesScreen'
import { TeamsScreen } from './screens/TeamsScreen'
import { useMessages, usePreferences } from './store/preferences'

const SCREEN_COMPONENTS: Record<Screen, ComponentType> = {
  crew: CrewScreen,
  teams: TeamsScreen,
  matches: MatchesScreen,
}

export function App() {
  const screen = useScreen()
  const messages = useMessages()
  const language = usePreferences((state) => state.language)
  const { name } = messages.screens[screen]
  const ActiveScreen = SCREEN_COMPONENTS[screen]

  useEffect(() => {
    document.documentElement.lang = language
    document.title = `${name} · ${messages.appName}`
  }, [language, name, messages])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  return (
    <div className={styles.app}>
      <Header />
      <main className={styles.main}>
        <h1>{name}</h1>
        <ActiveScreen />
      </main>
      <TabBar activeScreen={screen} />
    </div>
  )
}
