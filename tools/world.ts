// Reads the world folder: which cities and blocks exist, and the bundle the game downloads for each.
import fs from 'node:fs'
import path from 'node:path'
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
export function indexOf(city: City) {
  const blocks: Record<string, { stage: string; title?: string; by?: string[] }> = {}
  for (const b of blockDirs(city.path)) {
    const r = recipeOf(city.path, b)
    blocks[b] = r ? { stage: r.stage, title: r.title, by: r.by } : { stage: 'raw' }
  }
  return { id: city.id, name: city.name, seed: city.seed, spawn: city.spawn, tiles: city.tiles, blocks }
}
export const districtsOf = (city: string) => read<Districts>(`${ROOT}/world/${city}/districts.json`)
/** What is known about blocks from before recipes had the fields `agents` and `problems`. As soon as a recipe has the field itself, that one counts. */
export const earlierOf = (city: string) =>
  read<Record<string, { agents?: string[]; problems?: Problem[] }>>(`${ROOT}/world/${city}/earlier.json`) ?? {}
export const bundleOf = (city: string, b: string) => JSON.stringify({ survey: surveyOf(city, b), recipe: recipeOf(city, b) })
