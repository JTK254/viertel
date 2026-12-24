// How real a block is, in five steps, and what that is worth. The board (tools/board.ts), the start page and the map all count with this.
export const COLOUR = {
  none: '#e6e9dc',
  raw: '#f1ded4',
  draft: '#e2a48f',
  hd: '#c4604a',
  fullhd: '#9c3f2b',
  ultrahd: '#5a1f14',
  survey: '#1a6d9c',
  ink: '#1d1f20',
}

export type Level = 1 | 2 | 3 | 4 | 5
/** The first two say plainly that work is missing; from HD on they are named like picture qualities, because everybody knows that order. They say how real a block is, not how the game draws it. */
export const LEVELS: Record<
  Level,
  { key: 'raw' | 'draft' | 'hd' | 'fullhd' | 'ultrahd'; name: string; means: string; next: string; worth: number }
> = {
  1: { key: 'raw', name: 'Raw', means: 'Grown from survey data. Nobody has looked yet.', next: '', worth: 0 },
  2: {
    key: 'draft',
    name: 'Draft',
    means: 'Someone has started. Notes say what is missing.',
    next: 'Start it and note what is missing.',
    worth: 0.25,
  },
  3: {
    key: 'hd',
    name: 'HD',
    means: 'Every visible house and surface is done.',
    next: 'Give the houses and the ground their real look.',
    worth: 0.5,
  },
  4: {
    key: 'fullhd',
    name: 'Full HD',
    means: 'Put beside real photos from two spots.',
    next: 'Put the game beside a real photo from two spots and fix what differs most.',
    worth: 1,
  },
  5: {
    key: 'ultrahd',
    name: 'Ultra HD',
    means: 'Someone else checked it. No open problems.',
    next: 'Clear the open problems. Then someone who did not build here walks through and finds no new one.',
    worth: 1.5,
  },
}
export const ALL = [1, 2, 3, 4, 5] as const
/** What the next one should aim for: raw ground or a draft goes straight to HD. */
export const goalOf = (l: Level) => (l < 3 ? 3 : Math.min(5, l + 1)) as Level
/** One point is one square metre at full quality. Houses count whole, open ground a quarter: it is less work, but parks are worth something too. */
export const pointsArea = (footprint: number, block = 250 * 250) => {
  const built = Math.min(block, footprint)
  return Math.round(built + (block - built) / 4)
}
export const pointsOf = (b: { area: number; level: Level }) => b.area * LEVELS[b.level].worth
export const gainOf = (b: { area: number; level: Level }) => b.area * (LEVELS[goalOf(b.level)].worth - LEVELS[b.level].worth)

type Scored = { area: number; level: Level; by?: string[] }
export type Score = { name: string; points: number; blocks: number; levels: Partial<Record<Level, number>> }
/** Everyone's points. Builders of the same block share them equally, because the files do not say who did how much. */
export function scores(blocks: Scored[]): Score[] {
  const m = new Map<string, Score>()
  for (const b of blocks)
    for (const name of b.by ?? []) {
      const s = m.get(name) ?? { name, points: 0, blocks: 0, levels: {} },
        p = pointsOf(b) / b.by!.length
      s.points += p
      s.blocks++
      s.levels[b.level] = (s.levels[b.level] ?? 0) + p
      m.set(name, s)
    }
  return [...m.values()].sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
}
