// Street fronts from measurements, shared by the houses along Frauenstraße. The kit raises each surveyed house as usual, roof, sides
// and back; only its wall on the street is taken out and put back by hand: openings with a depth, frames with a profile, sills, roller
// shutters, shop windows with something in them, gutters and pipes.
//
// A front is a sheet of paper: u runs along the wall from its left end, seen from the street, and v up from the survey's foot of the house.
import { hole, lump, type Opening } from '../../../../../kit/classical.ts'
import { building, outOf } from '../../../../../kit/building.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { LAYER } from '../../../../../kit/materials.ts'
import { cross, dot, normalOf, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { under } from '../../../../../kit/stains.ts'
import type { BuildingEdit, SurveyBuilding, WindowLook } from '../../../../../kit/types.ts'
import { ground, NEXT, PLANS } from './plans.ts'

type Room = WindowLook['room']
export const ZINC: Paint = { mat: 'metal', tint: '#8d9295' },
  IRON: Paint = { mat: 'metal', tint: '#45484a' },
  DARK: Paint = { mat: 'paint', tint: '#2b2d2f' },
  WHITE: Paint = { mat: 'paint', tint: '#e4e3dd' }
/** Plastered white inside an opening, as most of the sunny side has it. */
export const REVEAL: Paint = { mat: 'plaster', tint: '#dedbd0' }
/** Frames on the shady side: next to them the blue of the sky must not turn a warm white into yellow. */
export const COOL = '#e6e9eb'
const PALE = '#e6e5df'
/** Red brick in pale mortar, as most houses here have it. On four fronts, laid flat from street photos, one course is 7.4 to 7.8 cm high:
 *  the old imperial format, 26 by 7.7 cm with its joint. The kit's `brick` comes to that at this scale once `bond` has drawn it out. */
export const clinker = (tint: string, turn = false) => ({ mat: 'brick' as const, tint, uv: 1.085, turn })
/** Smooth clinker with narrow joints darker than the stone, 7.1 cm a course (measured 6.9 to 7.5): nos. 11, 14 to 17 and 21. The kit's
 *  `paving-red` would have the right outline, but there every stone gets a shade of its own, and a wall of it looks like patchwork. */
export const flush = (tint: string, turn = false, uv = 1.95) => ({ mat: 'paving-small' as const, tint, uv, turn })
/** The kit's bricks are 24 cm long at a height of 8.4, and its small paving stones are nearly square. So the last thing a house gets is its
 *  bricks drawn out lengthwise. Once for every part, however often it is used. */
export function bond(out: Part, seen = new Map<Part, true>()): Part {
  if (seen.has(out)) return out
  seen.set(out, true)
  const { col, uv, verts } = out.m
  for (let i = 0; i < verts; i++) {
    const layer = col[i * 4 + 3]
    if (layer === LAYER.brick) uv[i * 2] /= 1.176
    else if (layer === LAYER['paving-small']) uv[i * 2] /= 2.8
  }
  for (const u of out.uses) bond(u.part, seen)
  return out
}

// ---- the house behind the front
const inside = (x: number, y: number, r: number[]) => {
  let c = false
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
    if (r[i + 1] > y !== r[j + 1] > y && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c
  return c
}
const LOW = 0.25, // a neighbour that is only this much higher does not count, as in the kit
  taken = (x: number, y: number, z: number, self?: string) =>
    Object.values(PLANS).some(p => p.id !== self && z < (p.z + p.h) / 100 - LOW && inside(x * 100, y * 100, p.foot[0])) ||
    NEXT.some(([top, r]) => z < top / 100 - LOW && inside(x * 100, y * 100, r))

/** The surveyed house without its walls on the given lines. It stands in the block's own metres, heights above sea level. */
export function house(plan: SurveyBuilding, edit: BuildingEdit, fronts: readonly (readonly [V2, V2])[], fine: boolean): Part {
  const out = new Part(),
    open = (w: number[]) =>
      fronts.some(([a, b]) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          [s, t] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
        for (let i = 0; i < w.length; i += 3) {
          const [x, y] = [w[i] / 100 - a[0], w[i + 1] / 100 - a[1]],
            u = x * s + y * t
          if (Math.abs(x * t - y * s) > 0.12 || u < -0.15 || u > l + 0.15) return false
        }
        return true
      })
  // no street: the kit would hang the front door and the house number on a wall in the yard
  building({ ...plan, walls: plan.walls.filter(w => !open(w)) }, edit, { ground, taken, street: () => null, dense: true }, outOf(out, fine))
  out.m.solid = false
  out.hit.solid = true
  return out
}

/** The wall from a to b as a sheet, seen from the street with a on the left. `z` is its zero above sea level. */
export function line(a: V2, b: V2, z: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { L, f: new Face([a[0], a[1], z], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]) }
}
/** Something to bump into where the wall is, holes or not. */
export const bump = (out: Part, f: Face, u0: number, v0: number, u1: number, v1: number) =>
  out.hit.face([f.at(u0, v0), f.at(u1, v0), f.at(u1, v1), f.at(u0, v1)], 'plain')

/** Dirt that rain has thrown up at the foot of a wall. */
export function foot(out: Part, f: Face, L: number, strength = 0.6) {
  const r = random(`${f.o[0]} ${f.o[1]} foot`)
  for (let u = r.range(-0.3, 0.8); u < L - 0.4; u += r.range(1.6, 3.6)) {
    const w = r.range(1.2, 3),
      [x, y] = f.at(u + w / 2, 0),
      z = ground(x, y) - f.o[2]
    out.stain('damp', f, Math.max(0, u), z - 0.08, Math.min(L, u + w), z + r.range(0.35, 0.85), strength * r.range(0.5, 1), 0.035)
  }
}
export type Ring = readonly V2[]
/** `open`: one can look into it, as into a shop window with a room of its own or a recess. */
type Inset = Part & { open?: boolean }
/** Away from the morning sun (bearing 122)? Shadows are cast by the backs of things: a thin wall on the far side of a house would let
 *  light through at every edge of a window. */
const shady = (f: Face) => f.n[0] * 0.848 - f.n[1] * 0.53 < 0.12
/** Corners of a rectangle, for walls and holes. */
export const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
/** A piece of the front in one material, `d` in front of its zero, with everything that is set into it. Rain streaks run down from its
 *  upper edge unless `streaks` is 0. */
export function skin(out: Part, f: Face, ring: Ring, p: Paint, list: readonly Opening[], fine: boolean, d = 0, streaks = 0.5) {
  const g = d ? new Face(f.at(0, 0, d), f.n, f.t) : f,
    rings = fine ? list.map(h => h.ring(g, h.u, h.v)) : []
  out.m.face(
    ring.map(q => g.at(q[0], q[1])),
    p,
    rings,
  )
  for (const h of list) out.on(g, h.part, h.u, h.v)
  // so a second sheet stands behind it in the dark, open only where one can look in
  if (fine && shady(f)) {
    const b = new Face(g.at(0, 0, -0.42), f.n, f.t)
    out.m.face(
      ring.map(q => b.at(q[0], q[1])),
      { mat: 'plain', tint: '#1d1b19' },
      list.filter(h => (h.part as Inset).open).map(h => h.ring(b, h.u, h.v)),
    )
  }
  if (!fine || !streaks) return g
  const [us, vs] = [ring.map(q => q[0]), ring.map(q => q[1])],
    [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)],
    holes = rings.map(r => {
      const q = r.map(p => g.uv(p)),
        [a, b] = [q.map(p => p[0]), q.map(p => p[1])]
      return { u0: Math.min(...a) - u0, u1: Math.max(...a) - u0, v0: Math.min(...b), v1: Math.max(...b) }
    })
  if (ring.length === 4)
    under(u1 - u0, v1, Math.min(1.1, (v1 - v0) * 0.4), holes, (a, b, c, e) => out.stain('ledge', g, a + u0, b, c + u0, e, streaks))
  return g
}
/** Edge of a wall that stands `d` in front of the one next to it: closes the gap at the top, the sides or below. */
export const step = (out: Part, f: Face, a: V2, b: V2, d0: number, d1: number, p?: Paint) =>
  out.m.face([f.at(a[0], a[1], d0), f.at(b[0], b[1], d0), f.at(b[0], b[1], d1), f.at(a[0], a[1], d1)], p)

// ---- joinery
/** A flat frame with its inner flanks: `e` wide, its front at depth d, the flanks running back to `back`. */
function rim(
  m: Mesh,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  e: number | [number, number, number, number],
  d: number,
  back: number,
) {
  const [l, b, r, t] = typeof e === 'number' ? [e, e, e, e] : e,
    o = rect(u0, v0, u1, v1),
    i = rect(u0 + l, v0 + b, u1 - r, v1 - t)
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4
    if ([b, r, t, l][k] <= 0) continue
    m.face([f.at(...o[k], d), f.at(...o[j], d), f.at(...i[j], d), f.at(...i[k], d)])
    m.face([f.at(...i[k], d), f.at(...i[j], d), f.at(...i[j], back), f.at(...i[k], back)])
  }
}
/** A slab that leans a little outwards: window sills of stone or sheet metal. */
function sill(m: Mesh, f: Face, u0: number, u1: number, back: number, out: number, th: number, p: Paint) {
  const a = (u: number, v: number, d: number) => f.at(u, v, d),
    [hi, lo] = [-0.012, -0.012 - th]
  m.paint(p)
  m.face([a(u0, hi, out), a(u1, hi, out), a(u1, 0.018, back), a(u0, 0.018, back)])
  m.face([a(u0, lo, out), a(u1, lo, out), a(u1, hi, out), a(u0, hi, out)])
  m.face([a(u0, lo, 0), a(u1, lo, 0), a(u1, lo, out), a(u0, lo, out)])
  m.face([a(u0, lo, 0), a(u0, lo, out), a(u0, hi, out), a(u0, 0.004, 0)])
  m.face([a(u1, lo, out), a(u1, lo, 0), a(u1, 0.004, 0), a(u1, hi, out)])
}
/** Roller shutter: narrow slats with a groove between them and a bar at the lower end. */
function slats(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, d: number, p: Paint) {
  const n = Math.max(1, Math.round((v1 - v0) / 0.056)),
    s = (v1 - v0) / n,
    row = (a: number, da: number, b: number, db: number) => m.face([f.at(u0, a, da), f.at(u1, a, da), f.at(u1, b, db), f.at(u0, b, db)])
  m.paint(p)
  for (let i = 0; i < n; i++) {
    const a = v0 + i * s
    row(a, d + 0.01, a + s - 0.009, d + 0.004)
    row(a + s - 0.009, d + 0.004, a + s, d - 0.004)
  }
  f.block(m, u0, v0 - 0.035, u1, v0, d - 0.008, d + 0.012)
  f.panel(m, u0, v0, u1, v1, d - 0.0045, typeof p === 'object' ? { ...p, k: 0.45 } : p)
}
export type Win = {
  w: number
  h: number
  /** Sashes from left to right as shares of the width. */ sashes?: readonly number[]
  /** Height of a light across the top. */ light?: number
  /** Glazing bars inside each sash: columns and rows. */ bars?: [number, number]
  frame?: string
  /** Visible width of a sash. */ e?: number
  /** How far the frame stands back in the wall and what the sides of the opening are made of. */ deep?: number
  side: Paint
  sill?: Paint | null
  /** How far the sill stands out, how thick it is, and how much wider than the opening on each side. */ ledge?: [number, number, number]
  /** Bricks standing upright over the opening, 0.24 m high. */ lintel?: Paint
  /** Blocks of stone round the opening: width at the sides and on top, height of the sill block, how far they stand out. */ stone?: {
    e: number
    foot: number
    d: number
    p: Paint
  }
  /** Colour of the roller shutter. Its rails and its case are always there, how far it is down is said for each window. */ shutter?: string
  room?: Room
  seed?: number
}
const LINTEL = 0.24
/** One window, its origin in the middle of the opening's lower edge. `shut`: how far the roller shutter is down, 0 to 1. */
function casement(o: Win, shut: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    { w, h, light = 0, bars = [1, 1], deep = 0.13, e = 0.07 } = o,
    split = o.sashes ?? [1],
    even = split.every(s => Math.abs(s - split[0]) < 0.01),
    look: WindowLook = {
      w,
      h,
      sill: 0,
      sashes: even ? split.length : 1,
      transom: light ? (h - light) / h : 0,
      bars: fine ? [1, 1] : bars,
      frame: o.frame ?? PALE,
      fw: fine ? e + 0.03 : e + 0.05,
      deep,
      arch: 0,
      room: o.room ?? 'home',
    },
    f = new Face([-w / 2, 0, 0], [0, -1, 0]),
    paint: Paint = { mat: 'paint', tint: o.frame ?? PALE },
    cover: Paint = { mat: 'paint', tint: o.shutter ?? PALE },
    seed = random(`${w} ${h} ${o.seed ?? 1} ${shut}`)()
  m.solid = false
  const q = o.stone
  if (!fine) {
    if (q) f.panel(m, -q.e, -q.foot, w + q.e, h + q.e, 0.015, q.p)
    p.panes.add(f, 0, 0, w, h, 0.03, look, seed)
    if (shut > 0.04) f.panel(m, 0, h * (1 - shut), w, h, 0.05, cover)
    return p
  }
  if (q) {
    // sill block and lintel run through, the jambs stand between them in two pieces each
    f.block(m, -q.e, -q.foot, w + q.e, 0, 0, q.d, q.p)
    f.block(m, -q.e, h, w + q.e, h + q.e, 0, q.d, q.p)
    for (const [a, b] of [
      [-q.e, 0],
      [w, w + q.e],
    ])
      for (const [c, d, k] of [
        [0, h * 0.46 - 0.004, 0.96],
        [h * 0.46 + 0.004, h, 1.03],
      ])
        f.block(m, a, c, b, d, 0, q.d, typeof q.p === 'object' ? { ...q.p, k } : q.p)
  }
  // the opening: two sides and the top; the bottom lies under the sill
  const top = o.lintel ? h + LINTEL : h
  if (o.lintel) f.panel(m, 0, h, w, top, 0, o.lintel)
  m.paint(o.side)
  m.face([f.at(0, 0, 0), f.at(0, 0, -deep), f.at(0, h, -deep), f.at(0, h, 0)])
  m.face([f.at(w, 0, -deep), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -deep)])
  m.face([f.at(0, h, -deep), f.at(w, h, -deep), f.at(w, h, 0), f.at(0, h, 0)])
  if (o.sill === null) m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0, -deep), f.at(0, 0, -deep)])
  // frame, then the sashes just behind it, then the glass
  const F = 0.045,
    top0 = h - light
  m.paint(paint)
  rim(m, f, 0, 0, w, h, F, -deep, -deep - 0.025)
  if (light) f.block(m, F, top0 - 0.03, w - F, top0 + 0.03, -deep - 0.03, -deep)
  for (const [v0, v1, lit] of light
    ? [
        [F - 0.005, top0 - 0.025, 0],
        [top0 + 0.025, h - F + 0.005, 1],
      ]
    : [[F - 0.005, h - F + 0.005, 0]]) {
    let u = F - 0.005
    const W = w - 2 * u,
      [nx, ny] = lit ? [1, 1] : bars
    for (const s of split) {
      const [a, b] = [u, u + s * W]
      m.paint(paint)
      rim(m, f, a, v0, b, v1, e, -deep - 0.014, -deep - 0.055)
      for (let i = 1; i < nx; i++) {
        const c = a + e + ((b - a - 2 * e) * i) / nx
        f.block(m, c - 0.013, v0 + e, c + 0.013, v1 - e, -deep - 0.055, -deep - 0.02)
      }
      for (let i = 1; i < ny; i++) {
        const c = v0 + e + ((v1 - v0 - 2 * e) * i) / ny
        f.block(m, a + e, c - 0.013, b - e, c + 0.013, -deep - 0.055, -deep - 0.02)
      }
      u = b
    }
  }
  p.panes.add(f, 0.02, 0.02, w - 0.02, h - 0.02, -deep - 0.055, look, seed)
  if (o.shutter) {
    m.paint(cover)
    for (const [a, b] of [
      [0, 0.05],
      [w - 0.05, w],
    ])
      f.block(m, a, 0.015, b, h, -deep, -deep + 0.035)
    slats(m, f, 0.045, w - 0.045, Math.min(h - 0.07, h * (1 - shut)), h, -deep + 0.016, cover)
  }
  if (o.sill !== null) {
    const [out, th, more] = o.ledge ?? [0.045, 0.045, 0.03]
    sill(m, f, -more, w + more, -deep - 0.01, out, th, o.sill ?? ZINC)
    p.stain('sill', f, -more - 0.04, -0.95 - th, w + more + 0.04, -th - 0.01, 0.55)
  }
  return p
}
/** A window that is hung into a wall again and again: `(u, v, shut)` with u its middle and v the lower edge of the opening. Windows with
 *  their shutters equally far down share one model. */
export function windows(o: Win, fine: boolean) {
  const made = new Map<number, Part>()
  return (u: number, v: number, shut = 0): Opening => {
    const part = made.get(shut) ?? casement(o, shut, fine)
    made.set(shut, part)
    return { u, v, part, ring: (f, u, v) => hole(f, u, v, o.w, o.h + (o.lintel ? LINTEL : 0)) }
  }
}

/** What fills one field of a shopfront or a door: a window into a room, a real shop window, a closed panel, a glazed or a closed door
 *  leaf, glass with a white curtain hanging close behind it, or nothing, where one can look or walk through. */
export type Field = 'glass' | 'show' | 'solid' | 'leaf' | 'wood' | 'bare' | 'drape'
/** What hangs behind the panes of one column of a shop window: a white roller blind let down by this share of the height, sheets of paper
 *  (columns, rows, from and to which share of the width), small print (left, top and width as shares), half a curtain on a rod as high as this
 *  share, or a cloth of this colour over everything while the shop is empty. */
export type Behind = {
  blind?: number
  sheets?: readonly [number, number, number, number]
  print?: readonly [number, number, number]
  cafe?: number
  cloth?: string
}
export type Goods = 'books' | 'pots' | 'plants' | 'food' | 'cloth' | 'stoves' | 'none'
export type Grid = {
  w: number
  h: number
  /** Columns from left to right: width, then the fields from the bottom up with their heights. 0 takes what is left. */
  cols: readonly (readonly [number, readonly (readonly [number, Field])[]])[]
  frame: Paint
  /** Width of the frame. */ e?: number
  deep?: number
  side: Paint
  sill?: Paint | null
  ledge?: [number, number, number]
  /** Closed panels, and door leaves without glass. */ fill?: Paint
  door?: Paint
  /** How the closed leaf is made. */ leaf?: 'boards' | 'panels' | 'flat'
  room?: Room
  goods?: Goods
  /** Depth of the shop window. */ stage?: number
  /** Colour of the walls behind the goods. */ wall?: string
  /** Tongues of flame in this colour, stuck on the glass along its lower edge. */ flames?: string
  /** What hangs behind the panes, column by column. */ behind?: readonly (Behind | null)[]
  /** A rail of small lamps under the ceiling. */ lamps?: boolean
  /** On which side the leaf has its handle: 1 right, −1 left. */ hand?: 1 | -1
  seed?: number
}
const shares = (all: number, l: readonly number[]) => {
  const rest = all - l.reduce((s, v) => s + v, 0),
    n = l.filter(v => !v).length
  return l.map(v => v || rest / n)
}
/** Shopfronts, doors with side lights, glazed stairs: a grid of posts and rails. Its origin is the lower left corner. */
export function grid(o: Grid, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    { w, h, e = 0.06, deep = 0.12, room = 'shop' } = o,
    f = new Face([0, 0, 0], [0, -1, 0]),
    r = random(`${w} ${h} ${o.seed ?? 1}`),
    look = (fw: number): WindowLook => ({
      w,
      h,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: typeof o.frame === 'object' && typeof o.frame.tint === 'string' ? o.frame.tint : '#333333',
      fw,
      deep,
      arch: 0,
      room,
    }),
    seed = r()
  m.solid = false
  const ws = shares(
    w,
    o.cols.map(c => c[0]),
  )
  if (!fine) {
    f.panel(m, 0, 0, w, h, 0.03, o.frame)
    let u = 0
    o.cols.forEach(([, col], i) => {
      let v = 0
      const hs = shares(
        h,
        col.map(c => c[0]),
      )
      col.forEach(([, kind], k) => {
        const [a, b, c, d] = [u + e / 2, v + e / 2, u + ws[i] - e / 2, v + hs[k] - e / 2]
        if (kind === 'solid' || kind === 'wood') f.panel(m, a, b, c, d, 0.045, kind === 'wood' ? o.door : (o.fill ?? o.frame))
        else if (kind === 'bare') f.panel(m, a, b, c, d, 0.045, { mat: 'plain', tint: '#2c2b29' })
        else p.panes.add(f, a, b, c, d, 0.045, look(0.03), seed)
        v += hs[k]
      })
      u += ws[i]
    })
    return p
  }
  m.paint(o.side)
  m.face([f.at(0, 0, 0), f.at(0, 0, -deep), f.at(0, h, -deep), f.at(0, h, 0)])
  m.face([f.at(w, 0, -deep), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -deep)])
  m.face([f.at(0, h, -deep), f.at(w, h, -deep), f.at(w, h, 0), f.at(0, h, 0)])
  if (o.sill === undefined || o.sill === null) m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0, -deep), f.at(0, 0, -deep)])
  else {
    const [out, th, more] = o.ledge ?? [0.05, 0.05, 0.03]
    sill(m, f, -more, w + more, -deep - 0.01, out, th, o.sill)
  }
  const shown: [number, number, number, number][] = [],
    /** Column, pane, and the depth at which something may hang. */ glazed: [number, number, number, number, number, number][] = []
  let u = 0
  o.cols.forEach(([, col], i) => {
    const hs = shares(
      h,
      col.map(c => c[0]),
    )
    let v = 0
    col.forEach(([, kind], k) => {
      const edge: [number, number, number, number] = [
          i ? e / 2 : e,
          k ? e / 2 : e,
          i < ws.length - 1 ? e / 2 : e,
          k < col.length - 1 ? e / 2 : e,
        ],
        [a, b, c, d] = [u, v, u + ws[i], v + hs[k]]
      m.paint(o.frame)
      if (kind !== 'bare') rim(m, f, a, b, c, d, edge, -deep, -deep - 0.055)
      const [A, B, C, D] = [a + edge[0], b + edge[1], c - edge[2], d - edge[3]],
        back = -deep - 0.05
      if (kind === 'glass') p.panes.add(f, A, B, C, D, back, look(0.004), seed)
      else if (kind === 'show') {
        p.clear.face([f.at(A, B, back), f.at(C, B, back), f.at(C, D, back), f.at(A, D, back)], 'plain')
        shown.push([a, B, c, d])
        glazed.push([i, A, B, C, D, back - 0.02])
      } else if (kind === 'drape') {
        p.clear.face([f.at(A, B, back), f.at(C, B, back), f.at(C, D, back), f.at(A, D, back)], 'plain')
        const n = Math.max(4, Math.round((c - a) / 0.07)),
          fold = Array.from({ length: n + 1 }, (_, j) => [a + ((c - a) * j) / n, back - 0.1 - (j % 2 ? 0.045 : 0) - r.range(0, 0.02)])
        m.paint({ mat: 'plain', tint: '#e8e6e0' })
        for (let j = 0; j < n; j++)
          m.face([
            f.at(fold[j][0], b, fold[j][1]),
            f.at(fold[j + 1][0], b, fold[j + 1][1]),
            f.at(fold[j + 1][0], d, fold[j + 1][1]),
            f.at(fold[j][0], d, fold[j][1]),
          ])
      } else if (kind === 'solid') f.panel(m, A, B, C, D, -deep - 0.02, o.fill ?? o.frame)
      else if (kind === 'leaf') {
        // a door of glass in a frame of its own, with a bar to pull
        rim(m, f, A, B, C, D, [0.085, 0.16, 0.085, 0.085], -deep - 0.012, -deep - 0.045)
        p.panes.add(f, A + 0.07, B + 0.14, C - 0.07, D - 0.07, -deep - 0.045, look(0.004), seed)
        pull(m, f, o.hand === -1 ? A + 0.1 : C - 0.1, B, -deep - 0.012)
        // a door has no shop window behind it: paper sticks on its outside
        glazed.push([i, A + 0.09, B + 0.16, C - 0.09, D - 0.09, -deep - 0.036])
      } else if (kind === 'wood') {
        const q = o.door ?? o.frame,
          W = C - A,
          H = D - B
        f.panel(m, A, B, C, D, -deep - 0.03, typeof q === 'object' ? { ...q, k: 0.55 } : q)
        if (o.leaf === 'panels')
          for (const [x0, y0, x1, y1] of [
            [0.1, 0.07, 0.9, 0.34],
            [0.1, 0.4, 0.9, 0.93],
          ])
            f.block(m, A + W * x0, B + H * y0, A + W * x1, B + H * y1, -deep - 0.03, -deep - 0.005, q)
        else {
          const n = o.leaf === 'flat' ? 1 : Math.round(W / 0.115)
          for (let j = 0; j < n; j++)
            f.block(m, A + 0.006 + (j * W) / n, B + 0.012, A - 0.006 + ((j + 1) * W) / n, D - 0.006, -deep - 0.03, -deep - 0.012, q)
        }
        pull(m, f, o.hand === -1 ? A + 0.11 : C - 0.11, B, -deep - 0.012)
      }
      v += hs[k]
    })
    u += ws[i]
  })
  if (shown.length) {
    ;(p as Inset).open = true
    const [a, b, c, d] = [0, 1, 2, 3].map(k => (k < 2 ? Math.min : Math.max)(...shown.map(q => q[k])))
    stage(p, f, a + 0.02, b, c - 0.02, d - 0.03, -deep - 0.06, o.stage ?? 0.9, o.goods ?? 'none', r, o.wall, o.lamps)
    if (o.flames) {
      // one big fire at the left edge and a low band from there
      const W = Math.min(1.05, c - a - 0.2)
      flame(m, f, a, b, W, 0.98, -deep + 0.012, { mat: 'plain', tint: o.flames }, 0.11)
      f.panel(m, a + W, b, c, b + 0.11, -deep + 0.012)
    }
  }
  o.behind?.forEach((q, i) => {
    const l = glazed.filter(s => s[0] === i)
    if (!q || !l.length) return
    const [a, b, c, d] = [1, 2, 3, 4].map(k => (k < 3 ? Math.min : Math.max)(...l.map(s => s[k])))
    hang(m, f, a, b, c, d, l[0][5], q, r)
  })
  return p
}
/** Tongues of fire, cut from foil: `w` wide and `h` high, running out to the right at the height `rest`. */
export function flame(m: Mesh, f: Face, u: number, v: number, w: number, h: number, d: number, p: Paint, rest = 0) {
  const EDGE: V2[] = [
    [0, 0.44],
    [0.03, 0.6],
    [0.1, 0.76],
    [0.13, 1],
    [0.22, 0.87],
    [0.26, 0.72],
    [0.24, 0.57],
    [0.28, 0.47],
    [0.34, 0.6],
    [0.35, 0.8],
    [0.44, 0.67],
    [0.47, 0.52],
    [0.44, 0.38],
    [0.49, 0.28],
    [0.55, 0.38],
    [0.56, 0.52],
    [0.64, 0.4],
    [0.65, 0.27],
    [0.71, 0.18],
    [0.83, 0.13],
  ]
  m.face(
    [[0, 0], [1, 0], [1, rest / h], ...[...EDGE].reverse()].map(q => f.at(u + q[0] * w, v + q[1] * h, d)),
    p,
  )
}
/** Hangs what a shop has behind its glass into the pane from a, b to c, d; `w` is the depth just behind the glass. */
function hang(m: Mesh, f: Face, a: number, b: number, c: number, d: number, w: number, o: Behind, r: ReturnType<typeof random>) {
  const [W, H] = [c - a, d - b]
  if (o.cloth) {
    // a wide cloth, nailed to a lath a hand's breadth below the top: it sags between the nails and lies in shallow waves
    const cols = Math.max(4, Math.round(W / 0.24)),
      rows = Math.max(4, Math.round(H / 0.24)),
      top = d - 0.13
    m.paint({ mat: 'plain', tint: o.cloth })
    const q = Array.from({ length: rows + 1 }, (_, j) =>
      Array.from({ length: cols + 1 }, (_, i) => {
        const t = j / rows,
          wave = Math.sin(i * 1.9 + j * 0.7) * 0.016 + Math.sin(j * 2.3 + i * 0.35) * 0.02 * t + r.range(-0.008, 0.008),
          sag = j ? 0 : Math.abs(Math.sin(i * 1.3)) * 0.05,
          p = f.at(a - 0.03 + (i * (W + 0.06)) / cols, top - sag - t * (top - b + 0.03), w - 0.09 + wave)
        return m.vert(...p, f.n[0], f.n[1], f.n[2] + 0.12 * Math.sin(j * 2.3 + i * 0.35), p[0], p[2], (0.86 + wave * 4) * (1 - 0.1 * t))
      }),
    )
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        m.tri(q[j][i], q[j + 1][i], q[j + 1][i + 1])
        m.tri(q[j][i], q[j + 1][i + 1], q[j][i + 1])
      }
  }
  if (o.blind) {
    const v = d - H * o.blind
    f.panel(m, a + 0.02, v, c - 0.02, d, w - 0.04, { mat: 'plain', tint: '#d6d9d3', k: 0.92 })
    f.block(m, a + 0.02, v - 0.03, c - 0.02, v, w - 0.05, w - 0.03, { mat: 'paint', tint: '#c4c6c2' })
  }
  if (o.cafe) {
    const n = Math.max(6, Math.round(W / 0.09)),
      v = b + H * o.cafe
    m.paint({ mat: 'plain', tint: '#d9d2c2', k: 0.8 })
    const q = Array.from({ length: n + 1 }, (_, j) => [a + (W * j) / n, w - 0.07 - (j % 2 ? 0.035 : 0) - r.range(0, 0.012)])
    for (let j = 0; j < n; j++)
      m.face([f.at(q[j][0], b, q[j][1]), f.at(q[j + 1][0], b, q[j + 1][1]), f.at(q[j + 1][0], v, q[j + 1][1]), f.at(q[j][0], v, q[j][1])])
    f.block(m, a, v - 0.005, c, v + 0.012, w - 0.085, w - 0.065, { mat: 'metal', tint: '#a08a55' })
  }
  if (o.sheets) {
    // offers and notices: a picture, a few lines that nobody can read from the street
    const [n, rows, from, to] = o.sheets,
      [x0, x1] = [a + W * from, a + W * to],
      sw = Math.min(0.3, ((x1 - x0) / n) * 0.86),
      sh = Math.min(sw * 1.38, (H / rows) * 0.84)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < rows; j++) {
        if (n * rows > 3 && r.chance(0.12)) continue
        const u = x0 + ((i + 0.5) * (x1 - x0)) / n - sw / 2 + r.range(-0.008, 0.008),
          v = b + H * 0.5 + (j - (rows - 1) / 2) * sh * 1.13 - sh / 2 + r.range(-0.006, 0.006),
          cut = v + sh * r.range(0.4, 0.62)
        f.panel(m, u, cut, u + sw, v + sh, w, { mat: 'plain', tint: r.pick(TINTS), k: 0.95 })
        f.panel(m, u, v, u + sw, cut - 0.05, w, { mat: 'plain', tint: '#e0ded6', k: 0.95 })
        f.panel(m, u, cut - 0.028, u + sw, cut, w)
        f.panel(m, u, cut - 0.05, u + sw * r.range(0.45, 0.85), cut - 0.028, w, { mat: 'plain', tint: '#4d4f52' })
      }
  }
  if (o.print) {
    // a heading and a few lines below it, in letters too small to be read from the street
    const [x, y, l] = o.print,
      paint: Paint = { mat: 'plain', tint: '#d3d8d0', k: 0.9 }
    for (let j = 0; j < 7; j++)
      for (let u = a + W * x, end = a + W * (x + l) * (j ? r.range(0.72, 1) : 0.8); u < end - 0.03;) {
        const e = Math.min(end - u, j ? r.range(0.025, 0.1) : r.range(0.09, 0.2)),
          v = b + H * y - (j ? 0.05 + j * 0.052 : 0)
        f.panel(m, u, v, u + e, v + (j ? 0.015 : 0.05), w, paint)
        u += e + (j ? 0.014 : 0.03)
      }
  }
}
/** The upright bar of a shop door. */
function pull(m: Mesh, f: Face, u: number, v: number, d: number) {
  tube(m, [f.at(u, v + 0.92, d + 0.05), f.at(u, v + 1.28, d + 0.05)], 0.013, 6, { mat: 'metal', tint: '#b9bcbd' }, true)
  for (const y of [0.95, 1.25]) f.block(m, u - 0.01, v + y - 0.01, u + 0.01, v + y + 0.01, d, d + 0.05)
}
/** Hangs a grid into a wall with its lower left corner at u, v. */
export function gridAt(o: Grid, fine: boolean) {
  const part = grid(o, fine)
  return (u: number, v: number): Opening => ({ u, v, part, ring: (f, u, v) => rect(u, v, u + o.w, v + o.h).map(q => f.at(q[0], q[1])) })
}

// ---- behind the glass of a shop
const TINTS = ['#8c3b32', '#2f4d63', '#c9a24a', '#e6dfcf', '#4f6a4a', '#73513c', '#b9674a', '#37393d', '#9fb0b5', '#d8b9a0']
/** A shop window: floor, sides and a low wall behind, over which one looks into the shop, with things standing in it.
 *  By day little light finds its way in there. The engine does not know that, so everything is painted darker the further in it stands. */
function stage(
  p: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  d: number,
  depth: number,
  goods: Goods,
  r: ReturnType<typeof random>,
  wall = '#cfc8ba',
  lamps = false,
) {
  const m = p.m,
    B = d - depth,
    E = B - 2.3,
    back = goods === 'none' ? v0 : v0 + (v1 - v0) * r.range(0.3, 0.5),
    at = (u: number, v: number, w: number) => f.at(u, v, w),
    dim = (k: number): Paint => ({ mat: 'plain', tint: wall, k }),
    light = dim(0.44),
    /** One stretch of floor, sides and ceiling between two depths. */
    tunnel = (a: number, b: number, foot: number, boards: Paint, walls: Paint, top: Paint) => {
      m.face([at(u0, foot, a), at(u1, foot, a), at(u1, foot, b), at(u0, foot, b)], boards)
      m.face([at(u0, v1, b), at(u0, v1, a), at(u0, foot, a), at(u0, foot, b)], walls)
      m.face([at(u1, v1, a), at(u1, v1, b), at(u1, foot, b), at(u1, foot, a)], walls)
      m.face([at(u0, v1, b), at(u1, v1, b), at(u1, v1, a), at(u0, v1, a)], top)
    }
  tunnel(d, B, v0, { mat: 'wood', tint: '#8d7355', k: 0.52 }, light, dim(0.3))
  if (back > v0) m.face([at(u0, v0, B), at(u1, v0, B), at(u1, back, B), at(u0, back, B)], dim(0.34))
  tunnel(B, E, back, dim(0.1), dim(0.22), dim(0.17))
  m.face([at(u0, back, E), at(u1, back, E), at(u1, v1, E), at(u0, v1, E)], dim(0.2))
  // shelves along the far wall, or a door that stands open into the dark
  for (let u = u0 + r.range(0.1, 0.4); u < u1 - 0.5; u += r.range(1, 1.7)) {
    const w = Math.min(r.range(0.6, 0.95), u1 - 0.05 - u)
    if (r.chance(0.25)) f.panel(m, u, back, u + w, Math.min(v1 - 0.15, back + 1.9), E + 0.012, { mat: 'plain', tint: '#171513' })
    else
      for (let v = back + 0.12; v < v1 - 0.3; v += 0.34) {
        f.block(m, u, v, u + w, v + 0.025, E, E + 0.24, dim(0.34))
        for (let x = u + 0.05; x < u + w - 0.14; x += r.range(0.1, 0.2))
          if (r.chance(0.75))
            f.panel(m, x, v + 0.025, x + r.range(0.05, 0.1), v + r.range(0.12, 0.27), E + 0.15, {
              mat: 'plain',
              tint: r.pick(TINTS),
              k: 0.36,
            })
      }
  }
  // a second skin behind these sheets: without it the sun creeps in where two of them meet
  m.paint({ mat: 'plain', tint: '#1d1b19' })
  m.face([
    at(u0 - 0.3, v0 - 0.3, E - 0.3),
    at(u1 + 0.3, v0 - 0.3, E - 0.3),
    at(u1 + 0.3, v1 + 0.3, E - 0.3),
    at(u0 - 0.3, v1 + 0.3, E - 0.3),
  ])
  m.face([at(u0 - 0.3, v1 + 0.3, E - 0.3), at(u1 + 0.3, v1 + 0.3, E - 0.3), at(u1 + 0.3, v1 + 0.3, d), at(u0 - 0.3, v1 + 0.3, d)])
  // a rail of lamps under the ceiling
  const n = Math.max(1, Math.round((u1 - u0) / 0.8))
  for (let i = 0; i < n && lamps; i++) {
    const u = u0 + ((i + 0.5 + r.range(-0.2, 0.2)) * (u1 - u0)) / n
    f.block(m, u - 0.04, v1 - 0.13, u + 0.04, v1 - 0.03, d - 0.42, d - 0.3, DARK)
    f.panel(m, u - 0.02, v1 - 0.1, u + 0.02, v1 - 0.06, d - 0.298, { mat: 'glow', tint: '#ffd9a0', k: 0.7 })
  }
  if (goods === 'none') return
  if (goods === 'stoves') {
    // iron stoves with a window to the fire, on low plinths
    for (let u = u0 + 0.55; u < u1 - 0.3; u += r.range(0.95, 1.3)) {
      const w = d - r.range(0.55, depth - 0.35),
        h = r.range(0.85, 1.25),
        x = r.range(0.2, 0.27)
      f.block(m, u - x - 0.08, v0, u + x + 0.08, v0 + 0.1, w - 0.3, w + 0.3, light)
      f.block(m, u - x, v0 + 0.1, u + x, v0 + 0.1 + h, w - 0.22, w + 0.22, IRON)
      f.panel(m, u - x + 0.06, v0 + h * 0.5, u + x - 0.06, v0 + h * 0.92, w + 0.225, { mat: 'lacquer', tint: '#191513' })
      if (r.chance(0.5))
        f.panel(m, u - x + 0.1, v0 + h * 0.52, u + x - 0.1, v0 + h * 0.52 + 0.05, w + 0.232, { mat: 'glow', tint: '#b4521f' })
      tube(m, [f.at(u, v0 + 0.1 + h, w), f.at(u, v1, w)], 0.075, 8, IRON)
    }
    return
  }
  const count = Math.round((u1 - u0) * (goods === 'books' ? 5 : 3.2))
  for (let i = 0; i < count; i++) {
    const u = u0 + 0.14 + ((u1 - u0 - 0.28) * (i + 0.5 + r.range(-0.3, 0.3))) / count,
      w = d - r.range(0.14, depth - 0.2),
      lift = r.pick([0, 0, 0.16, 0.32]),
      tint = r.pick(TINTS),
      paint: Paint = { mat: 'plain', tint, k: 0.75 },
      foot = at(u, v0 + lift, w)
    if (lift) f.block(m, u - 0.12, v0, u + 0.12, v0 + lift, w - 0.12, w + 0.12, light)
    if (goods === 'books') {
      if (r.chance(0.6)) f.block(m, u - 0.075, v0 + lift, u + 0.075, v0 + lift + r.range(0.19, 0.27), w, w + 0.025, paint)
      else
        for (let k = 0; k < 4; k++)
          f.block(m, u - 0.1, v0 + lift + k * 0.032, u + 0.09, v0 + lift + k * 0.032 + 0.028, w - 0.07, w + 0.07, {
            mat: 'plain',
            tint: r.pick(TINTS),
            k: 0.75,
          })
    } else if (goods === 'cloth') {
      // a bust on a stand
      lathe(
        m,
        foot,
        [
          [0.11, 0],
          [0.11, 0.02],
          [0.015, 0.03],
          [0.015, 0.5],
        ],
        8,
        IRON,
      )
      lathe(
        m,
        f.at(u, v0 + lift + 0.5, w),
        [
          [0.1, 0],
          [0.16, 0.1],
          [0.12, 0.28],
          [0.18, 0.5],
          [0.13, 0.6],
          [0.05, 0.63],
          [0.045, 0.72],
        ],
        10,
        paint,
      )
    } else if (goods === 'plants') {
      lathe(
        m,
        foot,
        [
          [0.07, 0],
          [0.1, 0.17],
          [0.09, 0.17],
        ],
        9,
        { mat: 'plain', tint: r.pick(['#a5593c', '#d9d4c6', '#54585a']), k: 0.75 },
      )
      for (let k = 0; k < 7; k++) {
        const a = (k * Math.PI * 2) / 7 + i,
          l = r.range(0.14, 0.24),
          h = v0 + lift + 0.16
        const tip = f.at(u + Math.cos(a) * l, h + r.range(0.14, 0.36), w + Math.sin(a) * l * 0.7),
          s = f.at(u + Math.cos(a + 0.5) * l * 0.4, h + 0.12, w + Math.sin(a + 0.5) * l * 0.3),
          t = f.at(u + Math.cos(a - 0.5) * l * 0.4, h + 0.12, w + Math.sin(a - 0.5) * l * 0.3),
          o = f.at(u, h, w)
        m.face([o, s, tip, t], { mat: 'plain', tint: r.pick(['#4c6631', '#5d7a3b', '#3f5a30']) })
        m.face([o, t, tip, s])
      }
    } else if (goods === 'pots') {
      const h = r.range(0.14, 0.36),
        R = r.range(0.05, 0.11)
      lathe(
        m,
        foot,
        [
          [R * 0.6, 0],
          [R, h * 0.35],
          [R * 0.9, h * 0.65],
          [R * 0.4, h * 0.86],
          [R * 0.5, h],
        ],
        10,
        { mat: 'lacquer', tint, k: 0.75 },
      )
    } else {
      // food: jars, boxes and bottles
      if (r.chance(0.5))
        lathe(
          m,
          foot,
          [
            [0.036, 0],
            [0.036, 0.19],
            [0.013, 0.25],
            [0.013, 0.31],
          ],
          8,
          { mat: 'lacquer', tint: r.pick(['#2f4a2c', '#5c3524', '#8a8f6a']) },
        )
      else f.block(m, u - 0.09, v0 + lift, u + 0.09, v0 + lift + r.range(0.1, 0.22), w - 0.06, w + 0.06, paint)
    }
  }
}

// ---- things on the wall
/** A flat bar from one point of a front to another, `e` wide, between the depths d0 and d1. */
export function bar(m: Mesh, f: Face, a: V2, b: V2, e: number, d0: number, d1: number, p?: Paint) {
  if (p) m.paint(p)
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    [x, y] = [((a[1] - b[1]) / l) * (e / 2), ((b[0] - a[0]) / l) * (e / 2)],
    q = (o: V2, s: number, d: number) => f.at(o[0] + s * x, o[1] + s * y, d)
  m.face([q(a, -1, d1), q(b, -1, d1), q(b, 1, d1), q(a, 1, d1)])
  m.face([q(a, -1, d0), q(b, -1, d0), q(b, -1, d1), q(a, -1, d1)])
  m.face([q(a, 1, d1), q(b, 1, d1), q(b, 1, d0), q(a, 1, d0)])
}
/** A railing in front of a tall window, its origin in the middle of its foot: upright bars, or bars that go up and down. */
export function railing(w: number, h: number, kind: 'bars' | 'zigzag', p: Paint, fine: boolean, d = 0.03, pitch = 0.24): Part {
  const out = new Part(),
    f = new Face([-w / 2, 0, 0], [0, -1, 0]),
    m = out.m
  m.solid = false
  if (!fine) return out
  for (const v of [0.02, h]) f.block(m, 0, v - 0.018, w, v + 0.018, d, d + 0.035, p)
  if (kind === 'bars')
    for (let i = 0, n = Math.round(w / 0.115); i <= n; i++)
      f.block(m, (i * w) / n - 0.008, 0.02, (i * w) / n + 0.008, h, d + 0.008, d + 0.026, p)
  else {
    const n = 2 * Math.round(w / pitch)
    for (let i = 0; i < n; i++)
      bar(m, f, [(i * w) / n, i % 2 ? h : 0.02], [((i + 1) * w) / n, i % 2 ? 0.02 : h], 0.028, d + 0.008, d + 0.026, p)
    for (const u of [0.008, w - 0.008]) f.block(m, u - 0.01, 0.02, u + 0.01, h, d, d + 0.03, p)
  }
  return out
}
/** A field of a front that lies deeper than the wall round it: its four edges. Cut it out of the wall with `gap`. */
export function sunk(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, deep: number, p: Paint) {
  m.paint(p)
  m.face([f.at(u0, v0, 0), f.at(u0, v0, -deep), f.at(u0, v1, -deep), f.at(u0, v1, 0)])
  m.face([f.at(u1, v0, -deep), f.at(u1, v0, 0), f.at(u1, v1, 0), f.at(u1, v1, -deep)])
  m.face([f.at(u0, v0, 0), f.at(u1, v0, 0), f.at(u1, v0, -deep), f.at(u0, v0, -deep)])
  m.face([f.at(u0, v1, -deep), f.at(u1, v1, -deep), f.at(u1, v1, 0), f.at(u0, v1, 0)])
}
/** From the gutter back to the wall, down it, and into an iron pipe at the foot. `from` is how far the gutter hangs in front of the wall. */
export function pipe(out: Part, f: Face, u: number, top: number, foot: number, from = 0.42, p: Paint = ZINC) {
  const FOOT: Paint = { mat: 'paint', tint: '#5d6163' }
  // old zinc is a dull pale grey, not a mirror
  if (p === ZINC) p = { mat: 'paint', tint: '#8f9394' }
  if (p === IRON) p = { mat: 'paint', tint: '#4c4f52' }
  tube(
    out.m,
    [f.at(u, top, from), f.at(u, top - 0.12, from), f.at(u, top - 0.12 - from * 0.9, 0.1), f.at(u, foot + 1.05, 0.1)],
    0.047,
    8,
    p,
  )
  tube(out.m, [f.at(u, foot + 1.15, 0.1), f.at(u, foot - 0.1, 0.1)], 0.057, 8, FOOT, true)
  for (let v = foot + 1.15; v < top - 0.9; v += 2.1) f.block(out.m, u - 0.062, v - 0.018, u + 0.062, v + 0.018, 0, 0.158, FOOT)
  out.stain('damp', f, u - 0.45, foot - 0.05, u + 0.4, foot + 0.9, 0.7, 0.03)
}
/** One feathered leaf, as wisteria, robinia and ash have them: a stalk from o in the direction a (seen from above), `l` long, that bends
 *  down by `fall`, with pairs of leaflets along it and one at its tip. Leaflets have two sides; with `n` both are lit as if they faced
 *  that way: leaves are thin, the light comes through. */
export function frond(m: Mesh, o: V3, a: number, l: number, fall: number, p: Paint, pairs = 5, slim = 0.2, n?: V3) {
  const [c, s] = [Math.cos(a), Math.sin(a)],
    at = (t: number): V3 => [o[0] + c * l * t, o[1] + s * l * t, o[2] + l * 0.12 * Math.sin(t * 3.1) - fall * t * t],
    leaf = (q: V3, x: number, y: number, z: number, w: number) => {
      // a slim diamond from q to q + (x, y, z)
      const k = Math.hypot(x, y) || 1,
        [i, j] = [(-y / k) * w, (x / k) * w],
        ring: V3[] = [
          q,
          [q[0] + x * 0.45 + i, q[1] + y * 0.45 + j, q[2] + z * 0.4],
          [q[0] + x, q[1] + y, q[2] + z],
          [q[0] + x * 0.45 - i, q[1] + y * 0.45 - j, q[2] + z * 0.4],
        ]
      // first the lower side, a little deeper: otherwise the light takes the air below for solid (see `spray` in gruen.ts)
      side(ring.map(([x, y, z]): V3 => [x, y, z - 0.003]))
      side([...ring].reverse())
    },
    side = (r: V3[]) => {
      if (!n) return m.face(r)
      // m.face would turn both sides to where n points. The lower one gets its light from the side: a leaf in the sun is bright from below too
      const g = normalOf(r),
        c = dot(g, n),
        t = Math.hypot(n[0] - c * g[0], n[1] - c * g[1], n[2] - c * g[2]) || 1,
        [e, h] = c < 0 ? [1 / t, -c / t] : [1, 0],
        i = m.verts
      for (const q of r) m.vert(q[0], q[1], q[2], n[0] * e + g[0] * h, n[1] * e + g[1] * h, n[2] * e + g[2] * h, q[0], q[1])
      m.tri(i, i + 1, i + 2)
      m.tri(i, i + 2, i + 3)
    }
  m.paint(p)
  const L = (l / pairs) * 1.25,
    first = m.verts
  for (let i = 1; i <= pairs; i++) {
    const q = at((i - 0.35) / pairs),
      e = L * (i === 1 ? 0.75 : 1)
    for (const k of [-1, 1]) leaf(q, c * e * 0.45 - k * s * e * 0.85, s * e * 0.45 + k * c * e * 0.85, -e * 0.4, e * slim)
  }
  leaf(at(1), c * L, s * L, -L * 0.5, L * slim)
  // the engine cuts everything off that lies above the upper edge of `foliage` (engine/surface.ts, FRINGE): these leaves stay below it
  if ((typeof p === 'object' ? p.mat : p) === 'foliage') for (let i = first * 2 + 1; i < m.uv.length; i += 2) m.uv[i] -= 64
}
/** Leaves that climb on a wall: round clumps `[u, v, d, r]`, dark inside, with feathered leaves hanging out of them. */
export function creeper(
  out: Part,
  f: Face,
  list: readonly (readonly [number, number, number, number])[],
  fine: boolean,
  tints: readonly string[] = ['#7fa25f', '#93b673', '#6c8f4e', '#a0bf7d'],
) {
  const m = out.m
  list.forEach(([u, v, d, r], i) => {
    const q = random(`${u} ${v} ${f.o[0]}`)
    // the middle, where one sees no single leaf any more, stays small: it must not show as a ball
    lump(
      m,
      f.at(u, v, d),
      r * (fine ? 0.42 : 1),
      fine ? { mat: 'forest', tint: '#64883f', k: 0.8 } : { mat: 'foliage', tint: tints[0] },
      0.74,
      i + 3,
      fine ? 6 : 5,
    )
    if (!fine) return
    for (let k = 0; k < 74; k++) {
      // out from the clump on its open side, then down with its own weight
      const a = q.range(-0.25, 3.4),
        h = q.range(-0.7, 0.95),
        c = Math.sqrt(1 - h * h),
        e = r * q.range(0.25, 0.78),
        o = f.at(u + Math.cos(a) * c * e, v + h * e * 0.9, Math.max(0.03, d + Math.sin(a) * c * e)),
        g = f.at(u + Math.cos(a), v, d + Math.sin(a)),
        b = f.at(u, v, d),
        [x, y, z] = [(g[0] - b[0]) * 0.75, (g[1] - b[1]) * 0.75, 0.66 + h * 0.3],
        s = Math.hypot(x, y, z),
        l = q.range(0.22, 0.4)
      frond(
        m,
        o,
        Math.atan2(g[1] - b[1], g[0] - b[0]) + q.range(-0.4, 0.4),
        l,
        l * q.range(0.35, 1.1),
        { mat: 'forest', tint: q.pick(tints), k: q.range(0.85, 1.3) },
        4,
        0.27,
        [x / s, y / s, z / s],
      )
    }
  })
}
/** A box of flowers on a wall or a sill: small round blossoms that look every way, `leaves` to each of them that spill over the edge. The
 *  box itself is drawn elsewhere. */
export function blossoms(m: Mesh, f: Face, u0: number, u1: number, v: number, d: number, tints: readonly string[], n = 40, leaves = 1.2) {
  const q = random(`${u0} ${v} ${f.o[0]} blossoms`)
  for (let i = 0; i < n * (1 + leaves); i++) {
    const bloom = i < n,
      u = q.range(u0 - 0.03, u1 + 0.03),
      h = v + (bloom ? q.range(0.02, 0.18) : q.range(-0.1, 0.13)),
      w = d + q.range(-0.08, bloom ? 0.12 : 0.13)
    if (bloom) {
      const r = q.range(0.013, 0.025),
        g = unit([q.range(-0.7, 0.7), q.range(-0.2, 0.9), 1]),
        x = unit(cross([0, 1, 0], g)),
        y = cross(g, x),
        turn = q.range(0, 1.2),
        ring = Array.from({ length: 5 }, (_, k): V3 => {
          const [c, s] = [Math.cos(turn + k * 1.2566) * r, Math.sin(turn + k * 1.2566) * r]
          return f.at(u + x[0] * c + y[0] * s, h + x[1] * c + y[1] * s, w + x[2] * c + y[2] * s)
        })
      m.face(ring, { mat: 'plain', tint: q.pick(tints), k: q.range(0.6, 1.05) })
      continue
    }
    const r = q.range(0.03, 0.055),
      a = q.range(0, 6.28),
      [x, y] = [Math.cos(a) * r, Math.sin(a) * r],
      t = q.range(-0.6, 0.6) * r,
      ring = [
        f.at(u - x, h - y, w - t),
        f.at(u + y * 0.8, h - x * 0.8, w + r * 0.3),
        f.at(u + x, h + y, w + t),
        f.at(u - y * 0.8, h + x * 0.8, w + r * 0.3),
      ]
    m.face(ring, { mat: 'foliage', tint: q.pick(['#5d7d3c', '#6d8d48', '#4b6a33']), k: q.range(0.8, 1.3) })
    m.face([...ring].reverse())
  }
}
/** Straight lines that somebody scratched into the brick with a stone: `list` says where, from [u, v] in the direction a, l long. */
export function scratches(m: Mesh, f: Face, list: readonly (readonly [u: number, v: number, a: number, l: number])[], tint: string) {
  for (const [u, v, a, l] of list) {
    const [c, s] = [Math.cos(a), Math.sin(a)],
      w = 0.0045,
      at = (x: number, y: number) => f.at(u + x * c - y * s, v + x * s + y * c, 0.006)
    m.face([at(0, -w), at(l, -w * 0.5), at(l, w * 0.5), at(0, w)], { mat: 'plain', tint })
  }
}
/** A quick line of a marker, a can or a piece of chalk: up and down, back over itself, a loop now and then. It says nothing. `l` long from
 *  [u, v] in the direction `a`, `h` high, `w` wide. */
export function scrawl(m: Mesh, f: Face, [u, v]: V2, l: number, h: number, a: number, w: number, d: number, tint: string) {
  const q = random(`${u} ${v} ${l} scrawl`),
    n = Math.max(4, Math.round((l / h) * 1.7) + 2),
    knots = Array.from({ length: n + 1 }, (_, i): V2 => {
      const back = i % 3 === 2 ? q.range(0.5, 1.5) : 0
      return [(l * (i + q.range(-0.25, 0.25) - back)) / n, h * (i % 2 ? q.range(0.15, 0.6) : -q.range(0.2, 0.62)) * (i === n ? 0.3 : 1)]
    }),
    FINE = 5,
    N = n * FINE,
    line = Array.from({ length: N + 1 }, (_, i): V2 => {
      const k = Math.min(n - 1, Math.floor(i / FINE)),
        t = i / FINE - k,
        [p, b, c, e] = [knots[Math.max(0, k - 1)], knots[k], knots[k + 1], knots[Math.min(n, k + 2)]],
        // through all knots without a corner
        at = (z: 0 | 1) =>
          0.5 *
          (2 * b[z] + (c[z] - p[z]) * t + (2 * p[z] - 5 * b[z] + 4 * c[z] - e[z]) * t * t + (3 * b[z] - p[z] - 3 * c[z] + e[z]) * t ** 3)
      return [u + at(0) * Math.cos(a) - at(1) * Math.sin(a), v + at(0) * Math.sin(a) + at(1) * Math.cos(a)]
    }),
    first = m.verts
  m.paint({ mat: 'plain', tint })
  line.forEach((p, i) => {
    const [b, e] = [line[Math.max(0, i - 1)], line[Math.min(N, i + 1)]],
      s = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1,
      // the hand presses harder where it goes down
      r = (w / 2) * (0.75 + 0.35 * Math.max(0, (b[1] - e[1]) / s)) * (i === 0 || i === N ? 0.4 : 1),
      [x, y] = [(-(e[1] - b[1]) / s) * r, ((e[0] - b[0]) / s) * r]
    for (const k of [-1, 1]) m.vert(...f.at(p[0] + x * k, p[1] + y * k, d), ...f.n, p[0] + x * k, p[1] + y * k)
  })
  // in a tight turn the band folds over itself: each triangle is wound the way it lies
  const uv = (k: number): V2 => [m.uv[k * 2], m.uv[k * 2 + 1]]
  for (let i = 0; i < N; i++)
    for (const [x, y, z] of [
      [0, 2, 1],
      [1, 2, 3],
    ].map(l => l.map(k => first + i * 2 + k))) {
      const [p, b, c] = [uv(x), uv(y), uv(z)]
      if ((b[0] - p[0]) * (c[1] - p[1]) >= (b[1] - p[1]) * (c[0] - p[0])) m.tri(x, y, z)
      else m.tri(x, z, y)
    }
}
/** Brick under a coat of white paint: a smooth white with the joints showing through. */
export function whitewash(out: Part, f: Face, u0: number, v0: number, u1: number, v1: number, d = 0.002) {
  const m = out.m,
    r = random(`${u0} ${v0} ${f.o[0]}`)
  m.paint({ mat: 'plaster', tint: '#b9bbba' })
  for (let i = 0, v = v0; v < v1 - 0.03; v += 0.077, i++) {
    f.panel(m, u0, v, u1, v + 0.009, d)
    for (let u = u0 + (i % 2 ? 0.125 : 0.25); u < u1 - 0.03; u += 0.25)
      if (r.chance(0.55)) f.panel(m, u, v + 0.009, u + 0.008, Math.min(v1, v + 0.077), d)
  }
}
/** Pale flecks of lime on a new brick wall, lying along the courses, none of them on an opening. */
export function flecks(
  out: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  list: readonly Opening[],
  n: number,
  tint = '#c9bdb4',
) {
  const q = random(`${u0} ${v1} ${f.o[0]} flecks`),
    holes = list.map(h => {
      const r = h.ring(f, h.u, h.v).map(p => f.uv(p)),
        [a, b] = [r.map(p => p[0]), r.map(p => p[1])]
      return [Math.min(...a) - 0.15, Math.min(...b) - 0.08, Math.max(...a) + 0.02, Math.max(...b) + 0.02]
    })
  for (let i = 0; i < n; i++) {
    const [w, h] = [q.range(0.03, 0.15), q.range(0.012, 0.04)],
      [u, v] = [q.range(u0, u1 - w), q.range(v0, v1 - h)]
    if (holes.some(([a, b, c, d]) => u + w > a && u < c && v + h > b && v < d)) continue
    f.panel(out.m, u, v, u + w, v + h, 0.007, { mat: 'plaster', tint, k: q.range(0.8, 1.08) })
  }
}
/** Where the upright joints lie in the kit's picture of a brick wall, in parts of its width: every other course starts half a brick later. */
const JOINTS = [
    [0.089, 0.294, 0.502, 0.681, 0.886],
    [0.192, 0.398, 0.575, 0.778, 0.984],
  ],
  /** What the picture covers once `bond` has drawn it out, and the height of one of its 14 courses. */
  WIDE = (1.17 / 1.085) * 1.176,
  COURSE = 1.17 / 1.085 / 14
/** Single bricks of another shade, each exactly over one of the wall's own. */
export function odd(
  out: Part,
  f: Face,
  [u0, v0, u1, v1]: readonly [number, number, number, number],
  list: readonly Opening[],
  share: number,
  tints: readonly string[],
) {
  const q = random(`${u0} ${v1} ${f.o[0]} odd`),
    holes = list.map(h => {
      const r = h.ring(f, h.u, h.v).map(p => f.uv(p)),
        [a, b] = [r.map(p => p[0]), r.map(p => p[1])]
      return [Math.min(...a) - 0.01, Math.min(...b) - 0.06, Math.max(...a) + 0.01, Math.max(...b) + 0.26]
    }),
    start = f.o[0] * f.t[0] + f.o[1] * f.t[1],
    z = f.o[2]
  // courses count from the top of the picture, bricks from its left edge
  for (let r = Math.ceil(-(v1 + z) / COURSE); -(r + 1.03) * COURSE - z >= v0; r++) {
    const [lo, hi] = [-(r + 1.03) * COURSE - z, -(r + 0.22) * COURSE - z],
      row = JOINTS[((r % 2) + 2) % 2]
    for (let n = Math.floor((u0 + start) / WIDE); n * WIDE - start < u1; n++)
      for (let i = 0; i < 5; i++) {
        const a = (n + row[i] + 0.006) * WIDE - start,
          b = (n + (row[i + 1] ?? row[0] + 1) - 0.006) * WIDE - start
        if (q() > share || a < u0 || b > u1 || holes.some(([c, d, e, g]) => b > c && a < e && hi > d && lo < g)) continue
        f.panel(out.m, a, lo, b, hi, 0.005, { ...clinker(q.pick(tints)), k: q.range(0.88, 1.08) })
      }
  }
}
/** An oval board that hangs square to the wall: `w` out from it, `h` high, its middle at u, v, d. */
export function oval(out: Part, f: Face, u: number, v: number, d: number, w: number, h: number, th: number, p: Paint) {
  const n = 20,
    side = (s: number) =>
      Array.from({ length: n }, (_, i) =>
        f.at(u + (s * th) / 2, v + Math.sin((i / n) * 6.2832) * (h / 2), d + Math.cos((i / n) * 6.2832) * (w / 2)),
      ),
    [a, b] = [side(1), side(-1)]
  // u × v = d, so seen from +u the ring that turns from d to v runs clockwise
  out.m.face([...a].reverse(), p)
  out.m.face(b, p)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    out.m.face([b[i], a[i], a[j], b[j]], p)
  }
}
/** Letters straight on the wall. */
export const letters = (out: Part, f: Face, u: number, v: number, w: number, h: number, text: string, fg: string, d = 0.03) =>
  out.signs.push({ text, at: f.at(u, v, d), bearing: compass(f), w, h, kind: 'letters', fg })
/** The blue plate with the house number. */
export const number = (out: Part, f: Face, u: number, v: number, text: string, d = 0.02) =>
  out.signs.push({ text, at: f.at(u, v, d), bearing: compass(f), w: 0.2, h: 0.17, kind: 'number' })
export const compass = (f: Face) => ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360

/** An opening that goes deep into the house: sides, floor and ceiling. Returns the wall at its back, its zero in the lower left corner. */
export function recess(
  out: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  depth: number,
  side: Paint,
  floor: Paint,
  lid: Paint = side,
): Face {
  const a = (u: number, v: number, d: number) => f.at(u, v, d),
    m = out.m
  m.face([a(u0, v0, 0), a(u0, v0, -depth), a(u0, v1, -depth), a(u0, v1, 0)], side)
  m.face([a(u1, v0, -depth), a(u1, v0, 0), a(u1, v1, 0), a(u1, v1, -depth)], side)
  m.face([a(u0, v0, 0), a(u1, v0, 0), a(u1, v0, -depth), a(u0, v0, -depth)], floor)
  m.face([a(u0, v1, -depth), a(u1, v1, -depth), a(u1, v1, 0), a(u0, v1, 0)], lid)
  // a door that ends just below the ceiling must not show the sky behind the house
  m.face([a(u0, v1 - 0.25, -depth), a(u1, v1 - 0.25, -depth), a(u1, v1, -depth), a(u0, v1, -depth)], side)
  // a second skin above and beside it: without it the sun draws bright lines where two of these sheets meet
  const [l, r, t, b] = [u0 - 0.16, u1 + 0.16, v1 + 0.3, -depth - 0.3]
  m.paint({ mat: 'plain', tint: '#1d1b19' })
  m.face([a(l, t, b), a(r, t, b), a(r, t, -0.12), a(l, t, -0.12)])
  m.face([a(r, v0, b), a(r, v0, -0.12), a(r, t, -0.12), a(r, t, b)])
  m.face([a(l, v0, -0.12), a(l, v0, b), a(l, t, b), a(l, t, -0.12)])
  return new Face(f.at(u0, v0, -depth), f.n, f.t)
}
/** A hole for a recess: nothing hangs in it. */
export const gap = (u0: number, v0: number, u1: number, v1: number): Opening => {
  const part: Inset = new Part()
  part.open = true
  return { u: 0, v: 0, part, ring: f => rect(u0, v0, u1, v1).map(q => f.at(q[0], q[1])) }
}
/** Cloth on arms over a shopfront: `reach` far out and `drop` down, with a strip hanging at its edge. */
export function awning(
  out: Part,
  f: Face,
  u0: number,
  u1: number,
  v: number,
  drop: number,
  reach: number,
  p: Paint,
  fine: boolean,
  strip = 0.2,
) {
  const m = out.m,
    q = [f.at(u0, v, 0.06), f.at(u1, v, 0.06), f.at(u1, v - drop, reach), f.at(u0, v - drop, reach)],
    e = [f.at(u0, v - drop - strip, reach + 0.01), f.at(u1, v - drop - strip, reach + 0.01)],
    // the sun shines through the cloth on the south side of a street
    dark: Paint = typeof p === 'object' ? { ...p, k: shady(f) ? 0.8 : 1.7 } : p
  m.face([q[3], q[2], q[1], q[0]], p)
  m.face([e[0], e[1], q[2], q[3]], p)
  if (!fine) return
  m.face(
    [q[0], q[1], q[2], q[3]].map(([x, y, z]): V3 => [x, y, z - 0.012]),
    dark,
  )
  m.face(
    [e[1], e[0], q[3], q[2]].map(([x, y, z]): V3 => [x - f.n[0] * 0.012, y - f.n[1] * 0.012, z]),
    dark,
  )
  f.block(m, u0, v - 0.03, u1, v + 0.13, 0, 0.14, WHITE)
  for (const u of [u0 + 0.35, u1 - 0.35])
    tube(
      m,
      [
        f.at(u, v - 0.35, 0.05),
        f.at(u + (u < (u0 + u1) / 2 ? 0.25 : -0.25), v - drop * 0.75, reach * 0.55),
        f.at(u, v - drop - 0.03, reach - 0.03),
      ],
      0.022,
      6,
      WHITE,
    )
}
/** A box dormer on the slope behind the front: from u0 to u1, standing where the roof has reached v0, with a flat lid at v1. */
export function dormerBox(
  out: Part,
  f: Face,
  o: {
    u0: number
    u1: number
    v0: number
    v1: number
    eave: number
    tan: number
    skin: Paint
    /** Its sides, if they are not like the front. */
    cheek?: Paint
    lid?: Paint
    list?: readonly Opening[]
    over?: number
  },
  fine: boolean,
) {
  const { u0, u1, v0, v1, eave, tan, over = 0.16, cheek = o.skin } = o,
    s0 = (v0 - eave) / tan,
    s1 = (v1 - eave) / tan,
    m = out.m,
    lid = o.lid ?? ZINC
  skin(out, f, rect(u0, v0, u1, v1), o.skin, o.list ?? [], fine, -s0, 0)
  m.face([f.at(u0, v0, -s0), f.at(u0, v1, -s0), f.at(u0, v1, -s1)], cheek)
  m.face([f.at(u1, v0, -s0), f.at(u1, v1, -s1), f.at(u1, v1, -s0)], cheek)
  f.block(m, u0 - over, v1, u1 + over, v1 + 0.12, -s1 - 0.3, -s0 + over, lid)
}

// ---- roofs
/** Boards under a wide eaves, level from the wall to the gutter. The path runs along the walls with the outside on its right. */
export const eaves = (out: Part, path: readonly V2[], reach: number, z: number, p: Paint, fine: boolean, lip = 0.16) =>
  sweep(
    out.m,
    path,
    [
      [0, 0],
      [reach, 0],
      [reach, lip],
    ],
    z,
    p,
    false,
    fine,
  )
/** A wide eaves: boards underneath, level with the lower edge of the roof, a board in front that covers the kit's pale one, and a gutter.
 *  `eave`: where the roof meets the wall, above sea level; `tan`: its pitch. The house itself gets the same `reach` as its `eave`. */
export function overhang(
  out: Part,
  path: readonly V2[],
  eave: number,
  reach: number,
  tan: number,
  soffit: Paint,
  fine: boolean,
  rim: Paint = soffit,
  gutter?: Paint,
) {
  const low = eave - tan * reach,
    r = reach + 0.015
  sweep(
    out.m,
    path,
    [
      [0, 0],
      [r, 0],
    ],
    low - 0.07,
    soffit,
    false,
    false,
  )
  sweep(
    out.m,
    path,
    [
      [r, 0],
      [r, 0.21],
    ],
    low - 0.07,
    rim,
    false,
    false,
  )
  if (gutter && fine)
    sweep(
      out.m,
      path,
      [
        [r, -0.01],
        [r + 0.03, -0.045],
        [r + 0.09, -0.045],
        [r + 0.125, 0],
        [r + 0.125, 0.085],
        [r + 0.105, 0.085],
        [r + 0.1, 0.03],
        [r, 0.03],
      ],
      low,
      gutter,
    )
}
/** A dormer with a gable of its own: from u0 to u1, its front `back` behind the wall, its walls from v0 to v1 and its ridge at `top`. */
export function dormerGable(
  out: Part,
  f: Face,
  o: {
    u0: number
    u1: number
    back: number
    v0: number
    v1: number
    top: number
    eave: number
    tan: number
    skin: Paint
    tile: Paint
    list?: readonly Opening[]
  },
  fine: boolean,
) {
  const { u0, u1, back, v0, v1, top, eave, tan } = o,
    m = out.m,
    c = (u0 + u1) / 2,
    s = (v: number) => (v - eave) / tan,
    a = (u: number, v: number, d: number) => f.at(u, v, d),
    [E, F] = [0.1, 0.12], // how far its roof stands out at the sides and in front
    fall = (top - v1) / (c - u0)
  skin(
    out,
    f,
    [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [c, top],
      [u0, v1],
    ],
    o.skin,
    o.list ?? [],
    fine,
    -back,
    0,
  )
  m.face([a(u0, v0, -back), a(u0, v1, -back), a(u0, v1, -s(v1)), a(u0, v0, -Math.max(back, s(v0)))], o.skin)
  m.face([a(u1, v0, -back), a(u1, v0, -Math.max(back, s(v0))), a(u1, v1, -s(v1)), a(u1, v1, -back)], o.skin)
  const low = v1 - E * fall,
    [T, d] = [0.09, F - back]
  for (const k of [-1, 1]) {
    const e = c + k * (c - u0 + E),
      q = [a(e, low + T, d), a(c, top + T, d), a(c, top + T, -s(top) - 0.1), a(e, low + T, -s(low) - 0.1)],
      r = [a(e, low, d), a(c, top, d), a(c, top + T, d), a(e, low + T, d)],
      side = [a(e, low, d), a(e, low + T, d), a(e, low + T, -s(low)), a(e, low, -s(low))],
      under = [a(e, low, d), a(e, low, -s(low)), a(c, top, -s(top)), a(c, top, d)]
    m.face(k < 0 ? [...q].reverse() : q, o.tile)
    if (!fine) continue
    m.face(k < 0 ? r : [...r].reverse(), { mat: 'paint', tint: '#4b4038' })
    m.face(k < 0 ? side : [...side].reverse(), { mat: 'paint', tint: '#4b4038' })
    m.face(k < 0 ? [...under].reverse() : under, { mat: 'paint', tint: '#4b4038' })
  }
  if (fine)
    tube(
      m,
      [a(c, top + T + 0.01, d), a(c, top + T + 0.01, -s(top) - 0.1)],
      0.07,
      6,
      typeof o.tile === 'object' ? { ...o.tile, k: 0.88 } : o.tile,
      true,
    )
}
/** Slabs on the sloping top of a gable or a parapet, from left to right along `line`; `th` thick, from depth d0 to d1. */
export function coping(out: Part, f: Face, line: readonly V2[], d0: number, d1: number, th: number, p: Paint) {
  const m = out.m,
    up = line.map((q, i): V2 => {
      const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [q[0] - ((b[1] - a[1]) / l) * th, q[1] + ((b[0] - a[0]) / l) * th]
    })
  m.paint(p)
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, A, B] = [line[i], line[i + 1], up[i], up[i + 1]]
    m.face([f.at(...A, d1), f.at(...B, d1), f.at(...B, d0), f.at(...A, d0)])
    m.face([f.at(...a, d1), f.at(...b, d1), f.at(...B, d1), f.at(...A, d1)])
    m.face([f.at(...b, d0), f.at(...a, d0), f.at(...A, d0), f.at(...B, d0)])
    m.face([f.at(...b, d1), f.at(...a, d1), f.at(...a, d0), f.at(...b, d0)])
  }
}
/** A chimney of brick with a slab on it, from z0 up to z1 above sea level. */
export function chimney(
  out: Part,
  x: number,
  y: number,
  z0: number,
  z1: number,
  w: number,
  d: number,
  turn: number,
  p: Paint = clinker('#7a4a3c'),
  pots = 2,
) {
  box(out.m, [x, y, z0], w, d, z1 - z0, turn, p)
  box(out.m, [x, y, z1], w + 0.1, d + 0.1, 0.07, turn, { mat: 'concrete', tint: '#8f8a80' }, true)
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  for (let i = 0; i < pots; i++) {
    const t = ((i + 0.5) / pots - 0.5) * (w - 0.1)
    lathe(
      out.m,
      [x + c * t, y + s * t, z1 + 0.07],
      [
        [0.11, 0],
        [0.1, 0.22],
        [0.075, 0.22],
      ],
      8,
      { mat: 'paint', tint: '#8d5a45' },
    )
  }
}
/** A window lying in the slope behind a front: its middle at u, its lower edge `s` behind the wall. */
export function roofWindow(out: Part, f: Face, u: number, s: number, eave: number, tan: number, w = 0.78, h = 1.18) {
  const c = 1 / Math.hypot(1, tan),
    n: V3 = [f.n[0] * tan * c, f.n[1] * tan * c, c],
    g = new Face(f.at(u - w / 2, eave + s * tan + 0.13 * c, -s + 0.13 * tan * c), n, f.t)
  g.block(out.m, 0, 0, w, h, -0.05, 0.07, { mat: 'metal', tint: '#53575b' })
  out.panes.add(
    g,
    0.06,
    0.06,
    w - 0.06,
    h - 0.06,
    0.075,
    { w, h, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#53575b', fw: 0.03, deep: 0, arch: 0, room: 'dark' },
    random(`${u} ${s}`)(),
  )
}
