import { useTheme } from '../hooks/useTheme'
import { LANGUAGES } from '../i18n'
import { useMessages, usePreferences } from '../store/preferences'
import styles from './Header.module.scss'
import { Icon } from './Icon'
import { Logo } from './Logo'

export function Header() {
  const messages = useMessages()
  const selectedLanguage = usePreferences((state) => state.language)
  const setLanguage = usePreferences((state) => state.setLanguage)
  const { theme, toggleTheme } = useTheme()

  return (
    <header className={styles.header}>
      <Logo />
      <span className={styles.name}>{messages.appName}</span>
      <div className={styles.languages} role="group" aria-label={messages.language}>
        {LANGUAGES.map((language) => (
          <button
            key={language}
            type="button"
            lang={language}
            className={styles.button}
            aria-pressed={language === selectedLanguage}
            onClick={() => setLanguage(language)}
          >
            {language.toUpperCase()}
          </button>
        ))}
      </div>
      <button
        type="button"
        className={styles.button}
        aria-label={theme === 'dark' ? messages.switchToLight : messages.switchToDark}
        onClick={(event) => toggleTheme(event.currentTarget)}
      >
        <Icon name={theme === 'dark' ? 'light' : 'dark'} size={20} />
      </button>
    </header>
  )
}
