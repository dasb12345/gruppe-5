import type { Match, Team } from '@/types/tournament'
import './MatchCard.css'

interface MatchCardProps {
  match: Match
  teamsById: Map<string, Team>
  onPickWinner: (matchId: string, winnerId: string | null) => void
}

function SlotButton({
  team,
  isBye,
  isWinner,
  isSelectable,
  onPick,
}: {
  team: Team | null
  isBye?: boolean
  isWinner: boolean
  isSelectable: boolean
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
      title={isSelectable ? `Crown ${team.name}` : team.name}
    >
      <span className="match-slot__swatch" aria-hidden />
      <span className="match-slot__name">{team.name}</span>
      {isWinner && <span className="match-slot__check" aria-hidden>✓</span>}
    </button>
  )
}

export function MatchCard({ match, teamsById, onPickWinner }: MatchCardProps) {
  const teamA = match.slotA.teamId ? teamsById.get(match.slotA.teamId) ?? null : null
  const teamB = match.slotB.teamId ? teamsById.get(match.slotB.teamId) ?? null : null
  const bothPresent = Boolean(teamA && teamB && !match.slotA.isBye && !match.slotB.isBye)
  const canPick = bothPresent

  const toggle = (teamId: string) => {
    if (!canPick) return
    onPickWinner(match.id, match.winnerId === teamId ? null : teamId)
  }

  return (
    <div className={`match-card${match.winnerId ? ' has-winner' : ''}`} data-no-pan>
      <SlotButton
        team={teamA}
        isBye={match.slotA.isBye}
        isWinner={match.winnerId === teamA?.id}
        isSelectable={canPick}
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
        onPick={() => teamB && toggle(teamB.id)}
      />
    </div>
  )
}
