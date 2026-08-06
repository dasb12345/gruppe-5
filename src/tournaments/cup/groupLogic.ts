import type {
  CupGroup,
  CupTournament,
  GroupStandingRow,
  Match,
  Team,
} from '@/types/tournament'
import { buildCupBracket, nextPowerOfTwo } from '@/tournaments/cup/cupLogic'

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** Classic World Cup–style: four pots, groups of four. */
export const GROUP_SIZE = 4

export const GROUP_STAGE_TEAM_COUNTS = [8, 16, 32, 64] as const

export type GroupStageTeamCount = (typeof GROUP_STAGE_TEAM_COUNTS)[number]

export function isGroupStageTeamCount(n: number): n is GroupStageTeamCount {
  return (GROUP_STAGE_TEAM_COUNTS as readonly number[]).includes(n)
}

export function potCountForTeams(_teamCount: number): number {
  return GROUP_SIZE
}

export function teamsPerPot(teamCount: number): number {
  return teamCount / potCountForTeams(teamCount)
}

export function groupCountForTeams(teamCount: number): number {
  return teamCount / GROUP_SIZE
}

export function groupLetter(index: number): string {
  return String.fromCharCode(65 + index)
}

/** Assign default pots by seed order: first N/4 → pot 1, etc. */
export function assignDefaultPots(teams: Team[]): Team[] {
  const potCount = potCountForTeams(teams.length)
  const perPot = teamsPerPot(teams.length)
  return teams.map((team, i) => ({
    ...team,
    pot: Math.min(potCount, Math.floor(i / perPot) + 1),
  }))
}

export function potCounts(teams: Team[], potCount: number): Map<number, number> {
  const counts = new Map<number, number>()
  for (let p = 1; p <= potCount; p++) counts.set(p, 0)
  for (const team of teams) {
    if (team.pot == null) continue
    counts.set(team.pot, (counts.get(team.pot) ?? 0) + 1)
  }
  return counts
}

/** Every pot must have exactly teamCount / potCount teams. */
export function potsAreBalanced(teams: Team[]): boolean {
  const potCount = potCountForTeams(teams.length)
  const expected = teamsPerPot(teams.length)
  if (teams.some((t) => t.pot == null || t.pot < 1 || t.pot > potCount)) {
    return false
  }
  const counts = potCounts(teams, potCount)
  for (let p = 1; p <= potCount; p++) {
    if (counts.get(p) !== expected) return false
  }
  return true
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * FIFA-style draw: shuffle each pot, then deal one team from each pot into every group.
 */
export function drawGroups(teams: Team[]): CupGroup[] {
  if (!potsAreBalanced(teams)) {
    throw new Error('Pots must be filled evenly before drawing groups')
  }

  const potCount = potCountForTeams(teams.length)
  const groups = groupCountForTeams(teams.length)
  const byPot: Team[][] = Array.from({ length: potCount }, () => [])

  for (const team of teams) {
    byPot[(team.pot ?? 1) - 1].push(team)
  }
  for (const pot of byPot) shuffleInPlace(pot)

  return Array.from({ length: groups }, (_, g) => {
    const teamIds = byPot.map((pot) => pot[g].id)
    return {
      id: createId(`group-${groupLetter(g).toLowerCase()}`),
      name: groupLetter(g),
      teamIds,
      matches: buildGroupRoundRobin(teamIds, g),
    }
  })
}

/** All unique pairings within a group (round-robin). */
export function buildGroupRoundRobin(teamIds: string[], groupIndex: number): Match[] {
  const matches: Match[] = []
  let matchIndex = 0
  for (let i = 0; i < teamIds.length; i++) {
    for (let j = i + 1; j < teamIds.length; j++) {
      matches.push({
        id: `g${groupIndex}-m${matchIndex}`,
        roundIndex: 0,
        matchIndex,
        slotA: { teamId: teamIds[i] },
        slotB: { teamId: teamIds[j] },
        winnerId: null,
      })
      matchIndex++
    }
  }
  return matches
}

export function setGroupMatchWinner(
  groups: CupGroup[],
  matchId: string,
  winnerId: string | null,
): CupGroup[] {
  return groups.map((group) => ({
    ...group,
    matches: group.matches.map((m) =>
      m.id === matchId ? { ...m, winnerId } : m,
    ),
  }))
}

export function computeGroupStandings(
  group: CupGroup,
  teamsById: Map<string, Team>,
): GroupStandingRow[] {
  const rows = new Map<string, GroupStandingRow>()
  for (const teamId of group.teamIds) {
    rows.set(teamId, {
      teamId,
      played: 0,
      wins: 0,
      losses: 0,
      points: 0,
    })
  }

  for (const match of group.matches) {
    const a = match.slotA.teamId
    const b = match.slotB.teamId
    if (!a || !b || !match.winnerId) continue

    const winner = rows.get(match.winnerId)
    const loserId = match.winnerId === a ? b : a
    const loser = rows.get(loserId)
    if (!winner || !loser) continue

    winner.played += 1
    winner.wins += 1
    winner.points += 3
    loser.played += 1
    loser.losses += 1
  }

  return [...rows.values()].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    if (b.wins !== a.wins) return b.wins - a.wins
    const nameA = teamsById.get(a.teamId)?.name ?? a.teamId
    const nameB = teamsById.get(b.teamId)?.name ?? b.teamId
    return nameA.localeCompare(nameB)
  })
}

export function allGroupMatchesComplete(groups: CupGroup[]): boolean {
  return groups.every((g) => g.matches.every((m) => m.winnerId != null))
}

/**
 * World Cup–style knockout seeding from group standings:
 * A1 vs B2, B1 vs A2, C1 vs D2, D1 vs C2, …
 */
export function buildKnockoutSeedOrder(
  groups: CupGroup[],
  teamsById: Map<string, Team>,
): Team[] {
  const ordered: Team[] = []

  for (let i = 0; i < groups.length; i += 2) {
    const groupA = groups[i]
    const groupB = groups[i + 1]
    const standingsA = computeGroupStandings(groupA, teamsById)
    const firstA = teamsById.get(standingsA[0].teamId)
    const secondA = teamsById.get(standingsA[1].teamId)

    if (!groupB) {
      if (firstA) ordered.push(firstA)
      if (secondA) ordered.push(secondA)
      continue
    }

    const standingsB = computeGroupStandings(groupB, teamsById)
    const firstB = teamsById.get(standingsB[0].teamId)
    const secondB = teamsById.get(standingsB[1].teamId)

    // A1 vs B2, B1 vs A2 — consecutive pairs in bracket slots
    if (firstA) ordered.push(firstA)
    if (secondB) ordered.push(secondB)
    if (firstB) ordered.push(firstB)
    if (secondA) ordered.push(secondA)
  }

  return ordered
}

export function createGroupStageTournament(
  name: string,
  teams: Team[],
): CupTournament {
  const groups = drawGroups(teams)
  const qualifierCount = groups.length * 2
  return {
    id: createId('cup'),
    type: 'cup',
    name: name.trim() || 'Untitled Cup',
    teams,
    matches: [],
    bracketSize: nextPowerOfTwo(qualifierCount),
    createdAt: new Date().toISOString(),
    format: 'groups',
    stage: 'groups',
    potCount: potCountForTeams(teams.length),
    groups,
  }
}

export function advanceToKnockout(tournament: CupTournament): CupTournament {
  if (!tournament.groups?.length) {
    throw new Error('No groups to advance from')
  }
  if (!allGroupMatchesComplete(tournament.groups)) {
    throw new Error('Finish every group match before the knockout stage')
  }

  const teamsById = new Map(tournament.teams.map((t) => [t.id, t]))
  const ordered = buildKnockoutSeedOrder(tournament.groups, teamsById)
  const bracketSize = nextPowerOfTwo(ordered.length)

  return {
    ...tournament,
    stage: 'knockout',
    bracketSize,
    matches: buildCupBracket(ordered),
  }
}
