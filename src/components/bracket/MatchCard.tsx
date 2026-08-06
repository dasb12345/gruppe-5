import type { Match, Team } from '@/types/tournament'
import './MatchCard.css'

interface MatchCardProps {
  match: Match
  teamsById: Map<string, Team>
  onPickWinner: (matchId: string, winnerId: string | null) => void
  /** Optional W–L label under each team name */
  recordByTeamId?: Map<string, string>
  /** e.g. "Bo1" / "Bo3 · Decider" */
  formatLabel?: string
}

function SlotButton({
  team,
  isBye,
  isWinner,
  isSelectable,
  record,
  onPick,
}: {
  team: Team | null
  isBye?: boolean
  isWinner: boolean
  isSelectable: boolean
  record?: string
  onPick: () => void
}) {
  if (isBye || !team) {
    return (
      <div className={`match-slot is-empty${isBye ? ' is-bye' : ''}`}>
        <span className="match-slot__name">{isBye ? 'BYE' : 'TBD'}</span>
      </div>
    )
  }

  return (
    <button
      type="button"
      className={`match-slot${isWinner ? ' is-winner' : ''}${isSelectable ? ' is-selectable' : ''}`}
      style={{ ['--slot-color' as string]: team.color }}
      onClick={onPick}
      disabled={!isSelectable}
      data-no-pan
      title={isSelectable ? `Pick ${team.name}` : team.name}
    >
      <span className="match-slot__swatch" aria-hidden />
      <span className="match-slot__text">
        <span className="match-slot__name">{team.name}</span>
        {record && <span className="match-slot__record">{record}</span>}
      </span>
      {isWinner && <span className="match-slot__check" aria-hidden>✓</span>}
    </button>
  )
}

export function MatchCard({
  match,
  teamsById,
  onPickWinner,
  recordByTeamId,
  formatLabel,
}: MatchCardProps) {
  const teamA = match.slotA.teamId ? teamsById.get(match.slotA.teamId) ?? null : null
  const teamB = match.slotB.teamId ? teamsById.get(match.slotB.teamId) ?? null : null
  const bothPresent = Boolean(teamA && teamB && !match.slotA.isBye && !match.slotB.isBye)
  const canPick = bothPresent
  const resolvedFormat =
    formatLabel ??
    (match.bestOf === 3 ? 'Bo3 · Decider' : match.bestOf === 1 ? 'Bo1' : undefined)

  const toggle = (teamId: string) => {
    if (!canPick) return
    onPickWinner(match.id, match.winnerId === teamId ? null : teamId)
  }

  return (
    <div
      className={`match-card${match.winnerId ? ' has-winner' : ''}${match.bestOf === 3 ? ' is-decider' : ''}`}
      data-no-pan
    >
      {resolvedFormat && <div className="match-card__format">{resolvedFormat}</div>}
      <SlotButton
        team={teamA}
        isBye={match.slotA.isBye}
        isWinner={match.winnerId === teamA?.id}
        isSelectable={canPick}
        record={teamA ? recordByTeamId?.get(teamA.id) : undefined}
        onPick={() => teamA && toggle(teamA.id)}
      />
      <div className="match-card__vs" aria-hidden>
        vs
      </div>
      <SlotButton
        team={teamB}
        isBye={match.slotB.isBye}
        isWinner={match.winnerId === teamB?.id}
        isSelectable={canPick}
        record={teamB ? recordByTeamId?.get(teamB.id) : undefined}
        onPick={() => teamB && toggle(teamB.id)}
      />
    </div>
  )
}
