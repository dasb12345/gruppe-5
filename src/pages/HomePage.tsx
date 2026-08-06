import { TOURNAMENT_TYPES } from '@/tournaments/registry'
import { AppHeader } from '@/components/layout/AppHeader'
import { TournamentTypeCard } from '@/components/tournament/TournamentTypeCard'
import './HomePage.css'

export function HomePage() {
  return (
    <div className="page home-page">
      <div className="home-page__atmosphere" aria-hidden />
      <AppHeader hero />

      <section className="home-page__hero-copy">
        <p className="home-page__eyebrow">Tournament command center</p>
        <h1 className="home-page__headline">
          Build brackets. Track every upset. Crown the champion.
        </h1>
        <p className="home-page__lede">
          Choose a format to start. Cup is ready now — more formats plug in as you grow.
        </p>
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
