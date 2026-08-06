import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { TeamCard } from '@/components/teams/TeamCard'
import { useTournament } from '@/context/TournamentContext'
import '@/pages/CupPages.css'
import './SwissPages.css'

export function SwissTeamsPage() {
  const navigate = useNavigate()
  const { draftName, draftTeams, draftFormat, updateDraftTeam, startSwissFromDraft } =
    useTournament()

  useEffect(() => {
    if (!draftTeams || draftFormat !== 'swiss') {
      navigate('/tournaments/swiss', { replace: true })
    }
  }, [draftTeams, draftFormat, navigate])

  if (!draftTeams || draftFormat !== 'swiss') return null

  const onContinue = () => {
    const tournament = startSwissFromDraft()
    if (tournament) navigate('/tournaments/swiss/stage')
  }

  return (
    <div className="page cup-page swiss-page">
      <div className="cup-page__glow swiss-page__glow swiss-page__glow--deep" aria-hidden />
      <AppHeader
        subtitle={`Customize the roster for “${draftName}”. Double-click a name or color to edit.`}
        backTo="/tournaments/swiss"
        backLabel="Swiss setup"
      />

      <div className="cup-teams__toolbar">
        <p>
          <strong>{draftTeams.length}</strong> teams ready · even field
        </p>
        <div className="cup-teams__actions">
          <Link to="/tournaments/swiss" className="btn btn--ghost">
            Back
          </Link>
          <button type="button" className="btn btn--primary" onClick={onContinue}>
            Open Swiss stage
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
