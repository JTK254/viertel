// Reads the world folder: which cities and blocks exist, and the bundle the game downloads for each.
import fs from 'node:fs'
import path from 'node:path'
import type { Recipe, Survey } from '../kit/types.ts'
export const ROOT = path.resolve(import.meta.dirname, '..')
export type City = { path: string; id: string; name: string; land: string; seed: [number, number]; spawn: { at: [number, number]; bearing: number }; tiles: string[]; osm: string; trees?: string }
export const cities = (): City[] => fs.readdirSync(`${ROOT}/world`, { withFileTypes: true }).filter(d => d.isDirectory()).flatMap(l => fs.readdirSync(`${ROOT}/world/${l.name}`).filter(c => fs.existsSync(`${ROOT}/world/${l.name}/${c}/city.json`)).map(c => ({ ...JSON.parse(fs.readFileSync(`${ROOT}/world/${l.name}/${c}/city.json`, 'utf8')), path: `${l.name}/${c}` })))
export const BLOCK_ID = /^\d+_\d+_[a-d][1-4]$/
export const blockDirs = (city: string) => fs.readdirSync(`${ROOT}/world/${city}`).filter(b => BLOCK_ID.test(b) && fs.existsSync(`${ROOT}/world/${city}/${b}/survey.json`)).sort()
const read = <T>(f: string): T | undefined => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : undefined
export const surveyOf = (city: string, b: string) => read<Survey>(`${ROOT}/world/${city}/${b}/survey.json`)!
export const recipeOf = (city: string, b: string) => { try { return read<Recipe>(`${ROOT}/world/${city}/${b}/recipe.json`) } catch (e) { throw new Error(`world/${city}/${b}/recipe.json is not valid JSON: ${(e as Error).message}`) } }
export function indexOf(city: City) {
  const blocks: Record<string, { stage: string; title?: string; by?: string[] }> = {}
  for (const b of blockDirs(city.path)) { const r = recipeOf(city.path, b); blocks[b] = r ? { stage: r.stage, title: r.title, by: r.by } : { stage: 'raw' } }
  return { id: city.id, name: city.name, seed: city.seed, spawn: city.spawn, tiles: city.tiles, blocks }
}
export const bundleOf = (city: string, b: string) => JSON.stringify({ survey: surveyOf(city, b), recipe: recipeOf(city, b) })
