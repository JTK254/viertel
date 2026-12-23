// Draws the map pictures used by the game, the minimap and the website: one square kilometre per file, straight from the surveys.
//   node tools/maps.ts                draws every tile into .data/maps
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import type { Survey } from '../kit/types.ts'
import { blockDirs, cities, recipeOf, ROOT, surveyOf } from './world.ts'

export const MAP_PX = 1600
/** Printed like an official map sheet: white roads with a grey casing, green ground, blue water, public buildings in red. */
const FILL: Record<string, string> = {
  asphalt: '#ffffff',
  concrete: '#eceae5',
  paving: '#f1eee7',
  'paving-red': '#eadcd2',
  sett: '#ebe7df',
  gravel: '#efe8d6',
  compacted: '#efe6cf',
  dirt: '#e6d9bf',
  grass: '#d3e6bd',
  'grass-paver': '#dfe6cd',
  wood: '#dccbb0',
  metal: '#d9dadb',
  sand: '#f3e8c4',
  tartan: '#e3b39d',
  water: '#9fd0ea',
  forest: '#b5d39c',
  scrub: '#c4dbab',
  soil: '#dccfb8',
  steps: '#d9d6cf',
}
const origin = (id: string) => {
  const m = /^(\d+)_(\d+)_([a-d])([1-4])$/.exec(id)!
  return [+m[1] * 1000 + 'abcd'.indexOf(m[3]) * 250, +m[2] * 1000 + (+m[4] - 1) * 250] as const
}

export function mapSvg(city: string, tile: string): string {
  const [E, N] = tile.split('_').map(v => +v * 1000),
    S = MAP_PX / 1000
  let ground = '',
    casing = '',
    roads = '',
    build = '',
    trees = '',
    water = ''
  for (const id of blockDirs(city)) {
    const [e, n] = origin(id)
    if (e < E - 1 || e >= E + 1000 || n < N - 1 || n >= N + 1000) continue
    const s = surveyOf(city, id),
      r = recipeOf(city, id),
      hide = new Set(r?.hide)
    const P = (p: number[], close = true) => {
      let d = 'M'
      for (let i = 0; i < p.length; i += 2)
        d += `${((e + p[i] / 100 - E) * S).toFixed(1)} ${((N + 1000 - n - p[i + 1] / 100) * S).toFixed(1)}${i + 2 < p.length ? 'L' : ''}`
      return d + (close ? 'Z' : '')
    }
    for (const a of s.paint) {
      const d = `<path fill-rule="evenodd" d="${a.p.map(q => P(q)).join('')}" fill="${a.r === 'road' || a.r === 'lane' ? '#fff' : (FILL[a.s] ?? '#eee')}"/>`
      if (a.r === 'road' || a.r === 'lane') {
        casing += `<path d="${a.p.map(q => P(q)).join('')}" fill="none" stroke="#a9aaa8" stroke-width="2.4"/>`
        roads += d
      } else if (a.r === 'water') water += d
      else ground += d
    }
    for (const b of s.buildings)
      if (!hide.has(b.id) && b.cls !== 51009) {
        const pub = b.cls === 31001 && +(b.use ?? 0) >= 3000 && +(b.use ?? 0) < 4000
        build += `<path fill-rule="evenodd" d="${b.foot.map(q => P(q)).join('')}" fill="${pub ? '#c4604a' : '#8f8b86'}" stroke="${pub ? '#7a2f20' : '#5a5753'}" stroke-width=".9"/>`
      }
    for (const [x, y, , rad] of s.trees)
      trees += `<circle cx="${((e + x / 100 - E) * S).toFixed(1)}" cy="${((N + 1000 - n - y / 100) * S).toFixed(1)}" r="${Math.max(1.6, (rad / 10) * S * 0.62).toFixed(1)}"/>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${MAP_PX}" height="${MAP_PX}"><rect width="100%" height="100%" fill="#e9ecdf"/>${ground}${water}${casing}${roads}<g fill="#6fa053" opacity=".5">${trees}</g>${build}</svg>`
}
const cacheDir = path.join(ROOT, '.data/maps')
/** WebP of one tile, redrawn only when a survey or recipe in it changed. */
export async function mapTile(city: string, tile: string): Promise<Buffer> {
  const files = blockDirs(city)
      .filter(b => b.startsWith(tile))
      .flatMap(b => ['survey', 'recipe'].map(f => `${ROOT}/world/${city}/${b}/${f}.json`))
      .filter(f => fs.existsSync(f)),
    t = Math.max(fs.statSync(import.meta.filename).mtimeMs, ...files.map(f => fs.statSync(f).mtimeMs)),
    out = path.join(cacheDir, `${city.replace('/', '-')}-${tile}.webp`)
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs > t) return fs.readFileSync(out)
  fs.mkdirSync(cacheDir, { recursive: true })
  const b = await sharp(Buffer.from(mapSvg(city, tile)), { unlimited: true })
    .webp({ quality: 80 })
    .toBuffer()
  fs.writeFileSync(out, b)
  return b
}
export type MapLabel = {
  t: string
  e: number
  n: number
  /** Degrees, text runs along the street. */ a?: number
  /** Length of the street piece, or importance. */ k: number
}
/** Street names placed on their longest straight piece, and named places. */
export function mapLabels(city: string) {
  const streets: MapLabel[] = [],
    places: (MapLabel & { kind: string })[] = [],
    seen = new Map<string, MapLabel[]>()
  const put = (t: string, e: number, n: number, a: number, k: number) => {
    const l = seen.get(t) ?? []
    if (l.some(q => Math.hypot(q.e - e, q.n - n) < 220)) {
      const o = l.find(q => Math.hypot(q.e - e, q.n - n) < 220)!
      if (k > o.k) Object.assign(o, { e, n, a, k })
      return
    }
    const o = { t, e, n, a, k }
    l.push(o)
    seen.set(t, l)
    streets.push(o)
  }
  for (const id of blockDirs(city)) {
    const s: Survey = surveyOf(city, id),
      [E, N] = origin(id)
    for (const r of s.roads) {
      if (!r.n) continue
      let best = 0,
        at = [0, 0, 0]
      for (let i = 0; i + 3 < r.p.length; i += 2)
        for (let j = i + 2; j < r.p.length; j += 2) {
          const dx = r.p[j] - r.p[i],
            dy = r.p[j + 1] - r.p[i + 1],
            L = Math.hypot(dx, dy) / 100
          let off = 0
          for (let k = i + 2; k < j; k += 2)
            off = Math.max(off, Math.abs((r.p[k] - r.p[i]) * dy - (r.p[k + 1] - r.p[i + 1]) * dx) / (L * 1e4 || 1))
          if (off < 3 && L > best) {
            best = L
            at = [(r.p[i] + r.p[j]) / 200, (r.p[i + 1] + r.p[j + 1]) / 200, (-Math.atan2(dy, dx) * 180) / Math.PI]
          }
        }
      if (best > 18)
        put(
          r.n,
          Math.round(E + at[0]),
          Math.round(N + at[1]),
          Math.round(at[2] > 90 ? at[2] - 180 : at[2] < -90 ? at[2] + 180 : at[2]),
          Math.round(best),
        )
    }
    for (const [t, x, y, kind] of s.places)
      if (!places.some(p => p.t === t && Math.hypot(p.e - E - x / 100, p.n - N - y / 100) < 150))
        places.push({ t, e: Math.round(E + x / 100), n: Math.round(N + y / 100), k: 1, kind })
  }
  return { streets: streets.sort((a, b) => b.k - a.k), places }
}
if (import.meta.main)
  for (const c of cities())
    for (const t of c.tiles) {
      const b = await mapTile(c.path, t)
      console.log(t, (b.length / 1024).toFixed(0) + ' kB')
    }
