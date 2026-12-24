// Builds one block: survey + recipe in, arrays for the graphics card out. Runs unchanged in the browser's workers
// and in Node, where the checks use it.
import { SPECIES } from './species.ts'
import { columnsOf, type Columns } from './columns.ts'
import { buildGround, terrainOf, type Terrain } from './ground.ts'
import { building, SIDES, type Out, type Site } from './building.ts'
import { Panes, type PackedPanes } from './glass.ts'
import { Mesh, type Packed, type V3 } from './mesh.ts'
import { furnish } from './furnish.ts'
import { place, type Part } from './landmark.ts'
import { compass, random } from './shapes.ts'
import { Stains, type PackedStains } from './stains.ts'
import { STYLES } from './styles.ts'
import type { BuildingEdit, Compass, Recipe, Sign, Survey, SurveyBuilding } from './types.ts'

export type Instances = { trees: number[]; cars: number[]; bikes: number[] }
export type BlockOut = {
  id: string
  e: number
  n: number
  fine: boolean
  solid: Packed
  over: Packed
  stains: PackedStains
  water: Packed
  clear: Packed
  panes: PackedPanes
  signs: Sign[]
  inst: Instances
  collider: { pos: Float32Array; idx: Uint32Array } | null
  /** What the ground is made of in half-metre squares, see SURFACE_CODE. The upper four bits: which of `lawns` a lawn has for its colour, from 1. */ surface: Uint8Array
  /** Colours the recipe gives to lawns, 0xrrggbb. */ lawns: number[]
  /** Ground height every metre, 251 × 251, row by row from the south-west (close blocks only). */ heights: Float32Array
  /** What light meets on its way through the block. */ columns: Columns
  stats: { tris: number; windows: number; failed: number; ms: number }
  notes: string[]
}

/** Answers "is there a building here?" quickly. */
export function occupancy(s: Survey, hide: Set<string>) {
  const C = 1000,
    W = 34,
    off = 4,
    cells = new Map<number, { id: string; top: number; foot: number[][]; box: number[] }[]>()
  const put = (id: string, top: number, foot: number[][]) => {
    const f = foot[0]
    if (!f?.length) return
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9
    for (let i = 0; i < f.length; i += 2) {
      x0 = Math.min(x0, f[i])
      x1 = Math.max(x1, f[i])
      y0 = Math.min(y0, f[i + 1])
      y1 = Math.max(y1, f[i + 1])
    }
    const e = { id, top, foot, box: [x0, y0, x1, y1] }
    for (let j = Math.max(0, Math.floor(y0 / C) + off); j <= Math.min(W - 1, Math.floor(y1 / C) + off); j++)
      for (let i = Math.max(0, Math.floor(x0 / C) + off); i <= Math.min(W - 1, Math.floor(x1 / C) + off); i++) {
        const k = j * W + i,
          l = cells.get(k)
        l ? l.push(e) : cells.set(k, [e])
      }
  }
  for (const b of s.buildings) if (b.cls !== 51009 && b.t?.building !== 'roof' && !hide.has(b.id)) put(b.id, (b.z + b.h) / 100, b.foot)
  for (const b of s.near) put('', (b.z + b.h) / 100, b.foot)
  const inside = (x: number, y: number, rs: number[][]) => {
    let c = false
    for (const r of rs)
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
        if (r[i + 1] > y !== r[j + 1] > y && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c
    return c
  }
  return (xm: number, ym: number, z: number, self = '-') => {
    const x = xm * 100,
      y = ym * 100,
      l = cells.get((Math.floor(y / C) + off) * W + Math.floor(x / C) + off)
    if (!l) return false
    for (const e of l)
      if (e.id !== self && z < e.top - 0.25 && x >= e.box[0] && x <= e.box[2] && y >= e.box[1] && y <= e.box[3] && inside(x, y, e.foot))
        return true
    return false
  }
}
function streets(s: Survey) {
  const seg: [number, number, number, number, string][] = []
  for (const r of s.roads)
    for (let i = 0; i + 3 < r.p.length; i += 2) seg.push([r.p[i] / 100, r.p[i + 1] / 100, r.p[i + 2] / 100, r.p[i + 3] / 100, r.n])
  return (x: number, y: number) => {
    let bd = 1e9,
      name = ''
    for (const [a, b, c, d, n] of seg) {
      const dx = c - a,
        dy = d - b,
        t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))),
        q = Math.hypot(a + dx * t - x, b + dy * t - y)
      if (q < bd) {
        bd = q
        name = n
      }
    }
    return bd < 1e8 ? { d: bd, name } : null
  }
}

export function siteOf(s: Survey, t: Terrain, hide: Set<string>): Site {
  return { ground: (x, y) => t.at(x, y) + 0.06, taken: occupancy(s, hide), street: streets(s), dense: s.cover > 0.3 }
}

/** What the recipe wants of a house: an arcade or a gable on its street front, and on which named sides an arcade. */
function wishOf(b: SurveyBuilding, e?: BuildingEdit) {
  const has = (l?: { arcade?: unknown; gable?: string }) => ({ arcade: !!l?.arcade, gable: !!l?.gable && l.gable !== 'none' }),
    style = has(e?.style ? STYLES[e.style]?.(random((b.parent ?? b.id) + 's'), b) : undefined),
    street = e?.arcade === undefined ? style.arcade : has(e).arcade,
    sides = Object.entries(e?.sides ?? {}).flatMap(([k, q]) => (q.arcade ? [k] : []))
  return { front: street || (e?.gable === undefined ? style.gable : has(e).gable), street, sides, arcade: street || sides.length > 0 }
}
/** Does the arcade of another house go on at a point just behind a front that looks along n? */
function arcades(s: Survey, hide: Set<string>, edit: (b: SurveyBuilding) => BuildingEdit | undefined): Site['arcade'] {
  const row = s.buildings
      .filter(b => !hide.has(b.id))
      .map(b => ({ b, w: wishOf(b, edit(b)) }))
      .filter(q => q.w.arcade)
      .map(q => ({ ...q, here: occupancy({ ...s, buildings: [q.b], near: [] }, new Set()) })),
    // a side is named by where it looks or by a point on it
    same = (k: string, x: number, y: number, n: V3) => {
      const [X, Y] = k.split(',').map(Number),
        turn = Math.abs(compass(n) - 45 * SIDES.indexOf(k as Compass))
      return k.includes(',') ? Math.abs((X - x) * n[0] + (Y - y) * n[1]) < 2 : Math.min(turn, 360 - turn) < 45
    }
  return (x, y, n, self) => row.some(q => q.b.id !== self && q.here(x, y, -1e9) && (q.w.street || q.w.sides.some(k => same(k, x, y, n))))
}
/** The survey often splits a house into the part over the arcade and the rest behind it. Only the part on the street gets
 *  the arcade and the gable, and the shops of the whole house open into the passage. */
function streetParts(s: Survey, r: Recipe | undefined, hide: Set<string>, street: Site['street']) {
  const out = new Map<string, { b: SurveyBuilding; edit?: BuildingEdit }>()
  const houses = new Map<string, SurveyBuilding[]>()
  for (const b of r?.buildings ? s.buildings : [])
    if (b.parent && !hide.has(b.id)) houses.set(b.parent, [...(houses.get(b.parent) ?? []), b])
  for (const parts of houses.values()) {
    if (parts.length < 2) continue
    const near = parts
      .map(b => ({ b, w: wishOf(b, r!.buildings![b.id]) }))
      .filter(q => q.w.front || q.w.arcade) // first, so that other houses cost nothing
      .map(({ b, w }) => {
        const f = b.foot[0] ?? []
        let d = 1e9
        for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) {
          const q = street((f[i] + f[j]) / 200, (f[i + 1] + f[j + 1]) / 200)
          if (q) d = Math.min(d, q.d - (q.name === b.t?.['addr:street'] ? 12 : 0)) // the address says which street counts
        }
        return { b, d, w }
      })
      .sort((a, c) => a.d - c.d)
    if (!near.length) continue
    for (const q of near.slice(1))
      if (q.w.front) out.set(q.b.id, { b: q.b, edit: { ...r!.buildings![q.b.id], arcade: null, gable: 'none' } })
    if (!near[0].w.arcade) continue
    const shops = parts.flatMap(b => b.shops ?? [])
    for (const b of parts)
      if (b === near[0].b || b.shops)
        out.set(b.id, { edit: r!.buildings![b.id], ...out.get(b.id), b: { ...b, shops: b === near[0].b ? shops : undefined } })
  }
  return out
}

/** `parts` are the finished landmarks of the block, already placed in block metres. */
export function assemble(s: Survey, r: Recipe | undefined, fine: boolean, parts: Part[] = []): BlockOut {
  const t0 = performance.now(),
    hide = new Set([...(r?.hide ?? []), ...(r?.landmarks ?? []).flatMap(l => l.replaces ?? [])]),
    t = terrainOf(s),
    m = new Mesh(),
    over = new Mesh(),
    stains = new Stains(),
    hit = new Mesh(),
    clear = new Mesh(),
    panes = new Panes(),
    signs: Sign[] = (r?.signs ?? []).map(q => ({ ...q, at: [q.at[0], q.at[1], t.at(q.at[0], q.at[1]) + q.at[2]] as const }))
  const g = buildGround(s, r, t, m, over, fine, stains),
    site = siteOf(s, t, hide)
  site.ground = g.z
  const out: Out = { notes: [], fine, m, panes, clear, hit, signs, plants: [], stains }
  const split = streetParts(s, r, hide, site.street)
  const editOf = (b: SurveyBuilding) => (split.has(b.id) ? split.get(b.id)!.edit : r?.buildings?.[b.id])
  if (r?.buildings) site.arcade = arcades(s, hide, editOf)
  for (const b of s.buildings)
    if (!hide.has(b.id))
      try {
        building(split.get(b.id)?.b ?? b, editOf(b), site, out)
      } catch (e) {
        throw new Error(`block ${s.id}, building ${b.id}: ${(e as Error).message}`)
      }
  parts.forEach((p, i) => {
    m.wear = r?.landmarks?.[i]?.wear ?? 1
    place(p, out)
  })
  m.wear = 1
  const inst = furnish(s, r, g, site, out, over)
  for (const [x, y, z, h, seed] of out.plants) {
    const palm = h > 1.9
    inst.trees.push(x, y, z, h, h * (palm ? 0.4 : 0.55), SPECIES.indexOf(palm ? 'palm' : 'shrub'), seed)
  }
  let collider: BlockOut['collider'] = null
  if (fine) {
    // everything solid in one compact mesh, in renderer axes
    const map = new Map<number, number>(),
      pos: number[] = [],
      idx: number[] = []
    const take = (q: Mesh, k: number) => {
      for (let i = 0; i < q.hards; i++) {
        const v = q.hard[i],
          key = v * 2 + k
        let j = map.get(key)
        if (j === undefined) {
          j = pos.length / 3
          map.set(key, j)
          pos.push(q.pos[v * 3], q.pos[v * 3 + 2], -q.pos[v * 3 + 1])
        }
        idx.push(j)
      }
    }
    take(m, 0)
    take(hit, 1)
    collider = { pos: new Float32Array(pos), idx: new Uint32Array(idx) }
  }
  const columns = columnsOf(m, panes, t.at),
    heights = new Float32Array(fine ? 251 * 251 : 0)
  if (fine)
    for (let j = 0; j <= 250; j++) for (let i = 0; i <= 250; i++) heights[j * 251 + i] = g.z(Math.min(249.99, i), Math.min(249.99, j))
  return {
    id: s.id,
    e: s.e,
    n: s.n,
    fine,
    solid: m.pack(),
    over: over.pack(),
    stains: stains.pack(),
    water: g.water.pack(),
    clear: clear.pack(),
    panes: panes.pack(),
    signs,
    inst,
    collider,
    surface: g.surface,
    lawns: g.lawns,
    heights,
    columns,
    notes: out.notes,
    stats: { tris: m.tris + over.tris + stains.verts / 2, windows: panes.count, failed: g.failed, ms: performance.now() - t0 },
  }
}
/** Buffers a worker can hand over without copying. */
export const transferables = (b: BlockOut): ArrayBuffer[] => {
  const l: ArrayBuffer[] = []
  const take = (o: object) => {
    for (const v of Object.values(o)) if (ArrayBuffer.isView(v)) l.push(v.buffer as ArrayBuffer)
  }
  for (const p of [b.solid, b.over, b.stains, b.water, b.clear, b.panes, b.columns]) take(p)
  if (b.collider) take(b.collider)
  l.push(b.surface.buffer as ArrayBuffer, b.heights.buffer as ArrayBuffer)
  return l
}
