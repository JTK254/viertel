// The parts of Prinzipalmarkt 5: arches and columns, windows, copings, rain pipes, lamps, and the houses behind the front.
// Lantern and lamp are those of the west side of the street (`markt-parts.ts` in 405_5757_c3); a landmark may only import files of its own block.
//
// The house is modelled the way one faces it: its front lies in y = 0 and looks to −y, x runs from the lane in the north (0) to
// No 6 in the south (L), y goes into the house, z = 0 is the pavement.
import { arc } from '../../../../../kit/arcade.ts'
import { building, outOf, type Site } from '../../../../../kit/building.ts'
import { mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, random, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, SurveyBuilding, WindowLook } from '../../../../../kit/types.ts'
import { ccw, topOf } from './salzstrasse-house.ts'

export const F = new Face([0, 0, 0], [0, -1, 0])
export const WALL: Paint = { mat: 'dressed', tint: '#c3ab80' },
  STONE: Paint = { mat: 'stone', tint: '#b9a27a' },
  /** Ends and covers of the gable steps: greyer and a little red, as rain has left them. */ GREY: Paint = {
    mat: 'stone',
    tint: '#9d8b79',
  },
  INNER: Paint = { mat: 'plaster', tint: '#cfc3aa' },
  TILE: Paint = { mat: 'roof-tile', tint: '#94503a' },
  LEAD: Paint = { mat: 'metal', tint: '#5d5f61' },
  PIPE: Paint = { mat: 'metal', tint: '#6b5b45' },
  IRON: Paint = { mat: 'metal', tint: '#33383a' }
const DEEP = 0.25 // how far columns and walls reach below the pavement, which slopes a little
export const PANE: WindowLook = {
  w: 1,
  h: 2,
  sill: 0,
  sashes: 2,
  transom: 0.5,
  bars: [1, 1],
  frame: '#e4e1d8',
  fw: 0.06,
  deep: 0.3,
  arch: 0,
  room: 'home',
}

// ---- arches and columns ---------------------------------------------------------------------------------
/** A half circle on short straight legs. */
export type Arch = { c: number; half: number; foot: number; crown: number }
/** Its edge from the left foot over the top to the right one. */
export const lineOf = (a: Arch, n: number): V2[] => {
  const v = a.crown - a.half
  return [[a.c - a.half, a.foot], ...arc('round', a.c - a.half, a.c + a.half, v, a.half, n).reverse(), [a.c + a.half, a.foot]]
}
/** The stones of an arch: a flat ring before the wall, the underside through the wall of thickness `t`, and the inner side of its legs. */
export function archStones(m: Mesh, f: Face, a: Arch, t: number, w: number, seed: string) {
  const n = 12,
    v = a.crown - a.half,
    l = arc('round', a.c - a.half, a.c + a.half, v, a.half, n).reverse(),
    off = mitres(l, false),
    r = random(seed),
    q = l.map((c, i): V2 => [c[0] - off[i][0] * w, c[1] - off[i][1] * w]),
    lip = 0.012,
    base = STONE as { mat: 'stone'; tint: string }
  let k = 1
  for (let i = 0; i < n; i++) {
    if (i % 2 === 0) k = r.range(0.86, 1.02)
    m.paint({ ...base, k })
    const [a0, a1, b1, b0] = [l[i], l[i + 1], q[i + 1], q[i]]
    m.face([f.at(...a0, lip), f.at(...a1, lip), f.at(...b1, lip), f.at(...b0, lip)])
    m.face([f.at(...a0, lip), f.at(...a0, -t), f.at(...a1, -t), f.at(...a1, lip)])
    m.face([f.at(...b0, lip), f.at(...b1, lip), f.at(...b1, 0), f.at(...b0, 0)])
  }
  m.paint(STONE)
  const [u0, u1] = [a.c - a.half, a.c + a.half]
  m.face([f.at(u0, a.foot, 0), f.at(u0, a.foot, -t), f.at(u0, v, -t), f.at(u0, v, 0)])
  m.face([f.at(u1, a.foot, -t), f.at(u1, a.foot, 0), f.at(u1, v, 0), f.at(u1, v, -t)])
}
/** Block under the arches, wider than the column and cut away towards it. Origin on the axis of the column, on the pavement. */
export function capital(m: Mesh, x0: number, x1: number, y0: number, y1: number, top: number, fine: boolean) {
  const rows: [number, number][] = fine
      ? [
          [-0.13, -0.27],
          [-0.07, -0.21],
          [0, -0.16],
          [0, 0],
        ]
      : [
          [0, -0.2],
          [0, 0],
        ],
    ring = ([by, z]: [number, number]): V3[] => [
      [x0 - by, y0 - by, top + z],
      [x1 + by, y0 - by, top + z],
      [x1 + by, y1 + by, top + z],
      [x0 - by, y1 + by, top + z],
    ],
    l = rows.map(ring)
  m.paint({ mat: 'stone', tint: '#a08c68' })
  for (let i = 0; i + 1 < l.length; i++)
    for (let k = 0; k < 4; k++) m.face([l[i][k], l[i][(k + 1) % 4], l[i + 1][(k + 1) % 4], l[i + 1][k]])
  m.face([...l[0]].reverse())
  m.face(l[l.length - 1])
}
/** Thick round column of three drums. */
export function columnOf(r: number, top: number, fine: boolean): Part {
  const out = new Part(),
    p: Paint = { mat: 'stone', tint: '#b59b70' }
  box(out.hit, [0, 0, -DEEP], 2 * r, 2 * r, top + DEEP, 0, 'plain')
  if (!fine) {
    lathe(
      out.m,
      [0, 0, 0],
      [
        [r, -DEEP],
        [r, top],
      ],
      7,
      p,
    )
    return out
  }
  const cut = (z: number): V2[] => [
    [r, z - 0.008],
    [r - 0.013, z - 0.002],
    [r - 0.013, z + 0.002],
    [r, z + 0.008],
  ]
  let z0 = -DEEP
  ;[0.5, 1.22, top].forEach((z, i, all) => {
    const a: V2[] = i ? cut(z0).slice(2) : [[r, z0]],
      b: V2[] = i + 1 < all.length ? cut(z).slice(0, 2) : [[r, z]]
    lathe(out.m, [0, 0, 0], [...a, ...b], 20, { mat: 'stone', tint: '#b59b70', k: [0.88, 1, 0.95][i] })
    z0 = z
  })
  return out
}

// ---- windows --------------------------------------------------------------------------------------------
/** White wooden window with thin dark glazing bars, in a stepped stone frame. Origin in the middle of its lower edge. `w` is the hole in the wall. */
export function windowOf(w: number, h: number, rows: number, seed: string, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    s = 0.065,
    [d1, d2] = [0.07, 0.3],
    [a, b] = [w / 2, w / 2 - s],
    look: WindowLook = { ...PANE, w: 2 * b, h: h - s }
  if (!fine) {
    out.panes.add(F, -b, 0.03, b, h - s, 0.03, { ...look, fw: 0.09 }, 0.5)
    return out
  }
  const cut = (p: V2, q: V2, d: number, e: number) => m.face([F.at(...p, -d), F.at(...q, -d), F.at(...q, -e), F.at(...p, -e)], STONE)
  // the outer edge, the step, the inner edge
  const o: V2[] = [
      [-a, 0],
      [a, 0],
      [a, h],
      [-a, h],
    ],
    i: V2[] = [
      [-b, 0],
      [b, 0],
      [b, h - s],
      [-b, h - s],
    ]
  for (let k = 0; k < 4; k++) cut(o[k], o[(k + 1) % 4], 0, k ? d1 : d2)
  for (let k = 1; k < 4; k++) cut(i[k], i[(k + 1) % 4], d1, d2)
  F.panel(m, -a, 0, -b, h, -d1, STONE)
  F.panel(m, b, 0, a, h, -d1)
  F.panel(m, -b, h - s, b, h, -d1)
  // a round bar in the step, which ends a hand's breadth above the sill
  const bar = 0.035
  F.block(m, -a + 0.012, 0.2, -a + 0.012 + bar, h - 0.012, -d1, -d1 + 0.035, STONE)
  F.block(m, a - 0.012 - bar, 0.2, a - 0.012, h - 0.012, -d1, -d1 + 0.035)
  F.block(m, -a + 0.012 + bar, h - 0.012 - bar, a - 0.012 - bar, h - 0.012, -d1, -d1 + 0.035)
  // The glazing bars are thin and dark, frame and sashes broad and white. The kit draws a window in one colour, so it draws the bars, which
  // it can blend when they are thinner than a pixel, and the white wood lies before them.
  const H = h - s,
    wood: Paint = { mat: 'paint', tint: PANE.frame }
  out.panes.add(F, -b, 0, b, H, -d2, { ...look, frame: '#3b3833', fw: 0.02, bars: [3, rows] }, random(seed)())
  F.block(m, -b, 0.05, -b + 0.06, H, -d2, -d2 + 0.03, wood)
  F.block(m, b - 0.06, 0.05, b, H, -d2, -d2 + 0.03)
  F.block(m, -b + 0.06, H - 0.06, b - 0.06, H, -d2, -d2 + 0.03)
  F.block(m, -0.045, 0.05, 0.045, H - 0.06, -d2, -d2 + 0.045)
  for (const [x0, x1] of [
    [-b + 0.06, -0.045],
    [0.045, b - 0.06],
  ]) {
    F.block(m, x0, H / 2 - 0.035, x1, H / 2 + 0.035, -d2, -d2 + 0.03)
    F.panel(m, x0, 0.05, x1, 0.12, -d2 + 0.03)
  }
  // sill and flower box, with evergreen in it
  F.block(m, -a + 0.01, 0, a - 0.01, 0.05, -d2, 0.035, { mat: 'stone', tint: '#5f594e' })
  F.block(m, -b, 0.05, b, 0.13, -0.17, 0.02, { mat: 'paint', tint: '#26231f' })
  const r = random(`box${seed}`)
  m.paint({ mat: 'foliage', tint: '#33512c' })
  for (let k = 0; k < 9; k++) {
    const x = -b + 0.05 + ((2 * b - 0.1) * (k + r.range(0.2, 0.8))) / 9,
      [e, g, t] = [r.range(0.1, 0.16), r.range(0.05, 0.11), r.range(0.02, 0.09)]
    // tufts: three leaves of a tent, the front one hangs over the edge
    m.face([F.at(x - e, 0.11, -0.04), F.at(x + e * 0.2, 0.11 - t, 0.06), F.at(x + e, 0.12, -0.03), F.at(x, 0.13 + g, -0.07)])
    m.face([F.at(x - e, 0.11, -0.04), F.at(x, 0.13 + g, -0.07), F.at(x + e, 0.12, -0.03), F.at(x + e * 0.1, 0.12, -0.16)])
  }
  out.stain('sill', F, -a, -0.75, a, 0, 0.5)
  return out
}
/** The hole a window needs, in the sheet of the wall. */
export const holeOf = (u: number, v: number, w: number, h: number): V2[] => [
  [u - w / 2, v],
  [u + w / 2, v],
  [u + w / 2, v + h],
  [u - w / 2, v + h],
]
/** Panel of stone cut into small diamonds, between two windows. Origin in the middle of its lower edge. */
export function diamonds(w: number, h: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m
  if (!fine) return out
  const nx = 5,
    ny = 11,
    [a, b] = [w / nx / 2, h / ny / 2]
  F.panel(m, -w / 2, 0, w / 2, h, 0.002, { mat: 'stone', tint: '#8f7a57' })
  m.paint({ mat: 'stone', tint: '#bfa77c' })
  const one = (u: number, v: number) => {
    const rim = [F.at(u, v - b, 0.03), F.at(u + a, v, 0.03), F.at(u, v + b, 0.03), F.at(u - a, v, 0.03)],
      low = F.at(u, v, 0.004)
    for (let k = 0; k < 4; k++) m.face([rim[k], rim[(k + 1) % 4], low])
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) one(-w / 2 + (2 * i + 1) * a, (2 * j + 1) * b)
  for (let i = 1; i < nx; i++) for (let j = 1; j < ny; j++) one(-w / 2 + 2 * i * a, 2 * j * b)
  return out
}
/** The flat arch of joints one sees in the wall over some windows. */
export function relief(m: Mesh, f: Face, u: number, v: number, w = 1) {
  const line = Array.from({ length: 9 }, (_, i): V2 => {
    const t = i / 4 - 1
    return [u + (t * w) / 2, v + 0.11 * (1 - t * t)]
  })
  mould(
    m,
    f,
    line,
    [
      [0, -0.014],
      [0.011, -0.01],
      [0.011, 0.01],
      [0, 0.014],
    ],
    { mat: 'stone', tint: '#8d7a59' },
  )
}

// ---- the tops of the walls ------------------------------------------------------------------------------
/** Cover of a level piece of wall of thickness T, bowed like a barrel. `v` is the top of the wall below it. */
export function cover(m: Mesh, u0: number, u1: number, v: number, T: number, fine: boolean) {
  const e = 0.07,
    bow = Array.from({ length: 7 }, (_, i): V2 => {
      const t = i / 3 - 1
      return [e - ((T + 2 * e) * i) / 6, 0.05 + 0.11 * (1 - t * t)]
    }),
    l: V2[] = fine
      ? [[0, -0.13], [0.018, -0.12], [0.03, -0.05], [e, 0], ...bow, [-T - e, 0], [-T, -0.05]]
      : [
          [e, -0.02],
          [e, 0.05],
          [-T / 2, 0.16],
          [-T - e, 0.05],
        ]
  mould(
    m,
    F,
    [
      [u0, v],
      [u1, v],
    ],
    l,
    GREY,
  )
  m.face(l.map(q => F.at(u0, v + q[1], q[0])))
  m.face(l.map(q => F.at(u1, v + q[1], q[0])).reverse())
}
/** Short piece of saddle roof between the gable and the house behind it. All lines run from the front backwards: [x, z] at y0 and y1. */
export function roof(m: Mesh, left: V2, ridge: V2, right: V2, y0: number, y1: number, fine: boolean) {
  const at = (q: V2, y: number, z = 0.12): V3 => [q[0], y, q[1] + z]
  m.face([at(left, y0), at(ridge, y0), at(ridge, y1), at(left, y1)], TILE)
  m.face([at(ridge, y0), at(right, y0), at(right, y1), at(ridge, y1)])
  m.face([at(right, y1), at(left, y1), at(ridge, y1)], INNER)
  for (const [q, s] of [
    [left, 1],
    [right, -1],
  ] as const) {
    const l = [at(q, y0), at(q, y1), at(q, y1, -2), at(q, y0, -2)]
    m.face(s > 0 ? l : l.reverse())
    m.face([at(left, y1, -2), at(right, y1, -2), at(right, y1), at(left, y1)].reverse())
  }
  if (fine) tube(m, [at(ridge, y0, 0.14), at(ridge, y1, 0.14)], 0.1, 6, { mat: 'roof-tile', tint: '#94503a', k: 0.88 })
}

// ---- what hangs on the walls ----------------------------------------------------------------------------
/** Square rain pipe on the front, from a plain stone bracket down to a spout. In truth a small figure sits on every bracket. */
export function pipeOf(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    [v0, v1] = [9.72, 14.32]
  if (!fine) {
    F.panel(m, -0.07, v0, 0.07, v1, 0.08, PIPE)
    return out
  }
  F.block(m, -0.06, v0, 0.06, v1, 0.01, 0.12, PIPE)
  for (const u of [-0.032, 0.032]) F.block(m, u - 0.012, v0, u + 0.012, v1, 0.12, 0.136, PIPE)
  for (const v of [10.6, 12, 13.4]) F.block(m, -0.08, v, 0.08, v + 0.05, 0, 0.145, PIPE)
  tube(m, [F.at(0, v0 + 0.06, 0.07), F.at(0, v0 - 0.1, 0.09), F.at(0, v0 - 0.2, 0.19), F.at(0, v0 - 0.2, 0.33)], 0.055, 8, PIPE)
  // bracket with a hopper of sheet metal
  const ring = (w: number, d: number, v: number): V3[] => [F.at(-w, v, d), F.at(w, v, d), F.at(w, v, 0), F.at(-w, v, 0)],
    loft = (rows: V3[][], p: Paint) => {
      m.paint(p)
      for (let i = 0; i + 1 < rows.length; i++)
        for (const k of [0, 1, 3]) m.face([rows[i][k], rows[i][(k + 1) % 4], rows[i + 1][(k + 1) % 4], rows[i + 1][k]])
      m.face(rows[rows.length - 1])
    }
  loft([ring(0.07, 0.12, v1 - 0.12), ring(0.16, 0.3, v1 + 0.06), ring(0.19, 0.34, v1 + 0.08), ring(0.19, 0.34, v1 + 0.15)], STONE)
  loft(
    [
      ring(0.1, 0.2, v1 + 0.15),
      ring(0.14, 0.26, v1 + 0.3),
      ring(0.14, 0.26, v1 + 0.48),
      ring(0.16, 0.29, v1 + 0.5),
      ring(0.16, 0.29, v1 + 0.54),
    ],
    PIPE,
  )
  return out
}
/** The street's lamp: a tall frosted glass on an iron arm. Origin on the wall at the height of the arm. */
export function lampOf(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    c = F.at(0, 0, 0.52)
  if (!fine) return out
  F.block(m, -0.06, -0.18, 0.06, 0.16, 0, 0.035, IRON)
  F.block(m, -0.022, -0.06, 0.022, 0, 0.035, 0.54, IRON)
  lathe(
    m,
    c,
    [
      [0.13, 0.05],
      [0.2, 0.7],
    ],
    12,
    { mat: 'glow', tint: '#f0ead9', k: 0.9 },
  )
  lathe(
    m,
    c,
    [
      [0.001, -0.14],
      [0.05, -0.13],
      [0.06, -0.04],
      [0.14, 0.03],
      [0.135, 0.06],
    ],
    10,
    IRON,
  )
  lathe(
    m,
    c,
    [
      [0.195, 0.69],
      [0.24, 0.7],
      [0.24, 0.735],
      [0.1, 0.79],
      [0.02, 0.8],
      [0.001, 0.86],
    ],
    12,
    IRON,
  )
  return out
}
/** Spotlight on a long thin arm, which shines back on the wall. */
export function spotOf(fine: boolean): Part {
  const out = new Part()
  if (!fine) return out
  F.block(out.m, -0.035, -0.13, 0.035, 0.15, 0, 0.05, IRON)
  F.block(out.m, -0.01, -0.012, 0.01, 0.012, 0.05, 0.8, IRON)
  F.block(out.m, -0.045, -0.04, 0.045, 0.09, 0.8, 0.88, IRON)
  return out
}
/** Lantern under the ceiling of the passage. Origin at the ceiling. */
export function lanternOf(): Part {
  const out = new Part()
  lathe(
    out.m,
    [0, 0, -1.05],
    [
      [0.001, 0],
      [0.085, 0.01],
      [0.13, 0.32],
    ],
    10,
    { mat: 'glow', tint: '#f4e3bd', k: 0.9 },
  )
  lathe(
    out.m,
    [0, 0, -1.05],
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
  box(out.m, [0, 0, -0.63], 0.022, 0.022, 0.63, 0, IRON)
  return out
}

// ---- the houses behind the front ---------------------------------------------------------------------------
/** Outline and roofs of a house, raised by the kit like every surveyed one. `low` lets the first wall begin higher up. */
export type House = { id: string; foot: V2[]; roofs: V3[][]; low?: number; edit: BuildingEdit }
export type Near = { top: number; ring: V2[] }
const within = (x: number, y: number, r: readonly V2[]) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c
  return c
}
const cm = (v: number) => Math.round(v * 100)
/** Needs a counter-clockwise outline. */
export function raise(out: Part, h: House, near: Near[], fine: boolean) {
  const z = -0.4,
    roofs = h.roofs.map(ccw),
    top = Math.max(...roofs.flat().map(q => q[2])),
    site: Site = {
      dense: true,
      ground: () => 0,
      taken: (x, y, v) => near.some(n => v < n.top - 0.25 && within(x, y, n.ring)),
      street: (x, y) => ({ d: Math.hypot(Math.max(0, -x, x - 25), y + 12), name: 'Prinzipalmarkt' }),
    },
    b: SurveyBuilding = {
      id: h.id,
      cls: 31001,
      rt: 3100,
      h: cm(top - z),
      z: cm(z),
      foot: [h.foot.flatMap(q => q.map(cm))],
      walls: h.foot.map((a, i) => {
        const c = h.foot[(i + 1) % h.foot.length],
          v = i === 0 && h.low !== undefined ? h.low : z,
          l = topOf(a, c, roofs)
        // topOf sorts from west to east; the ring goes on at c
        if (Math.hypot(l[0][0] - c[0], l[0][1] - c[1]) > Math.hypot(l[0][0] - a[0], l[0][1] - a[1])) l.reverse()
        return [[a[0], a[1], v] as V3, [c[0], c[1], v] as V3, ...l].flatMap(q => q.map(cm))
      }),
      roofs: roofs.map(r => [r.flatMap(q => q.map(cm))]),
    },
    o = outOf(out, fine)
  building(b, h.edit, site, o)
  out.m.solid = false
  if (o.notes.length) throw new Error(o.notes.join('; '))
}
