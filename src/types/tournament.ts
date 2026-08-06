export type TournamentTypeId = 'cup' | 'league' | 'swiss' | 'round-robin'

export type CupFormat = 'knockout' | 'groups'

export type CupStage = 'groups' | 'knockout'

export interface TournamentTypeDefinition {
  id: TournamentTypeId
  name: string
  shortName: string
  description: string
  tagline: string
  available: boolean
  accent: string
  path: string
}

export interface Team {
  id: string
  name: string
  color: string
  seed: number
  /** Seeding pot for group-stage draw (1 = strongest pot). */
  pot?: number
}

export interface MatchSlot {
  teamId: string | null
  /** Bye placeholder when bracket size exceeds team count */
  isBye?: boolean
}

export interface Match {
  id: string
  roundIndex: number
  matchIndex: number
  slotA: MatchSlot
  slotB: MatchSlot
  winnerId: string | null
}

export interface GroupStandingRow {
  teamId: string
  played: number
  wins: number
  losses: number
  points: number
}

export interface CupGroup {
  id: string
  name: string
  teamIds: string[]
  matches: Match[]
}

export interface CupTournament {
  id: string
  type: 'cup'
  name: string
  teams: Team[]
  matches: Match[]
  bracketSize: number
  createdAt: string
  format: CupFormat
  stage: CupStage
  potCount?: number
  groups?: CupGroup[]
}
