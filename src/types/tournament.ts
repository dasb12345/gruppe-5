export type TournamentTypeId = 'cup' | 'league' | 'swiss' | 'round-robin'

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

export interface CupTournament {
  id: string
  type: 'cup'
  name: string
  teams: Team[]
  matches: Match[]
  bracketSize: number
  createdAt: string
}

export type Tournament = CupTournament
