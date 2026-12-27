// Reads the world folder: which cities and blocks exist, and the bundle the game downloads for each.
import fs from 'node:fs'
import path from 'node:path'
import { hasGroundView, uncompared } from '../kit/compared.ts'
import type { Level } from '../site/levels.ts'
import type { Problem, Recipe, Survey } from '../kit/types.ts'
export const ROOT = path.resolve(import.meta.dirname, '..')
/** Prints the comment at the top of a tool when it is started with --help, or whenever `now` is set. */
export function help(file: string, now = false) {
  if (!now && !process.argv.slice(2).some(a => /^(-h|--help|help)$/.test(a))) return
  const l = fs.readFileSync(file, 'utf8').split('\n')
  console.log(
    l
      .slice(
        0,
        l.findIndex(q => !q.startsWith('//')),
      )
      .map(q => q.slice(3))
      .join('\n'),
  )
  process.exit(now ? 1 : 0)
}
export type City = {
  path: string
  id: string
  name: string
  state: string
  seed: [number, number]
  spawn: { at: [number, number]; bearing: number }
  /** Surveyed square kilometres, read from the folders. */ tiles: string[]
  /** The city's tree register: GeoJSON in WGS 84 with the genus in this property. */ trees?: { url: string; genus: string }
  /** The city's districts: GeoJSON in WGS 84, and the properties that hold a district's name and the borough it belongs to. */ districts?: {
    url: string
    name: string
    group: string
    source: string
  }
}
/** Every block of a city: `tiles` has 16 letters per square kilometre (a1 a2 a3 a4 b1 …), each the key of a district or "." outside the city. */
export type Districts = {
  source: string
  districts: { key: string; name: string; group: string; blocks: number; rings: [number, number][][] }[]
  tiles: Record<string, string>
}
export const cities = (): City[] =>
  fs
    .readdirSync(`${ROOT}/world`, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .flatMap(l =>
      fs
        .readdirSync(`${ROOT}/world/${l.name}`)
        .filter(c => fs.existsSync(`${ROOT}/world/${l.name}/${c}/city.json`))
        .map(c => ({
          ...JSON.parse(fs.readFileSync(`${ROOT}/world/${l.name}/${c}/city.json`, 'utf8')),
          path: `${l.name}/${c}`,
          tiles: [...new Set(blockDirs(`${l.name}/${c}`).map(b => b.split('_').slice(0, 2).join('_')))],
        })),
    )
export const BLOCK_ID = /^\d+_\d+_[a-d][1-4]$/
export const blockDirs = (city: string) =>
  fs
    .readdirSync(`${ROOT}/world/${city}`)
    .filter(b => BLOCK_ID.test(b) && fs.existsSync(`${ROOT}/world/${city}/${b}/survey.json`))
    .sort()
const read = <T>(f: string): T | undefined => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : undefined)
export const surveyOf = (city: string, b: string) => read<Survey>(`${ROOT}/world/${city}/${b}/survey.json`)!
export const recipeOf = (city: string, b: string) => {
  try {
    return read<Recipe>(`${ROOT}/world/${city}/${b}/recipe.json`)
  } catch (e) {
    throw new Error(`world/${city}/${b}/recipe.json is not valid JSON: ${(e as Error).message}`)
  }
}
/** How real a block is. Worked out from its files, so nobody has to keep a list and nobody can simply claim a level. */
export function levelOf(r: Pick<Recipe, 'stage' | 'compared' | 'polished'> | undefined): Level {
  if (!r || r.stage === 'raw') return 1
  if (r.stage === 'draft') return hasGroundView(r.compared) ? 3 : 2
  if (uncompared(r)) return 3
  return r.polished?.length ? 5 : 4 // a new problem does not undo a pass: it is what the next one is for
}
/** Unbuilt squares sharing an edge with a playable tile, for the task list and play map. */
export function surveySquares(city: City) {
  const d = districtsOf(city.path)
  if (!d) return []
  const built = new Set(city.tiles)
  return Object.entries(d.tiles).flatMap(([id, keys]) => {
    if (built.has(id)) return []
    const [e, n] = id.split('_').map(Number)
    if (![`${e - 1}_${n}`, `${e + 1}_${n}`, `${e}_${n - 1}`, `${e}_${n + 1}`].some(t => built.has(t))) return []
    const blocks = [...keys].filter(k => k !== '.')
    if (!blocks.length) return []
    const counts = new Map<string, number>()
    for (const k of blocks) {
      const name = d.districts.find(a => a.key === k)!.name
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
    const names = [...counts.keys()]
    const main = names.reduce((a, b) => (counts.get(a)! >= counts.get(b)! ? a : b))
    return [{ id, e, n, names, main, count: blocks.length }]
  })
}
export function indexOf(city: City) {
  const blocks: Record<string, { stage: string; level: Level; title?: string; by?: string[]; agents?: string[] }> = {}
  const earlier = earlierOf(city.path)
  for (const b of blockDirs(city.path)) {
    const r = recipeOf(city.path, b)
    blocks[b] = { stage: r?.stage ?? 'raw', level: levelOf(r), title: r?.title, by: r?.by, agents: r?.agents ?? earlier[b]?.agents }
  }
  const surveys = Object.fromEntries(surveySquares(city).map(t => [t.id, t.main]))
  return { id: city.id, name: city.name, seed: city.seed, spawn: city.spawn, tiles: city.tiles, blocks, surveys }
}
export const districtsOf = (city: string) => read<Districts>(`${ROOT}/world/${city}/districts.json`)
/** What is known about blocks from before recipes had the fields `agents` and `problems`. As soon as a recipe has the field itself, that one counts. */
export const earlierOf = (city: string) =>
  read<Record<string, { agents?: string[]; problems?: Problem[] }>>(`${ROOT}/world/${city}/earlier.json`) ?? {}
export const bundleOf = (city: string, b: string) => JSON.stringify({ survey: surveyOf(city, b), recipe: recipeOf(city, b) })
