// What the website knows about a city: its districts, the state of every block, and all open tasks.
import fs from 'node:fs'
import { hasGroundView, uncompared } from '../kit/compared.ts'
import type { Pass, Problem, Recipe, Survey } from '../kit/types.ts'
import { blockOrigin } from '../pipeline/geo.ts'
import { pointsArea, type Level } from '../site/levels.ts'
import { SLUG } from './github.ts'
import { KINDS, openTasks, TOKENS, type Task } from './tasks.ts'
import { cities, districtsOf, earlierOf, indexOf, recipeOf, ROOT, surveyOf, type City, type Districts } from './world.ts'

export type Board = {
  repo: string
  city: string
  name: string
  land: string
  seed: [number, number]
  surveyed: string[]
  blocks: Record<
    string,
    {
      stage: string
      level: Level
      /** Square metres that count for points. */ area: number
      title?: string
      by?: string[]
      /** The models that did the work. */ agents?: string[]
      about?: string
      problems?: Problem[]
      /** Rounds of polishing, oldest first. */ polished?: Pass[]
      card?: boolean
    }
  >
  tasks: Omit<Task, 'city' | 'far'>[]
  kinds: typeof KINDS
  tokens: typeof TOKENS
} & Districts
/** How real a block is. Worked out from its files, so nobody has to keep a list and nobody can simply claim a level. */
export function levelOf(r: Pick<Recipe, 'stage' | 'compared' | 'polished'> | undefined): Level {
  if (!r || r.stage === 'raw') return 1
  if (r.stage === 'draft') return hasGroundView(r.compared) ? 3 : 2
  if (uncompared(r)) return 3
  return r.polished?.length ? 5 : 4 // a new problem does not undo a pass: it is what the next one is for
}
const ringArea = (p: number[]) => {
  let a = 0
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length
    a += p[i] * p[j + 1] - p[j] * p[i + 1]
  }
  return Math.abs(a) / 2e4
}
export const footprintOf = (s: Survey) => s.buildings.reduce((a, b) => a + ringArea(b.foot[0]), 0)
export function boardOf(c: City): Board {
  const { blocks } = indexOf(c),
    earlier = earlierOf(c.path),
    d = districtsOf(c.path) ?? { source: '', districts: [], tiles: {} }
  return {
    repo: SLUG,
    city: c.path,
    name: c.name,
    land: c.state,
    seed: c.seed,
    surveyed: c.tiles,
    blocks: Object.fromEntries(
      Object.entries(blocks).map(([id, b]) => {
        const r = recipeOf(c.path, id),
          problems = r?.problems ?? earlier[id]?.problems ?? [],
          agents = r?.agents ?? earlier[id]?.agents
        return [
          id,
          {
            ...b,
            level: levelOf(r),
            area: pointsArea(footprintOf(surveyOf(c.path, id))),
            ...(r?.about ? { about: r.about } : {}),
            ...(agents?.length ? { agents } : {}),
            ...(problems.length ? { problems } : {}),
            ...(r?.polished?.length ? { polished: r.polished } : {}),
            ...(fs.existsSync(`${ROOT}/world/${c.path}/${id}/postcard.webp`) ? { card: true } : {}),
          },
        ]
      }),
    ),
    tasks: openTasks()
      .filter(t => !t.city || t.city === c.path)
      .map(({ key, kind, size, title, text, block, polish }) => ({ key, kind, size, title, text, block, polish })),
    kinds: KINDS,
    tokens: TOKENS,
    ...d,
  }
}
/** Everyone who has built something, with what they built. */
export type Builder = { name: string; blocks: string[]; landmarks: number; passes: number }
export function buildersOf(): Builder[] {
  const m = new Map<string, Builder>(),
    of = (name: string) => m.get(name) ?? { name, blocks: [], landmarks: 0, passes: 0 }
  for (const c of cities())
    for (const [id, b] of Object.entries(indexOf(c).blocks)) {
      for (const name of b.by ?? []) {
        const e = of(name)
        e.blocks.push(b.title ?? id)
        const dir = `${ROOT}/world/${c.path}/${id}/landmarks`
        if (b.by![0] === name && fs.existsSync(dir)) e.landmarks += fs.readdirSync(dir).filter(f => f.endsWith('.ts')).length
        m.set(name, e)
      }
      for (const { by } of recipeOf(c.path, id)?.polished ?? []) {
        const e = of(by)
        e.passes++
        m.set(by, e)
      }
    }
  return [...m.values()].sort((a, b) => b.blocks.length - a.blocks.length)
}

/** The houses of all surveyed blocks for the small model on the start page, back to front: [level, height, roof, wall, x, y, x, y, …].
 *  Lengths in decimetres from the south-west corner of the surveyed square, colours as in the recipe, 0 where nobody has chosen one. */
export type Model = { origin: [number, number]; km: number; houses: [number, number, string | 0, string | 0, ...number[]][] }
export function modelOf(c: City): Model {
  const T = c.tiles.map(t => t.split('_').map(Number)),
    E = Math.min(...T.map(t => t[0])),
    N = Math.min(...T.map(t => t[1])),
    km = Math.max(...T.map(t => Math.max(t[0] - E, t[1] - N))) + 1,
    houses: Model['houses'] = [],
    tint = (v: unknown): string | 0 => (v as { tint?: string } | undefined)?.tint || 0
  for (const id of Object.keys(indexOf(c).blocks)) {
    const s = surveyOf(c.path, id),
      r = recipeOf(c.path, id),
      level = levelOf(r),
      [e, n] = blockOrigin(id),
      hide = new Set(r?.hide)
    for (const b of s.buildings) {
      const f = b.foot[0]
      if (b.h < 180 || ringArea(f) < 6 || hide.has(b.id)) continue
      const look = r?.buildings?.[b.id] ?? (b.parent ? r?.buildings?.[b.parent] : undefined)
      houses.push([
        level,
        Math.round(b.h / 10),
        tint(look?.roof) || (b.rt === 1000 ? 'flat' : 0),
        tint(look?.wall),
        ...f.map((v, i) => Math.round(v / 10) + (i % 2 ? n - N * 1000 : e - E * 1000) * 10),
      ])
    }
  }
  const south = (h: number[]) => h.reduce((a, v, i) => (i > 4 && i % 2 ? Math.min(a, v) : a), Infinity)
  const order = new Map(houses.map(h => [h, south(h as unknown as number[])]))
  return { origin: [E * 1000, N * 1000], km, houses: houses.sort((a, b) => order.get(b)! - order.get(a)!) }
}
