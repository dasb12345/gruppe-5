const ADJECTIVES = [
  'Iron',
  'Golden',
  'Midnight',
  'Thunder',
  'Ember',
  'Silver',
  'Shadow',
  'Crystal',
  'Neon',
  'Wild',
  'Royal',
  'Storm',
  'Cosmic',
  'Frozen',
  'Blazing',
  'Velvet',
]

const NOUNS = [
  'Cup',
  'Clash',
  'Crown',
  'Arena',
  'Open',
  'Showdown',
  'Invitational',
  'Classic',
  'Rumble',
  'Gauntlet',
  'Championship',
  'Derby',
  'Series',
  'Finals',
  'League',
]

const SUFFIXES = ['Cup', 'Trophy', 'Challenge', 'Bowl', 'Title']

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)]!
}

/** Builds a random tournament name suggestion. */
export function suggestTournamentName(previous?: string): string {
  for (let i = 0; i < 12; i++) {
    const pattern = Math.floor(Math.random() * 3)
    let name: string
    if (pattern === 0) {
      name = `${pick(ADJECTIVES)} ${pick(NOUNS)}`
    } else if (pattern === 1) {
      name = `The ${pick(ADJECTIVES)} ${pick(SUFFIXES)}`
    } else {
      name = `${pick(ADJECTIVES)} ${pick(ADJECTIVES)} ${pick(SUFFIXES)}`
    }
    if (name !== previous) return name
  }
  return `${pick(ADJECTIVES)} ${pick(NOUNS)}`
}
