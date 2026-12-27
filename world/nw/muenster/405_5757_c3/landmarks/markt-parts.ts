// What the gabled houses of the Prinzipalmarkt have in common: arches on piers, the passage behind them with its shops,
// windows set deep into stone, string courses, copings, the piece of roof behind the gable, lamps and rain pipes.
//
// A house is modelled the way one faces it. Its front lies in y = 0 and looks to −y, x runs from the left party wall (0) to
// the right one (L), z = 0 is the pavement in the middle of the front. What lies behind the front has a positive y.
import { arc } from '../../../../../kit/arcade.ts'
import { opening } from '../../../../../kit/building.ts'
import { band, mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, random, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, WindowLook } from '../../../../../kit/types.ts'
import { type Neighbour, raise } from './rothenburg-plan.ts'

/** The front as a sheet of paper: u to the right, v up, d out towards the street (behind the front d is negative). */
export const F = new Face([0, 0, 0], [0, -1, 0])
/** Plaster inside the passages, and what else the street has in common. */
export const PALE: Paint = { mat: 'plaster', tint: '#dbd8cf' },
  TILE: Paint = { mat: 'roof-tile', tint: '#7b4a3a' },
  COPPER: Paint = { mat: 'copper', tint: '#86a99a' },
  PIPE: Paint = { mat: 'metal', tint: '#413b38' },
  BLACK: Paint = { mat: 'paint', tint: '#26282a' }
const DEEP = 0.25 // how far piers reach below the pavement, which slopes a little
/** Where a house stands: the left and the right end of its front as one sees them from the street, in block metres, and the pavement in its middle. */
export const site = (a: V2, b: V2, z: number) => ({
  at: [a[0], a[1]] as [number, number],
  bearing: ((Math.atan2(b[1] - a[1], a[0] - b[0]) * 180) / Math.PI + 360) % 360,
  z,
})

// ---- arches and piers --------------------------------------------------------------------------------
/** An opening of the arcade. Without `rise` it is a half circle. */
export type Arch = { u0: number; u1: number; spring: number; rise?: number; kind?: 'round' | 'pointed' }
const riseOf = (a: Arch) => a.rise ?? (a.u1 - a.u0) / 2
/** The edge of an arch from its left foot over the top to the right one. */
export const lineOf = (a: Arch, n = 16): V2[] => arc(a.kind ?? 'round', a.u0, a.u1, a.spring, riseOf(a), n).reverse()

/** Outline of a front above its arches: from the lower left corner along the arches to the right, then over `top`, which runs from the right eave across the gable to the left eave. */
export function frontRing(L: number, arches: Arch[], top: readonly V2[], fine = true): V2[] {
  const l: V2[] = [[0, arches[0].spring]]
  arches.forEach((a, i) => {
    const before = arches[i - 1]
    if (before && Math.abs(before.spring - a.spring) > 0.01) l.push([a.u0, before.spring])
    l.push(...lineOf(a, fine ? 16 : 6))
  })
  l.push([L, arches[arches.length - 1].spring], ...top)
  return l
}
/** Top of a stepped gable, to be handed to frontRing: from the right eave over the gable to the left one. Every step has half its width and the height it reaches, the lowest first. */
export const stairs = (mid: number, steps: readonly (readonly [half: number, v: number])[]): V2[] => {
  const r = steps.flatMap(([h, v], i): V2[] =>
    i
      ? [
          [h, steps[i - 1][1]],
          [h, v],
        ]
      : [[h, v]],
  )
  return [...r.map((q): V2 => [mid + q[0], q[1]]), ...r.reverse().map((q): V2 => [mid - q[0], q[1]])]
}
/** The stones of an arch: its face standing `lip` before the wall, and its underside through the wall of thickness `t`. Every stone gets a shade of its own. */
export function archStones(m: Mesh, a: Arch, o: { w: number; t: number; p: Paint; lip?: number; n?: number; seed?: number }) {
  const n = o.n ?? 9,
    lip = o.lip ?? 0.02,
    l = lineOf(a, a.kind === 'pointed' ? n * 2 + (n % 2 ? 2 : 0) : n * 2),
    off = mitres(l, false),
    r = random(`arch${o.seed ?? 1}${a.u0}`),
    q = l.map((c, i): V2 => [c[0] - off[i][0] * o.w, c[1] - off[i][1] * o.w]),
    base = typeof o.p === 'object' ? o.p : { mat: o.p }
  let k = 1
  for (let i = 0; i + 1 < l.length; i++) {
    if (i % 2 === 0) k = r.range(0.9, 1.05)
    m.paint({ ...base, k: (base.k ?? 1) * k })
    const [a0, a1, b1, b0] = [l[i], l[i + 1], q[i + 1], q[i]]
    m.face([F.at(...a0, lip), F.at(...a1, lip), F.at(...b1, lip), F.at(...b0, lip)])
    m.face([F.at(...a0, lip), F.at(...a0, -o.t), F.at(...a1, -o.t), F.at(...a1, lip)])
    if (lip > 0.012) m.face([F.at(...b0, lip), F.at(...b1, lip), F.at(...b1, 0), F.at(...b0, 0)])
  }
}
/** A pier or column from the pavement to the springers. `side` −1 stands at the left party wall and shows its right half, 1 the other way round. */
export type Pier = {
  /** Middle of a free pier; at a party wall the wall itself. */ u: number
  /** Half the width. */ r: number
  spring: number
  round?: boolean
  side?: -1 | 1
  /** How far the head stands out; 0 leaves it out. */ head?: number
  /** Height and overhang of the slab it stands on. */ foot?: [h: number, over: number]
  p: Paint
  /** Thickness of the front wall. */ t: number
}
/** Profile of a column built of drums: narrow joints, a slight taper. */
function drums(r: number, top: number): V2[] {
  const n = Math.max(2, Math.round(top / 0.5)),
    l: V2[] = [[r, -DEEP]]
  for (let i = 1; i < n; i++) {
    const z = (top * (i + (i % 2 ? 0.12 : -0.08))) / n,
      q = r * (1 - (0.05 * z) / top)
    l.push([q, z - 0.007], [q - 0.012, z - 0.002], [q - 0.012, z + 0.002], [q, z + 0.007])
  }
  l.push([r * 0.95, top])
  return l
}
export function pier(out: Part, o: Pier, fine: boolean) {
  const { u, r, spring, t, p } = o,
    m = out.m,
    e = o.head ?? 0.1,
    [u0, u1] = [o.side === -1 ? 0 : -1, o.side === 1 ? 0 : 1],
    slab = (z0: number, z1: number, by: number) => {
      const a = u + u0 * (r + by),
        c = u + u1 * (r + by)
      box(m, [(a + c) / 2, t / 2, z0], c - a, t + (o.round ? 2 * by + 2 * r - t : by) + (o.round ? 0 : by), z1 - z0, 0, p, true)
    }
  box(out.hit, [u + ((u0 + u1) * r) / 2, t / 2, -DEEP], (u1 - u0) * r, t, spring + DEEP, 0, 'plain')
  if (!fine) {
    box(m, [u + ((u0 + u1) * r) / 2, t / 2, -DEEP], (u1 - u0) * r, t, spring + DEEP, 0, p)
    return
  }
  const [fh, fo] = o.foot ?? [0.05, 0.06],
    neck = e ? spring - 0.21 : spring
  if (o.round) {
    const c: V3 = [u, t / 2, 0],
      from = o.side === 1 ? Math.PI / 2 : -Math.PI / 2,
      to = o.side ? from + Math.PI : from + Math.PI * 2
    lathe(m, c, drums(r, neck), o.side ? 8 : 16, p, from, to)
  } else box(m, [u + ((u0 + u1) * r) / 2, t / 2, -DEEP], (u1 - u0) * r, t, neck + DEEP, 0, p)
  if (fh > 0) slab(-DEEP, fh, fo)
  if (e) {
    slab(neck, spring - 0.1, e * 0.45)
    slab(spring - 0.1, spring, e)
  }
}

// ---- the passage -------------------------------------------------------------------------------------
export type Passage = {
  L: number
  arches: Arch[]
  /** Thickness of the front wall, distance from the front to the shops, height of the ceiling. */ t: number
  D: number
  top: number
  inner?: Paint
  /** What closes the passage at the left and the right party wall: a round arch to walk through, nothing, or a wall. */ ends?: [End, End]
}
export type End = 'arch' | 'open' | 'shut'
/** Lantern under the ceiling of a passage, like the ones of the other houses in the street. Origin at the ceiling. */
function lanternOf(): Part {
  const out = new Part(),
    m = out.m
  lathe(
    m,
    [0, 0, -1.1],
    [
      [0.001, 0],
      [0.085, 0.01],
      [0.13, 0.32],
    ],
    10,
    { mat: 'glow', tint: '#f4e3bd', k: 0.9 },
  )
  lathe(
    m,
    [0, 0, -1.1],
    [
      [0.13, 0.31],
      [0.2, 0.31],
      [0.2, 0.34],
      [0.12, 0.4],
      [0.03, 0.44],
    ],
    10,
    { mat: 'metal', tint: '#a08048' },
  )
  box(m, [0, 0, -0.68], 0.022, 0.022, 0.68, 0, { mat: 'metal', tint: '#3a3835' })
  return out
}
/** Ceiling, inner side of the front wall and the arches across the passage at the party walls. Neighbours each build half of a cross arch. */
export function passage(out: Part, o: Passage, fine: boolean) {
  const { L, arches, t, D, top } = o,
    m = out.m,
    p = o.inner ?? PALE,
    spring = arches[0].spring,
    ends = o.ends ?? ['arch', 'arch']
  m.face(
    [
      [0, 0, top],
      [0, D, top],
      [L, D, top],
      [L, 0, top],
    ],
    p,
  )
  out.hit.face([
    [0, 0, top],
    [0, D, top],
    [L, D, top],
    [L, 0, top],
  ])
  if (fine) {
    // two hidden skins above it, facing down as only such faces throw a shadow: the sun would shine through the edge between ceiling and shops
    for (const e of [0.12, 0.32])
      m.face(
        [
          [0, 0.05, top + e],
          [0, D + 0.4, top + e],
          [L, D + 0.4, top + e],
          [L, 0.05, top + e],
        ],
        p,
      )
    const lamp = lanternOf()
    arches.forEach((a, i) => {
      if (arches.length < 3 ? i === 0 : i % 2 === 0) out.put(lamp, [(a.u0 + a.u1) / 2, (t + D) / 2, top])
    })
  }
  const inside = frontRing(
    L,
    arches,
    [
      [L, top],
      [0, top],
    ],
    fine,
  )
  if (fine) m.face(inside.map(q => F.at(q[0], q[1], -t)).reverse(), p)
  for (const s of [0, 1] as const) {
    if (ends[s] === 'open') continue
    const k = 0.17,
      f = s ? new Face([L - k, D, 0], [-1, 0, 0]) : new Face([k, 0, 0], [1, 0, 0]),
      u = (y: number) => (s ? D - y : y)
    if (ends[s] === 'shut' || !fine) {
      m.face([f.at(0, -DEEP), f.at(D, -DEEP), f.at(D, top), f.at(0, top)], p)
      if (ends[s] === 'shut') out.hit.face([f.at(0, -DEEP), f.at(D, -DEEP), f.at(D, top), f.at(0, top)])
      continue
    }
    const [y0, y1] = [t + 0.02, D - 0.32],
      [a, b] = [Math.min(u(y0), u(y1)), Math.max(u(y0), u(y1))],
      rise = Math.min((b - a) / 2, top - 0.14 - spring),
      l = arc('round', a, b, spring, rise, 14).reverse()
    m.face([f.at(0, spring), ...l.map(q => f.at(q[0], q[1])), f.at(D, spring), f.at(D, top), f.at(0, top)], p)
    for (let i = 0; i + 1 < l.length; i++) m.face([f.at(...l[i], 0), f.at(...l[i], -k), f.at(...l[i + 1], -k), f.at(...l[i + 1], 0)])
    // the pier between the arch and the shops
    box(m, [s ? L - k / 2 : k / 2, D - 0.16, -DEEP], k, 0.32, spring + DEEP, 0, p)
    box(m, [s ? L - k / 2 : k / 2, D - 0.17, spring - 0.09], k + 0.05, 0.4, 0.09, 0, p, true)
    box(out.hit, [s ? L - k / 2 : k / 2, D - 0.16, -DEEP], k, 0.32, spring + DEEP, 0, 'plain')
  }
}
// ---- walls and windows ---------------------------------------------------------------------------------
/** A window hung into the wall: middle of its lower edge. */
export type Spot = { u: number; v: number; win: Win }
export type Win = { part: Part; /** Outline of the hole, seen from the middle of the lower edge. */ ring: V2[] }
/** The wall itself, with a hole for every window, and the windows in it. */
export function front(out: Part, ring: readonly V2[], p: Paint, spots: Spot[], fine: boolean) {
  out.m.face(
    ring.map(q => F.at(q[0], q[1])),
    p,
    fine ? spots.map(s => s.win.ring.map(q => F.at(s.u + q[0], s.v + q[1]))) : [],
  )
  out.hit.face(ring.map(q => F.at(q[0], q[1])))
  for (const s of spots) out.on(F, s.win.part, s.u, s.v)
}
/** The same window at several places of a row. */
export const row = (win: Win, v: number, at: number[]): Spot[] => at.map(u => ({ u, v, win }))
export type WindowOf = Partial<WindowLook> & {
  w: number
  h: number
  /** Stone of the reveal, and of frame and sill. */ p: Paint
  /** Flat or stepped frame round the opening: width, thickness, and a second, thicker rim. */ frameW?: number
  frameD?: number
  rim?: [w: number, d: number]
  /** Sill: how far it stands out, its height and how far it runs past the opening. */ sillOut?: [d: number, h: number, over: number] | null
  sillP?: Paint
  /** Height of an iron rail before the lower part, if there is one. */ rail?: number
  seed?: number
}
const PANE: WindowLook = {
  w: 1.1,
  h: 1.8,
  sill: 0,
  sashes: 2,
  transom: 0,
  bars: [2, 6],
  frame: '#e6e3da',
  fw: 0.05,
  deep: 0.2,
  arch: 0,
  room: 'office',
}
/** A window with its reveal and whatever frames it. */
export function windowOf(o: WindowOf, fine: boolean): Win {
  const part = new Part(),
    { p, frameW = 0, frameD = 0.03, rim, rail = 0, seed = 1, sillOut = [0.05, 0.07, 0.06], sillP = o.p, ...rest } = o,
    look = { ...PANE, ...rest, sill: 0 } as WindowLook,
    { w, h, arch, deep } = look,
    m = part.m,
    g = new Face([-w / 2, 0, 0], [0, -1, 0]),
    ring = opening(-w / 2, 0, w / 2, h, arch),
    win: Win = { part, ring }
  if (!fine) {
    part.panes.add(g, 0, 0, w, h, 0.03, { ...look, fw: look.fw * 1.4 }, 0.5)
    return win
  }
  reveal(m, ring, deep, p)
  part.panes.add(g, 0, 0, w, h, -deep, look, random(`w${seed}${w}${h}`)())
  if (frameW) band(m, F, w, h, arch, frameW, frameD, p)
  if (rim) band(m, F, w, h, arch, rim[0], rim[1], p, 0, frameW - rim[0])
  if (sillOut) {
    const [d, sh, over] = sillOut
    F.block(m, -w / 2 - over, -sh, w / 2 + over, 0.015, -deep * 0.5, d + (frameW ? frameD : 0), sillP)
    part.stain('sill', F, -w / 2 - over - 0.05, -sh - 0.8, w / 2 + over + 0.05, -sh, 0.6)
  }
  if (rail) railing(m, w, rail)
  return win
}
/** The cut edges of a hole, from the face of the wall back to the glass. The ring runs counter-clockwise. */
export function reveal(m: Mesh, ring: readonly V2[], deep: number, p: Paint, d = 0) {
  m.paint(p)
  ring.forEach((a, i) => {
    const c = ring[(i + 1) % ring.length]
    m.face([F.at(...a, d), F.at(...c, d), F.at(...c, -deep), F.at(...a, -deep)])
  })
}
export const circle = (r: number, n = 20, u = 0, v = 0): V2[] =>
  Array.from({ length: n }, (_, i): V2 => [u + Math.cos((i / n) * Math.PI * 2) * r, v + Math.sin((i / n) * Math.PI * 2) * r])
/** Flat ring standing `d` before the wall between two outlines with the same number of points. */
export function collar(m: Mesh, inner: readonly V2[], outer: readonly V2[], d: number, p?: Paint) {
  if (p) m.paint(p)
  inner.forEach((a, i) => {
    const j = (i + 1) % inner.length,
      [b, e, c] = [inner[j], outer[j], outer[i]]
    m.face([F.at(...a, d), F.at(...c, d), F.at(...e, d), F.at(...b, d)])
    m.face([F.at(...c, d), F.at(...c, 0), F.at(...e, 0), F.at(...e, d)])
    m.face([F.at(...a, 0), F.at(...a, d), F.at(...b, d), F.at(...b, 0)])
  })
}
/** Round window. Its origin is its middle. */
export function eyeOf(
  o: { r: number; p: Paint; ring?: number; proud?: number; deep?: number; bars?: [number, number]; frame?: string; seed?: number },
  fine: boolean,
): Win {
  const { r, p, ring = 0.12, proud = 0.03, deep = 0.22, bars = [2, 2], frame = '#e6e3da', seed = 1 } = o,
    part = new Part(),
    m = part.m,
    look: WindowLook = { ...PANE, w: 2 * r, h: 2 * r, sashes: 1, bars, frame, fw: 0.03, deep, arch: r },
    hole = circle(r)
  if (!fine) {
    part.panes.add(F, -r * 0.9, -r * 0.9, r * 0.9, r * 0.9, 0.03, look, 0.5)
    return { part, ring: hole }
  }
  reveal(m, hole, deep, p)
  if (ring) collar(m, hole, circle(r + ring), proud, p)
  part.panes.add(F, -r, -r, r, r, -deep, look, random(`eye${seed}`)())
  const [a, b] = [circle(r - 0.05), hole]
  m.paint({ mat: 'paint', tint: frame })
  a.forEach((q, i) => {
    const j = (i + 1) % a.length
    m.face([F.at(...q, -deep + 0.02), F.at(...b[i], -deep + 0.02), F.at(...b[j], -deep + 0.02), F.at(...a[j], -deep + 0.02)])
  })
  return { part, ring: hole }
}
/** Iron rail between the reveals, just behind the face of the wall. */
function railing(m: Mesh, w: number, h: number) {
  const d = -0.05
  m.paint(BLACK)
  for (const v of [0.09, h - 0.1, h]) F.block(m, -w / 2, v - 0.012, w / 2, v + 0.012, d - 0.02, d)
  const n = Math.round(w / 0.115)
  for (let i = 1; i < n; i++) {
    const u = -w / 2 + (w * i) / n
    F.panel(m, u - 0.007, 0.09, u + 0.007, h, d - 0.006)
  }
}

// ---- mouldings -----------------------------------------------------------------------------------------
/** Profiles of string courses, [out of the wall, up], from below. Their upper edge lies at 0. */
export const COURSE: V2[] = [
    [0, -0.19],
    [0.035, -0.17],
    [0.05, -0.1],
    [0.11, -0.06],
    [0.14, -0.05],
    [0.14, -0.015],
    [0, 0.03],
  ],
  THIN: V2[] = [
    [0, -0.09],
    [0.03, -0.08],
    [0.07, -0.045],
    [0.08, -0.01],
    [0, 0.02],
  ]
/** A string course from u0 to u1 with closed ends. Rain leaves its traces below. */
export function course(out: Part, u0: number, u1: number, v: number, profile: readonly V2[], p: Paint, fine: boolean, dirt = 0.45) {
  const m = out.m,
    l = fine ? profile : [profile[0], [Math.max(...profile.map(q => q[0])), -0.05] as V2, profile[profile.length - 1]]
  mould(
    m,
    F,
    [
      [u0, v],
      [u1, v],
    ],
    l,
    p,
  )
  if (!fine) return
  m.face(l.map(q => F.at(u0, v + q[1], q[0])))
  m.face(l.map(q => F.at(u1, v + q[1], q[0])).reverse())
  if (dirt) out.stain('ledge', F, u0, v + l[0][1] - 0.9, u1, v + l[0][1], dirt)
}
/** Cover of a gable wall along `line` (left to right): stone or sheet metal over the whole thickness of the wall. */
export function coping(out: Part, line: readonly V2[], o: { T: number; p: Paint; over?: number; h?: number; up?: number }, fine: boolean) {
  const { T, p, over = 0.06, h = 0.1, up = 0.04 } = o,
    l: V2[] = fine
      ? [
          [0, -h],
          [over, -h],
          [over, up],
          [-T - over, up],
          [-T - over, -h],
          [-T, -h],
        ]
      : [
          [over, -h],
          [over, up],
          [-T, up],
        ]
  mould(out.m, F, line, l, p)
  if (!fine) return
  // the cut ends
  for (const e of [0, line.length - 1]) {
    const a = line[e ? e - 1 : 0],
      b = line[e ? e : 1],
      n = Math.hypot(b[0] - a[0], b[1] - a[1]),
      k: V2 = [-(b[1] - a[1]) / n, (b[0] - a[0]) / n],
      q = line[e],
      c = [
        [over, -h],
        [over, up],
        [-T - over, up],
        [-T - over, -h],
      ].map(s => F.at(q[0] + k[0] * s[1], q[1] + k[1] * s[1], s[0]))
    out.m.face(e ? c.reverse() : c, p)
  }
}
/** The upright edges of a wall of thickness T, along points that run round the outline counter-clockwise. */
export function edges(m: Mesh, line: readonly V2[], T: number, p: Paint) {
  m.paint(p)
  for (let i = 0; i + 1 < line.length; i++)
    m.face([F.at(...line[i], -T), F.at(...line[i + 1], -T), F.at(...line[i + 1], 0), F.at(...line[i], 0)])
}
/** The back of a gable that stands higher than the roof behind it. */
export const back = (m: Mesh, ring: readonly V2[], T: number, p: Paint) =>
  m.face(
    [...ring].reverse().map(q => F.at(q[0], q[1], -T)),
    p,
  )

// ---- roofs ---------------------------------------------------------------------------------------------
/** The piece of roof between the gable and the body of the house, which the kit builds. Every line runs from the gable backwards: [x, y, z] in front and at the back, on the planes of the survey. Its back is closed, because it often stands a little higher than the roof behind it. */
export function roof(out: Part, o: { left: [V3, V3]; ridge: [V3, V3]; right: [V3, V3]; tile?: Paint; back?: Paint }, fine: boolean) {
  const p = o.tile ?? TILE,
    m = out.m,
    up = (q: V3): V3 => [q[0], q[1], q[2] + 0.13], // the kit lays its tiles this far above the surveyed plane
    [l0, l1] = o.left.map(up),
    [r0, r1] = o.ridge.map(up),
    [e0, e1] = o.right.map(up)
  m.face([l0, r0, r1, l1], p)
  m.face([r0, e0, e1, r1], p)
  m.face([e1, l1, r1], o.back ?? PALE)
  // the sides below the eaves, down into the neighbours' roofs
  m.face([l0, l1, add3(l1, -2.2), add3(l0, -2.2)], o.back ?? PALE)
  m.face([e1, e0, add3(e0, -2.2), add3(e1, -2.2)])
  if (fine) tube(m, [add3(r0, 0.015), add3(r1, 0.015)], 0.1, 6, { ...(typeof p === 'object' ? p : { mat: p }), k: 0.88 })
}
const add3 = (q: V3, z: number): V3 => [q[0], q[1], q[2] + z]

/** The house behind the front, where the survey does not tell the two apart: its walls and roofs without the front wall, built by the kit like every other house. Coordinates are those of the front, so "s" in the edit is the street and "n" the yard. */
export type Body = {
  id: string
  foot: V2[]
  walls: V3[][]
  roofs: V3[][]
  /** The neighbours: no windows look into them. */ near: Neighbour[]
  edit: BuildingEdit
}
export function body(out: Part, b: Body, fine: boolean) {
  const part = new Part(),
    streets = [
      {
        name: 'Prinzipalmarkt',
        line: [
          [-40, -9],
          [50, -9],
        ] as V2[],
      },
    ]
  raise(
    { id: b.id, z: -0.5, foot: b.foot, walls: b.walls, roofs: b.roofs, edit: { arcade: null, gable: 'none', verge: 0, ...b.edit } },
    { ground: () => 0, near: b.near, streets },
    part,
    fine,
  )
  out.put(part, [0, 0, 0])
}

/** The same for a plain saddle roof, from a few numbers instead of the survey's many small pieces. `left` and `right` are the party walls from the street to the yard, `pitch` is the rise of the two slopes per metre. Its front wall stands behind the front piece of the roof and only shows where it is higher. */
export type Saddle = {
  id: string
  left: V2[]
  right: V2[]
  ridge: [V3, V3]
  pitch: [left: number, right: number]
  /** Where the front wall begins. */ low?: number
  near: Neighbour[]
  edit: BuildingEdit
}
export function saddle(out: Part, o: Saddle, fine: boolean) {
  const [a, b] = o.ridge,
    [dx, dy] = [b[0] - a[0], b[1] - a[1]],
    l = Math.hypot(dx, dy),
    at =
      (k: 0 | 1) =>
      (q: V2): V3 => {
        const t = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (l * l),
          far = Math.abs((q[0] - a[0]) * dy - (q[1] - a[1]) * dx) / l
        return [q[0], q[1], a[2] + (b[2] - a[2]) * t - o.pitch[k] * far]
      },
    [A, B] = [o.left.map(at(0)), o.right.map(at(1))],
    n = A.length - 1,
    k = B.length - 1,
    down = (q: V3, z = -0.5): V3 => [q[0], q[1], z]
  body(
    out,
    {
      ...o,
      foot: [o.left[0], ...o.right, ...o.left.slice(1).reverse()],
      walls: [
        [down(A[0], o.low ?? 8), down(B[0], o.low ?? 8), B[0], a, A[0]],
        ...B.slice(1).map((q, i) => [down(B[i]), down(q), q, B[i]]),
        [down(B[k]), down(A[n]), A[n], b, B[k]],
        ...A.slice(1).map((q, i) => [down(q), down(A[i]), A[i], q]),
      ],
      roofs: [
        [...B, b, a],
        [A[0], a, b, ...A.slice(1).reverse()],
      ],
    },
    fine,
  )
}

/** A block that goes right through the wall: crowns, kneelers, battlements. `d1` is its face, `d0` its back. */
export function solid(m: Mesh, u0: number, v0: number, u1: number, v1: number, d0: number, d1: number, p?: Paint) {
  F.block(m, u0, v0, u1, v1, d0, d1, p)
  m.face([F.at(u1, v0, d0), F.at(u0, v0, d0), F.at(u0, v1, d0), F.at(u1, v1, d0)])
}
/** Row of small blocks under a cornice. */
export function dentils(m: Mesh, u0: number, u1: number, v0: number, v1: number, d: number, p: Paint, step = 0.16) {
  const n = Math.max(1, Math.round((u1 - u0) / step)),
    w = (u1 - u0) / n
  m.paint(p)
  for (let i = 0; i < n; i++) F.block(m, u0 + (i + 0.22) * w, v0, u0 + (i + 0.78) * w, v1, 0, d)
}
/** Eight-leaved rosette of radius r. Origin in its middle. */
export function rosetteOf(r: number, p: Paint, fine: boolean): Part {
  const out = new Part(),
    m = out.m
  if (!fine) return out
  m.paint(p)
  const n = 16,
    at = (i: number, k: number, d: number) => F.at(Math.cos((i / n) * Math.PI * 2) * r * k, Math.sin((i / n) * Math.PI * 2) * r * k, d)
  for (let i = 0; i < n; i++) {
    const [k0, k1] = i % 2 ? [0.72, 1] : [1, 0.72]
    m.face([at(i, 0.3, 0.02), at(i, k0, 0.045), at(i + 1, k1, 0.045), at(i + 1, 0.3, 0.02)])
    m.face([at(i, k0, 0.045), at(i, k0, 0), at(i + 1, k1, 0), at(i + 1, k1, 0.045)])
    m.face([at(i, 0, 0.06), at(i, 0.3, 0.02), at(i + 1, 0.3, 0.02)])
  }
  return out
}
/** Half-round shell with ribs, as many gables wear it. Origin in the middle of its lower edge. */
export function shellOf(o: { r: number; p: Paint; n?: number; d?: number }, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    { r, p, n = 9, d = 0.09 } = o,
    at = (a: number, k: number, e: number) => F.at(-Math.cos(a * Math.PI) * r * k, Math.sin(a * Math.PI) * r * k, e)
  m.paint(p)
  if (!fine) {
    m.face([at(0, 1, d), ...[6, 5, 4, 3, 2, 1].map(i => at(i / 6, 1, d))])
    return out
  }
  for (let i = 0; i < n; i++) {
    const [a, c, b] = [i / n, (i + 0.5) / n, (i + 1) / n]
    m.face([at(a, 0.2, d * 0.5), at(c, 0.2, d * 0.6), at(c, 1, d), at(a, 0.94, d * 0.35)])
    m.face([at(c, 0.2, d * 0.6), at(b, 0.2, d * 0.5), at(b, 0.94, d * 0.35), at(c, 1, d)])
    m.face([at(a, 0.94, d * 0.35), at(c, 1, d), at(c, 1, 0), at(a, 0.94, 0)])
    m.face([at(c, 1, d), at(b, 0.94, d * 0.35), at(b, 0.94, 0), at(c, 1, 0)])
  }
  m.face([at(0, 0.24, d), ...[6, 5, 4, 3, 2, 1].map(i => at(i / 6, 0.24, d))])
  for (let i = 0; i < 6; i++) m.face([at(i / 6, 0.24, d), at((i + 1) / 6, 0.24, d), at((i + 1) / 6, 0.24, 0), at(i / 6, 0.24, 0)])
  return out
}
/** Corner stones, long and short ones in turn. With `side` 1 they reach from u to the right, with −1 to the left. */
export function quoins(
  out: Part,
  u: number,
  side: -1 | 1,
  v0: number,
  v1: number,
  o: { p: Paint; long?: number; short?: number; h?: number; d?: number },
  fine: boolean,
) {
  const { p, long = 0.52, short = 0.32, h = 0.33, d = 0.016 } = o,
    n = Math.max(1, Math.round((v1 - v0) / h)),
    k = (v1 - v0) / n,
    r = random(`quoins${u}${v0}`),
    base = typeof p === 'object' ? p : { mat: p }
  if (!fine) return F.panel(out.m, side > 0 ? u : u - (long + short) / 2, v0, side > 0 ? u + (long + short) / 2 : u, v1, d, p)
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? short : long
    F.block(out.m, side > 0 ? u : u - w, v0 + i * k + 0.005, side > 0 ? u + w : u, v0 + (i + 1) * k - 0.005, 0, d, {
      ...base,
      k: (base.k ?? 1) * r.range(0.92, 1.05),
    })
  }
}
/** Dark sheet metal that closes the valley between two gables: it lies `back` behind the fronts. */
export const valley = (m: Mesh, u0: number, u1: number, v0: number, v1: number, back = 0.18) =>
  F.panel(m, u0, v0, u1, v1, -back, { mat: 'metal', tint: '#3b3937' })

// ---- what hangs on the walls -----------------------------------------------------------------------------
/** Rain pipe before the front. `box` is the hopper on top; `bend` lets it step aside by `du` at height `v`. */
export function pipe(
  out: Part,
  u: number,
  v0: number,
  v1: number,
  o: { p?: Paint; hopper?: boolean; bend?: [v: number, du: number]; d?: number },
  fine: boolean,
) {
  if (!fine) return
  const p = o.p ?? PIPE,
    m = out.m,
    d = o.d ?? 0.09,
    path: V3[] = [F.at(u, v1, d)]
  let x = u
  if (o.bend) {
    path.push(F.at(u, o.bend[0] + 0.18, d), F.at(u + o.bend[1], o.bend[0] - 0.12, d))
    x += o.bend[1]
  }
  path.push(F.at(x, v0, d))
  tube(m, path, 0.05, 8, p)
  for (let v = v0 + 1.2; v < v1 - 0.6; v += 2.1)
    lathe(
      m,
      F.at(o.bend && v > o.bend[0] ? u : x, v, d),
      [
        [0.05, 0],
        [0.062, 0.005],
        [0.062, 0.035],
        [0.05, 0.04],
      ],
      8,
      p,
    )
  if (o.hopper !== false) hopper(m, u, v1, p)
}
/** Hopper head: a small sheet-metal funnel under the end of the gutter. */
export function hopper(m: Mesh, u: number, v: number, p: Paint = PIPE) {
  const ring = (w: number, d: number, z: number): V3[] => [
      F.at(u - w, z, 0.01 + d),
      F.at(u + w, z, 0.01 + d),
      F.at(u + w, z, 0.01),
      F.at(u - w, z, 0.01),
    ],
    r = [
      ring(0.07, 0.15, v - 0.06),
      ring(0.13, 0.22, v + 0.14),
      ring(0.13, 0.22, v + 0.34),
      ring(0.16, 0.26, v + 0.36),
      ring(0.16, 0.26, v + 0.41),
    ]
  m.paint(p)
  for (let i = 0; i + 1 < r.length; i++) for (const k of [0, 1, 3]) m.face([r[i][k], r[i][(k + 1) % 4], r[i + 1][(k + 1) % 4], r[i + 1][k]])
  m.face(r[4])
}
/** The street's lamp: a tall frosted glass on an iron foot. Origin on the wall at the height of its arm. */
export function lampOf(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    iron: Paint = { mat: 'metal', tint: '#3e4744' },
    c = F.at(0, 0, 0.4)
  if (!fine) return out
  F.block(m, -0.06, -0.18, 0.06, 0.14, 0, 0.035, iron)
  F.block(m, -0.02, -0.05, 0.02, 0, 0.035, 0.42, iron)
  lathe(
    m,
    c,
    [
      [0.12, 0.03],
      [0.19, 0.62],
    ],
    12,
    { mat: 'glow', tint: '#f0ead9', k: 0.9 },
  )
  lathe(
    m,
    c,
    [
      [0.001, -0.07],
      [0.08, -0.05],
      [0.13, 0.02],
      [0.125, 0.04],
    ],
    10,
    iron,
  )
  lathe(
    m,
    c,
    [
      [0.185, 0.6],
      [0.225, 0.61],
      [0.225, 0.65],
      [0.1, 0.7],
      [0.001, 0.71],
    ],
    12,
    iron,
  )
  return out
}
/** Small black spotlight on an arm, between two arches: it shines on the names above. */
export function spotOf(fine: boolean): Part {
  const out = new Part()
  if (!fine) return out
  F.block(out.m, -0.06, -0.12, 0.06, 0.12, 0, 0.1, BLACK)
  F.block(out.m, -0.012, 0.0, 0.012, 0.024, 0.1, 0.42, BLACK)
  F.block(out.m, -0.05, -0.05, 0.05, 0.05, 0.42, 0.52, BLACK)
  return out
}
/** Board hanging across the passage on two rods, with the name on both sides. */
export function hangBoard(
  out: Part,
  text: string,
  u: number,
  y: number,
  top: number,
  o: { w?: number; h?: number; bg?: Paint; fg?: string },
  fine: boolean,
) {
  if (!fine) return
  const { w = 1.1, h = 0.34, bg = { mat: 'lacquer', tint: '#2b2d2f' }, fg = '#e9e4d6' } = o,
    z = top - 0.32 - h
  box(out.m, [u, y, z], 0.045, w, h, 0, bg, true)
  for (const s of [-1, 1])
    tube(
      out.m,
      [
        [u, y + s * w * 0.4, z + h],
        [u, y + s * w * 0.4, top],
      ],
      0.008,
      4,
      BLACK,
    )
  for (const s of [-1, 1])
    out.signs.push({ text, at: [u + s * 0.027, y, z + h / 2], bearing: s > 0 ? 90 : 270, w: w * 0.88, h: h * 0.62, kind: 'letters', fg })
}
/** The blue enamelled number of the house. */
export function houseNo(out: Part, no: string, u: number, v = 1.95, d = 0.012, w = 0.24) {
  out.signs.push({ text: no, at: F.at(u, v, d), bearing: 180, w, h: 0.2, kind: 'number' })
}
/** Letters straight on the front, in the gilding most houses use. The names are made up. */
export function name(out: Part, text: string, u: number, v: number, w: number, h: number, fg = '#b08a3c', d = 0.03) {
  out.signs.push({ text, at: F.at(u, v, d), bearing: 180, w, h, kind: 'letters', fg })
}
