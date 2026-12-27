// Rothenburg 3: a narrow, richly plastered gabled house between the corner house and the arcades. Three openings between grooved piers,
// three windows in grooved walls, two between pilasters, and a curved gable with obelisks, urns and a round top.
// Every measure of the front comes from two photos whose cameras were solved together with it (it agrees with them to about 2 cm); the width of
// the survey gives the scale. Behind the front only the aerial picture speaks: a dark saddle roof with a flat part behind it. Its heights
// and what stands in the shop are guesses. The letters in the band and the round niche, and the alarm box, are left out.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, V2, V3 } from '../../../../../kit/mesh.ts'
import { relief } from '../../../../../kit/classical.ts'
import { box, Face, mitres, sweep } from '../../../../../kit/shapes.ts'
import { circle, F, name, shellOf, site } from './markt-parts.ts'
import { HOUSES, PLACE, SITE } from './rothenburg-3-plan.ts'
import { BLUE, bracket, GROOVE, joinery, leaf, ledge, obelisk, P, pilaster, plate, room, rosette, SHEET, spot, stack, STEP, stud, TRIM, urn, WALL, WHITE, window } from './rothenburg-3-teile.ts' // prettier-ignore
import { type House, raise } from './rothenburg-plan.ts'

/** Right end of the front, at the arcades. */
const R = 8.42,
  /** The three openings, their head and how deep the joinery lies behind the piers. */ OPEN: V2[] = [[0.87, 2.865], [3.345, 5.105], [5.575, 7.34]], // prettier-ignore
  HEAD = 3.05,
  DEEP = 0.3,
  /** Joints of the piers, of the grooved fields between the windows, and the joints of the wedge stones as [top, bottom]. */
  JOINTS = [0.744, 1.1, 1.46, 1.82, 2.17, 2.53, 2.87],
  LINES = [5.117, 5.413, 5.705, 6.002, 6.303, 6.604],
  WEDGES: V2[][] = [
    [[0.75, 0.86], [1.17, 1.26], [1.6, 1.68], [2.09, 2.04], [2.52, 2.46], [2.94, 2.86]], // prettier-ignore
    [[3.22, 3.335], [3.6, 3.69], [3.98, 4.05], [4.49, 4.41], [4.86, 4.77], [5.23, 5.11]], // prettier-ignore
    [[5.48, 5.585], [5.84, 5.93], [6.23, 6.29], [6.72, 6.63], [7.08, 7.0], [7.46, 7.335]], // prettier-ignore
  ],
  CROWN = 3.605,
  /** Windows: middle, lower edge. */ FIRST: V2[] = [[1.945, 4.4], [4.185, 4.4], [6.455, 4.4]], // prettier-ignore
  SECOND: V2[] = [[3.075, 7.35], [5.29, 7.35]], // prettier-ignore
  /** Middles of the pilasters. */ POSTS = [1.95, 4.195, 6.46],
  /** How far everything above the second cornice stands back. */ UP = -0.1,
  /** The curved sides from their feet to the cornice, and the upper gable from the band to its cornice. */
  SWEEP_L: V2[] = [[0.32, 8.4], [0.75, 8.5], [1.15, 8.72], [1.46, 9.06], [1.63, 9.38], [1.72, 9.67]], // prettier-ignore
  SWEEP_R: V2[] = [[7.83, 8.31], [7.43, 8.53], [7.07, 8.87], [6.86, 9.23], [6.73, 9.52], [6.68, 9.67]], // prettier-ignore
  TOP_L: V2[] = [[2.26, 10.6], [2.42, 10.92], [2.54, 11.21], [2.7, 11.65], [2.755, 12.07], [2.77, 12.17]], // prettier-ignore
  TOP_R: V2[] = [[6.1, 10.6], [5.93, 10.9], [5.8, 11.19], [5.65, 11.61], [5.59, 12.07], [5.58, 12.17]], // prettier-ignore
  STRING: V2[] = [[0, -0.21], [0.025, -0.2], [0.03, -0.14], [0.075, -0.1], [0.085, -0.06], [0.12, -0.045], [0.125, -0.008]] // prettier-ignore
/** The sheet metal that covers a moulding of depth d, down to its nose. */
const cover = (d: number, rise = 0.045): V2[] => [[d - 0.01, -0.008], [d + 0.012, -0.008], [d + 0.012, 0.004], [0, rise]] // prettier-ignore

/** Stones between two heights with grooves in between. `left` and `right` say which sides one can see; `foot` is how far the lowest stone stands out. */
function upright(
  m: Mesh,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  joints: readonly number[],
  left = false,
  right = false,
  T = 0.45,
  foot = 0,
) {
  const pts: V2[] = [[v0, -foot]]
  if (foot) pts.push([0.385, -foot], [0.4, 0.008], [0.41, 0])
  for (const j of joints) if (j > v0 && j < v1) pts.push([j - 0.01, 0], [j, 0.014], [j + 0.01, 0])
  pts.push([v1, 0])
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[a, e], [b, g]] = [pts[i], pts[i + 1]],
      [x0, x1, y0, y1] = [left ? u0 + e : u0, left ? u0 + g : u0, right ? u1 - e : u1, right ? u1 - g : u1]
    m.paint(b - a > 0.03 ? WALL : { ...WALL, k: g > e ? 0.62 : 0.46 })
    m.face([P(x0, a, -e), P(y0, a, -e), P(y1, b, -g), P(x1, b, -g)])
    if (left) m.face([P(x0, a, -T), P(x0, a, -e), P(x1, b, -g), P(x1, b, -T)])
    if (right) m.face([P(y0, a, -e), P(y0, a, -T), P(y1, b, -T), P(y1, b, -g)])
  }
}
/** Two slanting faces of a groove from a to b, 14 mm deep; `n` points to its right side as one goes up. */
function groove(m: Mesh, a: V2, b: V2, w = 0.008) {
  m.paint({ ...WALL, k: 0.5 })
  m.face([P(a[0] - w, a[1], 0), P(a[0], a[1], -0.014), P(b[0], b[1], -0.014), P(b[0] - w, b[1], 0)])
  m.face([P(a[0], a[1], -0.014), P(a[0] + w, a[1], 0), P(b[0] + w, b[1], 0), P(b[0], b[1], -0.014)])
}
/** Piers, the flat arches of wedge stones over the openings and the frieze above them. */
function ground(out: Part) {
  const m = out.m,
    w = 0.008,
    V = CROWN - 0.008
  upright(m, 0, OPEN[0][0], -0.3, HEAD, JOINTS, false, true, 0.45, 0.02)
  upright(m, OPEN[0][1], OPEN[1][0], -0.3, HEAD, JOINTS, true, true, 0.45, 0.025)
  upright(m, OPEN[1][1], OPEN[2][0], -0.3, HEAD, JOINTS, true, true, 0.45, 0.025)
  upright(m, OPEN[2][1], R, -0.3, HEAD, JOINTS, true, false, 0.45, 0.02)
  WEDGES.forEach(l => {
    for (let i = 0; i < 5; i++) {
      const v = i === 2 ? HEAD - 0.018 : HEAD,
        [a, b] = [l[i], l[i + 1]]
      m.face([P(a[1] + w, v), P(b[1] - w, v), P(b[0] - w, V), P(a[0] + w, V)], WALL)
      m.face([P(a[1], v, -DEEP), P(b[1], v, -DEEP), P(b[1], v), P(a[1], v)], { ...WALL, k: 0.7 })
    }
    for (const q of l) groove(m, [q[1], HEAD], [q[0], V], w)
  })
  // the stones between two arches and at the ends, each cut by one more joint
  const at = (q: V2, v: number) => q[1] + ((q[0] - q[1]) * (v - HEAD)) / (V - HEAD),
    fill = (l: V2 | null, r: V2 | null, cut: number) => {
      for (const [a, b] of [
        [HEAD, cut - 0.01],
        [cut + 0.01, V],
      ])
        // prettier-ignore
        m.face([P(l ? at(l, a) + w : 0, a), P(r ? at(r, a) - w : R, a), P(r ? at(r, b) - w : R, b), P(l ? at(l, b) + w : 0, b)], WALL)
      const [x0, x1] = [l ? at(l, cut) : 0, r ? at(r, cut) : R]
      m.face([P(x0, cut - 0.01), P(x1, cut - 0.01), P(x1, cut, -0.014), P(x0, cut, -0.014)], { ...WALL, k: 0.62 })
      m.face([P(x0, cut, -0.014), P(x1, cut, -0.014), P(x1, cut + 0.01), P(x0, cut + 0.01)], { ...WALL, k: 0.46 })
    }
  fill(null, WEDGES[0][0], 3.26)
  fill(WEDGES[0][5], WEDGES[1][0], 3.24)
  fill(WEDGES[1][5], WEDGES[2][0], 3.24)
  fill(WEDGES[2][5], null, 3.24)
  m.face([P(0, V), P(R, V), P(R, CROWN, -0.014), P(0, CROWN, -0.014)], { ...WALL, k: 0.62 })
  m.face([P(0, CROWN, -0.014), P(R, CROWN, -0.014), P(R, CROWN + 0.008), P(0, CROWN + 0.008)], { ...WALL, k: 0.46 })
  F.panel(m, 0, CROWN + 0.008, R, 4.12, 0, WALL)
  // the string over the shop with its row of eggs
  ledge(m, [[0, 0], [8.3, 0]], 4.17, [[0, -0.255], [0.03, -0.25], [0.032, -0.165], [0.07, -0.155], [0.085, -0.1], [0.13, -0.075], [0.165, -0.05], [0.17, -0.008]], TRIM) // prettier-ignore
  ledge(
    m,
    [
      [0, 0],
      [8.3, 0],
    ],
    4.17,
    cover(0.17, 0.06),
    SHEET,
  )
  const n = 92
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * 8.29) / n, ((i + 1) * 8.29) / n],
      c = (a + b) / 2
    m.face([P(a, 3.925, 0.028), P(c, 3.935, 0.062), P(c, 3.998, 0.07), P(a, 4.002, 0.028)], { ...TRIM, k: 0.88 })
    m.face([P(c, 3.935, 0.062), P(b, 3.925, 0.028), P(b, 4.002, 0.028), P(c, 3.998, 0.07)], { ...TRIM, k: 1.02 })
  }
  name(out, 'Kattun', 4.22, 3.765, 1.15, 0.2, '#3d3128', 0.012)
  out.signs.push({ text: '3', at: P(0.44, 2.7, 0.012), bearing: 180, w: 0.14, h: 0.19, kind: 'letters', fg: '#2b2927' })
}
/** Joinery of the shop, steps, and the round sign that hangs at the right pier. */
function shop(out: Part) {
  const m = out.m,
    floor = 0.34
  joinery(out, ...OPEN[0], floor, HEAD, [[0.993, 1.777], [1.983, 2.745]], [2.495, 2.907], [0.753, 2.278], false) // prettier-ignore
  joinery(out, ...OPEN[1], floor, HEAD, [[3.446, 4.187], [4.262, 4.992]], [2.495, 2.907], [floor, 2.37], true) // prettier-ignore
  joinery(out, ...OPEN[2], floor, HEAD, [[5.66, 6.385], [6.475, 7.196]], [2.535, 2.948], [0.805, 2.35], false) // prettier-ignore
  leaf(out, 3.5, floor, 2.37)
  leaf(out, 4.95, floor, 2.37)
  for (const [i, d] of [
    [0, 0.06],
    [1, 0.1],
    [2, 0.06],
  ]) {
    // prettier-ignore
    const [a, b] = OPEN[i]
    F.block(m, a, -0.3, b, 0.17, -DEEP, -d, STEP)
    F.block(m, a, 0.17, b, floor, -DEEP - 0.05, -d - 0.13, { ...STEP, k: 1.06 })
  }
  room(out, 0.72, 7.5, floor, 3.02)
  // brass handle of the left door
  F.block(m, 1.86, 1.36, 1.9, 1.52, -DEEP, -DEEP + 0.02, { mat: 'metal', tint: '#a88a4c' })
  F.block(m, 1.76, 1.43, 1.9, 1.455, -DEEP + 0.02, -DEEP + 0.05, { mat: 'metal', tint: '#a88a4c' })
  // drum with the name on both sides
  const c: V2 = [7.9, 3.4],
    ring = (r: number, d: number) => circle(r, 16, ...c).map(q => P(q[0], q[1], d)),
    hoop = (r: number, d0: number, d1: number) => {
      const [a, b] = [ring(r, d0), ring(r, d1)]
      a.forEach((q, i) => m.face([b[i], q, a[(i + 1) % 16], b[(i + 1) % 16]]))
    }
  m.paint({ mat: 'paint', tint: '#282828' })
  hoop(0.215, 0, 0.05)
  m.face(ring(0.215, 0.05))
  hoop(0.03, 0.05, 0.12)
  hoop(0.225, 0.12, 0.15)
  hoop(0.225, 0.6, 0.63)
  m.face(ring(0.225, 0.63))
  m.face(ring(0.225, 0.12).reverse())
  m.paint({ mat: 'paint', tint: '#dedcd6' })
  hoop(0.215, 0.15, 0.6)
  for (const s of [-1, 1]) out.signs.push({ text: 'Kattun', at: P(c[0] + s * 0.227, c[1], 0.375), bearing: s > 0 ? 90 : 270, w: 0.36, h: 0.1, kind: 'letters', fg: '#2b2927' }) // prettier-ignore
  for (const [u, twin] of [[0.87, 0], [3.13, 1], [5.36, 1], [7.51, 0]]) out.on(F, spot(!!twin), u, 4.42) // prettier-ignore
}
/** First and second floor: the wall with its windows, strings, brackets and pilasters, up to the second cornice. */
function floors(out: Part, fine: boolean) {
  const m = out.m,
    ring: V2[] = [[0, fine ? 4.12 : HEAD], [R, fine ? 4.12 : HEAD], [R, 8.95], [8.16, 8.95], [8.16, 8.28], ...SWEEP_R, [6.68, 9.86], [1.72, 9.86], ...[...SWEEP_L].reverse(), [0, 8.4]], // prettier-ignore
    win = (list: V2[], w: number, h: number): V2[][] => list.map(([u, v]) => [[u - w / 2, v], [u + w / 2, v], [u + w / 2, v + h], [u - w / 2, v + h]]), // prettier-ignore
    a = window(1.01, 2.03, [{ v0: 0.06, v1: 1.38 }, { v0: 1.5, v1: 1.92 }], fine, { side: [0.55, 1.9], key: 0.27, seed: 3, sill: true }), // prettier-ignore
    b = window(0.91, 1.56, [{ v0: 0.02, v1: 1.46, look: { room: 'office' } }], fine, { side: [0.14, 1.42], key: 0.27, seed: 5 }),
    fields: V2[] = [[0, 1.246], [2.643, 3.494], [4.89, 5.747], [7.149, 8.17]], // prettier-ignore
    square = ([u0, u1]: V2): V2[] => [[u0, 4.86], [u1, 4.86], [u1, 6.62], [u0, 6.62]], // prettier-ignore
    // the outer fields of the second floor lie a finger deeper and follow the curve above them
    deep: V2[][] = [
      [[0.44, 7.45], [1.67, 7.45], [1.67, 9.08], [1.53, 8.83], [1.33, 8.58], [1.07, 8.39], [0.75, 8.27], [0.44, 8.21]], // prettier-ignore
      [[6.75, 7.45], [7.7, 7.45], [7.7, 8.16], [7.42, 8.31], [7.13, 8.56], [6.92, 8.83], [6.75, 9.12]], // prettier-ignore
    ]
  m.face(
    ring.map(q => P(...q)),
    WALL,
    fine ? [...win(FIRST, 1.01, 2.03), ...win(SECOND, 0.91, 1.56), ...fields.map(square), ...deep].map(r => r.map(q => P(...q))) : [],
  )
  for (const [u, v] of FIRST) out.on(F, a, u, v)
  for (const [u, v] of SECOND) out.on(F, b, u, v)
  // a rail before the low windows of the second floor
  if (fine) for (const [u] of SECOND) F.block(m, u - 0.47, 7.75, u + 0.47, 7.775, 0.005, 0.025, WHITE)
  if (!fine) {
    for (const [z, d] of [[4.17, 0.17], [7.31, 0.16], [9.86, 0.16]]) ledge(m, z < 9 ? [[0, 0], [8.3, 0]] : [[1.72, -0.3], [1.72, 0], [6.68, 0], [6.68, -0.3]], z, [[0, -0.2], [d, -0.05], [d, 0], [0, 0.04]], TRIM, false) // prettier-ignore
    return
  }
  for (const f of fields) {
    upright(m, f[0], f[1], 4.86, 6.62, LINES)
    for (const u of f) if (u > 0.1 && u < 8) F.panel(m, u - 0.006, 4.86, u + 0.006, 6.62, 0.004, GROOVE)
  }
  for (const r of deep) {
    m.face(r.map(q => P(...q, -0.014)), WALL) // prettier-ignore
    r.forEach((q, i) => m.face([P(...q), P(...r[(i + 1) % r.length]), P(...r[(i + 1) % r.length], -0.014), P(...q, -0.014)], GROOVE))
  }
  // the string at the sills, in four pieces, each with a small post at the windows
  for (const [u0, u1, l, r] of [
    [0, 1.43, 0, 1],
    [2.45, 3.67, 1, 1],
    [4.7, 5.94, 1, 1],
    [6.97, 8.2, 1, 0],
  ]) {
    // prettier-ignore
    const line: V2[] = [...(l ? [[u0, 0.03], [u0 + 0.28, 0.03], [u0 + 0.28, 0]] : [[u0, 0]]), ...(r ? [[u1 - 0.28, 0], [u1 - 0.28, 0.03], [u1, 0.03]] : [[u1, 0]])] as readonly (readonly number[])[] as V2[] // prettier-ignore
    ledge(m, line, 4.79, [[0, -0.14], [0.02, -0.13], [0.03, -0.09], [0.06, -0.06], [0.075, -0.05], [0.08, -0.008]], TRIM) // prettier-ignore
    ledge(m, line, 4.79, cover(0.08, 0.035), SHEET)
    for (const [on, c] of [
      [l, u0 + 0.13],
      [r, u1 - 0.13],
    ]) {
      // prettier-ignore
      if (!on) continue
      F.block(m, c - 0.115, 4.2, c + 0.115, 4.32, 0, 0.045, TRIM)
      F.block(m, c - 0.095, 4.32, c + 0.095, 4.65, 0, 0.025, TRIM)
      for (const k of [-0.05, 0, 0.05]) F.panel(m, c + k - 0.007, 4.34, c + k + 0.007, 4.5, 0.03, { ...TRIM, k: 0.6 })
      const q = [P(c - 0.08, 4.53, 0.026), P(c + 0.08, 4.53, 0.026), P(c + 0.08, 4.63, 0.026), P(c - 0.08, 4.63, 0.026)]
      for (let i = 0; i < 4; i++) m.face([q[i], q[(i + 1) % 4], P(c, 4.58, 0.07)], { ...TRIM, k: i ? 1 : 0.92 })
    }
  }
  // the string over the first floor steps forward over its brackets
  const step = (u: number, w: number, d: number): V2[] => [[u - w, 0], [u - w, d], [u + w, d], [u + w, 0]], // prettier-ignore
    band: V2[] = [[0, 0.04], [0.33, 0.04], [0.33, 0], ...POSTS.flatMap(u => step(u, 0.19, 0.045)), [7.83, 0], [7.83, 0.04], [8.15, 0.04], [8.15, 0]] // prettier-ignore
  ledge(m, band, 7.31, STRING, TRIM)
  ledge(m, band, 7.31, cover(0.125), SHEET)
  ledge(m, [[0, 0], [8.17, 0]], 6.87, [[0, -0.05], [0.02, -0.045], [0.03, -0.015], [0, 0]], TRIM) // prettier-ignore
  for (const u of POSTS) bracket(m, u, 6.93, 7.12, 0.36, 0.05, false)
  bracket(m, 0.165, 6.93, 7.12, 0.33, 0.045, true)
  bracket(m, 7.99, 6.93, 7.12, 0.32, 0.045, true)
  const post = pilaster(fine)
  for (const u of POSTS) {
    out.on(F, post, u, 7.32)
    for (const s of [-1, 1])
      if (s < 0 === u > 5 || u === POSTS[1]) F.panel(m, u + s * 0.27 - 0.006, 7.36, u + s * 0.27 + 0.006, 9.1, 0.004, GROOVE)
  }
  // the posts at both ends with a field and a disc, their caps and what tapers up to the obelisks
  for (const u of [0.17, 7.99]) {
    F.block(m, u - 0.17, 7.3, u + 0.165, 8.16, 0, 0.035, TRIM)
    for (const q of [[-0.105, 7.52, -0.093, 8.12], [0.093, 7.52, 0.105, 8.12], [-0.093, 7.52, 0.093, 7.532], [-0.093, 8.108, 0.093, 8.12]]) F.panel(m, u + q[0], q[1], u + q[2], q[3], 0.039, { ...TRIM, k: 0.66 }) // prettier-ignore
    plate(m, circle(0.088, 12, u, 7.8), 0.052, 0.035, TRIM)
    ledge(m, [[u - 0.17, 0], [u - 0.17, 0.035], [u + 0.165, 0.035], [u + 0.165, -0.24]], 8.29, [[0, -0.13], [0.02, -0.12], [0.035, -0.09], [0.035, -0.02], [0.06, -0.01], [0.06, 0], [0, 0.012]], TRIM) // prettier-ignore
    stack(
      m,
      [u, 0.12, 8.29],
      [
        [0, 0.17, 0.155],
        [0.1, 0.165, 0.15],
        [0.42, 0.13, 0.12],
      ],
      TRIM,
    )
  }
  // round arches under the cornice, hanging from small drops
  for (const [u, s] of [
    [2.19, 0.35],
    [4.43, 0.353],
  ])
    for (let i = 0; i < 5; i++) {
      const c = u + (i + 0.5) * s,
        arc = (r: number): V2[] =>
          Array.from({ length: 6 }, (_, k): V2 => [c + Math.cos((k / 5) * Math.PI) * r, 9.262 + Math.sin((k / 5) * Math.PI) * r]),
        [o, n] = [arc(s / 2), arc(s / 2 - 0.045)]
      for (let k = 0; k < 5; k++) {
        m.face([P(...n[k], 0.03), P(...o[k], 0.03), P(...o[k + 1], 0.03), P(...n[k + 1], 0.03)], TRIM)
        m.face([P(...n[k], 0), P(...n[k], 0.03), P(...n[k + 1], 0.03), P(...n[k + 1], 0)], { ...TRIM, k: 0.72 })
        m.face([P(...o[k], 0.03), P(...o[k], 0), P(...o[k + 1], 0), P(...o[k + 1], 0.03)], { ...TRIM, k: 0.95 })
      }
      if (i < 4) {
        m.paint(TRIM)
        const x = c + s / 2
        m.face([P(x - 0.045, 9.27, 0.034), P(x, 9.14, 0.012), P(x + 0.045, 9.27, 0.034)])
        m.face([P(x - 0.045, 9.27, 0), P(x, 9.14, 0), P(x, 9.14, 0.012), P(x - 0.045, 9.27, 0.034)], { ...TRIM, k: 0.85 })
        m.face([P(x, 9.14, 0.012), P(x, 9.14, 0), P(x + 0.045, 9.27, 0), P(x + 0.045, 9.27, 0.034)])
      }
    }
  // a raised border along the curved sides and their cover of sheet metal
  for (const l of [SWEEP_L, [...SWEEP_R].reverse()]) {
    m.paint(TRIM)
    const off = mitres(l, false),
      e = l.map((q, i): V2 => [q[0] + off[i][0] * 0.09, q[1] + off[i][1] * 0.09])
    for (let i = 0; i + 1 < l.length; i++) {
      m.face([P(...e[i], 0.02), P(...e[i + 1], 0.02), P(...l[i + 1], 0.02), P(...l[i], 0.02)])
      m.face([P(...e[i], 0), P(...e[i + 1], 0), P(...e[i + 1], 0.02), P(...e[i], 0.02)], { ...TRIM, k: 0.7 })
      m.face([P(...l[i], 0.035), P(...l[i + 1], 0.035), P(...l[i + 1], -0.24), P(...l[i], -0.24)], BLUE)
      m.face(
        [P(l[i][0], l[i][1] - 0.022, 0.035), P(l[i + 1][0], l[i + 1][1] - 0.022, 0.035), P(...l[i + 1], 0.035), P(...l[i], 0.035)],
        SHEET,
      )
      m.paint(TRIM)
    }
  }
}
/** Everything above the second cornice, a hand's breadth behind the wall below: the band of strapwork, the curved gable with its window, and the round top. */
function crown(out: Part, fine: boolean) {
  const m = out.m,
    e = (...q: V2[]) => q,
    line = (d: number) => e([1.72, -0.35], [1.72, d], [2.19, d], [2.19, 0], [3.97, 0], [3.97, d], [4.42, d], [4.42, 0], [6.22, 0], [6.22, d], [6.68, d], [6.68, -0.35]), // prettier-ignore
    T = 0.8
  if (fine) {
    ledge(m, line(0.05), 9.86, STRING, TRIM)
    ledge(m, line(0.05), 9.86, cover(0.125, 0.05), SHEET)
  }
  // the band: its wall, the studded blocks at its ends, the strapwork
  F.panel(m, 1.76, 9.86, 6.65, 10.62, UP, WALL)
  m.face([P(1.76, 9.86, -0.4), P(1.76, 9.86, -0.05), P(1.76, 10.5, -0.05), P(1.76, 10.5, -0.4)], WALL)
  m.face([P(6.65, 9.86, -0.05), P(6.65, 9.86, -0.4), P(6.65, 10.5, -0.4), P(6.65, 10.5, -0.05)])
  if (fine) {
    for (const [a, b] of [
      [1.76, 2.1],
      [6.31, 6.65],
    ]) {
      // prettier-ignore
      F.panel(m, a, 9.86, b, 10.5, -0.05, TRIM)
      if (a < 3) m.face([P(b, 9.86, -0.05), P(b, 9.86, UP), P(b, 10.5, UP), P(b, 10.5, -0.05)])
      else m.face([P(a, 9.86, UP), P(a, 9.86, -0.05), P(a, 10.5, -0.05), P(a, 10.5, UP)])
      for (const u of [a + 0.05, b - 0.05]) for (const v of [10.02, 10.33]) stud(m, u, v, 0.022, -0.05, 0.025)
    }
    const l = e([1.76, -0.45], [1.76, -0.05], [2.12, -0.05], [2.12, UP], [6.29, UP], [6.29, -0.05], [6.65, -0.05], [6.65, -0.45]) // prettier-ignore
    ledge(m, l, 10.58, [[0, -0.2], [0.015, -0.19], [0.03, -0.12], [0.075, -0.08], [0.085, -0.05], [0.115, -0.04], [0.12, -0.008]], TRIM) // prettier-ignore
    ledge(m, l, 10.58, cover(0.12, 0.05), SHEET)
    // strapwork: rosettes and shields in turn, held together by bars; the plate in the middle is left plain
    const at = (i: number) => 4.19 + i * 0.327
    F.panel(m, 2.14, 10.03, 6.27, 10.34, UP + 0.004, { ...WALL, tint: '#cdbba8', k: 0.86 })
    for (let i = -6; i <= 6; i++) {
      const u = at(i)
      if (Math.abs(i) % 2) rosette(m, u, 10.185, 0.095, UP + 0.004, 8)
      else {
        const a = i ? 0.085 : 0.12
        plate(m, i ? e([u - a, 10.1], [u - a * 0.4, 10.05], [u + a * 0.4, 10.05], [u + a, 10.1], [u + a * 0.8, 10.19], [u + a, 10.27], [u + a * 0.4, 10.32], [u - a * 0.4, 10.32], [u - a, 10.27], [u - a * 0.8, 10.19]) : e([u - a, 10.08], [u + a, 10.08], [u + a, 10.29], [u - a, 10.29]), UP + 0.026, UP, TRIM) // prettier-ignore
      }
      if (i < 6) for (const v of [10.06, 10.185, 10.31]) F.panel(m, u + (v > 10.1 && v < 10.2 ? 0.09 : 0.05), v - 0.014, at(i + 1) - (v > 10.1 && v < 10.2 ? 0.09 : 0.05), v + 0.014, UP + 0.018, TRIM) // prettier-ignore
    }
  }
  // the upper gable
  const hole: V2[] = [[3.79, 10.62], [4.545, 10.62], [4.545, 11.72], [3.79, 11.72]], // prettier-ignore
    body: V2[] = [[2.26, 10.55], [6.1, 10.55], ...TOP_R, ...[...TOP_L].reverse()]
  m.face(body.map(q => P(...q, UP)), WALL, fine ? [hole.map(q => P(...q, UP))] : []) // prettier-ignore
  out.on(
    F,
    window(0.755, 1.1, [{ v0: 0.02, v1: 1.0, look: { room: 'office' } }], fine, { side: [0.13, 0.98], key: 0.29, seed: 7 }),
    4.1675,
    10.62,
    UP,
  )
  for (const [l, s] of [
    [TOP_L, 1],
    [TOP_R, -1],
  ] as [V2[], number][])
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, b] = [l[i], l[i + 1]],
        f = (q: V3[]) => (s > 0 ? q : q.reverse())
      m.face(f([P(...a, UP - T), P(...a, UP + 0.02), P(...b, UP + 0.02), P(...b, UP - T)]), BLUE)
      if (!fine) continue
      m.face(f([P(...a, UP + 0.02), P(a[0] + s * 0.022, a[1], UP + 0.02), P(b[0] + s * 0.022, b[1], UP + 0.02), P(...b, UP + 0.02)]), SHEET)
      m.face(f([P(a[0] + s * 0.1, a[1], UP + 0.004), P(a[0] + s * 0.112, a[1], UP + 0.004), P(b[0] + s * 0.112, b[1], UP + 0.004), P(b[0] + s * 0.1, b[1], UP + 0.004)]), GROOVE) // prettier-ignore
    }
  // the block that carries the cornice reaches far back
  const [x0, x1, back] = [2.74, 5.62, -0.9]
  m.face([P(x0, 12.12, UP), P(x1, 12.12, UP), P(x1, 12.5, UP), P(x0, 12.5, UP)], WALL)
  m.face([P(x0, 12.12, back), P(x0, 12.12, UP), P(x0, 12.5, UP), P(x0, 12.5, back)])
  m.face([P(x1, 12.12, UP), P(x1, 12.12, back), P(x1, 12.5, back), P(x1, 12.5, UP)])
  m.face([P(x0, 12.12, back), P(x1, 12.12, back), P(x1, 12.12, UP), P(x0, 12.12, UP)], { ...WALL, k: 0.7 })
  m.face([P(x1, 9.5, back), P(x0, 9.5, back), P(x0, 12.5, back), P(x1, 12.5, back)], WALL)
  const head: V2[] = [[x0, back], [x0, UP], [x1, UP], [x1, back]] // prettier-ignore
  if (fine) {
    ledge(m, [[2.72, UP - T], [2.72, UP], [5.64, UP], [5.64, UP - T]], 12.17, [[0, -0.05], [0.03, -0.035], [0.04, -0.008]], TRIM) // prettier-ignore
    ledge(m, [[2.72, UP - T], [2.72, UP], [5.64, UP], [5.64, UP - T]], 12.17, cover(0.04, 0.015), SHEET) // prettier-ignore
    for (const u of [2.97, 3.58, 4.175, 4.77, 5.37]) {
      const l: V2[] = [[0, 12.18], [0.045, 12.2], [0.055, 12.3], [0.11, 12.4], [0.12, 12.45], [0, 12.45]] // prettier-ignore
      m.paint(TRIM)
      for (let i = 0; i < 4; i++) m.face([P(u - 0.08, l[i][1], UP + l[i][0]), P(u + 0.08, l[i][1], UP + l[i][0]), P(u + 0.08, l[i + 1][1], UP + l[i + 1][0]), P(u - 0.08, l[i + 1][1], UP + l[i + 1][0])]) // prettier-ignore
      m.face(l.map(q => P(u - 0.08, q[1], UP + q[0])))
      m.face(l.map(q => P(u + 0.08, q[1], UP + q[0])).reverse())
      for (const k of [-0.04, 0, 0.04]) m.face([P(u + k - 0.006, 12.21, UP + 0.05), P(u + k + 0.006, 12.21, UP + 0.05), P(u + k + 0.006, 12.38, UP + 0.105), P(u + k - 0.006, 12.38, UP + 0.105)], { ...TRIM, k: 0.55 }) // prettier-ignore
    }
    ledge(m, head, 12.57, [[0, -0.13], [0.03, -0.12], [0.05, -0.07], [0.13, -0.05], [0.17, -0.03], [0.18, -0.008]], TRIM) // prettier-ignore
    // two fields of thin lines with a rosette in their middle, left and right of the window
    for (const [u, s] of [
      [3.25, 1],
      [5.1, -1],
    ]) {
      // prettier-ignore
      const v = 11.3
      for (const q of [[-0.05, 10.62, 11.13], [-0.05, 11.47, 11.98], [0.05, 10.62, 11.13], [0.05, 11.47, 11.98]]) F.panel(m, u + q[0] - 0.006, q[1], u + q[0] + 0.006, q[2], UP + 0.004, GROOVE) // prettier-ignore
      for (const q of [[-0.36, -0.17], [0.17, 0.36]]) for (const k of [-0.05, 0.05]) F.panel(m, u + (s > 0 ? q[0] : -q[1]), v + k - 0.006, u + (s > 0 ? q[1] : -q[0]), v + k + 0.006, UP + 0.004, GROOVE) // prettier-ignore
      plate(m, circle(0.15, 14, u, v), UP + 0.012, UP, TRIM)
      rosette(m, u, v, 0.065, UP + 0.012, 8)
    }
  }
  const top = (d: number) => sweep(m, head.map(([u, y]): V2 => [u, -y]), fine ? [[d - 0.02, -0.008], [d, -0.008], [d, 0.004], [0, 0.03]] : [[0, -0.12], [d, -0.03], [d, 0.004], [0, 0.03]], 12.57, SHEET) // prettier-ignore
  top(0.19)
  m.face([P(x0, 12.6, UP), P(x1, 12.6, UP), P(x1, 12.6, back), P(x0, 12.6, back)], SHEET)
  // the round top: a barrel of sheet metal, its face with a niche in which a plain shield stands for the one with letters
  const c: V2 = [4.19, 13.07],
    r = 0.6725,
    n = fine ? 14 : 6,
    half = (q: number, k = 0): V2[] => Array.from({ length: n + 1 }, (_, i): V2 => [c[0] + Math.cos((i / n) * Math.PI) * q, c[1] + k + Math.sin((i / n) * Math.PI) * q]),
    outer: V2[] = [[c[0] + r, 12.58], ...half(r), [c[0] - r, 12.58]] // prettier-ignore
  for (let i = 0; i + 1 < outer.length; i++)
    m.face([P(...outer[i], 0.07), P(...outer[i], -0.85), P(...outer[i + 1], -0.85), P(...outer[i + 1], 0.07)], BLUE)
  m.face(outer.map(q => P(...q, -0.85)).reverse(), BLUE)
  if (!fine) {
    m.face(outer.map(q => P(...q, 0.07)), TRIM) // prettier-ignore
    return
  }
  const rim = (q: number, k: number): V2[] => [[c[0] + q, 12.6], ...half(q, k), [c[0] - q, 12.6]], // prettier-ignore
    steps: [V2[], number, number][] = [[outer, 0.07, 1], [rim(0.61, 0), 0.07, 1], [rim(0.595, 0), 0.045, 0.7], [rim(0.55, -0.02), 0.045, 1], [rim(0.5225, -0.04), 0.0, 0.8], [rim(0.5225, -0.04), -0.05, 0.8]] // prettier-ignore
  for (let j = 0; j + 1 < steps.length; j++) {
    const [[a, d], [b, g, k]] = [steps[j], steps[j + 1]]
    m.paint({ ...TRIM, k })
    for (let i = 0; i + 1 < a.length; i++) m.face([P(...a[i], d), P(...a[i + 1], d), P(...b[i + 1], g), P(...b[i], g)])
  }
  m.face(steps[5][0].map(q => P(...q, -0.05)), WALL) // prettier-ignore
  F.block(m, 3.66, 12.55, 4.72, 12.66, -0.05, 0.085, TRIM)
  // shield between leaves, a shell above and a roll below
  const oval = (a: number, b: number, k = 14): V2[] => Array.from({ length: k }, (_, i): V2 => [c[0] + Math.cos((i / k) * Math.PI * 2) * a, 13.02 + Math.sin((i / k) * Math.PI * 2) * b]) // prettier-ignore
  plate(m, oval(0.27, 0.27), 0, -0.05, TRIM)
  plate(m, oval(0.215, 0.215), 0.016, 0, { ...TRIM, k: 1.05 })
  out.on(F, shellOf({ r: 0.13, p: TRIM, n: 5, d: 0.07 }, true), c[0], 13.29, -0.03)
  relief(m, new Face([0, 0.05, 0], [0, -1, 0]), c[0], 13.05, 1.0, 0.9, {
    depth: 0.075,
    seed: 9,
    lumps: 40,
    cols: 9,
    rows: 9,
    p: TRIM,
    mask: (x, y) => Math.max(0, Math.min((1 - Math.hypot(x, y)) * 3.5, (Math.hypot(x, y) - 0.42) * 5)),
  })
  F.block(m, c[0] - 0.13, 12.67, c[0] + 0.13, 12.76, -0.05, 0.03, TRIM)
}
/** The plain gable wall behind the ornamental one, with tiles laid as steps on its slopes, and the roofs. */
function behind(out: Part, fine: boolean) {
  const m = out.m,
    y = -0.24,
    rise = (u: number) => (u < 4.1 ? 8.95 + (u - 0.05) * 0.98 : 12.92 - (u - 4.1) * 0.99)
  m.face([P(0, 8.2, y), P(R, 8.2, y), P(R, 9.0, y), P(7.95, 9.0, y), P(7.95, rise(7.95) + 0.02, y), P(6.5, rise(6.5) + 0.02, y), P(1.7, rise(1.7) + 0.02, y), P(0.5, rise(0.5) + 0.02, y), P(0.5, 9.35, y), P(0, 9.35, y)], WALL) // prettier-ignore
  if (fine) {
    F.block(m, 0, 9.35, 0.52, 9.38, y - 0.12, y + 0.04, SHEET)
    F.block(m, 7.95, 8.98, R, 9.01, y - 0.12, 0.03, SHEET)
    F.block(m, 0.34, 8.68, 1.12, 8.71, y, y + 0.07, SHEET)
    F.block(m, 7.1, 8.78, 7.82, 8.81, y, y + 0.07, SHEET)
    // tiles over the edge of the wall
    m.paint({ mat: 'plaster', tint: '#a8947f' })
    for (const s of [1, -1])
      for (let i = 0; i < 6; i++) {
        const a = s > 0 ? 0.5 + i * 0.205 : 7.93 - i * 0.205,
          b = a + s * 0.24,
          q = (u: number, k: number, d: number) => P(u, rise(u) + k, y + d),
          f = [[a, 0.02], [b, 0.0], [b, 0.05], [a, 0.1]] // prettier-ignore
        const side = f.map(([u, k]) => q(u, k, 0.05))
        m.face(s > 0 ? side : side.reverse())
        const end = [q(a, 0.02, -0.12), q(a, 0.02, 0.05), q(a, 0.1, 0.05), q(a, 0.1, -0.12)],
          lid = [q(a, 0.1, 0.05), q(b, 0.05, 0.05), q(b, 0.05, -0.12), q(a, 0.1, -0.12)]
        m.face(s > 0 ? end : end.reverse())
        m.face(s > 0 ? lid : lid.reverse())
      }
  }
  const h = HOUSES['00009Oxh'],
    plain = { gutter: false, course: 'none', cornice: 'none', surround: 'none', quoins: false, dormers: 'none', chimneys: 0, skylights: 0, gable: 'none', verge: 0, eave: 0, door: 'none', shop: [] } as unknown as House['edit'], // prettier-ignore
    lay = (id: string, foot: V2[], walls: V3[][], roofs: V3[][], edit: House['edit'], near = fine) => {
      const part = new Part()
      raise({ id: h.id + id, z: h.z, foot, walls, roofs, edit: { ...plain, ...edit } }, PLACE, part, near)
      out.put(part, [0, 0, 0])
    },
    low = (r: V3[]) => r.map((q): V3 => [q[0], q[1], q[2] - 0.13]),
    wall = (a: V2, b: V2, z1: number, z2 = z1): V3[] => ([[...a, z1], [...b, z2], [...b, -0.07], [...a, -0.07]] as V3[]).reverse(),
    [A, B, C]: V3[] = [[4.112, 0.32, 12.92], [4.58, 3.36, 12.94], [5.39, 11.6, 12]] // prettier-ignore
  // the front house under its saddle roof
  lay(
    'a',
    [[0, 0.24], [R, 0.24], [8.62, 3.36], [8.91, 9.33], [8.7, 11.6], [2.53, 11.6], [0.69, 3.18]], // prettier-ignore
    [[[8.7, 11.6, 4], [2.53, 11.6, 4], [2.53, 11.6, 9.06], [5.39, 11.6, 11.87], [8.7, 11.6, 8.59]]], // prettier-ignore
    [
      low([[0.69, 3.18, 9.15], [0.067, 0.32, 8.955], A, B]), // prettier-ignore
      low([[2.53, 11.6, 9.19], [0.69, 3.18, 9.15], B, C]), // prettier-ignore
      low([[8.425, 0.32, 8.648], [8.62, 3.36, 8.94], B, A]), // prettier-ignore
      low([[8.62, 3.36, 8.94], [8.91, 9.33, 8.55], [8.77, 10.87, 8.67], [8.7, 11.6, 8.72], C, B]), // prettier-ignore
    ],
    { style: 'altbau-plaster', wall: { mat: 'plaster', tint: '#cfc6b6' }, roof: { mat: 'roof-tile', tint: '#574d49' } },
  )
  // the flat part behind it and a lower strip beside the arcades
  const w: V2[] = [[2.53, 11.6], [5.84, 11.6], [7.02, 16.64], [7.57, 20.05], [4.52, 20.74], [3.16, 14.5]] // prettier-ignore
  lay(
    'b',
    w,
    [wall(w[1], w[2], 8.7), wall(w[2], w[3], 8.7), wall(w[3], w[4], 8.7), wall(w[4], w[5], 8.7)]
      .map(r => r.reverse())
      .map(r => [r[3], r[2], r[1], r[0]]),
    [w.map((q): V3 => [...q, 8.7])],
    { style: 'town-plaster', wall: { mat: 'plaster', tint: '#cfc8ba' }, roof: { mat: 'roof-flat', tint: '#565c54' } },
    false,
  )
  const s: V2[] = [[5.84, 11.6], [8.7, 11.6], [8.4, 15.4], [8, 19.95], [7.84, 21.84], [7.45, 21.94], [7.57, 20.05], [7.02, 16.64]] // prettier-ignore
  if (fine) lay('c', s, [wall(s[4], s[5], 4.6), wall(s[5], s[6], 4.6)], [s.map((q): V3 => [...q, 4.6])], { style: 'town-plaster', wall: { mat: 'plaster', tint: '#cfc8ba' }, roof: { mat: 'roof-flat', tint: '#4c5150' } }, false) // prettier-ignore
  if (fine) {
    const GLASS = { mat: 'paint', tint: '#dfe3e2' } as const
    for (const [x, q, a, b, p] of [
      [4.53, 12.83, 0.6, 1.0, 0],
      [4.79, 13.97, 0.6, 1.0, 0],
      [5.08, 15.27, 0.6, 1.3, 0],
      [5.95, 17.6, 1.2, 1.1, 0],
      [6.35, 19, 1.4, 1.2, 1],
    ])
      // prettier-ignore
      box(m, [x, q, 8.7], a, b, p ? 0.9 : 0.3, 0.2, p ? { mat: 'metal', tint: '#4b4f50' } : GLASS)
  }
}
export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  floors(out, fine)
  if (fine) {
    ground(out)
    shop(out)
    // where the string ends at the arcades the wall runs on as a plain strip with a black cap
    F.block(m, 8.17, 8.95, R, 8.98, -0.1, 0.02, SHEET)
  } else {
    const OPENINGS = OPEN.map(([a, b]) => [P(a, 0, 0), P(b, 0, 0), P(b, HEAD, 0), P(a, HEAD, 0)])
    m.face([P(0, -0.3), P(R, -0.3), P(R, HEAD), P(0, HEAD)], WALL)
    for (const q of OPENINGS)
      m.face(
        q.map(c => [c[0], c[1] - 0.02, c[2]] as V3),
        { mat: 'paint', tint: '#2b2a28' },
      )
  }
  out.hit.face([P(0, -0.3), P(R, -0.3), P(R, 9.8), P(0, 9.8)])
  crown(out, fine)
  behind(out, fine)
  // what stands on the gable: tips measured in both photos
  for (const [u, v, d, h] of [[0.156, 8.71, -0.12, 0.87], [7.991, 8.71, -0.13, 0.8], [1.93, 10.6, -0.24, 1.15], [6.452, 10.6, -0.24, 1.13], [4.184, 13.74, -0.274, 1.165]]) out.put(obelisk(h, fine), P(u, v, d)) // prettier-ignore
  for (const [u, d] of [[3.018, -0.29], [5.336, -0.24]]) out.put(urn(fine), P(u, 12.6, d)) // prettier-ignore
  // a hidden sheet inside the house: walls and roof are thin and would let the sun through to the street
  m.face([P(0.1, 3.3, -0.62), P(8.3, 3.3, -0.62), P(8.3, 8.6, -0.62), P(4.1, 12.2, -0.62), P(0.1, 8.7, -0.62)], WALL)
  return out
}

export default landmark({
  title: 'Rothenburg 3',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Rothenburg03_ScotchSoda_A_IMG_0474.jpg',
    'https://commons.wikimedia.org/wiki/File:Rothenburg_3_Gesch%C3%A4ftshaus_A_IMG_1268.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
