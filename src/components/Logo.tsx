import { useMessages } from '../store/preferences'
import styles from './Logo.module.scss'

const PORTFOLIO_URL = 'https://jyn.com.pl/'

export function Logo() {
  const { portfolio } = useMessages()

  return (
    <a href={PORTFOLIO_URL} className={styles.logo} aria-label={portfolio}>
      <span className={styles.bracket}>&lt;</span>JYN<span className={styles.bracket}>/&gt;</span>
    </a>
  )
}
