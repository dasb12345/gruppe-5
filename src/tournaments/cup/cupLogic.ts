import type { CupTournament, Match, Team } from '@/types/tournament'
import { colorForSeed } from '@/utils/colors'

export function nextPowerOfTwo(n: number): number {
  let p = 1
  while (p < n) p *= 2
  return p
}

export function createTeams(count: number): Team[] {
  return Array.from({ length: count }, (_, i) => {
    const seed = i + 1
    return {
      id: `team-${seed}`,
      name: `Team ${seed}`,
      color: colorForSeed(seed),
      seed,
    }
  })
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Builds a single-elimination bracket.
 * Non power-of-two team counts get byes in the first round.
 */
export function buildCupBracket(teams: Team[]): Match[] {
  const bracketSize = nextPowerOfTwo(teams.length)
  const roundCount = Math.log2(bracketSize)
  const matches: Match[] = []

  const slots: (string | null)[] = Array.from({ length: bracketSize }, (_, i) =>
    i < teams.length ? teams[i].id : null,
  )

  const firstRoundMatchCount = bracketSize / 2
  for (let m = 0; m < firstRoundMatchCount; m++) {
    const teamA = slots[m * 2]
    const teamB = slots[m * 2 + 1]
    const aBye = teamA === null
    const bBye = teamB === null

    let winnerId: string | null = null
    if (!aBye && bBye) winnerId = teamA
    else if (aBye && !bBye) winnerId = teamB

    matches.push({
      id: `r0-m${m}`,
      roundIndex: 0,
      matchIndex: m,
      slotA: { teamId: teamA, isBye: aBye },
      slotB: { teamId: teamB, isBye: bBye },
      winnerId,
    })
  }

  for (let r = 1; r < roundCount; r++) {
    const matchCount = bracketSize / 2 ** (r + 1)
    for (let m = 0; m < matchCount; m++) {
      matches.push({
        id: `r${r}-m${m}`,
        roundIndex: r,
        matchIndex: m,
        slotA: { teamId: null },
        slotB: { teamId: null },
        winnerId: null,
      })
    }
  }

  return propagateWinners(matches)
}

/** Push known winners into subsequent rounds and invalidate stale results. */
export function propagateWinners(matches: Match[]): Match[] {
  const byKey = new Map(
    matches.map((m) => [`${m.roundIndex}-${m.matchIndex}`, structuredClone(m)]),
  )
  const maxRound = Math.max(...matches.map((m) => m.roundIndex), 0)

  for (let r = 0; r < maxRound; r++) {
    const roundMatches = [...byKey.values()]
      .filter((m) => m.roundIndex === r)
      .sort((a, b) => a.matchIndex - b.matchIndex)

    for (const match of roundMatches) {
      const nextRound = r + 1
      const nextMatchIndex = Math.floor(match.matchIndex / 2)
      const next = byKey.get(`${nextRound}-${nextMatchIndex}`)
      if (!next) continue

      const isSlotA = match.matchIndex % 2 === 0
      const slotKey = isSlotA ? 'slotA' : 'slotB'
      const incomingId = match.winnerId
      const previousId = next[slotKey].teamId

      if (incomingId !== previousId) {
        next[slotKey] = { teamId: incomingId }
        if (next.winnerId !== null && next.winnerId !== next.slotA.teamId && next.winnerId !== next.slotB.teamId) {
          next.winnerId = null
        }
        if (previousId !== null && next.winnerId === previousId) {
          next.winnerId = null
        }
      }
    }
  }

  // Second pass: if a match winner is no longer one of its slot teams, clear it
  for (const match of byKey.values()) {
    const a = match.slotA.teamId
    const b = match.slotB.teamId
    if (match.winnerId && match.winnerId !== a && match.winnerId !== b) {
      match.winnerId = null
    }
  }

  // Re-run feed after invalidations so cleared winners don't linger downstream
  for (let r = 0; r < maxRound; r++) {
    const roundMatches = [...byKey.values()]
      .filter((m) => m.roundIndex === r)
      .sort((a, b) => a.matchIndex - b.matchIndex)

    for (const match of roundMatches) {
      const next = byKey.get(`${r + 1}-${Math.floor(match.matchIndex / 2)}`)
      if (!next) continue
      const slotKey = match.matchIndex % 2 === 0 ? 'slotA' : 'slotB'
      next[slotKey] = { teamId: match.winnerId }
      if (next.winnerId && next.winnerId !== next.slotA.teamId && next.winnerId !== next.slotB.teamId) {
        next.winnerId = null
      }
    }
  }

  return [...byKey.values()].sort(
    (a, b) => a.roundIndex - b.roundIndex || a.matchIndex - b.matchIndex,
  )
}

export function setMatchWinner(
  matches: Match[],
  matchId: string,
  winnerId: string | null,
): Match[] {
  const updated = matches.map((m) =>
    m.id === matchId ? { ...m, winnerId } : { ...m },
  )
  return propagateWinners(updated)
}

export function createCupTournament(name: string, teams: Team[]): CupTournament {
  const bracketSize = nextPowerOfTwo(teams.length)
  return {
    id: createId('cup'),
    type: 'cup',
    name: name.trim() || 'Untitled Cup',
    teams,
    matches: buildCupBracket(teams),
    bracketSize,
    createdAt: new Date().toISOString(),
    format: 'knockout',
    stage: 'knockout',
  }
}

export function roundLabel(roundIndex: number, totalRounds: number): string {
  const remaining = totalRounds - roundIndex
  if (remaining === 1) return 'Final'
  if (remaining === 2) return 'Semi-Finals'
  if (remaining === 3) return 'Quarter-Finals'
  if (roundIndex === 0) return `Round of ${2 ** totalRounds}`
  return `Round ${roundIndex + 1}`
}

export const BRACKET_TEAM_COUNTS = [2, 4, 8, 16, 32, 64] as const

export type BracketTeamCount = (typeof BRACKET_TEAM_COUNTS)[number]

export function clampTeamCount(value: number): BracketTeamCount {
  if (Number.isNaN(value)) return 8
  let best: BracketTeamCount = 8
  let bestDist = Infinity
  for (const count of BRACKET_TEAM_COUNTS) {
    const dist = Math.abs(count - value)
    if (dist < bestDist) {
      best = count
      bestDist = dist
    }
  }
  return best
}
