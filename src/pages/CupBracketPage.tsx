import { useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { BracketView } from '@/components/bracket/BracketView'
import { InfoTip } from '@/components/common/InfoTip'
import { useTournament } from '@/context/TournamentContext'
import './CupPages.css'

export function CupBracketPage() {
  const navigate = useNavigate()
  const { activeTournament, pickWinner } = useTournament()

  useEffect(() => {
    if (!activeTournament) {
      navigate('/tournaments/cup', { replace: true })
      return
    }
    if (activeTournament.format === 'groups' && activeTournament.stage === 'groups') {
      navigate('/tournaments/cup/groups', { replace: true })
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
  if (activeTournament.format === 'groups' && activeTournament.stage === 'groups') {
    return null
  }

  const backTo =
    activeTournament.format === 'groups'
      ? '/tournaments/cup/groups'
      : '/tournaments/cup/teams'
  const backLabel =
    activeTournament.format === 'groups' ? 'Group stage' : 'Edit teams'

  return (
    <div className="page cup-page cup-page--bracket">
      <AppHeader
        subtitle={activeTournament.name}
        backTo={backTo}
        backLabel={backLabel}
      />

      <div className="cup-bracket__status">
        {champion ? (
          <p className="cup-bracket__champion">
            Champion:{' '}
            <span style={{ color: champion.color }}>{champion.name}</span>
            <InfoTip text="The final-round winner is your champion. Change earlier picks to reshuffle who reaches the final." />
          </p>
        ) : (
          <p className="cup-bracket__pending">
            Pick winners to advance through the bracket.
            <InfoTip text="Work left to right: pick a winner in each match to fill the next round until the final." />
          </p>
        )}
        <Link to="/tournaments/cup" className="btn btn--ghost">
          New cup
        </Link>
      </div>

      <BracketView tournament={activeTournament} onPickWinner={pickWinner} />
    </div>
  )
}
