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
    means: 'Ultra, then improved again. It has no end.',
    next: 'Say what should get better on this block. Your agent shows it before and after.',
    worth: 1,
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

/** Ultra is the last level one can finish. After it a block is polished, as often as somebody finds something to improve. */
export const FINISHED = 4
export const STEPS = [1, 2, 3, 4] as const
/** What one accepted pass earns its author, as a share of the block's points at Ultra. The builders keep all of theirs. */
export const POLISH = 0.1
export const goalOf = (l: MapLevel) => Math.min(5, l + 1) as Level
export const buildLabel = (level: MapLevel) => ['Build', 'Upgrade', 'Upgrade', 'Upgrade', 'Polish', 'Polish again'][level]
/** "High", or "Polished ×3" after three passes. */
export const levelName = (level: MapLevel, passes = 0) => LEVELS[level].name + (level === 5 && passes ? ` ×${passes}` : '')
/** What comes next: "Ultra", "Polished ×1", "Polished ×4". */
export const nextName = (level: MapLevel, passes = 0) => levelName(goalOf(level), level === 5 ? passes + 1 : 1)
/** Which block to polish first: one with known problems, then the one that has waited longest. Never polished counts as longest. */
export type Polish = { /** Problems somebody has recorded or reported. */ open: number; /** The day of the last pass. */ last?: string }
export const polishOrder = (a: Polish, b: Polish) => +!a.open - +!b.open || (a.last ?? '').localeCompare(b.last ?? '')
/** One point is one square metre at Ultra detail. Houses count whole, open ground a quarter: it is less work, but parks are worth something too. */
export const pointsArea = (footprint: number, block = 250 * 250) => {
  const built = Math.min(block, footprint)
  return Math.round(built + (block - built) / 4)
}
export const pointsOf = (b: { area: number; level: Level }) => b.area * LEVELS[b.level].worth
export const gainOf = (b: { area: number; level: Level }) =>
  b.area * (b.level >= FINISHED ? POLISH : LEVELS[goalOf(b.level)].worth - LEVELS[b.level].worth)

type Scored = { area: number; level: Level; by?: string[]; polished?: { by: string }[] }
export type Score = {
  name: string
  points: number
  blocks: number
  /** Rounds of polishing, also on blocks of others. */ passes: number
  levels: Partial<Record<Level, number>>
}
/** Everyone's points. Builders of the same block share them equally, because the files do not say who did how much.
 *  Whoever polishes earns on top of that and takes nothing from the builders. */
export function scores(blocks: Scored[]): Score[] {
  const m = new Map<string, Score>(),
    earn = (name: string, level: Level, points: number) => {
      const s = m.get(name) ?? { name, points: 0, blocks: 0, passes: 0, levels: {} }
      s.points += points
      s.levels[level] = (s.levels[level] ?? 0) + points
      m.set(name, s)
      return s
    }
  for (const b of blocks) {
    for (const name of b.by ?? []) earn(name, Math.min(b.level, FINISHED) as Level, pointsOf(b) / b.by!.length).blocks++
    // A block that has fallen below Ultra keeps its history, but it earns nothing until it is put right.
    if (b.level === 5) for (const p of b.polished ?? []) earn(p.by, 5, b.area * POLISH).passes++
  }
  return [...m.values()].sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
}

/** Rank a block using the same points as the leaderboard. Even when a grade drops,
 * past polishers keep their credit on the map, with no points for suspended passes. */
export function contributors(b: Scored) {
  const names = new Map<string, string>()
  const login = (name: string) => {
    const key = name.toLowerCase()
    if (!names.has(key)) names.set(key, name)
    return names.get(key)!
  }
  const by = [...new Set(b.by?.map(login))]
  const polished = b.polished?.map(p => ({ by: login(p.by) }))
  const points = new Map(scores([{ ...b, by, polished }]).map(s => [s.name, s.points]))
  return [...names.values()]
    .map(name => ({ name, points: points.get(name) ?? 0 }))
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
}
