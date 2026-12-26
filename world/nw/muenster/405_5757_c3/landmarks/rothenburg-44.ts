// Rothenburg 44, at the crossing with Königsstraße: a gable of brick and sandstone in the manner of the late sixteenth
// century on three pointed arches, set up again in 1976, and the new wing beside it. Everything was measured in photos whose
// cameras were solved against the survey: a frontal one of 2019 (Rothenburg44 Fielmann A IMG 0431a), one of 2006 from
// farther away (7169) and one from the south-west (2017-6860). Heights of the two frontal ones agree within a hand's breadth.
//
// The front lies in y = 0 and looks to −y, x runs from its left end to the right, z = 0 is the pavement (59.10 m above sea).
// Left out: the coat of arms (a plain panel), the years in the bricks, the bronze plaque's text.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face } from '../../../../../kit/shapes.ts'
import { type Arch, F, front, frontRing, name, site, type Spot } from './markt-parts.ts'
import { SITE } from './rothenburg-44-plan.ts'
import { wing } from './rothenburg-44-anbau.ts'
import { field, FRAME, leaves, optician } from './rothenburg-44-laden.ts'
import { anchor, BRICK, consoleOf, CORNICE, cornerStones, crossWindow, flat, GREY, MULLION, pierOf, pilaster, reliefArch, scrollOf, shell, SMALL, STONE, STRING, string, vane, voussoirs } from './rothenburg-44-teile.ts' // prettier-ignore
import { sheet } from './rothenburg-plan.ts'
import { sweep } from '../../../../../kit/shapes.ts'

const L = 10.59,
  /** Thickness of the walls over the arches, of the gable. */ T = 0.62,
  G = 0.42,
  /** Foot of the walls, springing of the arches, ceiling of the passage. */ LOW = -0.25,
  SPRING = 2.6,
  CEILING = 4.42,
  /** Corners of the old house: back and front of its left flank, front and back of its right one. */
  A: V2 = [-0.19, 2.95],
  B: V2 = [L, 0],
  C: V2 = [10.41, 3.33],
  INNER: Paint = { mat: 'plaster', tint: '#cbc4b3' },
  SHEET: Paint = { mat: 'plaster', tint: '#8a857b' }
const ARCHES: Arch[] = [
    { u0: 0.62, u1: 3.36, spring: SPRING, rise: 1.59, kind: 'pointed' },
    { u0: 3.98, u1: 6.72, spring: SPRING, rise: 1.59, kind: 'pointed' },
    { u0: 7.24, u1: 9.98, spring: SPRING, rise: 1.62, kind: 'pointed' },
  ],
  PIERS = [0.36, 3.66, 6.98, 10.23],
  /** Upper edges of the strings, from the ground floor to the top of the gable. */
  TOP = { one: 5.31, two: 8.87, main: 11.68, a: 14.06, three: 14.66, b: 16.67, four: 17.24, c: 19.19, five: 19.87 },
  /** Axes of the windows. */
  ONE = [1.418, 3.339, 5.286, 7.221, 9.168],
  TWO = [1.382, 3.304, 5.232, 7.186, 9.125],
  THREE = [3.3, 5.209, 7.137],
  FOUR = 5.205,
  /** Pilasters of the three storeys of the gable. */
  P3: V2[] = [[0.055, 0.345], [2.145, 2.509], [4.055, 4.427], [5.98, 6.37], [7.93, 8.34], [10.17, 10.51]], // prettier-ignore
  P4: V2[] = [[2.145, 2.509], [4.055, 4.427], [5.98, 6.37], [7.93, 8.26]], // prettier-ignore
  P5: V2[] = [[4.055, 4.418], [5.98, 6.327]], // prettier-ignore
  /** The storeys of the gable: left and right end, foot, top. */
  STEPS = [
    [0.05, 10.54, 11.5, TOP.three],
    [2.145, 8.26, TOP.three, TOP.four],
    [4.055, 6.327, TOP.four, TOP.five],
  ]
/** The upper walls stand a little behind the ground floor. */
const IN1 = 0.035,
  IN2 = 0.05,
  F1 = new Face([0, IN1, 0], [0, -1, 0]),
  F2 = new Face([0, IN2, 0], [0, -1, 0])

/** A piece of wall with its windows. */
function wall(out: Part, f: Face, u0: number, u1: number, v0: number, v1: number, spots: Spot[], fine: boolean) {
  out.m.face(
    [f.at(u0, v0), f.at(u1, v0), f.at(u1, v1), f.at(u0, v1)],
    BRICK,
    fine ? spots.map(s => s.win.ring.map(q => f.at(s.u + q[0], s.v + q[1]))) : [],
  )
  for (const s of spots) out.on(f, s.win.part, s.u, s.v)
}

/** One of the two flanks, seen from outside. `at` turns a distance from the front corner into u. */
function flank(side: -1 | 1, len: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    at = (t: number) => (side < 0 ? len - t : t),
    span = (a: number, b: number): V2 => (side < 0 ? [len - b, len - a] : [a, b]),
    [a0, a1] = span(0.67, len - 0.25),
    arch: Arch = { u0: a0, u1: a1, spring: SPRING, rise: 1.5, kind: 'pointed' },
    ring = frontRing(len, [arch], [[len, 5.1], [0, 5.1]], fine), // prettier-ignore
    f1 = new Face([0, IN1, 0], [0, -1, 0]),
    f2 = new Face([0, IN2, 0], [0, -1, 0]),
    c = at(1.68),
    side3: V2 = side < 0 ? [0.26, 0.2] : [0.2, 0.26],
    w1 = crossWindow({ w: 1.93, h: 1.845, bar: [0.84, 0.94], n: 3, side: side3, seed: 31 + side }, fine),
    w2 = crossWindow({ w: 1.93, h: 1.81, bar: [0.84, 0.94], n: 3, side: side3, seed: 35 + side }, fine),
    [u0, u1] = span(IN1, len),
    dir = side < 0 ? -1 : 1
  m.face(
    ring.map(q => F.at(q[0], q[1])),
    BRICK,
  )
  out.hit.face(ring.map(q => F.at(q[0], q[1])))
  wall(out, f1, u0, u1, 5.0, 8.7, [{ u: c, v: 5.55, win: w1 }], fine)
  wall(out, f2, u0, u1, 8.6, 11.62, [{ u: c, v: 8.99, win: w2 }], fine)
  out.hit.face([F.at(0, 5.1), F.at(len, 5.1), F.at(len, 11.6), F.at(0, 11.6)])
  // gutter along the eaves, behind the end of the main cornice
  const [g0, g1] = span(0.46, len)
  F.block(m, g0, 11.52, g1, 11.76, -0.1, 0.13, { mat: 'metal', tint: '#3c4041' })
  if (!fine) return out
  voussoirs(m, arch, 0.5, 9 + side)
  m.face(ring.map(q => F.at(q[0], q[1], -0.5)).reverse(), INNER)
  const edge = at(0)
  cornerStones(m, F, edge, dir, SPRING, 5.05, 0, 3 + side)
  cornerStones(m, f1, at(IN1), dir, 5.31, 8.6, 1, 7 + side)
  cornerStones(m, f2, at(IN2), dir, 8.87, 11.4, 0, 11 + side)
  reliefArch(m, c, 7.54, 1.9, 0.2, 0.3, 41 + side, 20, f1)
  reliefArch(m, c, 10.93, 1.9, 0.18, 0.3, 45 + side, 20, f2)
  // where the arch comes down on the shop front: half a pier with the same slabs at its head
  const [p0, p1] = span(len - 0.25, len)
  const block = (o: number, z0: number, z1: number, p: Paint) =>
    box(m, [(p0 + p1) / 2, 0.25, z0], p1 - p0 + 2 * o, 0.5 + 2 * o, z1 - z0, 0, p, true)
  block(0, LOW, 2.24, STONE)
  block(0.05, 2.24, 2.36, STONE)
  block(0.02, 2.36, 2.45, STONE)
  block(0.09, 2.45, SPRING, STONE)
  block(0.04, 0, 0.34, { mat: 'rustic', tint: '#a99c84' })
  F.block(out.hit, p0, LOW, p1, SPRING, -0.5, 0)
  out.on(f2, consoleOf(0.36, 0.4), at(0.24), 11.06)
  out.on(f1, anchor(0.38), at(0.42), 8.02)
  out.on(f2, anchor(0.4), at(0.42), 10.84)
  out.stain('ledge', f1, u0, 7.7, u1, 8.6, 0.45)
  out.stain('ledge', F, 0, 4.2, len, 5.04, 0.45)
  return out
}

/** The passage behind the arches and the shop front that closes it. */
function passage(out: Part, fine: boolean) {
  const m = out.m,
    { f, L: W } = sheet(A, C, 0),
    lid: V3[] = [[0.1, 0.3, CEILING], [A[0], A[1] + 0.1, CEILING], [C[0], C[1] + 0.1, CEILING], [L - 0.1, 0.3, CEILING]] // prettier-ignore
  m.face(lid, INNER)
  out.hit.face(lid)
  out.hit.face([f.at(0, LOW), f.at(W, LOW), f.at(W, CEILING), f.at(0, CEILING)])
  if (!fine) {
    f.panel(m, 0, LOW, W, CEILING, 0, INNER)
    out.panes.add(
      f,
      0.85,
      0.1,
      10.17,
      3.93,
      0.02,
      { w: 9, h: 3.8, sill: 0, sashes: 2, transom: 0, bars: [2, 1], frame: '#26282a', fw: 0.07, deep: 0.1, arch: 0, room: 'shop' },
      0.4,
    )
    return
  }
  // hidden skins over the ceiling: they look down and keep sun and sky out
  for (const e of [0.12, 0.32])
    m.face(
      lid.map((q): V3 => [q[0], q[1] + (q[1] > 1 ? 0.4 : -0.2), q[2] + e]),
      SHEET,
    )
  const inside = frontRing(L, ARCHES, [[L, CEILING], [0, CEILING]]) // prettier-ignore
  m.face(inside.map(q => F.at(q[0], q[1], -T)).reverse(), INNER)
  // shop front: stone at both ends, a pale band over the glass
  const HEAD = 3.93
  f.panel(m, 0, LOW, 0.85, HEAD, 0, STONE)
  f.panel(m, 10.17, LOW, W, HEAD, 0, STONE)
  f.panel(m, 0, HEAD, W, CEILING, 0, INNER)
  m.face([f.at(0.85, LOW, 0), f.at(0.85, LOW, -0.12), f.at(0.85, HEAD, -0.12), f.at(0.85, HEAD, 0)], FRAME)
  m.face([f.at(10.17, LOW, -0.12), f.at(10.17, LOW, 0), f.at(10.17, HEAD, 0), f.at(10.17, HEAD, -0.12)])
  m.face([f.at(0.85, HEAD, 0), f.at(0.85, HEAD, -0.12), f.at(10.17, HEAD, -0.12), f.at(10.17, HEAD, 0)])
  const g = sheet([A[0], A[1] + 0.1], [C[0], C[1] + 0.1], 0).f,
    LIFT = 0.17 // the pavement rises towards the shop
  for (const [a, b] of [[0.85, 3.45], [7.4, 10.17]]) field(out, g, a, LIFT, b, HEAD) // prettier-ignore
  for (const [a, b] of [[3.45, 4.7], [6.25, 7.4]]) field(out, g, a, LIFT, b, HEAD, 0.05, [2.25]) // prettier-ignore
  leaves(out, g, 4.7, LIFT, 6.25, 2.22)
  field(out, g, 4.7, 2.22, 6.25, HEAD)
  g.panel(m, 0.85, LOW, 10.17, LIFT + 0.01, 0.02, FRAME)
  // a strip of pale green glass at the foot of both windows, a tall lit picture in the right one
  for (const [a, b] of [[0.9, 3.4], [7.45, 10.12]]) g.panel(m, a, LIFT + 0.04, b, 0.52, -0.06, { mat: 'paint', tint: '#93a79a' }) // prettier-ignore
  g.block(m, 7.72, 0.62, 8.28, 2.1, -0.4, -0.34, { mat: 'paint', tint: '#92a6b4' })
  optician(out, sheet([A[0], A[1] + 0.2], [C[0], C[1] + 0.2], 0).f, 0.85, 10.17, 0.2, 3.95, 2.5, [2.1, 9.2], 3)
  const word = (u: number) =>
    out.signs.push({ text: 'Augenweide', at: g.at(u, 2.06, 0.012), bearing: 178, w: 1.0, h: 0.18, kind: 'letters', fg: '#dcdcd8' })
  word(2.15)
  word(9.2)
  // the dark plate on the right pier stays without words
  f.block(m, 10.2, 1.35, 10.58, 1.95, 0, 0.02, { mat: 'metal', tint: '#3b3a37' })
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  // ---- arches
  const ring = frontRing(L, ARCHES, [[L, 5.1], [0, 5.1]], fine) // prettier-ignore
  front(out, ring, BRICK, [], fine)
  PIERS.forEach((u, i) => out.put(pierOf(SPRING, fine, i), [u, 0.33, 0]))
  if (fine) ARCHES.forEach((a, i) => voussoirs(m, a, T, i + 1))
  passage(out, fine)
  // ---- two storeys of five windows, three in the gable, one at its top
  const w1 = [0, 1, 2].map(i => crossWindow({ w: 1.335, h: 1.845, bar: [0.84, 0.94], seed: i + 1 }, fine)),
    w2 = [0, 1, 2].map(i => crossWindow({ w: 1.36, h: 1.81, bar: [0.84, 0.94], seed: i + 11 }, fine)),
    w3 = crossWindow({ w: 1.328, h: 1.84, bar: [0.8, 0.93], side: [0.135, 0.135], seed: 21 }, fine),
    w4 = crossWindow({ w: 1.32, h: 1.6, bar: [0.7, 0.83], side: [0.12, 0.12], seed: 22 }, fine)
  wall(
    out,
    F1,
    IN1,
    L - IN1,
    5.0,
    8.7,
    ONE.map((u, i) => ({ u, v: 5.55, win: w1[(i * 2) % 3] })),
    fine,
  )
  wall(
    out,
    F2,
    IN2,
    L - IN2,
    8.6,
    11.62,
    TWO.map((u, i) => ({ u, v: 8.99, win: w2[(i * 2 + 1) % 3] })),
    fine,
  )
  const spots = [THREE.map(u => ({ u, v: 11.82, win: w3 })), [{ u: FOUR, v: 14.76, win: w4 }], []]
  STEPS.forEach(([u0, u1, v0, v1], i) => {
    wall(out, F2, u0, u1, v0, v1, spots[i], fine)
    const y = IN2
    m.face(
      [
        [u0, y + G, v0],
        [u0, y, v0],
        [u0, y, v1],
        [u0, y + G, v1],
      ],
      STONE,
    )
    m.face(
      [
        [u1, y, v0],
        [u1, y + G, v0],
        [u1, y + G, v1],
        [u1, y, v1],
      ],
      STONE,
    )
    m.face(
      [
        [u1, y + G, v0],
        [u0, y + G, v0],
        [u0, y + G, v1],
        [u1, y + G, v1],
      ],
      BRICK,
    )
    m.face(
      [
        [u0, y, v1],
        [u1, y, v1],
        [u1, y + G, v1],
        [u0, y + G, v1],
      ],
      GREY,
    )
  })
  out.hit.face([F.at(0, 5.1), F.at(L, 5.1), F.at(L, 14.6), F.at(FOUR, 20), F.at(0, 14.6)])
  // ---- strings round the house and round the gable
  const path = (d: number): V2[] => [[A[0] + d, A[1]], [d, d], [L - d, d], [C[0] - d, C[1]]], // prettier-ignore
    plain = (l: V2[]): V2[] => (fine ? l : [l[0], [Math.max(...l.map(q => q[0])), -0.1], [l[l.length - 1][0], 0]])
  sweep(m, path(0), plain(STRING), TOP.one, GREY, false, false)
  sweep(m, path(IN1), plain(STRING), TOP.two, GREY, false, false)
  const g = G,
    at = (l: V2[]) => (fine ? l : [])
  string(
    m,
    -0.2,
    L + 0.2,
    TOP.main,
    plain(CORNICE),
    at(P3.map((q, i): V2 => (i === 0 ? [-0.2, 0.36] : i === 5 ? [10.2, 10.79] : q))),
    0.05,
    g,
    IN2,
  )
  string(m, 0.05, 10.54, TOP.three, plain(CORNICE), at(P3), 0.045, g, IN2)
  string(m, 2.145, 8.26, TOP.four, plain(CORNICE), at(P4), 0.045, g, IN2)
  string(m, 4.055, 6.327, TOP.five, plain(CORNICE), at(P5), 0.045, g, IN2)
  // ---- shells
  for (const [u, v, r] of [[1.055, TOP.three, 0.87], [9.4, TOP.three, 0.9], [3.07, TOP.four, 0.86], [7.32, TOP.four, 0.88], [5.2, TOP.five, 0.88]]) out.put(shell(r, 0.34, fine), F2.at(u, v)) // prettier-ignore
  // ---- flanks and the new wing
  const l = sheet(A, [0, 0], 0),
    r = sheet(B, C, 0)
  out.on(l.f, flank(-1, l.L, fine), 0, 0)
  out.on(r.f, flank(1, r.L, fine), 0, 0)
  wing(out, fine)
  if (!fine) return out

  string(m, 0.05, 10.54, TOP.a, SMALL, P3, 0.045, g, IN2)
  string(m, 2.145, 8.26, TOP.b, SMALL, P4, 0.045, g, IN2)
  string(m, 4.055, 6.327, TOP.c, SMALL, P5, 0.045, g, IN2)
  // ---- pilasters, and the short pieces of them between two strings
  for (const [l, v0, v1, w0, w1] of [
    [P3, TOP.main, 13.9, TOP.a, 14.42],
    [P4, TOP.three, 16.5, TOP.b, 17],
    [P5, TOP.four, 19.02, TOP.c, 19.63],
  ] as [V2[], number, number, number, number][])
    for (const [a, b] of l) {
      pilaster(m, F2, a, b, v0, v1)
      F2.block(m, a, w0, b, w1, 0, 0.05, STONE)
    }
  for (const s of [-1, 1] as const) out.put(scrollOf(s), F2.at(s < 0 ? 0.05 : L - 0.05, TOP.main, -0.05))
  // ---- corner stones, flat arches over the windows, the stones between them
  for (const [f, v0, v1, d, odd, n] of [
    [F, SPRING, 5.05, 0, 1, 1],
    [F1, TOP.one, 8.6, IN1, 0, 2],
    [F2, TOP.two, 11.4, IN2, 1, 3],
  ] as [Face, number, number, number, number, number][]) {
    cornerStones(m, f, d, 1, v0, v1, odd, n * 2, f === F1 ? 0.48 : 0.5)
    cornerStones(m, f, L - d, -1, v0, v1, odd, n * 2 + 1, f === F1 ? 0.48 : 0.5)
  }
  ONE.forEach((u, i) => i !== 2 && reliefArch(m, u, 7.54, 1.3, 0.19, 0.3, i, 15, F1))
  TWO.forEach((u, i) => reliefArch(m, u, 10.93, 1.3, 0.19, 0.3, i + 5, 15, F2))
  for (const u of THREE) reliefArch(m, u, TOP.a + 0.01, 1.4, 0.09, 0.26, u, 14, F2)
  reliefArch(m, FOUR, TOP.b + 0.01, 1.4, 0.09, 0.26, 4, 14, F2)
  const skew = (a: number, b: number) => flat(m, [[a, 7.545], [b, 7.545], [b - 0.11, 7.84], [a + 0.11, 7.84]], 0.01, STONE, undefined, F1) // prettier-ignore
  skew(ONE[0] + 0.66, ONE[1] - 0.66)
  skew(ONE[3] + 0.66, ONE[4] - 0.66)
  flat(m, [[ONE[1] + 0.66, 7.545], [4.95, 7.545], [4.87, 7.66], [4.87, 7.86], [ONE[1] + 0.78, 7.86]], 0.01, STONE, undefined, F1) // prettier-ignore
  flat(m, [[5.6, 7.545], [ONE[3] - 0.66, 7.545], [ONE[3] - 0.78, 7.86], [5.68, 7.86], [5.68, 7.66]], 0.01, STONE, undefined, F1) // prettier-ignore
  // a plain panel where the photos show a coat of arms by an unknown hand
  F1.block(m, 4.87, 7.62, 5.68, 8.5, 0, 0.03, MULLION)
  F1.block(m, 4.99, 7.74, 5.56, 8.38, 0.03, 0.055, MULLION)
  // ---- consoles under the main cornice, anchors
  const c = consoleOf(0.38, 0.4)
  for (const u of [0.2, 2.31, 4.22, 6.19, 8.12, 10.39]) out.on(F2, c, u, 11.06)
  const [a1, a2, a3] = [anchor(0.4), anchor(0.42), anchor(0.33, 0.25)]
  for (const u of [0.81, 3.66, 6.88, 9.61]) out.on(F, a1, u, 4.52)
  for (const u of [0.43, 2.36, 4.29, 6.19, 8.14, 10.06]) out.on(F1, a1, u, 8.03)
  for (const u of [0.36, 2.31, 4.19, 6.13, 8.07, 10.1]) out.on(F2, a2, u, 10.83)
  for (const u of [2.327, 4.241, 6.175, 8.135]) out.on(F2, a3, u, 14.24, 0.05)
  out.put(vane(), F2.at(5.2, TOP.five + 1.3, -0.17))
  // letters of bronze that stand off the wall, and the shade they throw on it
  name(out, 'Augenweide', 5.28, 4.73, 2.5, 0.44, '#33241b', 0.03)
  name(out, 'Augenweide', 5.25, 4.76, 2.5, 0.44, '#5f3d1d', 0.06)
  // ---- traces of rain below the ledges
  for (const [f, v, u0, u1] of [[F, 5.04, 0, L], [F1, 8.6, 0, L], [F2, 11.42, 0, L], [F2, 13.88, 0.05, 10.54], [F2, 16.5, 2.2, 8.2], [F2, 19, 4.1, 6.3]] as [Face, number, number, number][]) out.stain('ledge', f, u0, v - 0.8, u1, v, 0.5) // prettier-ignore
  // ---- hidden sheets inside the hollow house: they look away from the sun, as only such faces throw a shadow
  m.face(
    [
      [L - 0.1, 0.7, 4.6],
      [0.1, 0.7, 4.6],
      [0.1, 0.7, 11.8],
      [L - 0.1, 0.7, 11.8],
    ],
    SHEET,
  )
  m.face(
    (
      [
        [L - 0.35, 0.6, 4.6],
        [L - 0.35, 0.6, 11.8],
        [10.1, 3.4, 11.8],
        [10.1, 3.4, 4.6],
      ] as V3[]
    ).reverse(),
    SHEET,
  )
  return out
}

export default landmark({
  title: 'Rothenburg 44',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Rothenburg44_Fielmann_A_IMG_0431a.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster-Rothenburg-7169.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Rothenburg_43-44_--_2022_--_4247.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Rothenburg_43-44_--_2022_--_4252.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Rothenburg_--_2017_--_6860.jpg',
    'Geobasis NRW: building models, terrain and aerial picture 2024 (dl-de/zero-2-0)',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
