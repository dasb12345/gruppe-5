import type { TournamentTypeDefinition } from '@/types/tournament'

/**
 * Central registry of tournament formats.
 * Add a new entry here (and a route) to extend the app.
 */
export const TOURNAMENT_TYPES: TournamentTypeDefinition[] = [
  {
    id: 'cup',
    name: 'Cup',
    shortName: 'Cup',
    description:
      'Single-elimination bracket. One loss and you are out — chase the trophy.',
    tagline: 'Knockout glory',
    available: true,
    accent: '#3DDC97',
    path: '/tournaments/cup',
  },
  {
    id: 'league',
    name: 'League',
    shortName: 'League',
    description:
      'Season-long standings with home and away fixtures. Points decide the champion.',
    tagline: 'Season climb',
    available: false,
    accent: '#F0A202',
    path: '/tournaments/league',
  },
  {
    id: 'swiss',
    name: 'Swiss Stage',
    shortName: 'Swiss',
    description:
      'Paired by record each round. Fair seeding without a full round-robin grind.',
    tagline: 'Balanced pairing',
    available: false,
    accent: '#4CC9F0',
    path: '/tournaments/swiss',
  },
  {
    id: 'round-robin',
    name: 'Everyone Against Everyone',
    shortName: 'Round Robin',
    description:
      'Every team faces every other team. Pure consistency wins the table.',
    tagline: 'Total rivalry',
    available: false,
    accent: '#FF6B6B',
    path: '/tournaments/round-robin',
  },
]

export function getTournamentType(id: string): TournamentTypeDefinition | undefined {
  return TOURNAMENT_TYPES.find((t) => t.id === id)
}
