// The town house of about 1910 at Ludgeristraße 110: a low arcade and a row of white windows in dark render, above them two
// storeys of pale stucco between fluted pilasters, with two shallow bays, and a gable over four small windows.
import type { BuildingEdit } from '../../../../../kit/types.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { Face, lathe, random } from '../../../../../kit/shapes.ts'
import { HOUSES, PLACE, SITE, without } from './ludgeristrasse-110-plan.ts'
import { type Arch, circle, collar, F, frontRing, lineOf, name, passage, pipe, site, spotOf } from './markt-parts.ts'
import { raise, sheet } from './rothenburg-plan.ts'

const L = 9.01
/** Heights above the pavement, read from two photos taken from the left and from the right. */
const SPRING = 2.98,
  SILL = 4.5,
  LOWER = 6.36,
  FLOOR = 6.62,
  UPPER = 13.55,
  EAVES = 15.3,
  FOOT = 16.62,
  APEX = 18.05
const GABLE: V2 = [2, 7.05],
  MID = 4.52
const RENDER: Paint = { mat: 'plaster', tint: '#857b70' },
  SMOOTH: Paint = { mat: 'plaster', tint: '#7e756b' },
  STUCCO: Paint = { mat: 'plaster', tint: '#b3ab9d' },
  TRIM: Paint = { mat: 'plaster', tint: '#bab2a5' },
  GROOVE = { mat: 'plaster', tint: '#978f83' } satisfies Paint,
  WHITE: Paint = { mat: 'paint', tint: '#e4e2da' },
  ZINC: Paint = { mat: 'metal', tint: '#3b3a3a' },
  TILE: Paint = { mat: 'roof-tile', tint: '#925c40' },
  LEAF: Paint = { mat: 'plain', tint: '#6f8447' },
  BLOOM: Paint = { mat: 'paint', tint: '#b8657c' }
const ARCHES: Arch[] = [[0.71, 2.89], [3.41, 5.57], [6.12, 8.24]].map(([u0, u1]) => ({ u0, u1, spring: SPRING, rise: 0.27 })) // prettier-ignore

/** A block before the wall; from afar only its face. */
function lay(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d0: number, d1: number, p: Paint, fine: boolean) {
  if (fine) f.block(m, u0, v0, u1, v1, d0, d1, p)
  else f.panel(m, u0, v0, u1, v1, d1, p)
}
/** White timber window: panes below and above a thick transom, `cols` panes to a sash; `d` is the depth of the glass. */
function white(
  out: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  o: { d: number; sashes: number; cols: number; rows: [number, number]; split: number; seed: number; room?: WindowLook['room'] },
  fine: boolean,
) {
  const look: WindowLook = {
      w: u1 - u0,
      h: v1 - v0,
      sill: 0,
      sashes: o.sashes,
      transom: 0,
      bars: [o.cols, o.rows[0]],
      frame: '#e4e2da',
      fw: 0.055,
      deep: 0,
      arch: 0,
      room: o.room ?? 'home',
    },
    s = v0 + (v1 - v0) * o.split
  if (!fine) return out.panes.add(f, u0, v0, u1, v1, o.d, { ...look, transom: o.split, bars: [o.cols, o.rows[0] + o.rows[1]] }, o.seed)
  out.panes.add(f, u0, v0, u1, s, o.d, look, o.seed)
  out.panes.add(f, u0, s, u1, v1, o.d, { ...look, bars: [o.cols, o.rows[1]] }, o.seed)
  f.block(out.m, u0, s - 0.04, u1, s + 0.05, o.d, o.d + 0.06, WHITE)
}
/** A slab over the wall in the outline `ring` (from left to right as seen from the street), with underside and top. */
function slab(m: Mesh, ring: V2[], z0: number, z1: number, p: Paint, top: Paint | null = p, under = true) {
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]]
    m.face([[...a, z0], [...b, z0], [...b, z1], [...a, z1]], p) // prettier-ignore
  }
  if (under)
    m.face(
      [...ring].reverse().map(q => [q[0], q[1], z0] as V3),
      p,
    )
  if (top)
    m.face(
      ring.map(q => [q[0], q[1], z1] as V3),
      top,
    )
}

/** One of the two shallow bays, `x` its left end; two storeys of white windows between stepped mouldings. */
function bay(fine: boolean, seed: number): Part {
  const out = new Part(),
    m = out.m,
    plan = (e: number): V2[] => [[-0.85 - e * 0.7, 0.02], [-0.42 - e * 0.45, -0.36 - e], [0.42 + e * 0.45, -0.36 - e], [0.85 + e * 0.7, 0.02]], // prettier-ignore
    ring = plan(0),
    wall = (z0: number, z1: number) => slab(m, ring, z0, z1, STUCCO, null, false)
  if (!fine) {
    // one plain body with the two storeys of windows
    slab(m, ring, FLOOR, UPPER, STUCCO, null, false)
    const { f, L } = sheet(ring[1], ring[2], 0)
    for (const z of [7.6, 11.1])
      out.panes.add(
        f,
        0.02,
        z,
        L - 0.02,
        z + 1.95,
        0.02,
        { w: 0.8, h: 2, sill: 0, sashes: 1, transom: 0.64, bars: [3, 6], frame: '#e4e2da', fw: 0.09, deep: 0, arch: 0, room: 'home' },
        seed,
      )
    return out
  }
  slab(m, plan(-0.16), FLOOR, 6.72, TRIM, null)
  slab(m, plan(-0.08), 6.72, 6.81, TRIM, null)
  slab(m, plan(0), 6.81, 7.42, STUCCO, null)
  slab(m, plan(0.07), 7.42, 7.58, TRIM)
  wall(9.95, 11.03)
  slab(m, plan(0.09), 9.86, 9.95, TRIM)
  slab(m, plan(0.04), 9.68, 9.86, TRIM, null)
  slab(m, plan(0.07), 11.03, 11.17, TRIM)
  slab(m, plan(0.04), 13.0, 13.16, TRIM, null)
  slab(m, plan(0.1), 13.16, 13.3, TRIM, null)
  slab(m, plan(0.17), 13.3, 13.6, TRIM, null)
  // storeys of windows: three sides, posts of white timber at the corners
  for (const [z0, z1, s] of [
    [7.58, 9.68, 0],
    [11.17, 13.0, 0.4],
  ])
    // prettier-ignore
    for (let i = 0; i < 3; i++) {
      const { f, L } = sheet(ring[i], ring[i + 1], 0),
        e = i === 1 ? 0.07 : 0.05
      white(out, f, e, z0 + 0.05, L - e, z1 - 0.06, { d: -0.04, sashes: 1, cols: i === 1 ? 3 : 2, rows: [4, 2], split: z0 < 8 ? 0.65 : 0.62, seed: seed + s + i * 0.13 }, fine)
      for (const [a, b] of [[0, e + 0.05], [L - e - 0.05, L]]) f.block(m, a, z0, b, z1, -0.04, 0.02, WHITE) // prettier-ignore
      f.panel(m, 0, z0, L, z1, -0.06, WHITE)
      f.panel(m, 0, z1 - 0.07, L, z1, 0.005, WHITE)
    }
  // an oval in a frame of scrolls, and a panel of leaves under the lower window
  const g = new Face([0, -0.36, 0], [0, -1, 0]),
    oval = (a: number, b: number): V2[] => circle(1, 14).map(q => [q[0] * a, 10.52 + q[1] * b]),
    medal = new Part()
  collar(medal.m, oval(0.13, 0.25), oval(0.2, 0.33), 0.04, TRIM)
  out.put(medal, [0, -0.36, 0])
  for (const s of [-1, 1]) for (const [u, v, r] of [[0.16, 10.84, 0.075], [0.13, 10.2, 0.06]]) knob(m, g, s * u, v, r) // prettier-ignore
  g.block(m, -0.33, 6.97, 0.33, 7.33, 0, 0.02, TRIM)
  for (const s of [-1, 1]) for (const [u, v, r] of [[0.21, 7.16, 0.1], [0.08, 7.2, 0.06], [0.1, 7.05, 0.05], [0.28, 7.05, 0.045], [0.29, 7.27, 0.04]]) knob(m, g, s * u, v, r, 0.02) // prettier-ignore
  return out
}
/** A flat boss: the eye of a scroll, a leaf, a bud. */
function knob(m: Mesh, f: Face, u: number, v: number, r: number, d = 0) {
  const n = 7,
    l = Array.from({ length: n }, (_, i): V2 => [u + Math.cos((i / n) * 6.283) * r, v + Math.sin((i / n) * 6.283) * r])
  l.forEach((a, i) => {
    const b = l[(i + 1) % n]
    m.face([f.at(...a, d), f.at(...b, d), f.at(u, v, d + r * 0.55)], TRIM)
  })
}

/** Fluted pilaster through two storeys with the bracket that carries the cornice. */
function pilaster(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    w = 0.25,
    top = 12.75
  lay(m, F, -w, FLOOR, w, fine ? top : UPPER, 0, 0.05, TRIM, fine)
  if (!fine) return out
  for (let i = 0; i < 5; i++) {
    const u = -0.17 + i * 0.085
    m.face([F.at(u - 0.027, FLOOR + 0.02, 0.054), F.at(u, FLOOR + 0.02, 0.052), F.at(u, top, 0.052), F.at(u - 0.027, top, 0.054)], {
      ...GROOVE,
      k: 0.72,
    })
    m.face([F.at(u, FLOOR + 0.02, 0.052), F.at(u + 0.027, FLOOR + 0.02, 0.054), F.at(u + 0.027, top, 0.054), F.at(u, top, 0.052)], GROOVE)
  }
  // bracket: a bent plate, seen from the side an S
  const line: V2[] = [[0.02, 12.62], [0.14, 12.62], [0.17, 12.85], [0.17, 13.05], [0.24, 13.22], [0.4, 13.34], [0.44, 13.38], [0.44, UPPER], [0.02, UPPER]], // prettier-ignore
    b = 0.13
  for (const s of [-1, 1]) {
    const l = line.map(q => F.at(s * b, q[1], q[0]))
    m.face(s > 0 ? l : l.reverse(), TRIM)
  }
  for (let i = 0; i < 7; i++) m.face([F.at(b, line[i][1], line[i][0]), F.at(b, line[i + 1][1], line[i + 1][0]), F.at(-b, line[i + 1][1], line[i + 1][0]), F.at(-b, line[i][1], line[i][0])], TRIM) // prettier-ignore
  F.block(m, -b - 0.02, 13.36, b + 0.02, UPPER, 0.4, 0.58, TRIM)
  F.block(m, -b - 0.02, 12.6, b + 0.02, 12.65, 0.05, 0.17, TRIM)
  for (const [u, v, r] of [[0, 12.86, 0.06], [-0.075, 12.78, 0.05], [0.075, 12.78, 0.05]]) knob(m, F, u, v, r, 0.17) // prettier-ignore
  return out
}

function arcade(out: Part, fine: boolean) {
  const m = out.m,
    top: V2[] = [[L, LOWER], [0, LOWER]], // prettier-ignore
    t = 0.48,
    D = 2.6
  m.face(
    frontRing(L, ARCHES, top, fine).map(q => F.at(...q)),
    RENDER,
  )
  for (const a of ARCHES) {
    const l = lineOf(a, fine ? 16 : 6)
    for (let i = 0; i + 1 < l.length; i++) m.face([F.at(...l[i], 0), F.at(...l[i], -t), F.at(...l[i + 1], -t), F.at(...l[i + 1], 0)], SMOOTH) // prettier-ignore
  }
  const piers: V2[] = [[0, 0.71], [2.89, 3.41], [5.57, 6.12], [8.24, L]] // prettier-ignore
  for (const [a, b] of piers) {
    lay(m, F, a, -0.3, b, SPRING, -t, 0, RENDER, fine)
    F.panel(out.hit, a, 0, b, 3, 0, RENDER)
  }
  if (fine) passage(out, { L, arches: ARCHES, t, D, top: 3.3, inner: { mat: 'plaster', tint: '#a8a196' }, ends: ['shut', 'shut'] }, fine)
  // shops behind the arcade: glass from floor to ceiling, the door in the middle
  const g = new Face([0, D, 0], [0, -1, 0]),
    look: WindowLook = {
      w: 2,
      h: 2.7,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [1, 1],
      frame: '#3a3735',
      fw: 0.05,
      deep: 0,
      arch: 0,
      room: 'shop',
    }
  g.panel(m, 0, -0.3, L, 3.4, -0.02, { mat: 'paint', tint: '#4a4541' })
  for (const [a, b, s] of [[0.5, 3.1, 2], [3.5, 5.5, 2], [5.9, 8.5, 2]]) out.panes.add(g, a, 0.12, b, 2.85, 0.02, { ...look, sashes: s }, 0.3) // prettier-ignore
  if (fine) for (const u of [3.3, 5.7]) g.block(m, u - 0.12, -0.3, u + 0.12, 3.3, 0, 0.12, { mat: 'paint', tint: '#7c2f2c' }) // prettier-ignore
  // white windows of the first floor lie flush in the render
  for (const [a, b, n] of [
    [0.7, 1.96, 2],
    [2.5, 6.5, 5],
    [7.0, 8.3, 2],
  ]) {
    // prettier-ignore
    if (fine) F.block(m, a, SILL, b, 6.27, 0, 0.035, WHITE)
    white(
      out,
      F,
      a + 0.04,
      SILL + 0.05,
      b - 0.04,
      6.23,
      { d: 0.047, sashes: n, cols: 2, rows: [3, 2], split: 0.565, seed: 0.1 * n + a * 0.07, room: 'office' },
      fine,
    )
    if (fine) for (let i = 1; i < n; i++) F.block(m, a + ((b - a) * i) / n - 0.035, SILL + 0.05, a + ((b - a) * i) / n + 0.035, 6.23, 0.04, 0.075, WHITE) // prettier-ignore
    if (fine) F.block(m, a - 0.03, SILL - 0.05, b + 0.03, SILL + 0.02, 0, 0.09, WHITE)
  }
  if (!fine) return
  F.block(m, 0.05, 4.34, L - 0.05, 4.42, 0, 0.05, SMOOTH)
  name(out, 'Absatz', 4.4, 3.8, 2.3, 0.56, '#c39a45', 0.05)
  name(out, '110', 8.62, 2.55, 0.42, 0.24, '#2c2927', 0.03)
  const lamp = spotOf(fine)
  for (const u of [1.7, 3.05, 4.4, 5.75, 7.1]) out.put(lamp, [u, -0.02, 4.33])
  // ferns hanging in the arches
  const r = random('farn')
  for (const a of ARCHES) {
    const [x, z] = [(a.u0 + a.u1) / 2, 2.86]
    lathe(m, [x, -0.24, z - 0.12], [[0.12, 0], [0.17, 0.16]], 6, { mat: 'paint', tint: '#4a3f35' }) // prettier-ignore
    for (let i = 0; i < 26; i++) {
      const t = i * 2.4 + r.range(-0.3, 0.3),
        l = r.range(0.28, 0.5),
        [c, s, w] = [Math.cos(t), Math.sin(t), 0.055],
        q: V3[] = [[x, -0.24, z + 0.06], [x + c * l * 0.6 - s * w, -0.24 + s * l * 0.6 + c * w, z + r.range(0.05, 0.16)], [x + c * l, -0.24 + s * l, z - r.range(0.05, 0.3)], [x + c * l * 0.6 + s * w, -0.24 + s * l * 0.6 - c * w, z + 0.08]] // prettier-ignore
      m.face(q, i % 7 === 0 ? BLOOM : LEAF)
      m.face([...q].reverse(), LEAF)
    }
  }
}

function storeys(out: Part, fine: boolean) {
  const m = out.m,
    holes: V2[][] = []
  // outer axes: flat windows in deep reveals, framed fields between and below them
  for (const u of [1.32, 7.68])
    for (const [z0, z1, k] of [
      [7.64, 9.66, 0],
      [11.12, 13.02, 1],
    ]) {
      // prettier-ignore
      const [a, b] = [u - 0.49, u + 0.49],
        d = fine ? -0.19 : 0.02
      white(out, F, a + 0.03, z0, b - 0.03, z1 - 0.03, { d, sashes: 2, cols: 2, rows: [3, 2], split: 0.64, seed: u * 0.1 + k * 0.37 }, fine)
      if (!fine) continue
      holes.push([[a, z0], [a, z1], [b, z1], [b, z0]]) // prettier-ignore
      const r: V2[] = [[a, z0], [b, z0], [b, z1], [a, z1]] // prettier-ignore
      r.forEach((q, i) =>
        m.face([F.at(...q, 0), F.at(...r[(i + 1) % 4], 0), F.at(...r[(i + 1) % 4], d - 0.02), F.at(...q, d - 0.02)], STUCCO),
      )
      F.block(m, a - 0.07, z0 - 0.09, b + 0.07, z0, -0.1, 0.09, TRIM)
      out.stain('sill', F, a - 0.1, z0 - 0.8, b + 0.1, z0 - 0.09, 0.5)
      // the framed field
      const [v0, v1] = k ? [9.98, 10.78] : [6.78, 7.38]
      frame(m, a + 0.13 - (k ? 0 : 0.1), v0, b - 0.13 + (k ? 0 : 0.1), v1)
      if (!k) for (const s of [a - 0.03, b - 0.1]) F.block(m, s, 7.34, s + 0.13, 7.55, 0, 0.07, TRIM)
    }
  m.face([[0, FLOOR], [L, FLOOR], [L, UPPER], [0, UPPER]].map(q => F.at(q[0], q[1])), STUCCO, holes.map(h => h.map(q => F.at(...q)))) // prettier-ignore
  const post = pilaster(fine)
  for (const u of [0.42, 2.27, 4.52, 6.78, 8.62]) out.put(post, [u, 0, 0])
  for (const [u, s] of [[3.39, 0.1], [5.65, 0.55]]) out.put(bay(fine, s), [u, 0, 0]) // prettier-ignore
  // cornices under dark metal; flat blocks under the upper one
  const shelf = (z: number, h: number, e: number) => {
    if (fine) F.block(m, -0.02, z, L + 0.02, z + h, -0.02, e, TRIM)
    else slab(m, [[0, 0], [0, -e], [L, -e], [L, 0]], z, z + h, TRIM, null) // prettier-ignore
    m.face(
      [F.at(-0.05, z + h, e + 0.05), F.at(L + 0.05, z + h, e + 0.05), F.at(L + 0.05, z + h + 0.09, 0), F.at(-0.05, z + h + 0.09, 0)],
      ZINC,
    )
    F.panel(m, -0.05, z + h - 0.05, L + 0.05, z + h, e + 0.05, ZINC)
  }
  if (fine) F.block(m, 0, LOWER - 0.08, L, LOWER + 0.04, 0, 0.1, SMOOTH)
  shelf(LOWER + 0.04, 0.17, 0.24)
  shelf(UPPER, 0.24, 0.62)
  if (!fine) return
  for (let i = 0; i < 19; i++) {
    const u = 0.42 + (i * 8.2) / 18
    if ([0.42, 2.27, 4.52, 6.78, 8.62].some(q => Math.abs(q - u) < 0.24)) continue
    F.block(m, u - 0.12, UPPER - 0.05, u + 0.12, UPPER + 0.01, 0.2, 0.54, TRIM)
  }
  out.stain('ledge', F, 0, UPPER - 1.1, L, UPPER, 0.5)
}
/** Raised thin frame round a field of the wall. */
function frame(m: Mesh, u0: number, v0: number, u1: number, v1: number) {
  const w = 0.045
  for (const [a, b, c, d] of [[u0, v0, u1, v0 + w], [u0, v1 - w, u1, v1], [u0, v0 + w, u0 + w, v1 - w], [u1 - w, v0 + w, u1, v1 - w]]) F.block(m, a, b, c, d, 0, 0.03, TRIM) // prettier-ignore
}

/** Attic with four small windows, the gable over it, the eaves at its sides and the roof with two dormers. */
function attic(out: Part, fine: boolean) {
  const m = out.m,
    [g0, g1] = GABLE,
    holes: V2[][] = []
  for (const u of [2.9, 3.95, 5.0, 6.05]) {
    const [a, b, z0, z1] = [u - 0.35, u + 0.35, 14.76, 15.87],
      d = fine ? -0.2 : 0.02
    out.panes.add(
      F,
      a,
      z0,
      b,
      z1,
      d,
      { w: 0.7, h: 1.1, sill: 0, sashes: 2, transom: 0, bars: [1, 4], frame: '#e4e2da', fw: 0.05, deep: 0, arch: 0, room: 'home' },
      u * 0.13,
    )
    if (!fine) continue
    holes.push([[a, z0], [a, z1], [b, z1], [b, z0]]) // prettier-ignore
    const r: V2[] = [[a, z0], [b, z0], [b, z1], [a, z1]] // prettier-ignore
    r.forEach((q, i) =>
      m.face([F.at(...q, 0), F.at(...r[(i + 1) % 4], 0), F.at(...r[(i + 1) % 4], d - 0.02), F.at(...q, d - 0.02)], STUCCO),
    )
    F.block(m, a - 0.06, z0 - 0.07, b + 0.06, z0, -0.05, 0.08, ZINC)
  }
  // beside the gable the wall runs on behind the gutter up to the roof, or one could look into the house there
  const ring: V2[] = [[0, UPPER], [L, UPPER], [L, 15.95], [g1, 15.95], [g1, FOOT], [MID, APEX], [g0, FOOT], [g0, 15.95], [0, 15.95]] // prettier-ignore
  m.face(ring.map(q => F.at(...q)), STUCCO, holes.map(h => h.map(q => F.at(...q)))) // prettier-ignore
  // the gable: cheeks, a level moulding, two sloping ones under dark metal, a blind disc
  const deep = (v: number) => Math.max(0, (v - 15.9) / 1.212)
  for (const s of [-1, 1]) {
    const u = s < 0 ? g0 : g1,
      f = new Face([u, 0, 0], [s, 0, 0]),
      q = s < 0 ? (y: number) => -y : (y: number) => y,
      l = [f.at(q(0), EAVES), f.at(q(0.1), EAVES), f.at(q(deep(FOOT) + 0.1), FOOT), f.at(q(0), FOOT)]
    m.face(s < 0 ? l.reverse() : l, STUCCO)
    const foot: V2 = [MID + s * 2.68, FOOT - 0.03],
      n = 0.13,
      y1 = deep(APEX) + 0.15
    // sloping moulding with its metal cover, which is also the roof of the gable
    for (const [e, lo, hi, p] of [
      [0.07, 0.3, 0.12, TRIM],
      [0.16, 0.12, 0, TRIM],
    ] as [number, number, number, Paint][]) {
      if (!fine && e < 0.1) continue
      const a: V3[] = [[foot[0], -e, foot[1] - lo], [MID, -e, APEX + 0.08 - lo], [MID, -e, APEX + 0.08 - hi], [foot[0], -e, foot[1] - hi]] // prettier-ignore
      m.face(s < 0 ? a : a.reverse(), p)
      const b: V3[] = [[foot[0], 0, foot[1] - lo], [MID, 0, APEX + 0.08 - lo], a[1], a[0]] // prettier-ignore
      m.face(s < 0 ? b : [b[1], b[0], a[0], a[1]], p)
    }
    const r: V3[] = [[foot[0], -0.2, foot[1]], [MID, -0.2, APEX + n], [MID, y1, APEX + n], [foot[0], deep(FOOT) + 0.1, foot[1]]] // prettier-ignore
    m.face(s < 0 ? r : r.reverse(), ZINC)
    const e: V3[] = [[foot[0], -0.2, foot[1] - 0.08], [MID, -0.2, APEX + n - 0.09], r[1], r[0]] // prettier-ignore
    m.face(s < 0 ? e : [e[3], e[2], e[1], e[0]].reverse().reverse(), ZINC)
    // eaves beside the gable: moulding and gutter
    const [a, b] = s < 0 ? [0, g0 + 0.12] : [g1 - 0.12, L]
    if (fine) F.block(m, a, EAVES - 0.42, b, EAVES - 0.1, 0, 0.1, TRIM)
    if (fine) F.block(m, a - 0.03, EAVES - 0.1, b, EAVES + 0.06, -0.02, 0.24, TRIM)
    lay(m, F, a - 0.03, EAVES + 0.06, b + 0.03, EAVES + 0.24, 0.1, 0.36, ZINC, fine)
  }
  if (fine) {
    F.block(m, g0 - 0.1, 16.3, g1 + 0.1, 16.44, 0, 0.09, TRIM)
    F.block(m, g0 - 0.16, 16.44, g1 + 0.16, 16.56, 0, 0.17, TRIM)
    const disc = (r: number): V2[] => circle(r, 16, MID, 17.18)
    collar(m, disc(0.23), disc(0.31), 0.04, TRIM)
    m.face(disc(0.23).map(q => F.at(q[0], q[1], 0.006)), GROOVE) // prettier-ignore
  }
  // the front slope, cut out where the gable stands; the kit builds the rear ones
  const up = (x: number, y: number): V3 => [x, y, 15.98 + 1.212 * y]
  m.face([up(-0.02, -0.3), up(g0, -0.3), up(g0, 0.6), up(g1, 0.6), up(g1, -0.3), up(L + 0.02, -0.3), up(7.42, 5.66), up(-1.19, 5.66)], TILE)
  m.face([up(g0, -0.3), up(-0.02, -0.3), up(-0.02, 0), up(g0, 0)], TRIM)
  m.face([up(L + 0.02, -0.3), up(g1, -0.3), up(g1, 0), up(L + 0.02, 0)], TRIM)
  // dormers in dark metal: a white window, cheeks and a flat lid
  const slope = (y: number) => 15.98 + 1.212 * y
  for (const u of [1.45, 6.93]) {
    const w = 0.66,
      y = 1.35,
      z0 = slope(y) - 0.1,
      z1 = 18.98,
      f = new Face([u - w, y, 0], [0, -1, 0]),
      back = (z1 - 15.98) / 1.212
    f.panel(m, 0, z0, w * 2, z1, 0, ZINC)
    white(out, f, 0.2, 17.72, w * 2 - 0.2, 18.72, { d: 0.02, sashes: 2, cols: 1, rows: [2, 1], split: 0.66, seed: u * 0.2 }, fine)
    for (const s of [-1, 1]) {
      const c: V3[] = [[u + s * w, y, z0], [u + s * w, back, z1], [u + s * w, y, z1]] // prettier-ignore
      m.face(s > 0 ? c : c.reverse(), ZINC)
    }
    const o = 0.1,
      lid: V2[] = [[u - w - o, y - 0.16], [u + w + o, y - 0.16], [u + w + o, back + 0.1], [u - w - o, back + 0.1]] // prettier-ignore
    slab(m, lid, z1, z1 + 0.12, ZINC, ZINC, fine)
  }
}

export function build(fine: boolean): Part {
  const out = new Part()
  arcade(out, fine)
  storeys(out, fine)
  attic(out, fine)
  const rest = {
    style: 'town-plaster',
    wall: { mat: 'plaster', tint: '#cfc9bd' },
    trim: { mat: 'plaster', tint: '#cac3b6' },
    base: null,
    course: 'none',
    cornice: 'none',
    surround: 'none',
    dormers: 'none',
    gable: 'none',
    verge: 0,
    shop: [],
    door: 'none',
    roof: TILE,
  } satisfies BuildingEdit
  raise(
    {
      ...HOUSES['784c8203'],
      shops: [],
      walls: without('784c8203', '784c8203/3', '784c8203/0'),
      roofs: HOUSES['784c8203'].roofs.slice(2) as V3[][],
      edit: { ...rest, chimneys: 1 },
    },
    PLACE,
    out,
    fine,
  )
  raise(
    {
      ...HOUSES['6814e3f0'],
      shops: [],
      walls: without('6814e3f0', '6814e3f0/4'),
      edit: { ...rest, chimneys: 0, roof: { mat: 'roof-flat', tint: '#8a857c' } },
    },
    PLACE,
    out,
    fine,
  )
  if (fine) {
    // hidden sheets behind the glass: only what looks away from the sun throws a shadow
    F.panel(out.m, 0.05, 3.4, L - 0.05, EAVES, -0.62, SMOOTH)
    pipe(out, 0.06, 0.1, EAVES + 0.05, { p: ZINC }, fine)
    pipe(out, L - 0.09, 0.1, EAVES + 0.05, { p: ZINC }, fine)
  }
  return out
}

export default landmark({
  title: 'Town house of about 1910, Ludgeristraße 110',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Ludgeristra%C3%9Fe_110_Gesch%C3%A4ftshaus_A_IMG_0913.jpg',
    'https://commons.wikimedia.org/wiki/File:Ludgeristra%C3%9Fe_110_Gesch%C3%A4ftshaus_B_IMG_0911.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
