import type { Match, SwissTournament, Team } from '@/types/tournament'
import { createId, createTeams } from '@/tournaments/cup/cupLogic'

/** Even team counts — Majors-style Swiss needs everyone playing each round. */
export const SWISS_TEAM_COUNTS = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32] as const

export type SwissTeamCount = (typeof SWISS_TEAM_COUNTS)[number]

export type SwissStatus = 'playing' | 'qualified' | 'eliminated'

export interface SwissRecord {
  teamId: string
  wins: number
  losses: number
  opponentIds: string[]
  status: SwissStatus
}

/** 16 teams → 3 (CS Majors / LoL Worlds). Scales for other even sizes. */
export function swissWinLossThreshold(teamCount: number): number {
  if (teamCount < 4) return 2
  return Math.max(2, Math.ceil(Math.log2(teamCount)) - 1)
}

export function swissMaxRounds(threshold: number): number {
  return threshold * 2 - 1
}

export function clampEvenTeamCount(value: number): SwissTeamCount {
  if (Number.isNaN(value)) return 16
  let even = Math.round(value)
  if (even % 2 !== 0) {
    const down = even - 1
    const up = even + 1
    even = Math.abs(down - value) <= Math.abs(up - value) ? down : up
  }
  let best: SwissTeamCount = 16
  let bestDist = Infinity
  for (const count of SWISS_TEAM_COUNTS) {
    const dist = Math.abs(count - even)
    if (dist < bestDist) {
      best = count
      bestDist = dist
    }
  }
  return best
}

export function buildRecords(
  teams: Team[],
  matches: Match[],
  winsToAdvance: number,
  lossesToEliminate: number,
): Map<string, SwissRecord> {
  const records = new Map<string, SwissRecord>()
  for (const team of teams) {
    records.set(team.id, {
      teamId: team.id,
      wins: 0,
      losses: 0,
      opponentIds: [],
      status: 'playing',
    })
  }

  for (const match of matches) {
    const a = match.slotA.teamId
    const b = match.slotB.teamId
    if (!a || !b || match.slotA.isBye || match.slotB.isBye) continue

    const recA = records.get(a)
    const recB = records.get(b)
    if (!recA || !recB) continue

    if (!recA.opponentIds.includes(b)) recA.opponentIds.push(b)
    if (!recB.opponentIds.includes(a)) recB.opponentIds.push(a)

    if (!match.winnerId) continue
    if (match.winnerId === a) {
      recA.wins += 1
      recB.losses += 1
    } else if (match.winnerId === b) {
      recB.wins += 1
      recA.losses += 1
    }
  }

  for (const rec of records.values()) {
    if (rec.wins >= winsToAdvance) rec.status = 'qualified'
    else if (rec.losses >= lossesToEliminate) rec.status = 'eliminated'
    else rec.status = 'playing'
  }

  return records
}

export function isDeciderMatch(
  recordA: SwissRecord | undefined,
  recordB: SwissRecord | undefined,
  winsToAdvance: number,
  lossesToEliminate: number,
): boolean {
  if (!recordA || !recordB) return false
  const aOnEdge =
    recordA.wins === winsToAdvance - 1 || recordA.losses === lossesToEliminate - 1
  const bOnEdge =
    recordB.wins === winsToAdvance - 1 || recordB.losses === lossesToEliminate - 1
  return aOnEdge || bOnEdge
}

function sortBySeed(teamIds: string[], teamsById: Map<string, Team>) {
  return [...teamIds].sort(
    (a, b) => (teamsById.get(a)?.seed ?? 0) - (teamsById.get(b)?.seed ?? 0),
  )
}

function sortForStandings(records: SwissRecord[], teamsById: Map<string, Team>) {
  return [...records].sort((a, b) => {
    const rank = (s: SwissStatus) => (s === 'qualified' ? 0 : s === 'playing' ? 1 : 2)
    if (rank(a.status) !== rank(b.status)) return rank(a.status) - rank(b.status)
    if (b.wins !== a.wins) return b.wins - a.wins
    if (a.losses !== b.losses) return a.losses - b.losses
    return (teamsById.get(a.teamId)?.seed ?? 0) - (teamsById.get(b.teamId)?.seed ?? 0)
  })
}

/** Round 1: top half vs bottom half by seed (Major-style seeding). */
function pairOpeningRound(teams: Team[]): Match[] {
  const sorted = [...teams].sort((a, b) => a.seed - b.seed)
  const half = sorted.length / 2
  return Array.from({ length: half }, (_, i) => ({
    id: `swiss-r0-m${i}`,
    roundIndex: 0,
    matchIndex: i,
    slotA: { teamId: sorted[i].id },
    slotB: { teamId: sorted[i + half].id },
    winnerId: null,
    bestOf: 1 as const,
  }))
}

/**
 * Pair remaining teams with the same (or closest) record.
 * Prefer never-played opponents. Only active teams are paired.
 */
export function pairSwissRound(
  teams: Team[],
  priorMatches: Match[],
  roundIndex: number,
  winsToAdvance: number,
  lossesToEliminate: number,
): Match[] {
  if (roundIndex === 0) return pairOpeningRound(teams)

  const records = buildRecords(teams, priorMatches, winsToAdvance, lossesToEliminate)
  const teamsById = new Map(teams.map((t) => [t.id, t]))
  const active = sortBySeed(
    [...records.values()].filter((r) => r.status === 'playing').map((r) => r.teamId),
    teamsById,
  )

  if (active.length < 2) return []

  const byScore = new Map<string, string[]>()
  for (const id of active) {
    const rec = records.get(id)!
    const key = `${rec.wins}-${rec.losses}`
    const list = byScore.get(key) ?? []
    list.push(id)
    byScore.set(key, list)
  }

  const unpaired = new Set(active)
  const matches: Match[] = []
  let matchIndex = 0

  const makeMatch = (teamA: string, teamB: string) => {
    unpaired.delete(teamA)
    unpaired.delete(teamB)
    const recA = records.get(teamA)!
    const recB = records.get(teamB)!
    const decider = isDeciderMatch(recA, recB, winsToAdvance, lossesToEliminate)
    matches.push({
      id: `swiss-r${roundIndex}-m${matchIndex}`,
      roundIndex,
      matchIndex,
      slotA: { teamId: teamA },
      slotB: { teamId: teamB },
      winnerId: null,
      bestOf: decider ? 3 : 1,
    })
    matchIndex += 1
  }

  const pickOpponent = (teamA: string, pool: string[]) => {
    const recA = records.get(teamA)!
    return (
      pool.find((id) => unpaired.has(id) && id !== teamA && !recA.opponentIds.includes(id)) ??
      pool.find((id) => unpaired.has(id) && id !== teamA) ??
      null
    )
  }

  const scoreKeys = [...byScore.keys()].sort((a, b) => {
    const [aw, al] = a.split('-').map(Number)
    const [bw, bl] = b.split('-').map(Number)
    if (bw !== aw) return bw - aw
    return al - bl
  })

  for (const key of scoreKeys) {
    let group = sortBySeed(byScore.get(key) ?? [], teamsById).filter((id) => unpaired.has(id))
    while (group.length >= 2) {
      const teamA = group[0]
      const teamB = pickOpponent(teamA, group.slice(1))
      if (!teamB) break
      makeMatch(teamA, teamB)
      group = group.filter((id) => unpaired.has(id))
    }
  }

  while (unpaired.size >= 2) {
    const remaining = sortBySeed([...unpaired], teamsById)
    const teamA = remaining[0]
    const teamB = pickOpponent(teamA, remaining.slice(1))
    if (!teamB) break
    makeMatch(teamA, teamB)
  }

  return matches
}

export function isRoundComplete(matches: Match[], roundIndex: number): boolean {
  const round = matches.filter((m) => m.roundIndex === roundIndex)
  return round.length > 0 && round.every((m) => m.winnerId !== null)
}

export function createSwissTournament(name: string, teams: Team[]): SwissTournament {
  const evenTeams =
    teams.length % 2 === 0 ? teams : teams.slice(0, teams.length - (teams.length % 2))
  const winsToAdvance = swissWinLossThreshold(evenTeams.length)
  const lossesToEliminate = winsToAdvance
  const totalRounds = swissMaxRounds(winsToAdvance)
  const round0 = pairSwissRound(evenTeams, [], 0, winsToAdvance, lossesToEliminate)

  return {
    id: createId('swiss'),
    type: 'swiss',
    name: name.trim() || 'Untitled Swiss',
    teams: evenTeams,
    matches: round0,
    currentRound: 0,
    totalRounds,
    winsToAdvance,
    lossesToEliminate,
    createdAt: new Date().toISOString(),
  }
}

export function setSwissMatchWinner(
  tournament: SwissTournament,
  matchId: string,
  winnerId: string | null,
): SwissTournament {
  const target = tournament.matches.find((m) => m.id === matchId)
  if (!target) return tournament

  let matches = tournament.matches
    .filter((m) => m.roundIndex <= target.roundIndex)
    .map((m) => (m.id === matchId ? { ...m, winnerId } : { ...m }))

  let currentRound = target.roundIndex
  const { winsToAdvance, lossesToEliminate } = tournament

  while (currentRound < tournament.totalRounds - 1 && isRoundComplete(matches, currentRound)) {
    const records = buildRecords(tournament.teams, matches, winsToAdvance, lossesToEliminate)
    const stillPlaying = [...records.values()].filter((r) => r.status === 'playing').length
    if (stillPlaying < 2) break

    const nextRound = currentRound + 1
    const nextMatches = pairSwissRound(
      tournament.teams,
      matches,
      nextRound,
      winsToAdvance,
      lossesToEliminate,
    )
    if (nextMatches.length === 0) break

    matches = [...matches.filter((m) => m.roundIndex < nextRound), ...nextMatches]
    currentRound = nextRound
  }

  if (!isRoundComplete(matches, currentRound)) {
    const incomplete = matches.filter((m) => !m.winnerId).map((m) => m.roundIndex)
    currentRound = incomplete.length
      ? Math.min(...incomplete)
      : Math.max(...matches.map((m) => m.roundIndex), 0)
  }

  return {
    ...tournament,
    matches,
    currentRound,
  }
}

export function rankedStandings(tournament: SwissTournament): SwissRecord[] {
  const records = buildRecords(
    tournament.teams,
    tournament.matches,
    tournament.winsToAdvance,
    tournament.lossesToEliminate,
  )
  const teamsById = new Map(tournament.teams.map((t) => [t.id, t]))
  return sortForStandings([...records.values()], teamsById)
}

export function isSwissStageComplete(tournament: SwissTournament): boolean {
  const records = buildRecords(
    tournament.teams,
    tournament.matches,
    tournament.winsToAdvance,
    tournament.lossesToEliminate,
  )
  const playing = [...records.values()].filter((r) => r.status === 'playing')
  if (playing.length === 0) return true
  if (playing.length === 1) return true
  const current = tournament.matches.filter((m) => m.roundIndex === tournament.currentRound)
  return (
    current.length > 0 &&
    current.every((m) => m.winnerId !== null) &&
    playing.length < 2
  )
}

export function createSwissDraftTeams(count: number): Team[] {
  return createTeams(clampEvenTeamCount(count))
}
