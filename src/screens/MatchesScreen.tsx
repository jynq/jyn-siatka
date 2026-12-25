import { useMessages } from '../store/preferences'
import controls from '../styles/controls.module.scss'

export function MatchesScreen() {
  const { emptyTitle, emptyText } = useMessages().screens.matches

  return (
    <section className={controls.panel}>
      <h2>{emptyTitle}</h2>
      <p className={controls.hint}>{emptyText}</p>
    </section>
  )
}
