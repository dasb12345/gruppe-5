import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { InfoTip } from '@/components/common/InfoTip'
import { TeamCard } from '@/components/teams/TeamCard'
import { useTournament } from '@/context/TournamentContext'
import './CupPages.css'

export function CupTeamsPage() {
  const navigate = useNavigate()
  const { draftName, draftTeams, updateDraftTeam, startCupFromDraft } = useTournament()

  useEffect(() => {
    if (!draftTeams) {
      navigate('/tournaments/cup', { replace: true })
    }
  }, [draftTeams, navigate])

  if (!draftTeams) return null

  const onContinue = () => {
    const tournament = startCupFromDraft()
    if (tournament) navigate('/tournaments/cup/bracket')
  }

  return (
    <div className="page cup-page">
      <div className="cup-page__glow cup-page__glow--amber" aria-hidden />
      <AppHeader
        subtitle={`Customize the roster for “${draftName}”. Double-click a name or color to edit.`}
        backTo="/tournaments/cup"
        backLabel="Cup setup"
      />

      <div className="cup-teams__toolbar">
        <p>
          <strong>{draftTeams.length}</strong> teams ready
          <InfoTip text="Double-click a team name to rename it, or double-click the color swatch to pick a new color. Seeds (#) set first-round order." />
        </p>
        <div className="cup-teams__actions">
          <Link to="/tournaments/cup" className="btn btn--ghost">
            Back
          </Link>
          <button type="button" className="btn btn--primary" onClick={onContinue}>
            Start tournament
          </button>
        </div>
      </div>

      <div className="cup-teams__grid">
        {draftTeams.map((team, index) => (
          <TeamCard
            key={team.id}
            team={team}
            index={index}
            onUpdate={(patch) => updateDraftTeam(team.id, patch)}
          />
        ))}
      </div>
    </div>
  )
}
