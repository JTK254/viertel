// What the website and the map page know about a city: its districts, the state of every block, and all open tasks.
import fs from 'node:fs'
import { SLUG } from './github.ts'
import { KINDS, openTasks, TOKENS, type Task } from './tasks.ts'
import { cities, districtsOf, indexOf, ROOT, type City, type Districts } from './world.ts'

export type Board = {
  repo: string
  city: string
  name: string
  land: string
  seed: [number, number]
  surveyed: string[]
  blocks: Record<string, { stage: string; title?: string; by?: string[]; about?: string; card?: boolean }>
  tasks: Omit<Task, 'city' | 'far'>[]
  kinds: typeof KINDS
  tokens: typeof TOKENS
} & Districts
export function boardOf(c: City): Board {
  const { blocks } = indexOf(c),
    d = districtsOf(c.path) ?? { source: '', districts: [], tiles: {} }
  return {
    repo: SLUG,
    city: c.path,
    name: c.name,
    land: c.state,
    seed: c.seed,
    surveyed: c.tiles,
    blocks: Object.fromEntries(
      Object.entries(blocks).map(([id, b]) => [
        id,
        { ...b, ...(fs.existsSync(`${ROOT}/world/${c.path}/${id}/postcard.webp`) ? { card: true } : {}) },
      ]),
    ),
    tasks: openTasks()
      .filter(t => !t.city || t.city === c.path)
      .map(({ key, kind, size, title, text, block }) => ({ key, kind, size, title, text, block })),
    kinds: KINDS,
    tokens: TOKENS,
    ...d,
  }
}
/** Everyone who has built something, with what they built. */
export function buildersOf(): { name: string; blocks: string[]; landmarks: number }[] {
  const m = new Map<string, { name: string; blocks: string[]; landmarks: number }>()
  for (const c of cities())
    for (const [id, b] of Object.entries(indexOf(c).blocks))
      for (const name of b.by ?? []) {
        const e = m.get(name) ?? { name, blocks: [], landmarks: 0 }
        e.blocks.push(b.title ?? id)
        const dir = `${ROOT}/world/${c.path}/${id}/landmarks`
        if (b.by![0] === name && fs.existsSync(dir)) e.landmarks += fs.readdirSync(dir).filter(f => f.endsWith('.ts')).length
        m.set(name, e)
      }
  return [...m.values()].sort((a, b) => b.blocks.length - a.blocks.length)
}
