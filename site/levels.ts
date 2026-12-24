// A missing survey is level zero. Only playable blocks have an area and earn detail points.
export const COLOUR = {
  unbuilt: '#e2e4e5',
  low: '#f1ded4',
  medium: '#e2a48f',
  high: '#c4604a',
  ultra: '#9c3f2b',
  polished: '#5a1f14',
  survey: '#1a6d9c',
  ink: '#1d1f20',
}

export const ALL = [1, 2, 3, 4, 5] as const
export const MAP_LEVELS = [0, ...ALL] as const
export type Level = (typeof ALL)[number]
export type MapLevel = (typeof MAP_LEVELS)[number]
export const LEVELS = {
  0: {
    key: 'unbuilt',
    name: 'Unbuilt',
    means: 'Outside the playable area.',
    next: '',
    worth: 0,
  },
  1: {
    key: 'low',
    name: 'Low',
    means: 'Playable from survey data.',
    next: 'Survey one square kilometre to open 16 playable blocks.',
    worth: 0,
  },
  2: {
    key: 'medium',
    name: 'Medium',
    means: 'Local colours, roofs and ground.',
    next: 'Match the main buildings, roofs and ground to the neighbourhood. Note what still needs work.',
    worth: 0.25,
  },
  3: {
    key: 'high',
    name: 'High',
    means: 'Distinct façades and street details.',
    next: 'Refine windows, doors, trees and street furniture. Record a comparison with a ground-level photo.',
    worth: 0.5,
  },
  4: {
    key: 'ultra',
    name: 'Ultra',
    means: 'Matched to photos from two spots.',
    next: 'Compare two views with real photos. Fix the biggest differences and record both comparisons.',
    worth: 1,
  },
  5: {
    key: 'polished',
    name: 'Polished',
    means: 'Independently checked. No open issues.',
    next: 'Resolve the remaining problems, then ask someone who did not build here to check the block on foot.',
    worth: 1.5,
  },
} as const

/** Count the city's grid once. A dot marks land outside the boundary, even in a surveyed tile. */
export function progressOf(tiles: Record<string, string>, blocks: Record<string, { level: Level }>) {
  const counts = [0, 0, 0, 0, 0, 0]
  for (const [tile, mask] of Object.entries(tiles))
    for (let i = 0; i < mask.length; i++) {
      if (mask[i] === '.') continue
      const id = `${tile}_${'abcd'[i >> 2]}${(i & 3) + 1}`
      counts[blocks[id]?.level ?? 0]++
    }
  const total = counts.reduce((a, b) => a + b, 0),
    playable = total - counts[0]
  return { counts, total, playable, detailed: playable - counts[1] }
}

export const goalOf = (l: MapLevel) => Math.min(5, l + 1) as Level
export const buildLabel = (level: MapLevel) => (level === 0 ? 'Build' : 'Upgrade')
/** One point is one square metre at Ultra detail. Houses count whole, open ground a quarter: it is less work, but parks are worth something too. */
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
