import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { useTournament } from '@/context/TournamentContext'
import { clampTeamCount, nextPowerOfTwo } from '@/tournaments/cup/cupLogic'
import './CupPages.css'

export function CupSetupPage() {
  const navigate = useNavigate()
  const { draftName, draftTeamCount, setDraftName, setDraftTeamCount, generateDraftTeams } =
    useTournament()

  const bracketSize = nextPowerOfTwo(draftTeamCount)
  const byes = bracketSize - draftTeamCount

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
            <div className="field__row">
              <input
                className="field__range"
                type="range"
                min={2}
                max={64}
                value={draftTeamCount}
                onChange={(e) => setDraftTeamCount(clampTeamCount(Number(e.target.value)))}
              />
              <input
                className="field__number"
                type="number"
                min={2}
                max={64}
                value={draftTeamCount}
                onChange={(e) => setDraftTeamCount(clampTeamCount(Number(e.target.value)))}
              />
            </div>
          </label>

          <div className="cup-setup__meta">
            <div>
              <strong>{draftTeamCount}</strong> teams
            </div>
            <div>
              Bracket size <strong>{bracketSize}</strong>
              {byes > 0 ? ` · ${byes} bye${byes === 1 ? '' : 's'}` : ''}
            </div>
          </div>

          <button type="submit" className="btn btn--primary cup-setup__submit">
            Generate teams
          </button>
        </div>

        <aside className="cup-setup__aside">
          <h2>How it works</h2>
          <ol>
            <li>Name the cup and choose 2–64 teams.</li>
            <li>Tune each team name and color.</li>
            <li>Advance winners on a zoomable live bracket.</li>
          </ol>
        </aside>
      </form>
    </div>
  )
}
