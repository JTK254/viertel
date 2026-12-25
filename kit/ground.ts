// The ground: terrain, every painted surface, kerbs, gutters, road markings and water, as one watertight mesh.
import Delaunator from 'delaunator'
import Constrainautor from '@kninnug/constrainautor'
import { outline } from './beds.ts'
import { rgb } from './materials.ts'
import { Mesh, type Paint, type V3 } from './mesh.ts'
import { mitres, random, ribbon } from './shapes.ts'
import { wearRoads } from './roads.ts'
import { layRows, type Laid, type Paved } from './rows.ts'
import { Stains } from './stains.ts'
import type { Recipe, Role, Surface, Survey } from './types.ts'

export type Terrain = { at: (x: number, y: number) => number; normal: (x: number, y: number) => V3 }
export function terrainOf(s: Survey): Terrain {
  const raw = Uint8Array.from(atob(s.terrain.z), c => c.charCodeAt(0)),
    z = new Int16Array(raw.buffer),
    S = s.terrain.size,
    st = s.terrain.step,
    lo = s.terrain.lo
  const at = (x: number, y: number) => {
    const u = Math.max(0, Math.min(S - 1.0001, x / st)),
      v = Math.max(0, Math.min(S - 1.0001, y / st)),
      i = u | 0,
      j = v | 0,
      f = u - i,
      g = v - j,
      k = j * S + i
    return (lo + (z[k] * (1 - f) + z[k + 1] * f) * (1 - g) + (z[k + S] * (1 - f) + z[k + S + 1] * f) * g) / 100
  }
  const normal = (x: number, y: number): V3 => {
    const dx = (at(x + 1.5, y) - at(x - 1.5, y)) / 3,
      dy = (at(x, y + 1.5) - at(x, y - 1.5)) / 3,
      l = Math.hypot(dx, dy, 1)
    return [-dx / l, -dy / l, 1 / l]
  }
  return { at, normal }
}

/** How each surveyed surface is drawn. `hug` lays the pattern along the area's own edges instead of north–south. */
const LOOKS: Record<Surface, { p: Paint; hug?: boolean }> = {
  asphalt: { p: 'asphalt' },
  concrete: { p: { mat: 'concrete', tint: '#9c9a92' } },
  paving: { p: 'paving', hug: true },
  'paving-red': { p: 'paving-red', hug: true },
  sett: { p: { mat: 'cobbles', tint: '#6a6157' }, hug: true },
  gravel: { p: 'gravel' },
  compacted: { p: 'compacted' },
  dirt: { p: { mat: 'compacted', tint: '#8a7558' } },
  grass: { p: 'grass' },
  'grass-paver': { p: { mat: 'sett', tint: '#7d8a5a' } },
  wood: { p: 'wood', hug: true },
  metal: { p: 'metal' },
  sand: { p: { mat: 'compacted', tint: '#c9b78f' } },
  tartan: { p: { mat: 'asphalt', tint: '#a4503a' } },
  water: { p: { mat: 'soil', tint: '#3f3a28' } },
  forest: { p: 'forest' },
  scrub: { p: { mat: 'forest', tint: '#5d5a30' } },
  soil: { p: 'soil' },
  steps: { p: { mat: 'stone', tint: '#a9a294' }, hug: true },
}
/** Surfaces laid in rows, which a recipe may turn. */
export const LAID = (Object.keys(LOOKS) as Surface[]).filter(s => LOOKS[s].hug)
/** Codes in the surface map the engine uses for grass blades, footsteps and tyre noise. */
export const SURFACE_CODE: Record<Surface, number> = {
  asphalt: 1,
  concrete: 2,
  paving: 3,
  'paving-red': 3,
  sett: 4,
  gravel: 5,
  compacted: 5,
  dirt: 6,
  grass: 7,
  'grass-paver': 4,
  wood: 8,
  metal: 9,
  sand: 5,
  tartan: 1,
  water: 10,
  forest: 11,
  scrub: 12,
  soil: 6,
  steps: 2,
}
export const MAP_CELLS = 500 // half-metre squares per block side

const SIZE = 25000
type Area = {
  s: Surface
  r: Role
  rings: number[][]
  box: [number, number, number, number]
  lvl?: number
  /** Where the pattern points, in radians from east to north. */ dir: number
  /** Somebody has said so in the recipe. */ told?: boolean
  tint?: string
}
/** How one area is drawn: the usual look of its surface, in another colour if the recipe asks for it. */
const paintOf = (a: Area): Paint => {
  const p = LOOKS[a.s].p
  return a.tint ? { ...(typeof p === 'string' ? { mat: p } : p), tint: a.s === 'grass' ? lawnTint(a.tint) : a.tint } : p
}
/** Lawn colours in recipes were chosen by eye when the engine still pulled every lawn towards yellow. It no longer does, so that goes into the colour. */
const lawnTint = (t: string) => rgb(t).map((v, i) => Math.round(v * [1.03, 0.94, 0.91][i])) as [number, number, number]
/** Clockwise from north in degrees to radians from east to north. */
const bearing = (rows: number) => ((90 - rows) * Math.PI) / 180
const inRings = (x: number, y: number, rs: number[][]) => {
  let c = false
  for (const r of rs)
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
      if (r[i + 1] > y !== r[j + 1] > y && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c
  return c
}
/** Main direction of an outline, folded into a right angle, so slabs run along the pavement they belong to. */
function direction(rs: number[][]): number {
  let c = 0,
    s = 0
  for (const r of rs)
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const dx = r[i] - r[j],
        dy = r[i + 1] - r[j + 1],
        l = Math.hypot(dx, dy)
      if (l < 60 || (r[i] === r[j] && (r[i] === 0 || r[i] === SIZE)) || (r[i + 1] === r[j + 1] && (r[i + 1] === 0 || r[i + 1] === SIZE)))
        continue
      const a = Math.atan2(dy, dx) * 4
      c += Math.cos(a) * l
      s += Math.sin(a) * l
    }
  return c || s ? Math.atan2(s, c) / 4 : 0
}

/** A strip of two or three rows of stones, many times longer than wide. */
function isGutter(rs: number[][]): boolean {
  let around = 0,
    area = 0
  for (const r of rs)
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      around += Math.hypot(r[i] - r[j], r[i + 1] - r[j + 1])
      area += (r[j] * r[i + 1] - r[i] * r[j + 1]) / 2
    }
  const wide = (2 * Math.abs(area)) / (around || 1)
  return wide < 60 && around / 2 > wide * 10
}

/** Splits segments wherever they cross or touch, on a one-centimetre grid, so the triangulation only sees clean edges. */
function node(px: number[], py: number[], seg: [number, number][], idOf: (x: number, y: number) => number): [number, number][] {
  for (let round = 0; round < 5; round++) {
    const G = 500,
      W = 52,
      cells: number[][] = Array.from({ length: W * W }, () => []),
      cut = new Map<number, number[]>()
    seg.forEach(([a, b], k) => {
      const x0 = Math.min(px[a], px[b]),
        x1 = Math.max(px[a], px[b]),
        y0 = Math.min(py[a], py[b]),
        y1 = Math.max(py[a], py[b]),
        dx = px[b] - px[a],
        dy = py[b] - py[a],
        l = Math.hypot(dx, dy) || 1
      for (let j = Math.floor((y0 - 2) / G); j <= Math.floor((y1 + 2) / G); j++)
        for (let i = Math.floor((x0 - 2) / G); i <= Math.floor((x1 + 2) / G); i++) {
          if (i < 0 || j < 0 || i >= W || j >= W) continue
          if (Math.abs((i * G + G / 2 - px[a]) * dy - (j * G + G / 2 - py[a]) * dx) / l < G * 0.75) cells[j * W + i].push(k)
        }
    })
    const split = (k: number, p: number) => {
      const [a, b] = seg[k]
      if (p === a || p === b) return
      const l = cut.get(k)
      l ? l.includes(p) || l.push(p) : cut.set(k, [p])
    }
    const touch = (k: number, p: number) => {
      // point p on segment k?
      const [a, b] = seg[k]
      if (p === a || p === b) return
      const dx = px[b] - px[a],
        dy = py[b] - py[a],
        l2 = dx * dx + dy * dy,
        t = ((px[p] - px[a]) * dx + (py[p] - py[a]) * dy) / l2
      if (t > 0 && t < 1 && Math.hypot(px[a] + dx * t - px[p], py[a] + dy * t - py[p]) < 1.2) split(k, p)
    }
    for (const cell of cells)
      for (let i = 0; i < cell.length; i++)
        for (let j = i + 1; j < cell.length; j++) {
          const p = cell[i],
            q = cell[j],
            [a, b] = seg[p],
            [c, d] = seg[q]
          if (
            Math.max(px[a], px[b]) < Math.min(px[c], px[d]) - 2 ||
            Math.max(px[c], px[d]) < Math.min(px[a], px[b]) - 2 ||
            Math.max(py[a], py[b]) < Math.min(py[c], py[d]) - 2 ||
            Math.max(py[c], py[d]) < Math.min(py[a], py[b]) - 2
          )
            continue
          touch(p, c)
          touch(p, d)
          touch(q, a)
          touch(q, b)
          if (a === c || a === d || b === c || b === d) continue
          const rx = px[b] - px[a],
            ry = py[b] - py[a],
            sx = px[d] - px[c],
            sy = py[d] - py[c],
            den = rx * sy - ry * sx
          if (!den) continue
          const t = ((px[c] - px[a]) * sy - (py[c] - py[a]) * sx) / den,
            u = ((px[c] - px[a]) * ry - (py[c] - py[a]) * rx) / den
          if (t > 0 && t < 1 && u > 0 && u < 1) {
            const m = idOf(Math.round(px[a] + rx * t), Math.round(py[a] + ry * t))
            split(p, m)
            split(q, m)
          }
        }
    if (!cut.size) break
    const next = new Map<number, [number, number]>(),
      put = (a: number, b: number) => {
        if (a !== b) next.set(Math.min(a, b) * 4194304 + Math.max(a, b), [a, b])
      }
    seg.forEach(([a, b], k) => {
      const l = cut.get(k)
      if (!l) return put(a, b)
      const dx = px[b] - px[a],
        dy = py[b] - py[a]
      l.sort((p, q) => (px[p] - px[q]) * dx + (py[p] - py[q]) * dy)
      let c = a
      for (const p of l) {
        put(c, p)
        c = p
      }
      put(c, b)
    })
    seg = [...next.values()]
  }
  return seg
}

/** Where a line has to bend so that it follows heights `z`, taken at even distances, to within `tol`: the numbers of those places, in order. */
function bendsOf(z: number[], tol: number): number[] {
  const at: number[] = [],
    todo: [number, number][] = [[0, z.length - 1]]
  for (let e = todo.pop(); e; e = todo.pop()) {
    const [i, j] = e
    let worst = tol,
      m = 0
    for (let k = i + 1; k < j; k++) {
      const d = Math.abs(z[k] - z[i] - ((z[j] - z[i]) * (k - i)) / (j - i))
      if (d > worst) ((worst = d), (m = k))
    }
    if (m) (at.push(m), todo.push([i, m], [m, j]))
  }
  return at.sort((a, b) => a - b)
}
/** Land meets water between 25 cm below its level and 2 cm above, however high the bank is a step further on. In metres. */
const shore = (land: number, level: number) => Math.max(Math.min(land, level + 0.02), level - 0.25)

export type Ground = {
  surface: Uint8Array
  lawns: number[]
  water: Mesh
  z: (x: number, y: number) => number
  codeAt: (x: number, y: number) => number
  /** Is this carriageway? The surface alone does not tell: old streets are cobbled from house to house. */ roadAt: (
    x: number,
    y: number,
  ) => boolean
  failed: number
}

/** Which points of a line are needed to draw it: one that lies on the straight way between its neighbours, to a centimetre, is not. */
function corners(path: [number, number][], high: number[]): boolean[] {
  const keep = path.map((_, i) => i === 0 || i === path.length - 1),
    todo: [number, number][] = [[0, path.length - 1]]
  for (let e = todo.pop(); e; e = todo.pop()) {
    const [a, b] = e,
      [x, y] = [path[b][0] - path[a][0], path[b][1] - path[a][1]],
      l = Math.hypot(x, y)
    let worst = 0.01,
      at = 0
    for (let i = a + 1; i < b; i++) {
      const [p, q] = [path[i][0] - path[a][0], path[i][1] - path[a][1]],
        k = l ? (p * x + q * y) / l / l : 0,
        d = Math.max(Math.hypot(p - k * x, q - k * y), 2 * Math.abs(high[i] - high[a] - k * (high[b] - high[a]))) // half a centimetre up or down is seen sooner
      if (d > worst) ((worst = d), (at = i))
    }
    if (at) ((keep[at] = true), todo.push([a, at], [at, b]))
  }
  return keep
}
/** Builds the ground of one block into `m` (solid) and `over` (markings and gutters that lie on it). `fine` false gives the distant version. */
export function buildGround(s: Survey, r: Recipe | undefined, t: Terrain, m: Mesh, over: Mesh, fine = true, stains = new Stains()): Ground {
  const areas: Area[] = [],
    push = (sf: Surface, role: Role, rings: number[][], lvl?: number, tint?: string, rows?: number) => {
      if (!fine && role !== 'water') rings = rings.map(q => thin(q, 18)).filter(q => q.length >= 6)
      if (!rings.length) return
      const pond = role === 'water' && lvl === undefined
      if (pond) {
        lvl = 1e9
        for (let i = 0; i < rings[0].length; i += 2) lvl = Math.min(lvl, t.at(rings[0][i] / 100, rings[0][i + 1] / 100) * 100 - 12)
      } // a painted pond: a hand below the lowest point of its edge
      let x0 = 1e9,
        y0 = 1e9,
        x1 = -1e9,
        y1 = -1e9
      for (let i = 0; i < rings[0].length; i += 2) {
        x0 = Math.min(x0, rings[0][i])
        x1 = Math.max(x1, rings[0][i])
        y0 = Math.min(y0, rings[0][i + 1])
        y1 = Math.max(y1, rings[0][i + 1])
      }
      for (const q of rings.slice(1))
        for (let i = 0; i < q.length; i += 2) {
          x0 = Math.min(x0, q[i])
          x1 = Math.max(x1, q[i])
          y0 = Math.min(y0, q[i + 1])
          y1 = Math.max(y1, q[i + 1])
        }
      areas.push({
        s: sf,
        r: role,
        rings,
        box: [x0, y0, x1, y1],
        lvl,
        tint,
        told: rows !== undefined,
        dir: rows !== undefined ? bearing(rows) : LOOKS[sf].hug ? direction(rings) : 0,
      })
      if (pond) {
        const p = rings[0].flatMap((_, i, l) => (i % 2 ? [] : [[l[i], l[i + 1]] as [number, number]])),
          off = mitres(p, true),
          size = (q: number[]) => {
            let k = 0
            for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) k += q[j] * q[i + 1] - q[i] * q[j + 1]
            return Math.abs(k)
          },
          by = (d: number) => p.flatMap((q, i) => [Math.round(q[0] + off[i][0] * d), Math.round(q[1] + off[i][1] * d)]),
          a = by(28),
          b = by(-28)
        areas.push({ s: sf, r: role, rings: [size(a) < size(b) ? a : b], box: [x0, y0, x1, y1], lvl, dir: 0 })
      } // corners inside, so that it has a floor to go down to
    }
  const dense = s.cover > 0.28
  areas.push({ s: dense ? 'paving' : 'grass', r: 'yard', rings: [[0, 0, SIZE, 0, SIZE, SIZE, 0, SIZE]], box: [0, 0, SIZE, SIZE], dir: 0 })
  const cm = (p: [number, number][]) =>
      p.flatMap(q => [Math.round(Math.max(0, Math.min(250, q[0])) * 100), Math.round(Math.max(0, Math.min(250, q[1])) * 100)]),
    added = (under: boolean) => {
      for (const p of r?.paint ?? []) if (!!p.under === under) push(p.s, p.r, [p.p, ...(p.holes ?? [])].map(cm), undefined, p.tint, p.rows)
    }
  added(true)
  for (const p of s.paint) push(p.s, p.r, p.p, p.lvl)
  for (const [x, y, sf, rows] of r?.repaint ?? [])
    for (let a = areas.length - 1; a >= 0; a--)
      if (inRings(x * 100, y * 100, areas[a].rings)) {
        areas[a].s = sf
        if (rows !== undefined) ((areas[a].told = true), (areas[a].dir = bearing(rows)))
        else if (!areas[a].told) areas[a].dir = LOOKS[sf].hug ? direction(areas[a].rings) : 0
        break
      }
  added(false)
  for (const b of r?.beds ?? []) push('soil', 'green', [cm(outline(b))])

  // which areas matter where: 5 m cells list candidates from the top down and stop at the first that covers the cell
  const C = 500,
    N = SIZE / C,
    pick: number[][] = Array.from({ length: N * N }, () => []),
    done = new Uint8Array(N * N)
  for (let a = areas.length - 1; a >= 0; a--) {
    const A = areas[a],
      edge = new Set<number>()
    for (const q of A.rings)
      for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) {
        const n = Math.ceil(Math.max(Math.abs(q[i] - q[j]), Math.abs(q[i + 1] - q[j + 1])) / 100) || 1
        for (let k = 0; k <= n; k++) {
          const x = q[j] + ((q[i] - q[j]) * k) / n,
            y = q[j + 1] + ((q[i + 1] - q[j + 1]) * k) / n
          for (const [ox, oy] of [
            [-60, -60],
            [60, -60],
            [-60, 60],
            [60, 60],
          ])
            edge.add(Math.max(0, Math.min(N - 1, Math.floor((y + oy) / C))) * N + Math.max(0, Math.min(N - 1, Math.floor((x + ox) / C))))
        }
      }
    for (let j = Math.max(0, Math.floor(A.box[1] / C)); j <= Math.min(N - 1, Math.floor(A.box[3] / C)); j++)
      for (let i = Math.max(0, Math.floor(A.box[0] / C)); i <= Math.min(N - 1, Math.floor(A.box[2] / C)); i++) {
        const k = j * N + i
        if (done[k]) continue
        if (edge.has(k)) pick[k].push(a)
        else if (inRings(i * C + C / 2, j * C + C / 2, A.rings)) {
          pick[k].push(a)
          done[k] = 1
        }
      }
  }
  const areaAt = (x: number, y: number) => {
    const l = pick[Math.max(0, Math.min(N - 1, Math.floor(y / C))) * N + Math.max(0, Math.min(N - 1, Math.floor(x / C)))]
    for (const a of l) if (inRings(x, y, areas[a].rings)) return a
    return 0
  }

  // points and edges
  const px: number[] = [],
    py: number[] = [],
    ids = new Map<number, number>()
  const idOf = (x: number, y: number) => {
    const k = (x + 1000) * 65536 + y + 1000
    let i = ids.get(k)
    if (i === undefined) {
      i = px.length
      ids.set(k, i)
      px.push(x)
      py.push(y)
    }
    return i
  }
  /** The water on either side of an edge, left first. */
  const ponds = areas.some(a => a.r === 'water'),
    waterBeside = ([a, b]: [number, number]): (Area | undefined)[] => {
      const [dx, dy] = [px[b] - px[a], py[b] - py[a]],
        off = 3 / (Math.hypot(dx, dy) || 1)
      return [off, -off].map(k => {
        const q = ponds ? areas[areaAt((px[a] + px[b]) / 2 - dy * k, (py[a] + py[b]) / 2 + dx * k)] : undefined
        return q?.r === 'water' ? q : undefined
      })
    },
    /** The ground is drawn in flat triangles, so a long edge would cut through every rise and hang above every hollow on its way: it gets points
     *  where the land bends. Not along water, which is level: there each one would only pull more of the bank down to it. */
    drape = (seg: [number, number][]) => {
      const out: [number, number][] = [],
        dry: [number, number][] = [],
        level = new Map<number, number>()
      for (const q of seg) {
        const water = waterBeside(q).find(w => w)
        if (water) for (const p of q) level.set(p, water.lvl! / 100)
        ;(water ? out : dry).push(q)
      }
      for (const [a, b] of dry) {
        const [dx, dy] = [px[b] - px[a], py[b] - py[a]],
          n = Math.max(1, Math.floor(Math.hypot(dx, dy) / 100)),
          z = Array.from({ length: n + 1 }, (_, i) => t.at((px[a] + (dx * i) / n) / 100, (py[a] + (dy * i) / n) / 100))
        if (level.has(a)) z[0] = shore(z[0], level.get(a)!)
        if (level.has(b)) z[n] = shore(z[n], level.get(b)!)
        let last = a
        for (const k of bendsOf(z, fine ? 0.05 : 0.3)) {
          const p = idOf(Math.round(px[a] + (dx * k) / n), Math.round(py[a] + (dy * k) / n))
          out.push([last, p])
          last = p
        }
        out.push([last, b])
      }
      return out
    }
  let seg: [number, number][] = []
  /** A high bank rises right behind the water. Without points there, all the land up to the next one would slope down to it, and a house on the
   *  bank would stand in the air. */
  const banks = () => {
    const BACK = 40,
      EDGE = 300, // nothing new near the neighbour, whose bank has to meet this one
      free = (x: number, y: number) =>
        seg.every(([a, b]) => {
          if (
            Math.min(px[a], px[b]) > x + 30 ||
            Math.max(px[a], px[b]) < x - 30 ||
            Math.min(py[a], py[b]) > y + 30 ||
            Math.max(py[a], py[b]) < y - 30
          )
            return true
          const [dx, dy] = [px[b] - px[a], py[b] - py[a]],
            k = Math.max(0, Math.min(1, ((x - px[a]) * dx + (y - py[a]) * dy) / (dx * dx + dy * dy)))
          return Math.hypot(px[a] + dx * k - x, py[a] + dy * k - y) > 30
        }),
      high: [number, number][] = []
    for (const q of seg) {
      const [left, right] = waterBeside(q)
      if (!left === !right) continue
      const [a, b] = q,
        [dx, dy] = [px[b] - px[a], py[b] - py[a]],
        l = Math.hypot(dx, dy),
        back = ((left ? -1 : 1) * BACK) / l,
        n = Math.max(1, Math.round(l / 200))
      for (let i = 0; i <= n; i++) {
        const x = Math.round(px[a] + (dx * i) / n - dy * back),
          y = Math.round(py[a] + (dy * i) / n + dx * back)
        if (Math.min(x, y) < EDGE || Math.max(x, y) > SIZE - EDGE || t.at(x / 100, y / 100) < (left ?? right)!.lvl! / 100 + 0.5) continue
        if (areas[areaAt(x, y)].r === 'water' || high.some(p => Math.hypot(p[0] - x, p[1] - y) < 60) || !free(x, y)) continue
        high.push([x, y])
      }
    }
    for (const [x, y] of high) idOf(x, y)
  }
  for (let a = 1; a < areas.length; a++)
    for (const q of areas[a].rings)
      for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) {
        const p = idOf(q[j], q[j + 1]),
          o = idOf(q[i], q[i + 1])
        if (p !== o) seg.push([p, o])
      }
  const rim = fine ? 200 : 1000
  for (let k = 0; k < SIZE; k += rim)
    for (const [x0, y0, x1, y1] of [
      [k, 0, k + rim, 0],
      [k, SIZE, k + rim, SIZE],
      [0, k, 0, k + rim],
      [SIZE, k, SIZE, k + rim],
    ])
      seg.push([idOf(x0, y0), idOf(x1, y1)])
  seg = node(px, py, seg, idOf)
  seg = node(px, py, drape(seg), idOf) // once more, because the new points lie on whole centimetres, and so a hair beside their edge
  // terrain points only where the land bends, and never right beside an edge
  const near = new Uint8Array(251 * 251),
    step = fine ? 2 : 6
  for (const [a, b] of seg) {
    const n = Math.ceil(Math.hypot(px[a] - px[b], py[a] - py[b]) / 80) || 1
    for (let k = 0; k <= n; k++) {
      const x = Math.round((px[a] + ((px[b] - px[a]) * k) / n) / 100),
        y = Math.round((py[a] + ((py[b] - py[a]) * k) / n) / 100)
      if (x >= 0 && y >= 0 && x < 251 && y < 251) near[y * 251 + x] = 1
    }
  }
  for (let y = step; y < 250; y += step)
    for (let x = step; x < 250; x += step) {
      if (near[y * 251 + x]) continue
      const wet = areas[areaAt(x * 100, y * 100)].r === 'water',
        bend = Math.abs(t.at(x, y) - (t.at(x - 6, y) + t.at(x + 6, y) + t.at(x, y - 6) + t.at(x, y + 6)) / 4)
      if (wet ? x % 4 === 0 && y % 4 === 0 : (x % 12 === 0 && y % 12 === 0) || bend > (fine ? 0.035 : 0.16)) idOf(x * 100, y * 100)
    }
  if (fine && ponds) banks()
  const xy = new Float64Array(px.length * 2)
  for (let i = 0; i < px.length; i++) {
    xy[i * 2] = px[i]
    xy[i * 2 + 1] = py[i]
  }
  const del = new Delaunator(xy),
    con = new Constrainautor(del as any)
  let failed = 0
  for (const [a, b] of seg)
    try {
      con.constrainOne(a, b)
    } catch {
      failed++
    }
  const tri = del.triangles,
    half = del.halfedges,
    label = new Int32Array(tri.length / 3)
  const flat = (i: number) =>
    (px[tri[i + 1]] - px[tri[i]]) * (py[tri[i + 2]] - py[tri[i]]) - (px[tri[i + 2]] - px[tri[i]]) * (py[tri[i + 1]] - py[tri[i]])
  for (let i = 0; i < label.length; i++)
    label[i] = areaAt(
      (px[tri[i * 3]] + px[tri[i * 3 + 1]] + px[tri[i * 3 + 2]]) / 3,
      (py[tri[i * 3]] + py[tri[i * 3 + 1]] + py[tri[i * 3 + 2]]) / 3,
    )

  // heights: carriageways lie 12 cm below the pavement, except where the kerb is lowered
  const drop = (x: number, y: number) => {
    let k = 1
    for (const [a, b, c] of s.drops) {
      const d = Math.hypot(x - a, y - b) / c
      if (d < 1.35) k = Math.min(k, Math.max(0, Math.min(1, (d - 0.9) / 0.45)))
    }
    return k
  }
  const LIFT = 0.06,
    isRoad = (a: number) => areas[a].r === 'road',
    lift = (road: boolean, x: number, y: number) => (road ? -LIFT : LIFT) * (s.drops.length ? drop(x, y) : 1)
  const wetEdge = new Set<number>()
  for (let e = 0; e < tri.length; e++) {
    const o = half[e],
      a = (e / 3) | 0
    if (areas[label[a]].r === 'water' && (o < 0 || areas[label[(o / 3) | 0]].r !== 'water')) {
      wetEdge.add(tri[e])
      wetEdge.add(tri[e % 3 === 2 ? e - 2 : e + 1])
    }
  }
  const height = (p: number, a: number) => {
    const x = px[p],
      y = py[p],
      g = t.at(x / 100, y / 100)
    if (areas[a].r === 'water') return wetEdge.has(p) ? shore(g, areas[a].lvl! / 100) : areas[a].lvl! / 100 - 1.1
    if (wetEdge.has(p)) {
      const w = areas.find(q => q.r === 'water' && x >= q.box[0] - 2 && x <= q.box[2] + 2 && y >= q.box[1] - 2 && y <= q.box[3] + 2)
      if (w) return shore(g, w.lvl! / 100)
    }
    return g + lift(isRoad(a), x, y)
  }
  const byArea: number[][] = areas.map(() => [])
  for (let i = 0; i < label.length; i++) if (flat(i * 3) !== 0) byArea[label[i]].push(i)
  const water = new Mesh(),
    rnd = random(s.id),
    ox = s.e % 720,
    oy = s.n % 720
  // cobbles close by lie in rows that follow the lane; from afar nobody sees which way they run
  let laid: Laid | undefined
  if (fine) {
    const paved = byArea.flatMap((list, a): Paved[] => {
      const { s, r, told, dir, rings } = areas[a]
      return s === 'sett' && list.length
        ? [{ list, rows: told ? dir : undefined, gutter: isGutter(rings), lane: r === 'road' || r === 'lane' }]
        : []
    })
    if (paved.length)
      laid = layRows(
        { px, py, tri, half },
        paved,
        s.buildings.map(b => b.foot),
        [s.e, s.n],
        byArea.filter((list, a) => list.length && areas[a].s !== 'sett' && a > 0 && isGutter(areas[a].rings)),
      )
  }
  m.solid = true
  byArea.forEach((list, a) => {
    if (!list.length) return
    const A = areas[a],
      yard = a === 0 && dense,
      p: Paint = yard ? { mat: 'paving-small', tint: '#84807a' } : paintOf(A),
      c = Math.cos(A.dir),
      n = Math.sin(A.dir),
      seen = new Map<number, number>()
    m.paint(p)
    // the pattern continues across block borders because it is anchored to the survey grid, not to the block
    const put = (e: number) => {
      const q = tri[e],
        l = A.s === 'sett' && laid ? laid.id[e] : -1,
        key = l < 0 ? q : l
      let v = seen.get(key)
      if (v === undefined) {
        const x = px[q] / 100,
          y = py[q] / 100,
          nn = t.normal(x, y),
          X = x + ox,
          Y = y + oy
        v = m.vert(x, y, height(q, a), nn[0], nn[1], nn[2], l < 0 ? X * c + Y * n : laid!.u[l], l < 0 ? -X * n + Y * c : laid!.v[l])
        seen.set(key, v)
      }
      return v
    }
    for (const i of list) {
      const [p0, p1, p2] = [i * 3, i * 3 + 1, i * 3 + 2].map(put)
      flat(i * 3) > 0 ? m.tri(p0, p1, p2) : m.tri(p0, p2, p1)
    }
    if (A.r === 'water') {
      const w = new Map<number, number>(),
        z = A.lvl! / 100,
        put = (q: number) => {
          let v = w.get(q)
          if (v === undefined) {
            v = water.vert(px[q] / 100, py[q] / 100, z, 0, 0, 1, px[q] / 100, py[q] / 100)
            w.set(q, v)
          }
          return v
        }
      for (const i of list) {
        const [p0, p1, p2] = [tri[i * 3], tri[i * 3 + 1], tri[i * 3 + 2]].map(put)
        flat(i * 3) > 0 ? water.tri(p0, p1, p2) : water.tri(p0, p2, p1)
      }
    }
  })
  // skirt around the block hides hairline gaps to the neighbour
  for (let e = 0; e < tri.length; e++)
    if (half[e] < 0) {
      let a = tri[e],
        b = tri[e % 3 === 2 ? e - 2 : e + 1]
      const l = label[(e / 3) | 0]
      if (flat(((e / 3) | 0) * 3) < 0) [a, b] = [b, a]
      const za = height(a, l),
        zb = height(b, l),
        q: [number, number][] = [
          [px[a] / 100, py[a] / 100],
          [px[b] / 100, py[b] / 100],
        ]
      const skirt: V3[] = [
        [q[1][0], q[1][1], zb - 0.7],
        [q[0][0], q[0][1], za - 0.7],
        [q[0][0], q[0][1], za],
        [q[1][0], q[1][1], zb],
      ]
      m.solid = false
      m.face(skirt, paintOf(areas[l]))
      m.solid = true
    }

  if (fine) {
    /** Every line along which an area like `mine`, on its left, meets one like `other`, with a point about every metre and how
     *  high the ground is there: it lies in flat triangles, while the terrain below them bends. */
    const borders = (mine: (a: number) => boolean, other: (a: number) => boolean) => {
      const next = new Map<number, number[]>()
      for (let e = 0; e < tri.length; e++) {
        const o = half[e]
        if (o < 0) continue
        const a = label[(e / 3) | 0],
          b = label[(o / 3) | 0]
        if (!mine(a) || !other(b)) continue
        let p = tri[e],
          q = tri[e % 3 === 2 ? e - 2 : e + 1]
        if (flat(((e / 3) | 0) * 3) < 0) [p, q] = [q, p]
        const l = next.get(p)
        l ? l.push(q) : next.set(p, [q])
      }
      const starts = new Set(next.keys())
      for (const l of next.values()) for (const q of l) starts.delete(q)
      const run = (p: number) => {
        const l = [p]
        for (;;) {
          const o = next.get(l[l.length - 1])
          if (!o?.length) break
          const q = o.pop()!
          if (!o.length) next.delete(l[l.length - 1])
          l.push(q)
          if (q === p) break
        }
        return l
      }
      const chains = [...starts].map(run)
      while (next.size) chains.push(run(next.keys().next().value!))
      return chains.flatMap(l => {
        const up = (p: number) => t.at(px[p] / 100, py[p] / 100) + lift(false, px[p], py[p]),
          path: [number, number][] = [[px[l[0]] / 100, py[l[0]] / 100]],
          high = [up(l[0])]
        for (let i = 1; i < l.length; i++) {
          const [x0, y0] = path[path.length - 1],
            x1 = px[l[i]] / 100,
            y1 = py[l[i]] / 100,
            d = Math.hypot(x1 - x0, y1 - y0),
            n = Math.max(1, Math.round(d))
          if (d < 0.02) continue
          const [z0, z1] = [high[high.length - 1], up(l[i])]
          for (let k = 1; k <= n; k++) {
            path.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n])
            high.push(z0 + ((z1 - z0) * k) / n)
          }
        }
        return path.length < 2 ? [] : [{ path, high, closed: l[0] === l[l.length - 1] }]
      })
    }
    // people cut corners and step aside: grass is thin where a lawn meets a path
    const lawn = (a: number) => areas[a].s === 'grass',
      trodden = (a: number) => !lawn(a) && ['walk', 'path', 'lane', 'yard'].includes(areas[a].r),
      wild = (a: number) => ['forest', 'scrub', 'soil'].includes(areas[a].s)
    for (const { path } of borders(lawn, trodden))
      stains.strip('trodden', [...path].reverse(), 0, 0.8, (x, y) => t.at(x, y) + lift(false, x * 100, y * 100) + 0.014)
    // its edge wanders, here a hand wide over the paving and there as much behind it, with a crumb of soil between the two. The engine cuts out
    // the blades: v is how far a place lies outside. Every lawn brings its own green
    const greens = new Map(areas.flatMap((a, i): [string | undefined, Area][] => (lawn(i) ? [[a.tint, a]] : [])))
    for (const [tint, A] of greens)
      for (const { path, high, closed } of borders(
        a => lawn(a) && areas[a].tint === tint,
        b => !lawn(b) && (trodden(b) || wild(b)),
      )) {
        const off = mitres(path, closed)
        over.paint(paintOf(A))
        let far = 0,
          last = -1
        const bends = corners(path, high)
        path.forEach(([x, y], i) => {
          if (i) far += Math.hypot(x - path[i - 1][0], y - path[i - 1][1])
          if (!bends[i]) return
          const [a, b] = [-0.18, 0.15].map(d => {
            const [X, Y] = [x + off[i][0] * d, y + off[i][1] * d]
            return over.vert(X, Y, high[i] + t.at(X, Y) - t.at(x, y) + 0.006 + Math.max(0, d) * 0.06, 0, 0, 1, far, d)
          })
          if (last >= 0) (over.tri(last, last + 1, b), over.tri(last, b, a))
          last = a
        })
      }
    // the stones beside a gutter are cut to fit, and the cut ends in a joint full of dirt
    const strip = areas.map(a => a.s === 'sett' && isGutter(a.rings))
    for (const { path, high } of borders(
      a => strip[a],
      b => areas[b].s === 'sett' && !strip[b],
    )) {
      const bends = corners(path, high)
      stains.strip(
        'seam',
        path.filter((_, i) => bends[i]),
        -0.02,
        0.02,
        (x, y) => t.at(x, y) + lift(false, x * 100, y * 100) + 0.003, // any higher and it would hang beside the joint, seen from the side
      )
    }
    // kerbs between the carriageway and anything higher, in stones of about a metre, each its own shade of granite
    for (const { path, closed } of borders(isRoad, b => !isRoad(b) && areas[b].r !== 'water')) {
      const off = mitres(path, closed),
        z = path.map(([x, y]) => {
          const g = t.at(x, y),
            k = s.drops.length ? drop(x * 100, y * 100) : 1
          return [g - LIFT * k, g + LIFT * k + 0.012]
        })
      // the gutter gathers dirt, and every twenty metres or so a drain
      stains.strip(
        'foot',
        [...path].reverse(),
        0.012,
        0.42,
        (x, y) => t.at(x, y) - LIFT * (s.drops.length ? drop(x * 100, y * 100) : 1) + 0.014,
        0.75,
      )
      for (let i = Math.round(rnd.range(3, 16)); i + 1 < path.length; i += Math.round(rnd.range(16, 27)))
        drain(path[i], path[i + 1], z[i][0])
      // two rows of setts laid lengthwise carry the rain to it. They pass by a jog in the kerb that is shorter than a stone, or those beside it
      // would be pulled to splinters
      let last = 0,
        far = 0
      const row = Math.abs(Math.round(path[0][0] * 7 + path[0][1] * 13)) * 0.17,
        apart = (i: number, k: number) => Math.hypot(path[i][0] - path[k][0], path[i][1] - path[k][1]),
        bed = path.flatMap((_, i) => (i && i < path.length - 1 && apart(i, last) < 0.2 ? [] : [(last = i)])),
        side = mitres(
          bed.map(i => path[i]),
          closed,
        ),
        gutter = bed.map((i, k) => {
          if (k) far += apart(i, bed[k - 1])
          over.paint({ mat: 'cobbles', tint: '#746e66' })
          return [-0.34, -0.01].map(d =>
            over.vert(path[i][0] + side[k][0] * d, path[i][1] + side[k][1] * d, z[i][0] + 0.006, 0, 0, 1, far + row, row + 0.35 + d),
          )
        })
      for (let k = 0; k + 1 < gutter.length; k++) {
        const [[p, q], [o, n]] = [gutter[k], gutter[k + 1]]
        over.tri(p, q, n)
        over.tri(p, n, o)
      }
      for (let i = 0; i + 1 < path.length; i++) {
        const [a, b] = [path[i], path[i + 1]],
          [oa, ob] = [off[i], off[i + 1]],
          at = (q: [number, number], o: readonly [number, number], d: number, h: number): V3 => [q[0] + o[0] * d, q[1] + o[1] * d, h],
          k = 0.9 + rnd() * 0.16
        m.solid = false
        m.paint({ mat: 'concrete', tint: '#b3aea4', k })
        m.face([
          at(a, oa, -0.012, z[i][0] - 0.03),
          at(a, oa, -0.012, z[i][1] - 0.015),
          at(b, ob, -0.012, z[i + 1][1] - 0.015),
          at(b, ob, -0.012, z[i + 1][0] - 0.03),
        ])
        m.face([
          at(a, oa, -0.012, z[i][1] - 0.015),
          at(a, oa, 0.005, z[i][1]),
          at(b, ob, 0.005, z[i + 1][1]),
          at(b, ob, -0.012, z[i + 1][1] - 0.015),
        ])
        m.face([at(a, oa, 0.005, z[i][1]), at(a, oa, 0.15, z[i][1]), at(b, ob, 0.15, z[i + 1][1]), at(b, ob, 0.005, z[i + 1][1])])
        m.solid = true
      }
    }
  }

  function drain(a: [number, number], b: [number, number], z: number) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (l < 0.6) return
    const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      at = (d: number, o: number, h: number): V3 => [a[0] + u * d - v * o, a[1] + v * d + u * o, z + h],
      plate = (d0: number, d1: number, o0: number, o1: number, h: number, p: Paint) =>
        over.face([at(d0, o0, h), at(d1, o0, h), at(d1, o1, h), at(d0, o1, h)], p)
    plate(0.05, 0.55, 0.02, 0.34, 0.01, { mat: 'metal', tint: '#53514d' })
    for (let i = 0; i < 6; i++) plate(0.1 + i * 0.072, 0.135 + i * 0.072, 0.06, 0.3, 0.012, { mat: 'metal', tint: '#0d0d0d' })
  }

  // road markings
  const WHITE: Paint = { mat: 'plain', tint: '#e9e8e2' },
    roadZ = (x: number, y: number) => t.at(x, y) + lift(isRoad(areaAt(x * 100, y * 100)), x * 100, y * 100)
  const line = (p: [number, number][], w: number, on: number, gap: number, phase = 0, paint = WHITE) => {
    // draped, broken into dashes
    const pts: V3[] = []
    let len = -phase,
      run: V3[] = []
    for (let i = 0; i + 1 < p.length; i++) {
      const d = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]),
        n = Math.max(1, Math.ceil(d / (gap ? Math.min(on, gap, 1.5) / 2 : 3)))
      for (let k = i ? 1 : 0; k <= n; k++) {
        const x = p[i][0] + ((p[i + 1][0] - p[i][0]) * k) / n,
          y = p[i][1] + ((p[i + 1][1] - p[i][1]) * k) / n
        pts.push([x, y, roadZ(x, y)])
      }
    }
    const flush = () => {
      if (run.length > 1) ribbon(over, run, w, paint, 0.008)
      run = []
    }
    pts.forEach((q, i) => {
      if (i) len += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1])
      if (!gap || ((len % (on + gap)) + on + gap) % (on + gap) <= on + 1e-6) run.push(q)
      else flush()
    })
    flush()
  }
  const marks = [
    ...s.marks.map(k => ({ k: k.k as string, w: k.w / 100, p: pairs(k.p).map(q => [q[0] / 100, q[1] / 100] as [number, number]) })),
    ...(r?.marks ?? []),
  ]
  for (const k of marks) {
    if (k.k === 'solid' || k.k === 'bay') line(k.p, k.w, 1, 0)
    else if (k.k === 'dash') line(k.p, k.w, 3, 6)
    else if (k.k === 'stop') line(k.p, k.w, 1, 0)
    else if (fine || k.k === 'zebra') {
      // k.p crosses the road; stripes run along the traffic
      const [a, b] = [k.p[0], k.p[k.p.length - 1]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
        n = [-d[1], d[0]]
      if (k.k === 'zebra')
        for (let u = 0.35; u + 0.5 < L; u += 1)
          line(
            [
              [a[0] + d[0] * (u + 0.25) - (n[0] * k.w) / 2, a[1] + d[1] * (u + 0.25) - (n[1] * k.w) / 2],
              [a[0] + d[0] * (u + 0.25) + (n[0] * k.w) / 2, a[1] + d[1] * (u + 0.25) + (n[1] * k.w) / 2],
            ],
            0.5,
            1,
            0,
          )
      else
        for (const e of [-1, 1])
          line(
            [
              [a[0] + (n[0] * e * k.w) / 2, a[1] + (n[1] * e * k.w) / 2],
              [b[0] + (n[0] * e * k.w) / 2, b[1] + (n[1] * e * k.w) / 2],
            ],
            0.12,
            0.5,
            0.2,
          )
    }
  }
  // which area lies where, in half-metre squares: looking it up in the outlines again and again takes seconds in some blocks
  const where = new Uint16Array(fine ? MAP_CELLS * MAP_CELLS : 0)
  if (fine)
    for (let j = 0; j < MAP_CELLS; j++)
      for (let i = 0; i < MAP_CELLS; i++) {
        const cell = pick[Math.floor(j / 10) * N + Math.floor(i / 10)]
        where[j * MAP_CELLS + i] = cell.length === 1 ? cell[0] : areaAt(i * 50 + 25, j * 50 + 25)
      }
  if (fine)
    wearRoads(s, {
      on: (x, y) => {
        if (x < 0 || y < 0 || x >= 250 || y >= 250) return null
        const a = where[Math.floor(y * 2) * MAP_CELLS + Math.floor(x * 2)]
        return isRoad(a) ? areas[a].s : null
      },
      z: roadZ,
      over,
      stains,
      r: rnd,
    })

  const code = areas.map((a, i) => (i === 0 ? (dense ? 4 : 7) : SURFACE_CODE[a.s])),
    lawns: number[] = [],
    // the blades of grass want to know which green they stand on: it sits in the upper four bits, 0 for the usual one
    green = areas.map(a => {
      const p = a.s === 'grass' && a.tint ? paintOf(a) : ''
      if (typeof p === 'string') return 0
      const [r, g, b] = rgb(p.tint!),
        v = r * 65536 + g * 256 + b
      let i = lawns.indexOf(v)
      if (i < 0 && lawns.length < 15) i = lawns.push(v) - 1
      return (i + 1) << 4
    }),
    surface = Uint8Array.from(where, a => code[a] | green[a])
  return {
    surface,
    lawns,
    water,
    z: (x, y) => {
      const a = areaAt(x * 100, y * 100)
      return areas[a].r === 'water' ? areas[a].lvl! / 100 : t.at(x, y) + lift(isRoad(a), x * 100, y * 100)
    },
    codeAt: (x, y) => code[areaAt(x * 100, y * 100)],
    roadAt: (x, y) => isRoad(areaAt(x * 100, y * 100)),
    failed,
  }
}
const pairs = (p: number[]) => {
  const o: [number, number][] = []
  for (let i = 0; i + 1 < p.length; i += 2) o.push([p[i], p[i + 1]])
  return o
}
/** Drops ring points closer than `tol` cm to the line between their neighbours (distant version only). */
function thin(r: number[], tol: number): number[] {
  const o: number[] = []
  const n = r.length / 2
  for (let i = 0; i < n; i++) {
    const x = r[i * 2],
      y = r[i * 2 + 1],
      ax = o.length ? o[o.length - 2] : r[(n - 1) * 2],
      ay = o.length ? o[o.length - 1] : r[(n - 1) * 2 + 1],
      b = ((i + 1) % n) * 2,
      dx = r[b] - ax,
      dy = r[b + 1] - ay,
      l = Math.hypot(dx, dy)
    if (x === 0 || y === 0 || x === SIZE || y === SIZE || l < 1 || Math.abs((x - ax) * dy - (y - ay) * dx) / l > tol) o.push(x, y)
  }
  return o
}
