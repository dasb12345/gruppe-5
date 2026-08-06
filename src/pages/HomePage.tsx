import { TOURNAMENT_TYPES } from '@/tournaments/registry'
import { AppHeader } from '@/components/layout/AppHeader'
import { InfoTip } from '@/components/common/InfoTip'
import { TournamentTypeCard } from '@/components/tournament/TournamentTypeCard'
import { useUiPreferences } from '@/context/UiPreferencesContext'
import './HomePage.css'

export function HomePage() {
  const { dramaticMode, toggleDramaticMode } = useUiPreferences()

  return (
    <div className="page home-page">
      <div className="home-page__atmosphere" aria-hidden />
      <AppHeader hero />

      <section className="home-page__hero-copy">
        <p className="home-page__eyebrow">
          Tournament command center
          <InfoTip text="Pick a format below to create a tournament. Cup (single elimination) is available now; other formats are coming soon." />
        </p>
        <h1 className="home-page__headline">
          Build brackets. Track every upset. Crown the champion.
        </h1>
        <p className="home-page__lede">
          Choose a format to start. Cup is ready now — more formats plug in as you grow.
        </p>
        <div className="home-page__actions">
          <button
            type="button"
            className={`btn btn--dramatic${dramaticMode ? ' is-on' : ''}`}
            onClick={toggleDramaticMode}
            aria-pressed={dramaticMode}
          >
            {dramaticMode ? 'Dramatic mode on' : 'Dramatic mode'}
          </button>
          <InfoTip text="Forces every label on the site into ALL CAPS. Toggle anytime — your preference is remembered." />
        </div>
      </section>

      <section className="home-page__grid" aria-label="Tournament formats">
        {TOURNAMENT_TYPES.map((tournament, index) => (
          <TournamentTypeCard
            key={tournament.id}
            tournament={tournament}
            index={index}
          />
        ))}
      </section>
    </div>
  )
}
