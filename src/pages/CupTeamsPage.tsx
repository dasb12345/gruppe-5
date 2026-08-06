import { useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { InfoTip } from '@/components/common/InfoTip'
import { TeamCard } from '@/components/teams/TeamCard'
import { useTournament } from '@/context/TournamentContext'
import {
  potCountForTeams,
  potCounts,
  potsAreBalanced,
  teamsPerPot,
} from '@/tournaments/cup/groupLogic'
import './CupPages.css'

export function CupTeamsPage() {
  const navigate = useNavigate()
  const {
    draftName,
    draftCupFormat,
    draftTeams,
    updateDraftTeam,
    startCupFromDraft,
  } = useTournament()

  useEffect(() => {
    if (!draftTeams) {
      navigate('/tournaments/cup', { replace: true })
    }
  }, [draftTeams, navigate])

  const potCount = draftTeams ? potCountForTeams(draftTeams.length) : 4
  const perPot = draftTeams ? teamsPerPot(draftTeams.length) : 0
  const balanced = draftTeams ? potsAreBalanced(draftTeams) : false
  const counts = useMemo(
    () => (draftTeams ? potCounts(draftTeams, potCount) : new Map()),
    [draftTeams, potCount],
  )

  if (!draftTeams) return null

  const onContinue = () => {
    if (draftCupFormat === 'groups' && !balanced) return
    const tournament = startCupFromDraft()
    if (!tournament) return
    if (tournament.format === 'groups') {
      navigate('/tournaments/cup/groups')
    } else {
      navigate('/tournaments/cup/bracket')
    }
  }

  return (
    <div className="page cup-page">
      <div className="cup-page__glow cup-page__glow--amber" aria-hidden />
      <AppHeader
        subtitle={
          draftCupFormat === 'groups'
            ? `Assign seeding pots for “${draftName}”. Each group will draw one team from every pot.`
            : `Customize the roster for “${draftName}”. Double-click a name or color to edit.`
        }
        backTo="/tournaments/cup"
        backLabel="Cup setup"
      />

      <div className="cup-teams__toolbar">
        <div className="cup-teams__toolbar-copy">
          <p>
            <strong>{draftTeams.length}</strong> teams ready
            {draftCupFormat === 'groups' ? (
              <InfoTip text="Pick pot 1–4 for each team. Fill every pot evenly, then draw groups — World Cup style." />
            ) : (
              <InfoTip text="Double-click a team name to rename it, or double-click the color swatch to pick a new color. Seeds (#) set first-round order." />
            )}
          </p>
          {draftCupFormat === 'groups' && (
            <p
              className={`cup-teams__pot-status${balanced ? ' is-ready' : ' is-warn'}`}
            >
              {balanced
                ? `Pots balanced — ${perPot} teams in each of ${potCount} pots.`
                : `Each pot needs exactly ${perPot} teams (${Array.from(
                    { length: potCount },
                    (_, i) => `P${i + 1}: ${counts.get(i + 1) ?? 0}`,
                  ).join(' · ')}).`}
            </p>
          )}
        </div>
        <div className="cup-teams__actions">
          <Link to="/tournaments/cup" className="btn btn--ghost">
            Back
          </Link>
          <button
            type="button"
            className="btn btn--primary"
            onClick={onContinue}
            disabled={draftCupFormat === 'groups' && !balanced}
          >
            {draftCupFormat === 'groups' ? 'Draw groups' : 'Start tournament'}
          </button>
        </div>
      </div>

      <div className="cup-teams__grid">
        {draftTeams.map((team, index) => (
          <TeamCard
            key={team.id}
            team={team}
            index={index}
            potCount={draftCupFormat === 'groups' ? potCount : undefined}
            onUpdate={(patch) => updateDraftTeam(team.id, patch)}
          />
        ))}
      </div>
    </div>
  )
}
