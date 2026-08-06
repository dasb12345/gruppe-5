import { useEffect, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { useTournament } from '@/context/TournamentContext'
import {
  SWISS_TEAM_COUNTS,
  clampEvenTeamCount,
  swissMaxRounds,
  swissWinLossThreshold,
} from '@/tournaments/swiss/swissLogic'
import '@/pages/CupPages.css'
import './SwissPages.css'

export function SwissSetupPage() {
  const navigate = useNavigate()
  const {
    draftName,
    draftTeamCount,
    setDraftFormat,
    setDraftName,
    setDraftTeamCount,
    generateDraftTeams,
  } = useTournament()

  useEffect(() => {
    setDraftFormat('swiss')
  }, [setDraftFormat])

  const teamCount = clampEvenTeamCount(draftTeamCount)
  const threshold = swissWinLossThreshold(teamCount)
  const maxRounds = swissMaxRounds(threshold)
  const advanceCount = Math.floor(teamCount / 2)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    generateDraftTeams()
    navigate('/tournaments/swiss/teams')
  }

  return (
    <div className="page cup-page swiss-page">
      <div className="cup-page__glow swiss-page__glow" aria-hidden />
      <AppHeader
        subtitle="CS Majors / LoL Worlds style — win your way through, don’t lose three."
        backTo="/"
        backLabel="All formats"
      />

      <form className="cup-setup" onSubmit={onSubmit}>
        <div className="cup-setup__panel swiss-setup__panel">
          <label className="field">
            <span className="field__label">Tournament name</span>
            <input
              className="field__input"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Swiss Stage"
              maxLength={64}
              required
            />
          </label>

          <label className="field">
            <span className="field__label">Number of teams</span>
            <select
              className="field__input"
              value={teamCount}
              onChange={(e) => setDraftTeamCount(clampEvenTeamCount(Number(e.target.value)))}
            >
              {SWISS_TEAM_COUNTS.map((count) => (
                <option key={count} value={count}>
                  {count} teams{count === 16 ? ' (Majors / Worlds)' : ''}
                </option>
              ))}
            </select>
          </label>

          <div className="swiss-rules" aria-label="Swiss rules summary">
            <div className="swiss-rules__item swiss-rules__item--win">
              <span className="swiss-rules__value">{threshold} wins</span>
              <span className="swiss-rules__label">Advance</span>
            </div>
            <div className="swiss-rules__item swiss-rules__item--loss">
              <span className="swiss-rules__value">{threshold} losses</span>
              <span className="swiss-rules__label">Eliminated</span>
            </div>
            <div className="swiss-rules__item">
              <span className="swiss-rules__value">≤ {maxRounds}</span>
              <span className="swiss-rules__label">Rounds</span>
            </div>
          </div>

          <div className="cup-setup__meta swiss-setup__meta">
            <div>
              <strong>{teamCount}</strong> teams (even only) · about{' '}
              <strong>{advanceCount}</strong> advance
            </div>
          </div>

          <button type="submit" className="btn btn--primary cup-setup__submit">
            Generate teams
          </button>
        </div>

        <aside className="cup-setup__aside">
          <h2>How Swiss Stage works</h2>
          <ol>
            <li>
              Reach <strong>{threshold} wins</strong> → you advance. Hit{' '}
              <strong>{threshold} losses</strong> → you are out.
            </li>
            <li>Each round, teams with the same record play each other.</li>
            <li>
              Qualification and elimination matches are <strong>Bo3</strong>; others are{' '}
              <strong>Bo1</strong>.
            </li>
            <li>Finished teams sit out — later rounds get smaller, just like Majors.</li>
          </ol>
        </aside>
      </form>
    </div>
  )
}
