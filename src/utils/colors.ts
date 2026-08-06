/** Curated palette — vivid enough to spot in a dense bracket */
export const TEAM_COLOR_PALETTE = [
  '#3DDC97',
  '#F0A202',
  '#4CC9F0',
  '#FF6B6B',
  '#C77DFF',
  '#FFE66D',
  '#06D6A0',
  '#EF476F',
  '#118AB2',
  '#FF9F1C',
  '#7BDFF2',
  '#F72585',
  '#80ED99',
  '#FFD166',
  '#90E0EF',
  '#E63946',
  '#2A9D8F',
  '#E9C46A',
  '#F4A261',
  '#A8DADC',
  '#457B9D',
  '#E76F51',
  '#B5E48C',
  '#9B5DE5',
  '#00BBF9',
  '#FEE440',
  '#F15BB5',
  '#00F5D4',
  '#FF7F51',
  '#70E000',
  '#48CAE4',
  '#FF85A1',
] as const

export function colorForSeed(seed: number): string {
  return TEAM_COLOR_PALETTE[(seed - 1) % TEAM_COLOR_PALETTE.length]
}

export function isLightColor(hex: string): boolean {
  const cleaned = hex.replace('#', '')
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.65
}
