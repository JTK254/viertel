// The ground: terrain, every painted surface, kerbs, gutters, road markings and water, as one watertight mesh.
import Delaunator from 'delaunator'
import Constrainautor from '@kninnug/constrainautor'
import { outline } from './beds.ts'
import { Mesh, type Paint, type V3 } from './mesh.ts'
import { mitres, random, ribbon } from './shapes.ts'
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
  sett: { p: { mat: 'sett-small', tint: '#676159' }, hug: true },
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
type Area = { s: Surface; r: Role; rings: number[][]; box: [number, number, number, number]; lvl?: number; dir: number; tint?: string }
/** How one area is drawn: the usual look of its surface, in another colour if the recipe asks for it. */
const paintOf = (a: Area): Paint => {
  const p = LOOKS[a.s].p
  return a.tint ? { ...(typeof p === 'string' ? { mat: p } : p), tint: a.tint } : p
}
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

export type Ground = {
  surface: Uint8Array
  water: Mesh
  z: (x: number, y: number) => number
  codeAt: (x: number, y: number) => number
  /** Is this carriageway? The surface alone does not tell: old streets are cobbled from house to house. */ roadAt: (
    x: number,
    y: number,
  ) => boolean
  failed: number
}

/** Builds the ground of one block into `m` (solid) and `over` (markings and gutters that lie on it). `fine` false gives the distant version. */
export function buildGround(s: Survey, r: Recipe | undefined, t: Terrain, m: Mesh, over: Mesh, fine = true): Ground {
  const areas: Area[] = [],
    push = (sf: Surface, role: Role, rings: number[][], lvl?: number, tint?: string) => {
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
      areas.push({ s: sf, r: role, rings, box: [x0, y0, x1, y1], lvl, tint, dir: LOOKS[sf].hug ? direction(rings) : 0 })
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
      for (const p of r?.paint ?? []) if (!!p.under === under) push(p.s, p.r, [p.p, ...(p.holes ?? [])].map(cm), undefined, p.tint)
    }
  added(true)
  for (const p of s.paint) push(p.s, p.r, p.p, p.lvl)
  for (const [x, y, sf] of r?.repaint ?? [])
    for (let a = areas.length - 1; a >= 0; a--)
      if (inRings(x * 100, y * 100, areas[a].rings)) {
        areas[a].s = sf
        areas[a].dir = LOOKS[sf].hug ? direction(areas[a].rings) : 0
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
  let seg: [number, number][] = []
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
    if (areas[a].r === 'water')
      return wetEdge.has(p) ? Math.max(Math.min(g, areas[a].lvl! / 100 + 0.02), areas[a].lvl! / 100 - 0.25) : areas[a].lvl! / 100 - 1.1
    if (wetEdge.has(p)) {
      const w = areas.find(q => q.r === 'water' && x >= q.box[0] - 2 && x <= q.box[2] + 2 && y >= q.box[1] - 2 && y <= q.box[3] + 2)
      if (w) return Math.max(Math.min(g, w.lvl! / 100 + 0.02), w.lvl! / 100 - 0.25)
    }
    return g + lift(isRoad(a), x, y)
  }
  const byArea: number[][] = areas.map(() => [])
  for (let i = 0; i < label.length; i++) if (flat(i * 3) !== 0) byArea[label[i]].push(i)
  const water = new Mesh(),
    rnd = random(s.id)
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
    const ox = s.e % 720,
      oy = s.n % 720
    const put = (q: number) => {
      let v = seen.get(q)
      if (v === undefined) {
        const x = px[q] / 100,
          y = py[q] / 100,
          nn = t.normal(x, y),
          X = x + ox,
          Y = y + oy
        v = m.vert(x, y, height(q, a), nn[0], nn[1], nn[2], X * c + Y * n, -X * n + Y * c)
        seen.set(q, v)
      }
      return v
    }
    for (const i of list) {
      const [p0, p1, p2] = [tri[i * 3], tri[i * 3 + 1], tri[i * 3 + 2]].map(put)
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
    // kerbs: walk every edge between carriageway and anything higher, with the road on the left
    const next = new Map<number, number[]>()
    for (let e = 0; e < tri.length; e++) {
      const o = half[e]
      if (o < 0) continue
      const a = label[(e / 3) | 0],
        b = label[(o / 3) | 0]
      if (!isRoad(a) || isRoad(b) || areas[b].r === 'water') continue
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
    for (const l of chains) {
      if (l.length < 2) continue
      // stones of about a metre, each its own shade of granite
      const path: [number, number][] = [[px[l[0]] / 100, py[l[0]] / 100]]
      for (let i = 1; i < l.length; i++) {
        const [x0, y0] = path[path.length - 1],
          x1 = px[l[i]] / 100,
          y1 = py[l[i]] / 100,
          d = Math.hypot(x1 - x0, y1 - y0),
          n = Math.max(1, Math.round(d))
        if (d < 0.02) continue
        for (let k = 1; k <= n; k++) path.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n])
      }
      if (path.length < 2) continue
      const closed = l[0] === l[l.length - 1],
        off = mitres(path, closed),
        z = path.map(([x, y]) => {
          const g = t.at(x, y),
            k = s.drops.length ? drop(x * 100, y * 100) : 1
          return [g - LIFT * k, g + LIFT * k + 0.012]
        })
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
        over.face(
          [
            at(a, oa, -0.33, z[i][0] + 0.006),
            at(a, oa, -0.01, z[i][0] + 0.006),
            at(b, ob, -0.01, z[i + 1][0] + 0.006),
            at(b, ob, -0.33, z[i + 1][0] + 0.006),
          ],
          { mat: 'sett', tint: '#6f6c68', uv: 1.25 },
        )
      }
    }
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
  if (fine)
    for (const [a, ar] of areas.entries())
      if (ar.r === 'road' && ar.s === 'asphalt') {
        // patches, manholes and drains give plain asphalt a history
        const n = Math.round(((ar.box[2] - ar.box[0]) * (ar.box[3] - ar.box[1])) / 9e6) + 2
        for (let i = 0, tries = 0; i < n && tries < n * 12; tries++) {
          const x = rnd.range(ar.box[0], ar.box[2]) / 100,
            y = rnd.range(ar.box[1], ar.box[3]) / 100
          if (
            areaAt(x * 100, y * 100) !== a ||
            [
              [1.6, 0],
              [-1.6, 0],
              [0, 1.6],
              [0, -1.6],
            ].some(o => areaAt((x + o[0]) * 100, (y + o[1]) * 100) !== a)
          )
            continue
          i++
          const turn = ar.dir + rnd() * 0.1,
            c = Math.cos(turn),
            q = Math.sin(turn)
          if (rnd.chance(0.45)) {
            const R = 0.33,
              ring = Array.from({ length: 14 }, (_, k): V3 => {
                const w = (k / 14) * Math.PI * 2,
                  X = x + Math.cos(w) * R,
                  Y = y + Math.sin(w) * R
                return [X, Y, roadZ(X, Y) + 0.007]
              })
            over.face(ring, { mat: 'metal', tint: '#4b4a48' })
            over.face(
              ring.map(v => [x + (v[0] - x) * 0.72, y + (v[1] - y) * 0.72, v[2] + 0.002] as V3),
              { mat: 'concrete', tint: '#6a6864' },
            )
          } else {
            const w = rnd.range(0.5, 1.5),
              h = rnd.range(0.8, 3)
            over.face(
              [
                [-w, -h],
                [w, -h],
                [w, h],
                [-w, h],
              ].map(([u, v]): V3 => {
                const X = x + (u * c - v * q) / 2,
                  Y = y + (u * q + v * c) / 2
                return [X, Y, roadZ(X, Y) + 0.006]
              }),
              { mat: 'asphalt', tint: rnd.pick(['#45464a', '#5f6064', '#4d4e52']) },
            )
          }
        }
      }

  const surface = new Uint8Array(fine ? MAP_CELLS * MAP_CELLS : 0),
    code = areas.map((a, i) => (i === 0 ? (dense ? 4 : 7) : SURFACE_CODE[a.s]))
  if (fine)
    for (let j = 0; j < MAP_CELLS; j++)
      for (let i = 0; i < MAP_CELLS; i++) {
        const cell = pick[Math.floor(j / 10) * N + Math.floor(i / 10)]
        surface[j * MAP_CELLS + i] = code[cell.length === 1 ? cell[0] : areaAt(i * 50 + 25, j * 50 + 25)]
      }
  return {
    surface,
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
