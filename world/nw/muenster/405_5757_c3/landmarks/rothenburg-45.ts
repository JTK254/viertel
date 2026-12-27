// Rothenburg 45: two storeys of uneven yellow sandstone with four white windows each, a scratched top storey under a half
// hip of red tiles, and a shop with a white awning below an olive frieze. Measured in the photo Rothenburg45 Ehring B IMG
// 0434a (2019), whose camera was solved against the survey (mean error 4 px of 2880).
//
// The front lies in y = 0 and looks to −y, x runs from its left end to the right, z = 0 is the pavement (59.26 m above sea).
// The two medallions hold a plain star, as they do in the photo; the lettering over the first floor is left out.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { mould } from '../../../../../kit/classical.ts'
import { Face, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { circle, collar, course, F, name, reveal, site } from './markt-parts.ts'
import { EDGES, SITE, without } from './rothenburg-45-plan.ts'
import { groundFloor } from './rothenburg-45-laden.ts'
import { sheet } from './rothenburg-plan.ts'

const L = 12.22,
  JOINT: Paint = { mat: 'plaster', tint: '#6d6249' },
  STONE = { mat: 'plaster', tint: '#897c64' } as const,
  RENDER: Paint = { mat: 'plaster', tint: '#70675d' },
  FRIEZE: Paint = { mat: 'plaster', tint: '#847753' },
  LEDGE: Paint = { mat: 'plaster', tint: '#6d6456' },
  WHITE: Paint = { mat: 'paint', tint: '#c6c6c1' },
  BOARD: Paint = { mat: 'wood', tint: '#8d8b84', turn: true },
  TILE: Paint = { mat: 'roof-tile', tint: '#823f2b' },
  YARD: Paint = { mat: 'plaster', tint: '#b9b2a2' },
  IRON: Paint = { mat: 'plaster', tint: '#36373a' },
  GILT: Paint = { mat: 'metal', tint: '#b08d4a' }
/** Where the stone ends and the scratched render begins; the eaves of the wall and the corners of the half hip. */
const RISE = 11.75,
  WALL: V2[] = [[0, 11.06], [2.47, 14.7], [9.77, 14.7], [L, 11.28]] // prettier-ignore
/** Windows of the two stone storeys: middle, foot, width, height. */
const LOW: [number, number, number, number][] = [1.77, 4.665, 7.565, 10.48].map(u => [u, 5.63, 1.42, 2.18]),
  HIGH: [number, number, number, number][] = [1.78, 4.68, 7.6, 10.44].map(u => [u, 9.13, 1.36, 2.02]),
  TOPS = [3.215, 6.135, 9.055]

type Win = { part: Part; ring: V2[] }
const rectOf = (w: number, h: number): V2[] => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]] // prettier-ignore
/** White window of two sashes with a light over each; the corners of its glass are round. Origin: middle of its foot. */
function whiteWindow(w: number, h: number, bar: boolean, seed: number, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    ring = rectOf(w, h),
    look: WindowLook = {
      w,
      h,
      sill: 0,
      sashes: 2,
      transom: 0.63,
      bars: [1, 1],
      frame: '#e4e2da',
      fw: 0.08,
      deep: 0.12,
      arch: 0,
      room: 'home',
    },
    r = random(`weiss${seed}`)
  if (!fine) {
    part.panes.add(F, -w / 2, 0, w / 2, h, 0.03, look, 0.4)
    return { part, ring }
  }
  reveal(m, ring, 0.13, STONE)
  const t = h * 0.615,
    lights = [[0.09, t - 0.07], [t + 0.09, h - 0.12]].flatMap(([a, b]) => [[-w / 2 + 0.06, a, -0.05, b], [0.05, a, w / 2 - 0.06, b]]), // prettier-ignore
    R = 0.075,
    round = ([a, b, c, d]: number[]): V2[] =>
      [[c - R, b + R, -1], [c - R, d - R, 0], [a + R, d - R, 1], [a + R, b + R, 2]].flatMap(([x, y, q]) =>
        [0, 1, 2].map((k): V2 => [x + Math.cos(((q + k / 2) * Math.PI) / 2) * R, y + Math.sin(((q + k / 2) * Math.PI) / 2) * R]),
      ) // prettier-ignore
  m.face(
    ring.map(q => F.at(...q, -0.12)),
    WHITE,
    lights.map(l => round(l).map(q => F.at(...q, -0.12))),
  )
  for (const [a, b, c, d] of lights)
    part.panes.add(
      F,
      a - 0.01,
      b - 0.01,
      c + 0.01,
      d + 0.01,
      -0.132,
      { ...look, sashes: 1, transom: 0, fw: 0.004, w: c - a, h: d - b },
      r(),
    )
  // middle post, the bar across with its drip, the sill
  F.block(m, -0.035, 0.05, 0.035, t - 0.05, -0.12, -0.095, WHITE)
  F.block(m, -0.035, t + 0.08, 0.035, h - 0.06, -0.12, -0.095, WHITE)
  F.block(m, -w / 2, t - 0.055, w / 2, t + 0.055, -0.12, -0.07, WHITE)
  F.block(m, -w / 2, t + 0.055, w / 2, t + 0.08, -0.12, -0.045, WHITE)
  F.block(m, -w / 2, -0.01, w / 2, 0.05, -0.12, -0.02, WHITE)
  if (bar) F.block(m, -w / 2, 0.19, w / 2, 0.215, -0.06, -0.035, IRON)
  return { part, ring }
}
/** Window of the top storey: a flat frame of stone round two white sashes with three panes each. */
function topWindow(seed: number, fine: boolean): Win {
  const part = new Part(),
    [w, h] = [0.93, 1.61],
    ring = rectOf(w, h),
    look: WindowLook = { w, h, sill: 0, sashes: 2, transom: 0, bars: [1, 3], frame: '#e4e2da', fw: 0.07, deep: 0.12, arch: 0, room: 'home' }
  if (!fine) {
    part.panes.add(F, -w / 2, 0, w / 2, h, 0.03, look, 0.6)
    return { part, ring }
  }
  reveal(part.m, ring, 0.13, STONE, 0.014)
  part.panes.add(F, -w / 2, 0, w / 2, h, -0.13, look, seed * 0.31)
  const p = (a: number, b: number, c: number, d: number, k: number) =>
    F.panel(part.m, a, b, c, d, 0.014, { mat: 'plaster', tint: '#bdb193', k })
  p(-w / 2 - 0.18, -0.16, w / 2 + 0.18, 0, 1.02)
  p(-w / 2 - 0.18, h, w / 2 + 0.18, h + 0.16, 0.98)
  p(-w / 2 - 0.18, 0, -w / 2, h, 0.95)
  p(w / 2, 0, w / 2 + 0.18, h, 1.03)
  F.block(part.m, -w / 2, 0.11, w / 2, 0.135, -0.05, -0.025, IRON)
  return { part, ring }
}

/** Rough masonry between v0 and v1, round the openings: every field is cut again and again, across and down, until its pieces
 *  have the size of the stones in the photo. So the courses do not run through, as rows of equal blocks would. */
function masonry(m: Mesh, v0: number, v1: number, holes: [number, number, number, number][], seed: number) {
  const r = random(`mauer${seed}`),
    cuts = [...new Set([v0, v1, ...holes.flatMap(h => [h[1], h[1] + h[3]])])].filter(v => v >= v0 && v <= v1).sort((a, b) => a - b),
    kinds: [string, number][] = [['#897c64', 5], ['#948972', 2.4], ['#8f7d50', 0.8], ['#7a705a', 1.5], ['#877857', 1.7]], // prettier-ignore
    stone = (a: number, b: number, c: number, d: number) => {
      const j = () => r.range(0.002, 0.014),
        worn = r() < 0.16 ? r.range(0.012, 0.028) : 0
      m.face([F.at(a + j(), b + worn + j(), 0.012), F.at(c - j(), b + worn + j(), 0.012), F.at(c - j(), d - j(), 0.012), F.at(a + j(), d - j(), 0.012)], { mat: 'plaster', tint: r.weighted(kinds), k: r.range(0.95, 1.05) }) // prettier-ignore
      // an open joint under it, where the mortar has gone
      if (worn) F.panel(m, a + 0.01, b, c - r.range(0.01, 0.12), b + worn + 0.02, 0.006, { mat: 'plaster', tint: '#574c35' })
    },
    split = (a: number, b: number, c: number, d: number): void => {
      const [w, h] = [c - a, d - b],
        across = h > 0.98 || (h > 0.56 && w < 1.7) || (h > 0.46 && w < 1.7 && r() < 0.35)
      if (across) {
        const v = b + h * r.range(0.4, 0.6)
        split(a, b, c, v)
        split(a, v, c, d)
      } else if (w > (h > 0.56 ? 0.8 : r.range(0.72, 1.2))) {
        const u = a + w * r.range(0.36, 0.64)
        split(a, b, u, d)
        split(u, b, c, d)
      } else stone(a, b, c, d)
    }
  for (let c = 0; c + 1 < cuts.length; c++) {
    const [a, b] = [cuts[c], cuts[c + 1]],
      slope = b > WALL[0][1] + 0.3,
      gaps = holes.filter(h => h[1] < b - 0.02 && h[1] + h[3] > a + 0.02).map((h): V2 => [h[0] - h[2] / 2, h[0] + h[2] / 2]),
      runs = [slope ? 0.49 : 0, ...gaps.flat(), slope ? L - 0.36 : L]
    for (let k = 0; k < runs.length; k += 2) split(runs[k], a, runs[k + 1], b)
    // the corners under the verge boards
    if (slope) {
      m.face(
        [
          [0.08, a + 0.01],
          [0.48, a + 0.01],
          [0.48, b - 0.01],
        ].map(q => F.at(q[0], q[1], 0.012)),
        STONE,
      )
      m.face(
        [
          [L - 0.35, a + 0.01],
          [L - 0.01, a + 0.01],
          [L - 0.01, 11.28],
          [L - 0.35, b - 0.01],
        ].map(q => F.at(q[0], q[1], 0.012)),
        STONE,
      )
    }
  }
}
/** Medallion: a ring in two steps, in it a gilded star with four points. */
function medallion(): Part {
  const out = new Part(),
    m = out.m,
    n = 20
  const LINE: Paint = { mat: 'plaster', tint: '#544a30' },
    LIGHT: Paint = { mat: 'plaster', tint: '#968960' }
  collar(m, circle(0.355, n), circle(0.43, n), 0.055, LIGHT)
  collar(m, circle(0.3, n), circle(0.335, n), 0.035, LIGHT)
  // what lies in the shade of the rings: thin dark circles, wider away from the sun
  for (const [r0, r1] of [[0.335, 0.355], [0.43, 0.452], [0.284, 0.3]]) m.face(circle(r1, n).map(q => F.at(q[0] - 0.006, q[1] - 0.006, 0.004)), LINE, [circle(r0 - 0.002, n).map(q => F.at(...q, 0.004))]) // prettier-ignore
  const tip = F.at(0, 0, 0.13),
    p = Array.from({ length: 8 }, (_, i) =>
      F.at(Math.cos((i * Math.PI) / 4) * (i % 2 ? 0.075 : 0.17), Math.sin((i * Math.PI) / 4) * (i % 2 ? 0.075 : 0.17), 0.03),
    )
  m.paint(GILT)
  p.forEach((q, i) => m.face([q, p[(i + 1) % 8], tip]))
  m.face(
    p.map(q => [q[0], q[1] + 0.028, q[2]] as V3),
    { mat: 'paint', tint: '#5d5236' },
  )
  return out
}
/** A strip that stands out a little, with five sharp grooves. */
function flutes(m: Mesh, u0: number, u1: number) {
  F.block(m, u0, 4.3, u1, 5.29, 0.02, 0.05, { mat: 'plaster', tint: '#968960' })
  F.panel(m, u0 - 0.028, 4.3, u0, 5.29, 0.024, { mat: 'plaster', tint: '#5d5236' })
  for (let i = 0; i < 5; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.72)) / 5.5
    F.panel(m, u, 4.3, u + 0.026, 5.29, 0.054, { mat: 'plaster', tint: '#4f4630' })
  }
}

/** Tiles, verge boards and what stands on the ridge. The side slopes are those of the survey; the half hip was measured. */
function roof(out: Part, fine: boolean) {
  const m = out.m,
    O = 0.4,
    [a0, a1, b1, b0]: V3[] = [[-0.32, -O, 10.92], [2.41, -O, 14.72], [9.75, -O, 14.76], [12.15, -O, 11.16]], // prettier-ignore
    P: V3 = [6.08, 3.1, 19.58],
    Q: V3 = [6.09, 8.92, 19.55],
    w1: V3 = [1.05, 8.63, 11.32],
    w2: V3 = [1.2, 10.35, 11.25],
    w3: V3 = [1.36, 12.85, 11.45],
    c1: V3 = [3.32, 12.95, 14.7],
    c0: V3 = [9.15, 13.1, 14.7],
    e2: V3 = [11.36, 13.15, 11.2],
    e1: V3 = [11.52, 10.86, 11.0],
    slopes: V3[][] = [
      [a1, b1, P],
      [w2, w1, a0, a1, P],
      [c1, w3, w2, P, Q],
      [b1, b0, e1, P],
      [e1, e2, c0, Q, P],
      [c0, c1, Q],
    ]
  for (const s of slopes) m.face(s, TILE)
  const line: V2[] = [a0, a1, b1, b0].map(q => [q[0], q[2]])
  mould(m, F, line, fine ? [[O - 0.02, -0.24], [O - 0.02, -0.04], [O + 0.02, -0.03], [O + 0.02, 0.02]] : [[0, -0.24], [O, -0.24], [O, 0.02]], BOARD) // prettier-ignore
  if (!fine) return
  mould(
    m,
    F,
    line,
    [
      [-0.05, -0.2],
      [O - 0.05, -0.2],
      [O - 0.05, -0.24],
      [O - 0.02, -0.24],
    ],
    { mat: 'paint', tint: '#5a554b' },
  )
  mould(
    m,
    F,
    line,
    [
      [O + 0.022, -0.035],
      [O + 0.034, 0.028],
      [O - 0.02, 0.03],
    ],
    { mat: 'paint', tint: '#2f2c29' },
  )
  const cap: Paint = { mat: 'roof-tile', tint: '#783d2d', k: 0.95 }
  for (const [a, b] of [
    [a1, P],
    [b1, P],
    [P, Q],
    [Q, c1],
    [Q, c0],
  ])
    tube(
      m,
      [a, b].map((q): V3 => [q[0], q[1], q[2] + 0.02]),
      0.1,
      6,
      cap,
    )
  // ends of the verge boards at the eaves
  for (const [q, s] of [
    [a0, -1],
    [b0, 1],
  ] as const) {
    const x = q[0] - s * 0.01,
      ring = [[-O - 0.02, -0.3], [-O - 0.02, 0.01], [0.05, 0.01], [0.05, -0.3]].map(([y, v]): V3 => [x, y, q[2] + v]) // prettier-ignore
    m.face(s < 0 ? ring : [...ring].reverse(), BOARD)
    m.face(
      (s < 0 ? [...ring].reverse() : ring).map((k): V3 => [k[0] - s * 0.03, k[1], k[2]]),
      BOARD,
    )
  }
  // windows in the western slope, as the aerial picture has them
  const at = (x: number, y: number, d: number): V3 => {
    const k = (19.58 - 11.4) / (6.08 - 1.05 + (y < 6 ? 1.37 * (1 - y / 8.63) : 0))
    return [x - 0.8 * d, y, 19.58 - k * (6.08 - x) + 0.6 * d]
  }
  for (const [x, y] of [
    [2.6, 5.6],
    [3.9, 5.2],
    [4.1, 9.4],
    [3.8, 3.3],
  ]) {
    const q = (dx: number, dy: number, d: number) => at(x + dx * 0.36, y + dy * 0.42, d)
    m.face([q(-1, 1, 0.12), q(-1, -1, 0.12), q(1, -1, 0.12), q(1, 1, 0.12)], { mat: 'paint', tint: '#5c676d' })
    m.face([q(-1, 1, -0.05), q(-1, -1, -0.05), q(-1, -1, 0.12), q(-1, 1, 0.12)], IRON)
    m.face([q(-1, -1, -0.05), q(1, -1, -0.05), q(1, -1, 0.12), q(-1, -1, 0.12)])
  }
  // three more in the eastern one
  for (const [x, y] of [
    [8.7, 8.7],
    [9.3, 6.4],
    [9.4, 3.6],
  ]) {
    const q = (dx: number, dy: number, d: number): V3 => [
      x + dx * 0.36 + 0.82 * d,
      y + dy * 0.42,
      19.58 - 1.442 * (x + dx * 0.36 - 6.08) - 0.095 * (y + dy * 0.42 - 3.1) + 0.57 * d,
    ]
    m.face([q(-1, 1, 0.12), q(-1, -1, 0.12), q(1, -1, 0.12), q(1, 1, 0.12)], { mat: 'paint', tint: '#5c676d' })
    m.face([q(1, -1, -0.05), q(1, 1, -0.05), q(1, 1, 0.12), q(1, -1, 0.12)], IRON)
    m.face([q(-1, -1, -0.05), q(1, -1, -0.05), q(1, -1, 0.12), q(-1, -1, 0.12)])
  }
  // weather vane: a pole between two hearts of thin iron, an arrow on top
  const iron: Paint = { mat: 'metal', tint: '#6f7577' },
    [x, y, z] = P
  tube(
    m,
    [
      [x, y, z],
      [x, y, z + 1.95],
    ],
    0.017,
    5,
    iron,
  )
  for (const s of [-1, 1]) {
    tube(m, [[0, 0.14], [0.16, 0.16], [0.27, 0.3], [0.2, 0.52], [0.02, 0.8]].map(([u, v]): V3 => [x + s * u, y, z + v]), 0.011, 3, iron) // prettier-ignore
    tube(m, [[0, 0.86], [0.13, 0.84], [0.17, 0.98], [0.07, 1.02]].map(([u, v]): V3 => [x + s * u, y, z + v]), 0.011, 3, iron) // prettier-ignore
  }
  const g = new Face([x, y, z], [-0.35, -0.937, 0])
  tube(m, [g.at(-0.24, 1.82), g.at(0.42, 1.22)], 0.012, 4, iron)
  for (const [s, k] of [
    [1, g],
    [-1, new Face([x, y, z], [0.35, 0.937, 0])],
  ] as [number, Face][]) {
    const tip = ([[0.16, 1.5], [0.4, 1.02], [0.45, 1.3], [0.32, 1.46]] as V2[]).map((q): V3 => k.at(q[0] * s, q[1], 0.004)), // prettier-ignore
      head = ([[-0.3, 1.9], [-0.22, 1.72], [-0.13, 1.72]] as V2[]).map((q): V3 => k.at(q[0] * s, q[1], 0.004)) // prettier-ignore
    m.face(s > 0 ? tip : tip.reverse(), iron)
    m.face(s > 0 ? head : head.reverse(), iron)
  }
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    low = [0, 1].map(i => whiteWindow(1.42, 2.18, false, i, fine)),
    high = [0, 1].map(i => whiteWindow(1.36, 2.02, true, i + 4, fine)),
    top = topWindow(1, fine),
    at = (u: number, v: number, ring: V2[]) => ring.map(q => F.at(u + q[0], v + q[1])),
    [l, c, d, e] = WALL,
    cut = (v: number): V2 => [(v - l[1]) / 1.474, L - (v - e[1]) / 1.396],
    [s0, s1] = cut(RISE)
  // ---- the wall: sandstone, then scratched render under the roof
  m.face(
    [[0, 5.4], [L, 5.4], e, [s1, RISE], [s0, RISE], l].map(q => F.at(q[0], q[1])),
    fine ? JOINT : STONE,
    fine ? [...LOW.map((q, i) => at(q[0], q[1], low[i % 2].ring)), ...HIGH.map((q, i) => at(q[0], q[1], high[i % 2].ring))] : [],
  )
  m.face(
    [[s0, RISE], [s1, RISE], d, c].map(q => F.at(q[0], q[1], fine ? 0.01 : 0)),
    RENDER,
    fine ? TOPS.map(u => at(u, 12.24, top.ring)) : [],
  )
  LOW.forEach((q, i) => out.on(F, low[i % 2].part, q[0], q[1]))
  HIGH.forEach((q, i) => out.on(F, high[(i + 1) % 2].part, q[0], q[1]))
  for (const u of TOPS) out.on(F, top.part, u, 12.24)
  out.hit.face([F.at(0, 4), F.at(L, 4), F.at(L, 11.2), F.at(9.77, 14.7), F.at(2.47, 14.7), F.at(0, 11.06)])
  // ---- frieze between two ledges, a third ledge under the second floor
  F.panel(m, 0, 4.08, L, 5.45, fine ? 0.02 : 0.01, FRIEZE)
  const edge: V2[] = [[0.02, -0.2], [0.05, -0.19], [0.07, -0.12], [0.13, -0.08], [0.14, -0.02], [0, 0.03]] // prettier-ignore
  course(out, -0.05, L + 0.05, 5.55, edge, LEDGE, fine, 0.4)
  course(out, -0.05, L + 0.05, 4.27, edge, { mat: 'plaster', tint: '#5e5749' }, fine, 0)
  course(out, 0, L, 9.03, [[0, -0.17], [0.05, -0.15], [0.1, -0.08], [0.115, -0.02], [0, 0.03]], LEDGE, fine, 0.5) // prettier-ignore
  groundFloor(out, fine)
  roof(out, fine)
  // ---- the other walls, from the survey
  for (const w of without('00009OwW', '00009OwW/1', '00009OwW/2', '00009OwW/3')) {
    m.face(w, YARD)
    out.hit.face(w)
  }
  if (!fine) return out

  masonry(m, 5.57, 8.88, LOW, 1)
  masonry(m, 9.05, RISE, HIGH, 2)
  // flat arches over the windows: three stones with leaning joints
  const r = random('sturz')
  for (const [u, v, w, h] of [...LOW, ...HIGH]) {
    const [y0, y1, a, b] = [v + h, v + h + 0.37, w / 2 + 0.04, w / 2 + 0.24]
    for (const q of [[[-a, y0], [-0.24, y0], [-0.33, y1], [-b, y1]], [[-0.23, y0], [0.23, y0], [0.32, y1], [-0.32, y1]], [[0.24, y0], [a, y0], [b, y1], [0.33, y1]]] as V2[][]) m.face(q.map(k => F.at(u + k[0], k[1], 0.018)), { ...STONE, k: r.range(0.95, 1.08) }) // prettier-ignore
  }
  // anchors: flat bars with a knob
  for (const [v, l] of [
    [8.12, [0.52, 3.47, 6.24, 9.05, 11.68]],
    [11.08, [0.64, 3.24, 6.18, 9, 11.45]],
  ] as [number, number[]][])
    for (const u of l) {
      F.block(m, u - 0.022, v, u + 0.022, v + 0.6, 0.014, 0.045, IRON)
      F.block(m, u - 0.036, v + 0.27, u + 0.036, v + 0.33, 0.014, 0.075)
    }
  // ---- what the frieze carries
  for (const [a, b] of [
    [0.52, 0.9],
    [2.54, 2.96],
    [9.32, 9.73],
    [11.35, 11.75],
  ])
    flutes(m, a, b)
  const disc = medallion()
  for (const u of [1.73, 10.54]) out.on(F, disc, u, 4.82, 0.02)
  name(out, 'WÄSCHE WINTER', 5.97, 4.75, 5.1, 0.72, '#2c2414', 0.03)
  name(out, 'WÄSCHE WINTER', 6.01, 4.785, 5.1, 0.72, '#5d4519', 0.065)
  // ---- a few windows on the yard, rain pipe at the right end
  const yard = sheet(...EDGES['00009OwW/7'], 0),
    look: WindowLook = {
      w: 1.1,
      h: 1.7,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [1, 2],
      frame: '#e0ddd4',
      fw: 0.07,
      deep: 0.05,
      arch: 0,
      room: 'home',
    }
  for (const v of [5.9, 9.2, 12.3])
    for (const u of [0.7, 2.4, 4.1]) out.panes.add(yard.f, u, v, u + 1.1, v + 1.7, 0.015, look, u * 0.2 + v * 0.1)
  // the yard wall goes on up to the half hip
  m.face(
    [
      [9.12, 13.0, 13.8],
      [3.36, 12.86, 13.8],
      [3.36, 12.86, 14.76],
      [9.12, 13.0, 14.76],
    ],
    YARD,
  )
  // ---- hidden sheets inside: they look away from the sun, as only such faces throw a shadow
  const S: Paint = { mat: 'plaster', tint: '#8a857b' }
  m.face(
    [
      [L - 0.1, 0.5, 3.4],
      [0.2, 0.5, 3.4],
      [0.2, 0.5, 11],
      [2.6, 0.5, 14.4],
      [9.6, 0.5, 14.4],
      [L - 0.1, 0.5, 11],
    ],
    S,
  )
  m.face(
    [
      [L - 0.4, 0.6, 0],
      [L - 0.4, 0.6, 11],
      [11.2, 10.8, 11],
      [11.2, 10.8, 0],
    ],
    S,
  )
  m.face(
    [
      [2.8, 0.1, 14.55],
      [6.08, 3.1, 19.2],
      [9.4, 0.1, 14.55],
    ],
    S,
  )
  m.face(
    [
      [9.5, 0.2, 14.5],
      [6.1, 3.2, 19.2],
      [6.1, 8.8, 19.2],
      [11, 10.6, 11.2],
      [11.7, 0.2, 11.4],
    ],
    S,
  )
  return out
}

export default landmark({
  title: 'Rothenburg 45',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Rothenburg45_Ehring_B_IMG_0434a.jpg',
    'Geobasis NRW: building models, terrain and aerial picture 2024 (dl-de/zero-2-0)',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
