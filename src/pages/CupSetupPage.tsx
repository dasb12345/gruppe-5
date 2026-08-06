import { useEffect, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { InfoTip } from '@/components/common/InfoTip'
import { useTournament } from '@/context/TournamentContext'
import type { CupFormat } from '@/types/tournament'
import { BRACKET_TEAM_COUNTS, clampTeamCount } from '@/tournaments/cup/cupLogic'
import {
  GROUP_STAGE_TEAM_COUNTS,
  isGroupStageTeamCount,
} from '@/tournaments/cup/groupLogic'
import { suggestTournamentName } from '@/utils/tournamentNames'
import './CupPages.css'

export function CupSetupPage() {
  const navigate = useNavigate()
  const {
    draftName,
    draftTeamCount,
    draftCupFormat,
    setDraftFormat,
    setDraftName,
    setDraftTeamCount,
    setDraftCupFormat,
    generateDraftTeams,
  } = useTournament()

  useEffect(() => {
    setDraftFormat('cup')
  }, [setDraftFormat])

  const teamCount = clampTeamCount(draftTeamCount)
  const teamCounts =
    draftCupFormat === 'groups' ? GROUP_STAGE_TEAM_COUNTS : BRACKET_TEAM_COUNTS

  const onCupFormatChange = (format: CupFormat) => {
    setDraftCupFormat(format)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    generateDraftTeams()
    navigate('/tournaments/cup/teams')
  }

  return (
    <div className="page cup-page">
      <div className="cup-page__glow" aria-hidden />
      <AppHeader
        subtitle="Name it, size it, then choose knockout-only or a World Cup–style group stage."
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

          <fieldset className="field format-choice">
            <legend className="field__label">
              Cup format
              <InfoTip text="Knockout jumps straight to the bracket. Groups + knockout draws seeded pots into groups first, then the top two from each group advance." />
            </legend>
            <div className="format-choice__options" role="radiogroup" aria-label="Cup format">
              {(
                [
                  {
                    id: 'knockout' as const,
                    title: 'Knockout only',
                    blurb: 'Classic single-elimination bracket',
                  },
                  {
                    id: 'groups' as const,
                    title: 'Groups + knockout',
                    blurb: 'Seeded pots, group stage, then bracket',
                  },
                ] as const
              ).map((option) => {
                const selected = draftCupFormat === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`format-choice__option${selected ? ' is-selected' : ''}`}
                    onClick={() => onCupFormatChange(option.id)}
                  >
                    <span className="format-choice__title">{option.title}</span>
                    <span className="format-choice__blurb">{option.blurb}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="field team-count">
            <legend className="field__label">
              Number of teams
              <InfoTip
                text={
                  draftCupFormat === 'groups'
                    ? 'Group stage uses 8, 16, 32, or 64 teams so every group has four sides and four seeding pots.'
                    : 'Choose 2, 4, 8, 16, 32, or 64 so every round pairs up evenly into a clean knockout bracket.'
                }
              />
            </legend>
            <div className="team-count__options" role="radiogroup" aria-label="Number of teams">
              {teamCounts.map((count) => {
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
              <strong>{teamCount}</strong> teams
              {draftCupFormat === 'groups' && isGroupStageTeamCount(teamCount) ? (
                <>
                  {' '}
                  · <strong>{teamCount / 4}</strong> groups of 4 · top 2 advance
                </>
              ) : (
                ' in the bracket'
              )}
              <InfoTip
                text={
                  draftCupFormat === 'groups'
                    ? 'Each group plays round-robin. First and second place reach the knockout rounds.'
                    : 'Winners advance each round until one champion remains.'
                }
              />
            </div>
          </div>

          <button type="submit" className="btn btn--primary cup-setup__submit">
            Generate teams
          </button>
        </div>

        <aside className="cup-setup__aside">
          <h2>How it works</h2>
          {draftCupFormat === 'groups' ? (
            <ol>
              <li>Name the cup and pick 8, 16, 32, or 64 teams.</li>
              <li>Assign each team a seeding pot (1–4).</li>
              <li>Draw random groups — one team from each pot per group.</li>
              <li>Play the group stage, then advance top two into the bracket.</li>
            </ol>
          ) : (
            <ol>
              <li>Name the cup and pick 2, 4, 8, 16, 32, or 64 teams.</li>
              <li>Tune each team name and color.</li>
              <li>Advance winners on a zoomable live bracket.</li>
            </ol>
          )}
        </aside>
      </form>
    </div>
  )
}
