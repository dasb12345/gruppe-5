import { Link } from 'react-router-dom'
import type { TournamentTypeDefinition } from '@/types/tournament'
import './TournamentTypeCard.css'

interface TournamentTypeCardProps {
  tournament: TournamentTypeDefinition
  index: number
}

export function TournamentTypeCard({ tournament, index }: TournamentTypeCardProps) {
  const content = (
    <>
      <div
        className="tournament-type-card__glow"
        style={{ background: tournament.accent }}
        aria-hidden
      />
      <div className="tournament-type-card__top">
        <span className="tournament-type-card__tagline">{tournament.tagline}</span>
        {!tournament.available && (
          <span className="tournament-type-card__badge">Soon</span>
        )}
      </div>
      <h2 className="tournament-type-card__title">{tournament.name}</h2>
      <p className="tournament-type-card__desc">{tournament.description}</p>
      <span className="tournament-type-card__cta">
        {tournament.available ? 'Open format →' : 'Coming next'}
      </span>
    </>
  )

  if (tournament.available) {
    return (
      <Link
        to={tournament.path}
        className="tournament-type-card is-available"
        style={{
          animationDelay: `${index * 80}ms`,
          ['--card-accent' as string]: tournament.accent,
        }}
      >
        {content}
      </Link>
    )
  }

  return (
    <div
      className="tournament-type-card is-locked"
      style={{
        animationDelay: `${index * 80}ms`,
        ['--card-accent' as string]: tournament.accent,
      }}
      aria-disabled
    >
      {content}
    </div>
  )
}
