import { useEffect, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { InfoTip } from '@/components/common/InfoTip'
import { useTournament } from '@/context/TournamentContext'
import { BRACKET_TEAM_COUNTS, clampTeamCount } from '@/tournaments/cup/cupLogic'
import { suggestTournamentName } from '@/utils/tournamentNames'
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
          <div className="field">
            <span className="field__label">
              Tournament name
              <InfoTip text="Shown on the bracket screen as the title of this cup. Hit Suggest for a random name." />
            </span>
            <div className="field__name-row">
              <input
                className="field__input"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Championship Cup"
                maxLength={64}
                required
                aria-label="Tournament name"
              />
              <button
                type="button"
                className="btn btn--ghost field__suggest"
                onClick={() => setDraftName(suggestTournamentName(draftName))}
              >
                Suggest
              </button>
            </div>
          </div>

          <fieldset className="field team-count">
            <legend className="field__label">
              Number of teams
              <InfoTip text="Choose 2, 4, 8, 16, 32, or 64 so every round pairs up evenly into a clean knockout bracket." />
            </legend>
            <div className="team-count__options" role="radiogroup" aria-label="Number of teams">
              {BRACKET_TEAM_COUNTS.map((count) => {
                const selected = count === teamCount
                return (
                  <button
                    key={count}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`team-count__option${selected ? ' is-selected' : ''}`}
                    onClick={() => setDraftTeamCount(count)}
                  >
                    <span className="team-count__value">{count}</span>
                    <span className="team-count__unit">teams</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="cup-setup__meta">
            <div>
              <strong>{teamCount}</strong> teams in the bracket
              <InfoTip text="Winners advance each round until one champion remains." />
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
