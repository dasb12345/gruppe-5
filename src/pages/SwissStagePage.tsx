import { useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { MatchCard } from '@/components/bracket/MatchCard'
import { useTournament } from '@/context/TournamentContext'
import type { Team } from '@/types/tournament'
import {
  isSwissStageComplete,
  rankedStandings,
  type SwissRecord,
} from '@/tournaments/swiss/swissLogic'
import '@/pages/CupPages.css'
import './SwissPages.css'

function statusLabel(status: SwissRecord['status']) {
  if (status === 'qualified') return 'Advanced'
  if (status === 'eliminated') return 'Out'
  return 'Playing'
}

export function SwissStagePage() {
  const navigate = useNavigate()
  const { activeTournament, pickWinner } = useTournament()

  useEffect(() => {
    if (!activeTournament || activeTournament.type !== 'swiss') {
      navigate('/tournaments/swiss', { replace: true })
    }
  }, [activeTournament, navigate])

  const swiss = activeTournament?.type === 'swiss' ? activeTournament : null

  const teamsById = useMemo(
    () => new Map(swiss?.teams.map((t) => [t.id, t]) ?? []),
    [swiss],
  )

  const standings = useMemo(() => (swiss ? rankedStandings(swiss) : []), [swiss])

  const recordByTeamId = useMemo(() => {
    const map = new Map<string, string>()
    for (const row of standings) {
      map.set(row.teamId, `${row.wins}–${row.losses}`)
    }
    return map
  }, [standings])

  const buckets = useMemo(() => {
    const qualified = standings.filter((r) => r.status === 'qualified')
    const playing = standings.filter((r) => r.status === 'playing')
    const eliminated = standings.filter((r) => r.status === 'eliminated')
    return { qualified, playing, eliminated }
  }, [standings])

  const currentMatches = useMemo(() => {
    if (!swiss) return []
    return swiss.matches
      .filter((m) => m.roundIndex === swiss.currentRound)
      .sort((a, b) => a.matchIndex - b.matchIndex)
  }, [swiss])

  const stageComplete = swiss ? isSwissStageComplete(swiss) : false

  if (!swiss) return null

  const { winsToAdvance: W, lossesToEliminate: L } = swiss

  return (
    <div className="page cup-page swiss-page swiss-page--stage">
      <AppHeader
        subtitle={swiss.name}
        backTo="/tournaments/swiss/teams"
        backLabel="Edit teams"
      />

      <div className="cup-bracket__status">
        {stageComplete ? (
          <p className="cup-bracket__champion">
            Swiss complete —{' '}
            <span className="swiss-stage__highlight">{buckets.qualified.length}</span> teams
            advanced
          </p>
        ) : (
          <p className="cup-bracket__pending">
            Round {swiss.currentRound + 1} · {buckets.playing.length} teams still fighting ·{' '}
            {W} wins advance · {L} losses out
          </p>
        )}
        <Link to="/tournaments/swiss" className="btn btn--ghost">
          New Swiss
        </Link>
      </div>

      <div className="swiss-legend" aria-label="Status legend">
        <span className="swiss-legend__chip swiss-legend__chip--win">{W} wins → advance</span>
        <span className="swiss-legend__chip swiss-legend__chip--loss">{L} losses → out</span>
        <span className="swiss-legend__chip">Bo3 = must-win / must-not-lose</span>
      </div>

      <div className="swiss-stage">
        <section className="swiss-stage__matches" aria-label="Current round matches">
          <h2 className="swiss-stage__heading">
            {stageComplete
              ? 'Stage finished'
              : currentMatches.length === 0
                ? 'Waiting for results'
                : `Round ${swiss.currentRound + 1} matches`}
          </h2>
          {currentMatches.length === 0 ? (
            <p className="swiss-stage__empty">
              {stageComplete
                ? 'Every team has either advanced or been eliminated.'
                : 'No matches left in this round.'}
            </p>
          ) : (
            <div className="swiss-stage__match-grid">
              {currentMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  teamsById={teamsById}
                  recordByTeamId={recordByTeamId}
                  onPickWinner={pickWinner}
                />
              ))}
            </div>
          )}
        </section>

        <aside className="swiss-stage__board" aria-label="Swiss board">
          <StandingsBucket
            title="Advanced"
            hint={`${W} wins`}
            tone="win"
            rows={buckets.qualified}
            teamsById={teamsById}
          />
          <StandingsBucket
            title="Still playing"
            hint="In the mix"
            tone="play"
            rows={buckets.playing}
            teamsById={teamsById}
          />
          <StandingsBucket
            title="Eliminated"
            hint={`${L} losses`}
            tone="loss"
            rows={buckets.eliminated}
            teamsById={teamsById}
          />
        </aside>
      </div>
    </div>
  )
}

function StandingsBucket({
  title,
  hint,
  tone,
  rows,
  teamsById,
}: {
  title: string
  hint: string
  tone: 'win' | 'play' | 'loss'
  rows: SwissRecord[]
  teamsById: Map<string, Team>
}) {
  return (
    <section className={`swiss-bucket swiss-bucket--${tone}`}>
      <header className="swiss-bucket__head">
        <h3 className="swiss-bucket__title">{title}</h3>
        <span className="swiss-bucket__hint">
          {hint} · {rows.length}
        </span>
      </header>
      {rows.length === 0 ? (
        <p className="swiss-bucket__empty">None yet</p>
      ) : (
        <ol className="swiss-standings">
          {rows.map((row) => {
            const team = teamsById.get(row.teamId)
            if (!team) return null
            return (
              <li key={row.teamId} className="swiss-standings__row">
                <span
                  className="swiss-standings__swatch"
                  style={{ background: team.color }}
                  aria-hidden
                />
                <span className="swiss-standings__name">{team.name}</span>
                <span className="swiss-standings__wl">
                  {row.wins}–{row.losses}
                </span>
                <span className="swiss-standings__status">{statusLabel(row.status)}</span>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
