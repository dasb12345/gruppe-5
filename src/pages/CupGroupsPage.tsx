import { useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { MatchCard } from '@/components/bracket/MatchCard'
import { InfoTip } from '@/components/common/InfoTip'
import { useTournament } from '@/context/TournamentContext'
import {
  allGroupMatchesComplete,
  computeGroupStandings,
} from '@/tournaments/cup/groupLogic'
import './CupPages.css'

export function CupGroupsPage() {
  const navigate = useNavigate()
  const { activeTournament, pickGroupWinner, startKnockoutFromGroups } =
    useTournament()

  useEffect(() => {
    if (!activeTournament) {
      navigate('/tournaments/cup', { replace: true })
      return
    }
    if (activeTournament.format !== 'groups') {
      navigate('/tournaments/cup/bracket', { replace: true })
    }
  }, [activeTournament, navigate])

  const teamsById = useMemo(() => {
    if (!activeTournament) return new Map()
    return new Map(activeTournament.teams.map((t) => [t.id, t]))
  }, [activeTournament])

  const inKnockout = activeTournament?.stage === 'knockout'
  const groupsReady =
    activeTournament?.groups != null &&
    allGroupMatchesComplete(activeTournament.groups)

  if (!activeTournament?.groups) return null

  const onStartKnockout = () => {
    if (inKnockout) {
      navigate('/tournaments/cup/bracket')
      return
    }
    const next = startKnockoutFromGroups()
    if (next) navigate('/tournaments/cup/bracket')
  }

  return (
    <div className="page cup-page">
      <div className="cup-page__glow cup-page__glow--amber" aria-hidden />
      <AppHeader
        subtitle={`${activeTournament.name} — group stage`}
        backTo="/tournaments/cup/teams"
        backLabel="Edit teams"
      />

      <div className="cup-groups__toolbar">
        <p className="cup-groups__lead">
          {inKnockout
            ? 'Knockout is underway. You can still review group standings here.'
            : groupsReady
              ? 'All group matches are decided. Top two from each group advance.'
              : 'Pick a winner in every group match. Standings update as you go.'}
          <InfoTip text="Groups were drawn with one team from each seeding pot. First and second in each group reach the knockout bracket (A1 vs B2, B1 vs A2, and so on)." />
        </p>
        <div className="cup-groups__actions">
          <Link to="/tournaments/cup/teams" className="btn btn--ghost">
            Back
          </Link>
          <button
            type="button"
            className="btn btn--primary"
            onClick={onStartKnockout}
            disabled={!inKnockout && !groupsReady}
          >
            {inKnockout ? 'View bracket' : 'Start knockout'}
          </button>
        </div>
      </div>

      <div className="cup-groups__grid">
        {activeTournament.groups.map((group) => {
          const standings = computeGroupStandings(group, teamsById)
          const played = group.matches.filter((m) => m.winnerId).length
          return (
            <section key={group.id} className="cup-group">
              <header className="cup-group__header">
                <h2>Group {group.name}</h2>
                <span>
                  {played}/{group.matches.length} played
                </span>
              </header>

              <table className="cup-group__table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Team</th>
                    <th scope="col">P</th>
                    <th scope="col">W</th>
                    <th scope="col">L</th>
                    <th scope="col">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((row, index) => {
                    const team = teamsById.get(row.teamId)
                    const qualifies = index < 2
                    return (
                      <tr
                        key={row.teamId}
                        className={qualifies ? 'is-qualifying' : undefined}
                      >
                        <td>{index + 1}</td>
                        <td>
                          <span
                            className="cup-group__team"
                            style={{
                              ['--team-color' as string]: team?.color ?? '#3ddc97',
                            }}
                          >
                            <span className="cup-group__swatch" aria-hidden />
                            {team?.name ?? row.teamId}
                          </span>
                        </td>
                        <td>{row.played}</td>
                        <td>{row.wins}</td>
                        <td>{row.losses}</td>
                        <td>
                          <strong>{row.points}</strong>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              <div className="cup-group__matches">
                {group.matches.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    teamsById={teamsById}
                    onPickWinner={inKnockout ? () => undefined : pickGroupWinner}
                  />
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
