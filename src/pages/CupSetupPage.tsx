import { useEffect, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { useTournament } from '@/context/TournamentContext'
import { BRACKET_TEAM_COUNTS, clampTeamCount } from '@/tournaments/cup/cupLogic'
import './CupPages.css'

export function CupSetupPage() {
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
    setDraftFormat('cup')
  }, [setDraftFormat])

  const teamCount = clampTeamCount(draftTeamCount)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    generateDraftTeams()
    navigate('/tournaments/cup/teams')
  }

  return (
    <div className="page cup-page">
      <div className="cup-page__glow" aria-hidden />
      <AppHeader
        subtitle="Single-elimination cup — name it, size it, then shape your teams."
        backTo="/"
        backLabel="All formats"
      />

      <form className="cup-setup" onSubmit={onSubmit}>
        <div className="cup-setup__panel">
          <label className="field">
            <span className="field__label">Tournament name</span>
            <input
              className="field__input"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Championship Cup"
              maxLength={64}
              required
            />
          </label>

          <label className="field">
            <span className="field__label">Number of teams</span>
            <select
              className="field__input"
              value={teamCount}
              onChange={(e) => setDraftTeamCount(clampTeamCount(Number(e.target.value)))}
            >
              {BRACKET_TEAM_COUNTS.map((count) => (
                <option key={count} value={count}>
                  {count} teams
                </option>
              ))}
            </select>
          </label>

          <div className="cup-setup__meta">
            <div>
              <strong>{teamCount}</strong> teams · full bracket, no byes
            </div>
          </div>

          <button type="submit" className="btn btn--primary cup-setup__submit">
            Generate teams
          </button>
        </div>

        <aside className="cup-setup__aside">
          <h2>How it works</h2>
          <ol>
            <li>Name the cup and pick 2, 4, 8, 16, 32, or 64 teams.</li>
            <li>Tune each team name and color.</li>
            <li>Advance winners on a zoomable live bracket.</li>
          </ol>
        </aside>
      </form>
    </div>
  )
}
