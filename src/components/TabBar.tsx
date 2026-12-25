import { SCREENS, screenPath, type Screen } from '../hooks/useScreen'
import { useMessages } from '../store/preferences'
import { Icon } from './Icon'
import styles from './TabBar.module.scss'

export function TabBar({ activeScreen }: { activeScreen: Screen }) {
  const messages = useMessages()

  return (
    <nav className={styles.tabBar} aria-label={messages.navigation}>
      {SCREENS.map((screen) => (
        <a
          key={screen}
          href={screenPath(screen)}
          className={styles.tab}
          aria-current={screen === activeScreen ? 'page' : undefined}
        >
          <Icon name={screen} />
          {messages.screens[screen].name}
        </a>
      ))}
    </nav>
  )
}
