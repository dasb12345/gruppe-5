import { useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { BracketView } from '@/components/bracket/BracketView'
import { useTournament } from '@/context/TournamentContext'
import './CupPages.css'

export function CupBracketPage() {
  const navigate = useNavigate()
  const { activeTournament, pickWinner } = useTournament()

  useEffect(() => {
    if (!activeTournament) {
      navigate('/tournaments/cup', { replace: true })
    }
  }, [activeTournament, navigate])

  const champion = useMemo(() => {
    if (!activeTournament) return null
    const final = activeTournament.matches.find(
      (m) => m.roundIndex === Math.log2(activeTournament.bracketSize) - 1,
    )
    if (!final?.winnerId) return null
    return activeTournament.teams.find((t) => t.id === final.winnerId) ?? null
  }, [activeTournament])

  if (!activeTournament) return null

  return (
    <div className="page cup-page cup-page--bracket">
      <AppHeader
        subtitle={activeTournament.name}
        backTo="/tournaments/cup/teams"
        backLabel="Edit teams"
      />

      <div className="cup-bracket__status">
        {champion ? (
          <p className="cup-bracket__champion">
            Champion:{' '}
            <span style={{ color: champion.color }}>{champion.name}</span>
          </p>
        ) : (
          <p className="cup-bracket__pending">Pick winners to advance through the bracket.</p>
        )}
        <Link to="/tournaments/cup" className="btn btn--ghost">
          New cup
        </Link>
      </div>

      <BracketView tournament={activeTournament} onPickWinner={pickWinner} />
    </div>
  )
}
