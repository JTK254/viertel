// Rothenburg 53/54: two gables of sandstone at the bend of the street, a curved one with oriel and half columns and a stepped one,
// over two shops. The survey has their front as three pieces with one roof; the photos show one bend at 8.45 m and two gables.
//
// Two photos, solved together with the corners of the survey, give all measures: x and z of everything in the front to 2 or 3 cm.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe } from '../../../../../kit/shapes.ts'
import { back, F, front, pipe, site, type Spot } from './markt-parts.ts'
import { awningBox, bakery, coffee } from './rothenburg-53-laden.ts'
import { HOUSES, SITE } from './rothenburg-53-plan.ts'
import { CARVED, joint, LEAD, LEFT, MORTAR, RIGHT, ROUGH, rough, SHADY, SLAB, STONES, stones, WHITE, ZINC } from './rothenburg-53-steine.ts'
import { AX, cap, columns, crossed, gable, keel, light, middle, oriel, OUTLINE, twins, TWIN } from './rothenburg-53-zier.ts'
import { reveal, type Win } from './markt-parts.ts'

/** The bend: the right gable starts here, turned by 7.6°. */
const L = 8.45,
  R = 6.03,
  TURN = Math.atan2(0.8, 5.98),
  /** Where the slabs of the ground floor end and the stone wall begins. */ FASCIA = 4.49,
  TILE: Paint = { mat: 'roof-tile', tint: '#4a342d' },
  RENDER: Paint = { mat: 'plaster', tint: '#a8a39a' },
  FLAT: Paint = { mat: 'roof-flat', tint: '#8b8c87' }
/** From the coordinates of the right gable into those of the house. */
const turned = (x: number, y: number, z: number): V3 => [
  L + x * Math.cos(TURN) - y * Math.sin(TURN),
  x * Math.sin(TURN) + y * Math.cos(TURN),
  z,
]

// ---- first floor ---------------------------------------------------------------------------------------------
const ARCH = { w: 1.445, h: 2.28, rise: 0.56, deep: 0.19 },
  LEFT_AXES = [1.41, 3.265, 5.1, 6.96],
  RIGHT_AXES = [1.25, 3.075, 4.89]
/** Basket arch: flatter in the middle, tighter at the springers. */
const basket = (n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i): V2 => {
    const a = (i / n) * Math.PI,
      c = Math.cos(a)
    return [Math.sign(c) * Math.abs(c) ** 0.86 * (ARCH.w / 2), ARCH.h - ARCH.rise + Math.sin(a) ** 0.9 * ARCH.rise]
  })
function arched(seed: number, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    { w, h, rise, deep } = ARCH,
    ring: V2[] = [[-w / 2, 0], [w / 2, 0], ...basket(fine ? 12 : 4)] // prettier-ignore
  if (!fine) {
    light(part, F, -w / 2, 0, w / 2, h, 0.03, [5, 6], 0.5, { arch: rise, transom: 0.64, fw: 0.09 })
    return { part, ring }
  }
  reveal(m, ring, deep, CARVED)
  light(part, F, -w / 2, 0.04, w / 2, 1.32, -deep + 0.01, [5, 4], seed, { fw: 0.09 })
  light(part, F, -w / 2, 1.48, w / 2, h, -deep + 0.01, [5, 2], seed, { arch: rise, fw: 0.075 })
  // thick crossbar, sill of white wood, and the frame's corners the flat pane cannot round
  F.block(m, -w / 2, 1.31, w / 2, 1.49, -deep, -deep + 0.06, WHITE)
  F.block(m, -w / 2, 1.37, w / 2, 1.43, -deep, -deep + 0.09, WHITE)
  F.block(m, -w / 2 - 0.02, -0.04, w / 2 + 0.02, 0.05, -deep, 0.06, WHITE)
  part.stain('sill', F, -w / 2, -0.35, w / 2, -0.04, 0.3)
  return { part, ring }
}
/** The big wedge stones over an arch and the forked joints between two of them. */
function wedges(m: Mesh, axes: readonly number[], ends: [number, number], top: number, tints: readonly string[]) {
  const V = [-0.52, -0.17, 0.17, 0.52],
    y = FASCIA + ARCH.h
  axes.forEach((u, k) => {
    const low = (x: number) => y - (Math.abs(x) > 0.4 ? 0.055 : 0.01),
      p = V.map((x): [V2, V2] => [[u + x, low(x)], [u + x * 1.32, top]]) // prettier-ignore
    for (let i = 0; i < 3; i++)
      m.face(
        [p[i][0], p[i + 1][0], p[i + 1][1], p[i][1]].map(q => F.at(q[0], q[1], 0.006)),
        { ...CARVED, tint: tints[(k * 3 + i) % tints.length] },
      )
    for (const [a, b] of p) joint(m, a, b)
    const next = axes[k + 1]
    if (next === undefined) return
    const c = (u + next) / 2
    joint(m, [c, y - 0.02], [c, top])
    joint(m, [u + 0.68, y - 0.27], [c, y - 0.02])
    joint(m, [c, y - 0.02], [next - 0.68, y - 0.27])
    for (const v of [4.95, 5.53, 6.17]) joint(m, [u + ARCH.w / 2, v], [next - ARCH.w / 2, v])
  })
  joint(m, [ends[0], top], [ends[1], top])
}

// ---- the walls -------------------------------------------------------------------------------------------------
const STEPS: V2[] = [[5.93, 14.24], [5.2, 14.24], [5.2, 15.49], [4.47, 15.49], [4.47, 16.98], [3.8, 16.98], [3.8, 18.15], [2.38, 18.15], [2.38, 16.98], [1.67, 16.98], [1.67, 15.49], [0.95, 15.49], [0.95, 14.24], [0.14, 14.24], [0.14, 13.6], [0, 13.6]] // prettier-ignore
const hole = (ring: V2[]): Win => ({ part: new Part(), ring })
function left(out: Part, fine: boolean) {
  const m = out.m,
    ring: V2[] = [[0, FASCIA], [L, FASCIA], [L, 13.6], ...OUTLINE.filter((_, i) => fine || i % 2 === 0), [0, 13.6]] // prettier-ignore
  const spots: Spot[] = LEFT_AXES.map((u, i) => ({ u, v: FASCIA, win: arched((0.17 + i * 0.29) % 1, fine) }))
  if (fine) {
    const w = twins()
    for (const c of columns(out)) spots.push({ u: c.u, v: c.v, win: c })
    for (const u of [1.865, 6.6]) {
      out.on(F, w.part, u, 12.64)
      for (const x of [-0.725, 0.105]) spots.push({ u, v: 12.64, win: hole(TWIN(x)) })
    }
    spots.push({ u: AX, v: 12.6, win: middle() }, { u: 4.31, v: 16.26, win: keel() })
  }
  front(out, ring, LEFT, spots, fine)
  m.face([[0, FASCIA], [0, 3.42], [L, 3.42], [L, FASCIA]].reverse().map(q => F.at(q[0], q[1])).reverse(), SLAB) // prettier-ignore
  if (!fine) return
  gable(out)
  oriel(out)
  stones(m, STONES.L)
  ROUGH.forEach((q, i) => rough(m, q, i))
  wedges(m, LEFT_AXES, [0, L], 7.27, ['#9c8662', '#95805c', '#a38b67', '#927a57', '#9d845f'])
  back(m, [[0, 13.6], [L, 13.6], ...OUTLINE], 0.3, ZINC)
  // hidden sheet that keeps the sun out of the hollow house
  m.face([[0.05, 3.5], [L - 0.1, 3.5], [L - 0.1, 13.4], [AX, 18.7], [0.05, 13.4]].reverse().map(q => F.at(q[0], q[1], -0.62)), RENDER) // prettier-ignore
  // where lead lies on the joint over the slabs, with the bakery's cables on it
  F.block(m, 0, FASCIA - 0.03, L, FASCIA + 0.005, 0, 0.035, LEAD)
  for (const u of [0.7, 1.9, 3.08, 4.42, 5.12, 6.45, 7.68]) joint(m, [u, 3.75], [u, FASCIA - 0.03], 0.01, 0.004)
  out.stain('ledge', F, 0.1, 3.8, L, 4.45, 0.35)
  out.stain('ledge', F, 5.2, 10.4, 8.3, 11.6, 0.2)
  for (const u of [0.02, 8.0]) out.stain('ledge', F, u, 12.6, u + 0.42, 13.6, 0.8)
  pipe(out, -0.13, 0, 13.45, { p: { mat: 'metal', tint: '#6d7a78' }, d: 0.1 }, fine)
  awningBox(m, 0.5, L + 0.02, [true, false])
  bakery(out)
}
function right(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    ring: V2[] = [[0, FASCIA], [R, FASCIA], [R, 14.24], ...STEPS.slice(1)] // prettier-ignore
  const spots: Spot[] = RIGHT_AXES.map((u, i) => ({ u, v: FASCIA, win: arched((0.41 + i * 0.23) % 1, fine) }))
  if (fine) {
    ;[1.235, 3.07, 4.88].forEach((u, i) => spots.push({ u, v: 8.48, win: crossed(1.42, 2.19, 0.21 + i * 0.27, 0.05) }))
    ;[2.22, 3.945].forEach((u, i) => spots.push({ u, v: 12.54, win: crossed(1.14, 1.76, 0.63 + i * 0.2, 0.06) }))
  }
  front(out, ring, fine ? { ...MORTAR, k: 0.95 } : RIGHT, spots, fine)
  m.face([F.at(0, 3.42), F.at(R, 3.42), F.at(R, FASCIA), F.at(0, FASCIA)], SLAB)
  if (!fine) {
    for (const [u, v, w, h] of [
      [1.235, 8.48, 1.42, 2.19],
      [3.07, 8.48, 1.42, 2.19],
      [4.88, 8.48, 1.42, 2.19],
      [2.22, 12.54, 1.14, 1.76],
      [3.945, 12.54, 1.14, 1.76],
    ])
      light(out, F, u - w / 2, v, u + w / 2, v + h, 0.03, [2, 4], 0.4, { sashes: 2, transom: 0.61, fw: 0.08 })
    return out
  }
  stones(m, STONES.R)
  wedges(m, RIGHT_AXES, [0, R], 7.25, ['#9e855f', '#a38962', '#99805c', '#a18057', '#b17948', '#ab7344', '#9e8763', '#9a815c', '#a38861'])
  for (const [a, b, v] of [[0.17, 1.0, 14.24], [0.9, 1.74, 15.49], [1.62, 2.44, 16.98], [2.33, 3.85, 18.15], [3.74, 4.52, 16.98], [4.44, 5.24, 15.49], [5.16, 6.0, 14.24]]) cap(m, a, b, v) // prettier-ignore
  back(m, [[0.14, 13.6], [R, 13.6], [R, 14.24], ...STEPS.slice(1, -1)], 0.34, SHADY)
  // the cut sides of the steps
  for (const [u, v0, v1, s] of [[0.95, 14.5, 15.49, -1], [1.67, 15.75, 16.98, -1], [2.38, 17.24, 18.15, -1], [3.8, 17.24, 18.15, 1], [4.47, 15.75, 16.98, 1], [5.2, 14.5, 15.49, 1], [R, 13, 14.24, 1]]) { const q = [F.at(u, v0, 0), F.at(u, v0, -0.34), F.at(u, v1, -0.34), F.at(u, v1, 0)]; m.face(s > 0 ? q : q.reverse(), RIGHT) } // prettier-ignore
  m.face([[0.05, 3.5], [R - 0.05, 3.5], [R - 0.05, 14], [3.1, 18], [0.05, 14]].reverse().map(q => F.at(q[0], q[1], -0.6)), RENDER) // prettier-ignore
  F.block(m, 0, FASCIA - 0.03, R, FASCIA + 0.005, 0, 0.035, LEAD)
  for (const u of [0.0, 0.62, 1.95, 3.25, 4.6, 5.42]) joint(m, [u, 3.75], [u, FASCIA - 0.03], 0.01, 0.004)
  out.stain('ledge', F, 0.1, 3.8, R, 4.45, 0.35)
  out.stain('ledge', F, 0.2, 13.2, 1.0, 14.2, 0.6)
  out.stain('ledge', F, 5.2, 13.2, 5.95, 14.2, 0.5)
  awningBox(m, -0.02, 5.45, [false, true])
  coffee(out)
  return out
}

// ---- roof and rear -----------------------------------------------------------------------------------------------
/** Steep front slope of tiles: height over its distance from the front, up to a band of slate; behind it the roof is flat. */
const slope = (d: number) => 13.6 + 1.56 * d,
  EDGE = 2.98,
  RIDGE = 3.12,
  HIGH = 18.65,
  STEP = 13,
  BACK = 17.6
/** Points of the two party walls, d metres behind the front, and of the hip between the two slopes. */
const west = (d: number): V2 => [-0.0674 * d, d],
  east = (d: number): V2 => [14.43 - 0.2205 * d, 0.8 + 0.98 * d],
  bend = (d: number): V2 => [L - 0.0664 * d, d]
function roofs(out: Part, fine: boolean) {
  const m = out.m,
    at = (p: V2, z: number): V3 => [p[0], p[1], z]
  // tiles: over the left gable only from 0.72 m on, where the flank rises
  const valley: V3[] = [[AX, 3.4, 18.9], [1.25, 0.8, slope(0.8)]] // prettier-ignore
  if (!fine) valley.length = 0
  m.face([at(west(0.72), slope(0.72)), at(bend(0.72), slope(0.72)), at(bend(EDGE), slope(EDGE)), at(west(EDGE), slope(EDGE))], TILE)
  m.face([at(bend(0.3), slope(0.3)), at(east(0.3), slope(0.3)), at(east(EDGE), slope(EDGE)), at(bend(EDGE), slope(EDGE))], TILE)
  m.face([at(west(EDGE), slope(EDGE)), at(bend(EDGE), slope(EDGE)), at(bend(RIDGE), HIGH), at(west(RIDGE), HIGH)], {
    mat: 'roof-slate',
    tint: '#5c666c',
  })
  m.face([at(bend(EDGE), slope(EDGE)), at(east(EDGE), slope(EDGE)), at(east(RIDGE), HIGH), at(bend(RIDGE), HIGH)])
  m.face(
    [at(west(RIDGE), HIGH), at(bend(RIDGE), HIGH), at(east(RIDGE), HIGH), at(east(12.4), HIGH), [-0.96, STEP, HIGH], at(west(8.61), HIGH)],
    FLAT,
  )
  // the small saddle behind the curved gable
  const T = 0.3,
    pitch = (18.9 - 13.35) / AX
  for (const s of [-1, 1]) {
    const eave = AX + s * (s < 0 ? AX : 4.05),
      z = 18.9 - Math.abs(eave - AX) * pitch,
      q: V3[] = [[AX, T, 18.9], [eave, T, z], [eave, 0.75, z], [AX + s * ((18.9 - slope(0.75)) / pitch), 0.75, slope(0.75)], [AX, 3.4, 18.9]] // prettier-ignore
    m.face(s < 0 ? q : q.reverse(), TILE)
  }
  // flanks: bare render over the lower neighbour on the left, a strip over the one on the right
  const [a, b, c, d]: V2[] = [west(0), west(8.61), [-0.96, STEP], [-1.65, 19.36]]
  m.face(
    [
      at(b, 7.4),
      at(a, 7.4),
      at(a, 13.5),
      at(west(0.72), 13.5),
      at(west(0.72), slope(0.72) + 0.12),
      at(west(RIDGE), HIGH + 0.12),
      at(b, HIGH + 0.12),
    ],
    RENDER,
  )
  m.face([at(c, 7.4), at(b, 7.4), at(b, HIGH + 0.12), at(c, HIGH + 0.12)])
  m.face([at(d, 4), at(c, 4), at(c, BACK), at(d, BACK)])
  const [e, f, g]: V2[] = [east(0), east(12.4), east(17.42)]
  m.face([at(e, 12), at(f, 12), at(f, HIGH + 0.12), at(east(RIDGE), HIGH + 0.12), at(e, 13.8)])
  m.face([at(f, 12), at(g, 4), at(g, BACK), at(f, BACK)])
  m.face([at(f, BACK), at(c, BACK), at(c, HIGH + 0.1), at(f, HIGH + 0.1)])
  // the rear and the low wing behind it, from the survey's outline; their windows are guessed
  const N: V2[] = [[10.54, 18.2], [10.24, 20.41], [5.79, 20.05], [5.09, 19.95], d] // prettier-ignore
  const wall: Paint = { mat: 'plaster', tint: '#c4beb2' }
  const yard = (p: V2, q: V2, z0: number, z1: number, rows: readonly number[]) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      t: V3 = [(q[0] - p[0]) / l, (q[1] - p[1]) / l, 0],
      f = new Face([p[0], p[1], 0], [t[1], -t[0], 0], t),
      n = l > 1.5 ? Math.max(1, Math.floor(l / 1.75)) : 0
    f.panel(m, 0, z0, l, z1, 0, wall)
    f.panel(out.hit, 0, -0.3, l, 4, 0, 'plain')
    if (fine || l > 3)
      for (const v of rows)
        for (let i = 0; i < n; i++)
          light(out, f, (l * (i + 0.5)) / n - 0.5, v, (l * (i + 0.5)) / n + 0.5, v + 1.6, 0.03, [1, 1], ((i * 7 + v) * 0.137) % 1, {
            sashes: 2,
            transom: 0.7,
          })
  }
  yard(g, N[0], -0.2, BACK, [])
  yard(N[0], N[1], -0.2, BACK, [])
  yard(N[1], N[2], -0.2, BACK, [1, 5.6, 9, 12.4])
  yard(N[2], N[3], -0.2, BACK, [])
  yard(N[3], d, 4.9, BACK, [5.8, 9, 12.4])
  m.face(
    [c, f, g, ...N].map(q => at(q, BACK)),
    FLAT,
  )
  const low = HOUSES['94693070'].foot,
    turn = low.reduce((s, p, i) => s + p[0] * low[(i + 1) % low.length][1] - p[1] * low[(i + 1) % low.length][0], 0) > 0
  const ring = turn ? low : [...low].reverse()
  ring.forEach((p, i) => yard(p, ring[(i + 1) % ring.length], -0.2, 5.25, [1]))
  m.face(
    ring.map(p => at(p, 5.12)),
    FLAT,
  )
  if (!fine) return
  // under the slopes the sun is shut out
  m.face([at(west(0.8), 14.2), at(west(4), 18.2), at(east(4), 18.2), at(east(0.8), 14.2)], RENDER)
  // verge of dark tiles on the left flank, gutter over the pipe
  const v0 = west(0.72),
    v1 = west(RIDGE)
  m.face([[v1[0] - 0.05, v1[1], HIGH], [v0[0] - 0.05, v0[1], slope(0.72) - 0.05], [v0[0] - 0.05, v0[1], slope(0.72) + 0.17], [v1[0] - 0.05, v1[1], HIGH + 0.22]], { mat: 'paint', tint: '#4f4540' }) // prettier-ignore
  m.face([[v0[0] - 0.05, v0[1], slope(0.72) + 0.17], [v0[0] + 0.12, v0[1], slope(0.72) + 0.17], [v1[0] + 0.12, v1[1], HIGH + 0.22], [v1[0] - 0.05, v1[1], HIGH + 0.22]]) // prettier-ignore
  box(m, [-0.06, 0.45, 13.34], 0.14, 0.62, 0.13, 0, LEAD, true)
  // chimney, dormers and roof window between the gables
  const house = new Part(),
    h = house.m
  box(h, [-0.21, 3.7, 17.6], 0.44, 1.1, 1.3, 0, { mat: 'paint', tint: '#8d9294' })
  box(h, [-0.21, 3.7, 18.9], 0.42, 1.08, 0.95, 0, { mat: 'concrete', tint: '#a39786' }, true)
  lathe(
    h,
    [-0.13, 3.3, 19.8],
    [
      [0.05, 0],
      [0.05, 0.3],
      [0.001, 0.31],
    ],
    6,
    { mat: 'metal', tint: '#59595a' },
  )
  box(h, [5.4, 3.7, 17.4], 0.42, 0.7, 1.85, 0, { mat: 'metal', tint: '#6d4a40' }, true)
  box(h, [5.33, 3.7, 19.25], 0.62, 0.8, 0.04, 0, LEAD, true)
  for (const [x0, x1] of [
    [-0.06, 1.55],
    [4.19, 5.49],
  ]) {
    box(h, [(x0 + x1) / 2, 2.7, 16.1], x1 - x0 - 0.06, 1.8, 1.4, 0, { mat: 'metal', tint: '#6f7579' })
    box(h, [(x0 + x1) / 2, 2.62, 17.3], x1 - x0 + 0.06, 1.9, 0.32, 0, { mat: 'roof-slate', tint: '#5c666c' }, true)
    const u0 = x0 + 0.24, u1 = x1 - 0.2 // prettier-ignore
    F.block(h, u0 - 0.08, 16.17, u1 + 0.08, 17.3, -1.81, -1.76, WHITE)
    light(house, F, u0, 16.25, u1, 17.22, -1.755, [1, 1], 0.4 + x0 * 0.1, { sashes: 2, fw: 0.07 })
  }
  // Velux in the slope, tilted like it
  const n = 1 / Math.hypot(1, 1.56),
    q = (u: number, d: number): V3 => [u, d - 1.56 * n * 0.07, slope(d) + n * 0.07]
  m.face([q(6.45, 2.55), q(6.95, 2.55), q(6.95, 2.95), q(6.45, 2.95)], { mat: 'paint', tint: '#9aa3a8' })
  // white lantern and glass roof on the flat part, as the aerial picture shows them
  box(m, [7.5, 11.35, HIGH], 2.4, 2.4, 0.55, 0, { mat: 'paint', tint: '#d6d8d6' }, true)
  box(m, [8.4, 8.75, HIGH], 3.0, 2.5, 0.3, 0, { mat: 'paint', tint: '#c9ccca' }, true)
  for (const [x, y] of [[7.15, 7.7], [7.9, 7.7], [8.65, 7.7], [9.4, 7.7], [7.15, 8.9], [7.9, 8.9], [8.65, 8.9], [9.4, 8.9]]) m.face([[x - 0.2, y - 0.1, HIGH + 0.31], [x + 0.45, y - 0.1, HIGH + 0.31], [x + 0.45, y + 0.95, HIGH + 0.31], [x - 0.2, y + 0.95, HIGH + 0.31]], { mat: 'metal', tint: '#6f8089' }) // prettier-ignore
  out.put(house, [L, 0, 0], TURN)
}

export function build(fine: boolean): Part {
  const out = new Part()
  left(out, fine)
  out.put(right(fine), [L, 0, 0], TURN)
  roofs(out, fine)
  if (!fine) {
    // far away: the strips of windows, the oriel, the awnings and the dark shops
    const m = out.m
    for (const u of [1.08, 1.86, 2.6, 5.84, 6.63, 7.4]) light(out, F, u - 0.26, 8.62, u + 0.26, 10.9, 0.03, [1, 1], 0.4, { transom: 0.7 })
    for (const u of [1.46, 2.28, 6.18, 7.0]) light(out, F, u - 0.31, 12.64, u + 0.31, 14.34, 0.03, [1, 1], 0.4, { transom: 0.6, arch: 0.3 })
    for (const u of [3.76, 4.7]) light(out, F, u - 0.33, 12.9, u + 0.33, 14.4, 0.03, [1, 1], 0.4)
    light(out, F, 3.82, 16.26, 4.8, 17.95, 0.03, [1, 1], 0.4, { arch: 0.4 })
    const o: V2[] = [[-1.05, 0], [-0.76, 0.22], [-0.17, 0.47], [0.17, 0.47], [0.76, 0.22], [1.05, 0]] // prettier-ignore
    for (let i = 0; i + 1 < o.length; i++) {
      const [a, b] = [o[i], o[i + 1]]
      m.face([F.at(AX + a[0], 7.3, a[1]), F.at(AX + b[0], 7.3, b[1]), F.at(AX + b[0], 12.8, b[1]), F.at(AX + a[0], 12.8, a[1])], CARVED)
      m.face([F.at(AX + b[0], 7.3, b[1]), F.at(AX + a[0], 7.3, a[1]), F.at(AX, 6.9, 0.05)], SHADY)
    }
    for (const s of [-1, 1]) F.panel(m, AX + s * 0.46 - 0.26, 8.7, AX + s * 0.46 + 0.26, 10.9, 0.48, { mat: 'paint', tint: '#4b5156' })
    F.block(m, 0.41, 11.2, 7.98, 11.5, 0, 0.2, CARVED)
    F.block(m, 0.41, 8.42, 7.98, 8.6, 0, 0.12, CARVED)
    for (const [f, a, b, t] of [
      [out, 0.55, 8.1, '#e0cd6e'],
      [null, 0.05, 5.35, '#dcb970'],
    ] as const) {
      const w = f ?? new Part()
      w.m.face([F.at(a, 2.8, 1.5), F.at(b, 2.8, 1.5), F.at(b, 3.5, 0.2), F.at(a, 3.5, 0.2)], { mat: 'plaster', tint: t })
      F.panel(w.m, a, 2.6, b, 2.8, 1.5, { mat: 'paint', tint: f ? '#94999b' : '#b3713d' })
      F.panel(w.m, a, 0, b, 3.42, -0.3, { mat: 'paint', tint: '#38332e' })
      if (!f) out.put(w, [L, 0, 0], TURN)
    }
    for (const [a, b] of [
      [0, 0.6],
      [7.79, L],
    ])
      box(m, [(a + b) / 2, 0.42, -0.25], b - a, 0.84, 3.7, 0, SLAB)
    box(out.hit, [L / 2, 0.45, -0.25], L, 0.9, 3.7, 0, 'plain')
  }
  return out
}

export default landmark({
  title: 'Rothenburg 53/54',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Rothenburg53-54_Geschaeftshaus_A_IMG_0406a.jpg',
    'https://commons.wikimedia.org/wiki/File:Rothenburg53-54_Gesch%C3%A4ftshaus_B_IMG_0440.jpg',
    'https://commons.wikimedia.org/wiki/File:Rothenburg-51-1-Mitte-Munster.jpg',
    'Geobasis NRW: building models, terrain and aerial pictures',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
