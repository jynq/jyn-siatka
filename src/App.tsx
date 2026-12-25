import { useEffect } from 'react'
import styles from './App.module.scss'
import { Header } from './components/Header'
import { TabBar } from './components/TabBar'
import { useScreen } from './hooks/useScreen'
import { useMessages, usePreferences } from './store/preferences'

export function App() {
  const screen = useScreen()
  const messages = useMessages()
  const language = usePreferences((state) => state.language)
  const { name, emptyTitle, emptyText } = messages.screens[screen]

  useEffect(() => {
    document.documentElement.lang = language
    document.title = `${name} · ${messages.appName}`
  }, [language, name, messages])

  return (
    <div className={styles.app}>
      <Header />
      <main className={styles.main}>
        <h1>{name}</h1>
        <section className={styles.empty}>
          <h2>{emptyTitle}</h2>
          <p>{emptyText}</p>
        </section>
      </main>
      <TabBar activeScreen={screen} />
    </div>
  )
}
