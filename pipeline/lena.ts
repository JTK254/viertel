// Lena. Takes the sporty young woman of the Rocketbox library and dresses her for a run: slim tights instead of cargo trousers, real
// running shoes instead of slippers that end under the hem, a ponytail that can swing, a friendlier face.
// Centimetres as in figure.ts: y up, she faces +z, her left is +x. Everything is made for the left side and mirrored.
import * as THREE from 'three'
import { at, bell, bind, clamp, cut, jointOf, mix, nearest, rest, ss, tidy, type Figure, type Part, type V3 } from './figure.ts'

/** Smooth curve through rows of [where, value, value …]; `where` rises or falls. */
export function curve(rows: number[][]): (x: number) => number[] {
  const R = rows[0][0] < rows[1][0] ? rows : [...rows].reverse(),
    n = R.length,
    W = R[0].length - 1,
    slope = R.map((r, i) =>
      Array.from({ length: W }, (_, k) => {
        if (!i || i === n - 1) {
          const [a, b] = i ? [R[n - 2], r] : [r, R[1]]
          return (b[k + 1] - a[k + 1]) / (b[0] - a[0])
        }
        // the gentler of the two sides, none at a peak: the curve never swings beyond its points
        const p = (r[k + 1] - R[i - 1][k + 1]) / (r[0] - R[i - 1][0]),
          q = (R[i + 1][k + 1] - r[k + 1]) / (R[i + 1][0] - r[0])
        return p * q <= 0 ? 0 : (2 * p * q) / (p + q)
      }),
    )
  return x => {
    if (x <= R[0][0]) return R[0].slice(1)
    if (x >= R[n - 1][0]) return R[n - 1].slice(1)
    let i = 0
    while (x > R[i + 1][0]) i++
    const h = R[i + 1][0] - R[i][0],
      t = (x - R[i][0]) / h,
      a = (1 + 2 * t) * (1 - t) ** 2,
      b = t * (1 - t) ** 2 * h,
      c = t * t * (3 - 2 * t),
      d = t * t * (t - 1) * h
    return Array.from({ length: W }, (_, k) => a * R[i][k + 1] + b * slope[i][k] + c * R[i + 1][k + 1] + d * slope[i + 1][k])
  }
}

// ---- legs -----------------------------------------------------------------------------------------------------------------------------
/** The left leg from the hip to the sole: outer, inner, front and back edge at each height. Upper thigh 56 cm around, knee 36, calf 36,
 *  ankle 21: somebody who runs a lot. */
const LEG = curve([
  [103, 9, 5, 2, -6],
  [100, 11.6, 4, 4.5, -8.8],
  [97, 14, 2.6, 6.8, -11.6],
  [94, 15.7, 1.4, 8.2, -13.3],
  [90, 16.7, 0.7, 9.0, -13.9],
  [86, 16.8, 0.45, 9.1, -13.2],
  [82, 16.6, 0.35, 9.0, -11.9],
  [78, 16.35, 0.7, 8.8, -10.9],
  [74, 16.15, 1.25, 8.5, -10.3],
  [70, 15.95, 1.85, 8.0, -9.8],
  [66, 15.75, 2.5, 7.4, -9.5],
  [62, 15.55, 3.2, 6.7, -9.2],
  [58, 15.3, 3.95, 5.8, -8.9],
  [54, 15.2, 4.65, 4.6, -8.6],
  [50, 15.35, 5.05, 3.4, -8.5],
  [46, 15.45, 5.3, 2.2, -8.9],
  [42, 15.8, 5.4, 1.35, -10.1],
  [38, 16.15, 5.5, 0.7, -11.1],
  [34, 16.2, 5.8, 0.1, -11.45],
  [30, 15.9, 6.4, -0.45, -11.1],
  [26, 15.45, 7.2, -1.05, -10.4],
  [22, 15.1, 8.0, -1.65, -9.8],
  [18, 14.95, 8.6, -2.2, -9.6],
  [14, 14.95, 8.85, -2.5, -9.65],
  [10, 15.2, 8.7, -2.2, -9.9],
  [6, 15.1, 8.8, -1.4, -10.0],
  [3, 14.9, 9.0, -0.8, -9.8],
])
/** What makes a tube a leg: height, direction (degrees; 0 front, 90 outside, 180 back, 270 inside), size, reach up and around. */
const MUSCLES: [number, number, number, number, number][] = [
  [58, 322, 0.6, 5, 32], // above the knee, inside
  [65, 48, 0.4, 9, 34], // outer thigh
  [72, 5, 0.3, 11, 28], // front of the thigh
  [70, 178, 0.25, 11, 40], // back of the thigh
  [50.4, 0, 0.5, 2.7, 26], // kneecap
  [50, 52, -0.3, 3.2, 20],
  [50, 308, -0.3, 3.2, 20],
  [44, 0, 0.25, 2.2, 16],
  [49.5, 180, -0.35, 3.4, 30], // hollow of the knee, a tendon on either side
  [52, 146, 0.25, 4.5, 16],
  [52, 214, 0.25, 4.5, 16],
  [34, 216, 0.75, 6, 34], // calf: the inner half is larger and lower
  [37, 142, 0.5, 5.5, 32],
  [34, 180, -0.2, 6, 14],
  [30, 335, -0.15, 8, 18], // edge of the shin
  [15, 180, 0.3, 5, 18], // tendon above the heel
  [14, 140, -0.3, 4, 18],
  [14, 220, -0.3, 4, 18],
  [10.8, 272, 0.4, 1.6, 22], // ankle bones
  [9.6, 88, 0.4, 1.6, 22],
]
/** The trunk between the legs: half its width, front, back. It ends as a bowl. */
const TRUNK = curve([
  [103, 11.4, 6.9, -9.6],
  [101, 11.8, 7.1, -10.1],
  [97.5, 13.7, 7.6, -12.3],
  [94, 15.2, 8.3, -13.5],
  [90, 14.8, 8.5, -13.5],
  [86.5, 11, 7.4, -11.4],
  [83.8, 6.5, 4.6, -7.4],
  [81.6, 0.6, -0.9, -1.6],
])
/** Roughly how far a point is outside an oval cut that is a bit squarer than an ellipse. */
const oval = (dx: number, dz: number, a: number, f: number, b: number, n: number) => {
  const c = dz > 0 ? f : b,
    r = (Math.abs(dx / a) ** n + Math.abs(dz / c) ** n) ** (1 / n)
  return (r - 1) * Math.min(a, c)
}
const around = (a: number) => (((a % 360) + 540) % 360) - 180
function hips(x: number, y: number, z: number): number {
  const [out, inn, f, b] = LEG(y),
    cx = (out + inn) / 2,
    cz = mix(-1.2, -4.6, ss(80, 30, y)),
    th = (Math.atan2(x - cx, z - cz) * 180) / Math.PI
  let d = oval(x - cx, z - cz, (out - inn) / 2, f - cz, cz - b, 2.12)
  for (const [my, mt, size, up, round] of MUSCLES) d -= size * bell((y - my) / up) * bell(around(th - mt) / round)
  if (y < 81.6) return d
  const [w, tf, tb] = TRUNK(y),
    t = oval(x, z + 1.5, w, tf + 1.5, -1.5 - tb, 2.25),
    // cloth spans the hollow between the legs instead of following it
    k = mix(2.6, 4.6, ss(82, 85, y) * ss(93, 89, y) * ss(-3, 3, z) * ss(6, 2.5, Math.abs(x))),
    h = clamp(0.5 + (0.5 * (t - d)) / k)
  return mix(t, d, h) - k * h * (1 - h)
}
const normalAt = (x: number, y: number, z: number): V3 => {
  const e = 0.05,
    n = new THREE.Vector3(
      hips(x + e, y, z) - hips(x - e, y, z),
      hips(x, y + e, z) - hips(x, y - e, z),
      hips(x, y, z + e) - hips(x, y, z - e),
    ).normalize()
  return [n.x, n.y, n.z]
}
/** From a point inside outwards until the skin. */
function reach(at: (t: number) => number, far: number) {
  let a = 0,
    b = far
  if (at(far) < 0) return far
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2
    if (at(m) < 0) a = m
    else b = m
  }
  return a
}
export const HEM = 14.6
/** Where each new piece lies in the body texture: left, bottom, right, top. Both legs share one picture, both shoes another. */
export const SHEET = {
  leg: [0.006, 0.006, 0.322, 0.472],
  shoe: [0.688, 0.006, 0.994, 0.472],
  collar: [0.19, 0.75, 0.33, 0.985],
} as const

type Build = { pos: V3[]; nor: V3[]; uv: [number, number][]; w: [string, number][][]; tri: number[] }
/** Adds a piece made for the left side to the figure, and its mirror image. */
function both(f: Figure, b: Build, part: Part = 'body') {
  for (const s of [1, -1]) {
    const at = f.pos.length / 3
    b.pos.forEach((p, i) => {
      f.pos.push(p[0] * s, p[1], p[2])
      f.nor.push(b.nor[i][0] * s, b.nor[i][1], b.nor[i][2])
      f.uv.push(...b.uv[i])
      bind(f, s > 0 ? b.w[i] : b.w[i].map(([n, v]) => [n.replace(/^([LR])_/, (_, c) => (c === 'L' ? 'R_' : 'L_')), v]))
    })
    for (let k = 0; k < b.tri.length; k += 3)
      f.tri[part].push(at + b.tri[k], at + b.tri[k + (s > 0 ? 1 : 2)], at + b.tri[k + (s > 0 ? 2 : 1)])
  }
}
/** How the hip, the knee and the ankle share the skin of a left leg, much as in the original trousers. */
function legWeights(x: number, y: number, z: number): [string, number][] {
  const thigh = curve([
      [100, 0],
      [96, 0.12],
      [92.5, 0.3],
      [89, 0.56],
      [85, 0.76],
      [81, 0.88],
      [75, 0.96],
      [70, 1],
    ])(y - 0.12 * (z + 2))[0],
    // in the middle both thighs pull at the skin
    mid = 0.5 * ss(2.6, 0, x) * ss(78, 81.5, y),
    centre = mix(thigh, Math.min(thigh, 0.5), ss(3.4, 0, x) * ss(78, 81.5, y)),
    calf = ss(57.5, 42.5, y + 0.1 * (z + 2)),
    foot = ss(15.5, 6.5, y - 0.2 * (z + 6))
  return [
    ['Pelvis', 1 - centre],
    ['L_Thigh', centre * (1 - mid) * (1 - calf)],
    ['R_Thigh', centre * mid],
    ['L_Calf', calf * (1 - foot)],
    ['L_Foot', calf * foot],
  ]
}
const ROUND = 32,
  /** Corners of a ring that lie at the front and the back of the body's middle. */ FRONT = 6,
  BACK = 26
/** Tights from under the shirt down to the ankle, then skin and a sock that ends inside the shoe. */
/** The ankle narrows where it goes into the shoe, and the heel fills the back of it. */
const inShoe = ([x, y, z]: V3): V3 => {
  const c = Math.cos(SHOE.turn),
    s = Math.sin(SHOE.turn),
    k = 0.24 * ss(11.5, 7, y) * ((x - SHOE.heel[0]) * c - (z - SHOE.heel[1]) * s),
    back = 1.2 * ss(11.5, 6.5, y) * ss(5.5, 2.4, along([x, y, z]))
  return [x - k * c - back * s, y, z + k * s - back * c]
}
export function legs(f: Figure) {
  const ys = [
      102,
      100,
      98,
      96,
      94,
      92,
      90,
      88,
      86,
      84.2,
      80.4,
      78.4,
      76,
      73.4,
      70.6,
      67.8,
      65,
      62.2,
      59.6,
      57.2,
      55,
      53.1,
      51.4,
      49.8,
      48.2,
      46.5,
      44.6,
      42.4,
      40,
      37.6,
      35.2,
      32.8,
      30.2,
      27.6,
      25,
      22.4,
      20,
      17.8,
      16,
      HEM + 0.15,
      HEM,
      13,
      11.4,
      9.8,
      8.2,
      6.6,
      5,
    ],
    split = 9, // the last ring above the crotch
    b: Build = { pos: [], nor: [], uv: [], w: [], tri: [] },
    [u0, v0, u1, v1] = SHEET.leg,
    mid = (y: number): [number, number] => [(LEG(y)[0] + LEG(y)[1]) / 2, mix(-1.5, -4.6, ss(80, 30, y))]
  const ring = (y: number, k: number): V3[] => {
    const [cx, cz] = mid(y),
      hem = y <= HEM ? 0.16 : 0, // the edge of the tights stands proud of the skin
      out = (deg: number, wall: boolean): V3 => {
        const a = (deg * Math.PI) / 180,
          s = Math.sin(a),
          c = Math.cos(a),
          far = wall && s < 0 ? -cx / s : 40,
          r = Math.min(far, reach(t => hips(cx + s * t, y, cz + c * t), 40) - hem)
        return inShoe([cx + s * r, y, cz + c * r])
      }
    let front = -48,
      back = 228
    if (k <= split) {
      // where the skin meets the plane between left and right
      const edge = (dir: number) => reach(t => hips(0, y, cz + dir * t), 30)
      front = (Math.atan2(-cx, edge(1)) * 180) / Math.PI
      back = 360 + (Math.atan2(-cx, -edge(-1)) * 180) / Math.PI
    }
    return Array.from({ length: ROUND + 1 }, (_, i) =>
      i <= FRONT
        ? out(mix(-90, front, i / FRONT), k <= split)
        : i >= BACK
          ? out(mix(back, 270, (i - BACK) / (ROUND - BACK)), k <= split)
          : out(mix(front, back, (i - FRONT) / (BACK - FRONT)), k <= split),
    )
  }
  const rings = ys.map(ring),
    id: number[][] = []
  // the seam between the legs: the lowest points of the body in its middle plane
  const top = rings[split],
    seam: V3[] = Array.from({ length: ROUND + 1 }, (_, i) => {
      if (i > FRONT && i < BACK) return top[i]
      if (i === FRONT || i === BACK) return top[i]
      const back = i > BACK ? 1 - (i - BACK) / (ROUND - BACK) : i / FRONT,
        half = top[i > BACK ? BACK : FRONT][2],
        z = mix(-1.4, half, back)
      let a = 78,
        c = 90
      for (let n = 0; n < 40; n++) {
        const m = (a + c) / 2
        if (hips(0, m, z) < 0) c = m
        else a = m
      }
      return [0, c, z]
    })
  let down = 0
  const along = rings.map((r, k) => (k ? (down += new THREE.Vector3(...r[16]).distanceTo(new THREE.Vector3(...rings[k - 1][16]))) : 0)),
    put = (p: V3, i: number, k: number) => {
      const n = normalAt(p[0] < 0.02 && k <= split ? 0 : p[0], p[1], p[2])
      if (p[0] < 0.02 && k <= split) n[0] = 0
      b.pos.push(p)
      b.nor.push(n)
      b.uv.push([mix(u0, u1, i / ROUND), mix(v1, v0, along[k] / down)])
      b.w.push(legWeights(p[0], p[1], p[2]))
      return b.pos.length - 1
    }
  rings.forEach((r, k) => {
    id.push(r.map((p, i) => (k < split && (i < FRONT || i > BACK) ? -1 : put(k === split ? seam[i] : p, i, k))))
  })
  for (let k = 0; k + 1 < rings.length; k++)
    for (let i = 0; i < ROUND; i++) {
      const q = [id[k][i], id[k + 1][i], id[k + 1][i + 1], id[k][i + 1]]
      if (q.some(v => v < 0)) continue
      b.tri.push(q[0], q[1], q[2], q[0], q[2], q[3])
    }
  both(f, b)
}

// ---- shoes ----------------------------------------------------------------------------------------------------------------------------
/** The left shoe stands with its heel here and points this way. */
export const SHOE = { heel: [10.9, -12.1], turn: (9 * Math.PI) / 180, long: 27 }
/** From heel (0) to toe (1): half width outside and inside; underside, top of the foam, top of the upper; how open the top is (1 around
 *  the ankle, 0 over the foot); how far the sides lean in at the top. */
export const LAST = curve([
  [0, 0, 0, 1.5, 4.2, 8.7, 1],
  [0.025, 2.1, 2.05, 0.95, 4.0, 8.9, 1],
  [0.07, 3.05, 2.95, 0.4, 3.75, 8.5, 1],
  [0.14, 3.6, 3.45, 0.05, 3.5, 7.7, 1],
  [0.24, 3.7, 3.4, 0, 3.25, 7.3, 1],
  [0.32, 3.65, 3.2, 0, 3.05, 7.9, 0.92],
  [0.385, 3.75, 3.1, 0, 2.9, 9.0, 0.35],
  [0.44, 3.9, 3.1, 0, 2.75, 8.85, 0],
  [0.52, 4.25, 3.35, 0, 2.6, 7.95, 0],
  [0.6, 4.65, 3.85, 0, 2.5, 7.1, 0],
  [0.68, 4.95, 4.35, 0.1, 2.5, 6.35, 0],
  [0.76, 4.9, 4.65, 0.35, 2.6, 5.8, 0],
  [0.84, 4.45, 4.65, 0.75, 2.85, 5.35, 0],
  [0.91, 3.6, 4.15, 1.25, 3.15, 4.95, 0],
  [0.96, 2.45, 3.2, 1.75, 3.45, 4.6, 0],
  [0.99, 1.2, 1.9, 2.15, 3.65, 4.3, 0],
  [1, 0, 0, 2.45, 3.75, 4.1, 0],
])
/** Half a cut through the shoe from under the middle to its top: across in parts of the half width, up, for a covered and an open shoe. */
type Cut = [across: number, base: 'under' | 'foam', up: number]
const CUT: { shut: Cut; open: Cut }[] = [
  { shut: [0, 'under', 0], open: [0, 'under', 0] },
  { shut: [0.5, 'under', 0], open: [0.5, 'under', 0] },
  { shut: [0.88, 'under', 0.02], open: [0.88, 'under', 0.02] },
  { shut: [1.0, 'under', 0.2], open: [1.0, 'under', 0.2] },
  { shut: [1.045, 'under', 0.5], open: [1.045, 'under', 0.5] },
  { shut: [1.03, 'under', 0.8], open: [1.03, 'under', 0.8] },
  { shut: [1.0, 'foam', 0], open: [1.0, 'foam', 0] },
  { shut: [0.945, 'foam', 0.015], open: [0.945, 'foam', 0.015] },
  { shut: [0.955, 'foam', 0.12], open: [0.955, 'foam', 0.16] },
  { shut: [0.93, 'foam', 0.36], open: [0.94, 'foam', 0.42] },
  { shut: [0.82, 'foam', 0.62], open: [0.89, 'foam', 0.7] },
  { shut: [0.61, 'foam', 0.83], open: [0.9, 'foam', 0.9] },
  { shut: [0.36, 'foam', 0.95], open: [0.86, 'foam', 1] },
  { shut: [0.17, 'foam', 0.99], open: [0.76, 'foam', 0.95] },
  { shut: [0, 'foam', 1], open: [0.68, 'foam', 0.6] },
]
/** From shoe measures (along the shoe, across to the outside, up) to the figure. */
const shoeAt = (along: number, across: number, up: number): V3 => {
  const s = Math.sin(SHOE.turn),
    c = Math.cos(SHOE.turn)
  return [SHOE.heel[0] + along * s + across * c, up, SHOE.heel[1] + along * c - across * s]
}
export function shoes(f: Figure) {
  const rows = [
      0, 0.012, 0.03, 0.055, 0.085, 0.12, 0.16, 0.2, 0.245, 0.29, 0.325, 0.355, 0.385, 0.415, 0.45, 0.49, 0.53, 0.575, 0.62, 0.665, 0.71,
      0.755, 0.8, 0.845, 0.885, 0.92, 0.95, 0.973, 0.989, 1,
    ],
    H = CUT.length - 1,
    b: Build = { pos: [], nor: [], uv: [], w: [], tri: [] },
    [u0, v0, u1, v1] = SHEET.shoe,
    // the cut at t, all the way round: from the top down the inside of the foot, under the sole and up again
    at = (t: number, j: number): V3 => {
      const [out, inn, under, foam, top, open] = LAST(t),
        side = j > H ? 1 : -1,
        q = CUT[Math.abs(j - H)],
        one = (a: Cut) => [a[0] * (side > 0 ? out : inn), a[1] === 'under' ? mix(under, foam, a[2]) : mix(foam, top, a[2])],
        [x0, y0] = one(q.shut),
        [x1, y1] = one(q.open),
        y = mix(y0, y1, open)
      // at the top the back leans against the heel
      return shoeAt(t * SHOE.long + ss(4.4, 8.6, y) * ss(0.2, 0, t), side * mix(x0, x1, open), y)
    },
    J = 2 * H,
    grid = rows.map(t => Array.from({ length: J + 1 }, (_, j) => at(t, j))),
    v = (p: V3) => new THREE.Vector3(...p)
  // how far around and along: the picture is laid out by real lengths
  let around = 0
  const mid = grid[17],
    us = mid.map((p, j) => (j ? (around += v(p).distanceTo(v(mid[j - 1]))) : 0))
  rows.forEach((t, r) => {
    for (let j = 0; j <= J; j++) {
      const p = grid[r][j],
        a = v(grid[Math.max(0, r - 1)][j]),
        c = v(grid[Math.min(rows.length - 1, r + 1)][j]),
        d = v(grid[r][Math.max(0, j - 1)]),
        e = v(grid[r][Math.min(J, j + 1)]),
        n = e.sub(d).cross(c.sub(a)).normalize(),
        toe = ss(-2.4, 2.2, along(p) - 18.9)
      if (r === 0) n.set(-Math.sin(SHOE.turn), 0.1, -Math.cos(SHOE.turn))
      if (r === rows.length - 1) n.set(Math.sin(SHOE.turn), 0.25, Math.cos(SHOE.turn))
      n.normalize()
      b.pos.push(p)
      b.nor.push([n.x, n.y, n.z])
      b.uv.push([mix(u0, u1, us[j] / around), mix(v0, v1, t)])
      b.w.push([
        ['L_Foot', 1 - toe],
        ['L_Toe0', toe],
      ])
    }
  })
  for (let r = 0; r + 1 < rows.length; r++)
    for (let j = 0; j < J; j++) {
      const q = [r * (J + 1) + j, r * (J + 1) + j + 1, (r + 1) * (J + 1) + j + 1, (r + 1) * (J + 1) + j]
      b.tri.push(q[0], q[1], q[2], q[0], q[2], q[3])
    }
  // a dark lining from side to side, or one would see the ground between ankle and shoe
  const wide = rows.filter(t => LAST(t)[5] > 0.02).length,
    inside = b.pos.length
  for (let r = 0; r <= wide; r++)
    for (const j of [0, J]) {
      b.pos.push(grid[r][j])
      b.nor.push([0, 1, 0])
      b.uv.push([mix(u0, u1, 0.004), mix(v0, v1, rows[r])])
      b.w.push([['L_Foot', 1]])
    }
  for (let r = inside; r < inside + wide * 2; r += 2) b.tri.push(r, r + 2, r + 1, r + 1, r + 2, r + 3)
  both(f, b)
}
/** How far a point is from the heel of the left shoe, along the shoe. */
export const along = (p: V3) => (p[0] - SHOE.heel[0]) * Math.sin(SHOE.turn) + (p[2] - SHOE.heel[1]) * Math.cos(SHOE.turn)

// ---- the rest -------------------------------------------------------------------------------------------------------------------------
/** Finds connected pieces; the answer tells for a triangle where the middle of its piece lies in the picture. */
function islands(f: Figure, part: Part): (k: number) => [number, number] {
  const T = f.tri[part],
    up = new Map<string, string>(),
    key = (i: number) => [...f.pos.slice(i * 3, i * 3 + 3), ...f.uv.slice(i * 2, i * 2 + 2)].map(v => v.toFixed(3)).join(),
    root = (k: string): string => {
      while (up.get(k) !== k) k = up.get(k)!
      return k
    },
    sums = new Map<string, number[]>()
  for (const i of T) up.set(key(i), key(i))
  for (let k = 0; k < T.length; k += 3) for (const c of [1, 2]) up.set(root(key(T[k + c])), root(key(T[k])))
  for (const i of T) {
    const r = root(key(i)),
      m = sums.get(r) ?? [0, 0, 0]
    sums.set(r, [m[0] + f.uv[i * 2], m[1] + f.uv[i * 2 + 1], m[2] + 1])
  }
  const all = Array.from({ length: T.length / 3 }, (_, k): [number, number] => {
    const [u, v, n] = sums.get(root(key(T[k * 3])))!
    return [u / n, v / n]
  })
  return k => all[k / 3]
}
/** Removes whole pieces, chosen by their middle in the picture. */
function loose(f: Figure, part: Part, gone: (u: number, v: number) => boolean) {
  const p = islands(f, part)
  f.tri[part] = f.tri[part].filter((_, k) => !gone(...p(k - (k % 3))))
}
// ---- top ------------------------------------------------------------------------------------------------------------------------------
const spot = (p: THREE.Vector3) => `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`
/** Splits every edge longer than `long` and lifts the new point to where the surface would curve, so that shoulders are round. */
function refine(f: Figure, long: number) {
  const even = new Map<string, THREE.Vector3>(),
    n = (i: number) => new THREE.Vector3(...f.nor.slice(i * 3, i * 3 + 3)),
    made = new Map<string, number>(),
    between = (a: number, b: number) => {
      if (a > b) [a, b] = [b, a]
      const key = `${a},${b}`,
        old = made.get(key)
      if (old !== undefined) return old
      const p = at(f, a),
        q = at(f, b),
        m = p.clone().add(q).multiplyScalar(0.5),
        up = new THREE.Vector3()
      for (const o of [p, q]) {
        const e = even.get(spot(o))!
        up.addScaledVector(e, o.clone().sub(m).dot(e))
      }
      m.addScaledVector(up, 0.25)
      const nn = n(a).add(n(b)).normalize(),
        w = new Map<number, number>()
      for (const i of [a, b]) for (let c = 0; c < 4; c++) w.set(f.ji[i * 4 + c], (w.get(f.ji[i * 4 + c]) ?? 0) + f.jw[i * 4 + c])
      f.pos.push(m.x, m.y, m.z)
      f.nor.push(nn.x, nn.y, nn.z)
      f.uv.push((f.uv[a * 2] + f.uv[b * 2]) / 2, (f.uv[a * 2 + 1] + f.uv[b * 2 + 1]) / 2)
      bind(
        f,
        [...w].map(([j, v]) => [f.joints[j].name.slice(6), v]),
      )
      made.set(key, f.pos.length / 3 - 1)
      return f.pos.length / 3 - 1
    }
  for (let i = 0; i < f.pos.length / 3; i++) {
    const k = spot(at(f, i))
    even.set(k, (even.get(k) ?? new THREE.Vector3()).add(n(i)))
  }
  for (const e of even.values()) e.normalize()
  for (const part of ['body', 'head'] as const) {
    const out: number[] = [],
      T = f.tri[part]
    for (let k = 0; k < T.length; k += 3) {
      const t = [T[k], T[k + 1], T[k + 2]],
        cut = t.map((i, c) => at(f, i).distanceTo(at(f, t[(c + 1) % 3])) > long),
        m = cut.map((yes, c) => (yes ? between(t[c], t[(c + 1) % 3]) : -1)),
        count = cut.filter(Boolean).length
      if (count === 3) out.push(t[0], m[0], m[2], m[0], t[1], m[1], m[2], m[1], t[2], m[0], m[1], m[2])
      else if (count) {
        // turn the triangle so that the cut edges come first
        let r = 0
        while (!(cut[r] && (count === 1 || cut[(r + 1) % 3]))) r++
        const [A, B, C] = [t[r], t[(r + 1) % 3], t[(r + 2) % 3]],
          M = m[r]
        if (count === 1) out.push(A, M, C, M, B, C)
        else out.push(A, M, C, M, B, m[(r + 1) % 3], M, m[(r + 1) % 3], C)
      } else out.push(...t)
    }
    f.tri[part] = out
  }
}
/** The neckline from above: how far it is from the middle of the neck in front (0), over the shoulder (90) and behind (180). */
const NECK = curve([[0, 8.25], [12, 8.4], [24, 8.6], [36, 8.6], [50, 8.4], [65, 8.3], [80, 8.3], [95, 8.4], [110, 8.7], [125, 8.95], [140, 8.9], [160, 8.45], [172, 8.2], [180, 8.15]]) // prettier-ignore
/** Edges of the top, for the seams: around the neck and around the left arm. */
export type Rims = { neck: V3[]; arm: V3[]; old: V3[]; yoke: V3[] }
/** Closes the deep neckline of the library's shirt with a yoke: it starts on the cloth, lies over the old edge, ends higher up the neck and
 *  makes the straps wide. */
function yoke(f: Figure): Rims {
  const pieces = islands(f, 'body'),
    T = f.tri.body,
    first = f.pos.length / 3,
    pick = (is: (u: number, v: number) => boolean) => T.filter((_, k) => is(...pieces(k - (k % 3)))),
    shirt = pick((u, v) => u > 0.36 && u < 0.64 && v > 0.18 && (v < 0.45 || v > 0.7)),
    chest = (u: number, v: number) => u > 0.4 && u < 0.6 && v > 0.45 && v < 0.7,
    skin = [...f.tri.head, ...pick(chest)].filter((_, k, l) => at(f, l[k - (k % 3)]).y < 152 && at(f, l[k - (k % 3)]).y > 130),
    flesh = skin.map(i => at(f, i)),
    uses = new Map<string, [THREE.Vector3, THREE.Vector3, number]>(),
    open = new Map<string, THREE.Vector3>(),
    v = (q: THREE.Vector3): V3 => [q.x, q.y, q.z],
    way = (p: THREE.Vector3) => (Math.atan2(Math.max(0, p.x), p.z + 5) * 180) / Math.PI
  // where the cloth ends: edges that only one triangle has
  shirt.forEach((i, k) => {
    const e = [at(f, i), at(f, shirt[k - (k % 3) + ((k + 1) % 3)])],
      key = e.map(spot).sort().join('|')
    uses.set(key, [e[0], e[1], (uses.get(key)?.[2] ?? 0) + 1])
  })
  for (const [a, b, n] of uses.values()) if (n === 1) for (const p of [a, b]) if (p.x > -0.02) open.set(spot(p), p)
  const edge = [...open.values()].filter(p => p.y > 131 && p.x < 10.95).sort((a, b) => way(a) - way(b)),
    arm = [...open.values()].filter(p => p.y > 127 && p.x >= 10.95),
    // the skin below a point of the neckline
    skinAt = (deg: number) => {
      const a = (deg * Math.PI) / 180,
        r = NECK(deg)[0],
        ray = new THREE.Ray(new THREE.Vector3(Math.sin(a) * r, 160, Math.cos(a) * r - 5), new THREE.Vector3(0, -1, 0)),
        hit = new THREE.Vector3(),
        t = new THREE.Triangle(),
        best = { p: new THREE.Vector3(), n: new THREE.Vector3() }
      for (let k = 0; k < flesh.length; k += 3)
        if (ray.intersectTriangle(flesh[k], flesh[k + 1], flesh[k + 2], false, hit) && hit.y > best.p.y && hit.y < 147.4) {
          best.p.copy(hit)
          t.set(flesh[k], flesh[k + 1], flesh[k + 2]).getNormal(best.n)
        }
      if (!best.p.y) throw new Error(`no skin at ${deg} degrees`)
      return best
    },
    ways = Array.from({ length: 41 }, (_, i) => i * 4.5),
    old = ways.map(d => {
      const k = clamp(
          edge.findIndex(p => way(p) >= d),
          1,
          edge.length - 1,
        ),
        [a, b] = [edge[k - 1], edge[k]],
        p = a.clone().lerp(b, clamp((d - way(a)) / Math.max(1e-3, way(b) - way(a))))
      return d === 0 || d === 180 ? p.setX(0) : p
    }),
    N = ways.map(skinAt),
    even = (l: THREE.Vector3[]) => {
      const c = l.map(p => p.clone())
      l.forEach(
        (p, i) =>
          i &&
          i < l.length - 1 &&
          p
            .copy(c[i - 1])
            .add(c[i + 1])
            .addScaledVector(c[i], 2)
            .multiplyScalar(0.25),
      )
    }
  for (let r = 0; r < 4; r++) for (const l of [old, N.map(q => q.p), N.map(q => q.n)]) even(l)
  for (const q of N) q.n.normalize()
  for (const q of [N[0], N[40]]) q.n.setX(0).normalize()
  const rim = N.map(q => q.p.clone().addScaledVector(q.n, 0.38)),
    rows = [0, 0.06, 0.12, 0.2, 0.32, 0.46, 0.6, 0.74, 0.88, 1],
    R = rows.length + 2,
    [u0, v0, u1, v1] = SHEET.collar,
    long = ways.map(() => 0),
    b: Build = { pos: [], nor: [], uv: [], w: [], tri: [] }
  // the old hem gives way, so that the new cloth can lie flat over it
  const hem = old.map((p, i) => new THREE.Line3(p, old[Math.min(40, i + 1)])),
    was = f.pos.slice()
  for (const i of new Set(shirt)) {
    const q = at(f, i).setX(Math.abs(f.pos[i * 3])),
      d = Math.min(...hem.map(l => l.closestPointToPoint(q, true, new THREE.Vector3()).distanceTo(q)))
    for (let c = 0; c < 3; c++)
      f.pos[i * 3 + c] = was[i * 3 + c] - f.nor[i * 3 + c] * (f.pos[i * 3 + 2] < -6 ? 0.65 : 0.42) * ss(1.05, 0.35, d)
  }
  for (let i = 1; i < 41; i++) long[i] = long[i - 1] + rim[i].distanceTo(rim[i - 1]) + 0.2
  // the old hem is folded over, and the fold faces the neck: it does not tell which way the cloth lies
  const fold = (i: number) => {
      const [x, , z] = f.pos.slice(i * 3, i * 3 + 3)
      return -(f.nor[i * 3] * x + f.nor[i * 3 + 2] * (z + 5)) / Math.hypot(x, z + 5) > 0.3
    },
    outside = shirt.filter((_, k) => ![0, 1, 2].some(c => fold(shirt[k - (k % 3) + c])))
  const start = ways.map((_, i) => {
    const near = nearest(f, outside, old[i]),
      w = rim[i].clone().sub(old[i]),
      out = w.clone().addScaledVector(near.n, -w.dot(near.n)).normalize()
    return nearest(f, outside, old[i].clone().addScaledVector(out, -mix(1.1, 0.8, ss(9, 16, i) * ss(30, 24, i))))
  })
  // no kink in the light where the old cloth has one
  for (let r = 0; r < 2; r++) even(start.map(q => q.n))
  for (const q of start) q.n.normalize()
  const grid = ways.map((_, i) => {
    const from = start[i],
      p = from.p.clone()
    if (i === 0 || i === 40) {
      p.setX(0)
      from.n.setX(0).normalize()
    }
    const go = rim[i].clone().sub(p),
      a = go.clone().addScaledVector(from.n, -go.dot(from.n)),
      z = go.clone().addScaledVector(N[i].n, -go.dot(N[i].n)),
      r = rows.map(t =>
        p
          .clone()
          .multiplyScalar((1 + 2 * t) * (1 - t) ** 2)
          .addScaledVector(a, t * (1 - t) ** 2)
          .addScaledVector(rim[i], t * t * (3 - 2 * t))
          .addScaledVector(z, t * t * (t - 1))
          // it comes up out of the cloth, so that no gap opens between the two when she moves
          .addScaledVector(from.n, mix(-0.1, i > 11 && i < 27 ? 0.16 : 0.07, ss(0, 0.2, t)) * ss(1, 0.6, t)),
      )
    z.normalize()
    // the cloth has a thickness: it turns in and ends under the skin
    r.push(rim[i].clone().addScaledVector(N[i].n, -0.2).addScaledVector(z, 0.06), N[i].p.clone().addScaledVector(N[i].n, -0.25).addScaledVector(z, -0.1)) // prettier-ignore
    return { r, from, z, w: nearest(f, skin, N[i].p).w }
  })
  grid.forEach(({ r, from, z, w }, i) =>
    r.forEach((q, k) => {
      const l = grid[Math.max(0, i - 1)].r[k],
        m = grid[Math.min(40, i + 1)].r[k],
        o = r[Math.max(0, k - 1)],
        e = r[Math.min(rows.length - 1, k + 1)],
        n = m.clone().sub(l).cross(e.clone().sub(o))
      if (k < 3)
        n.normalize()
          .multiplyScalar(k * 0.25 * Math.sign(n.dot(from.n)))
          .add(from.n)
      else if (k >= rows.length) n.copy(N[i].n).addScaledVector(z, 1.2)
      else if (n.dot(from.n.clone().add(N[i].n)) < 0) n.negate()
      if (i === 0 || i === 40) n.setX(0)
      b.pos.push(v(q))
      b.nor.push(v(n.normalize()))
      b.uv.push([mix(u0, u1, k < rows.length ? rows[k] * 0.94 : 0.96 + 0.04 * (k - rows.length)), mix(v0, v1, long[i] / long[40])])
      const t = k < rows.length ? ss(0.1, 0.9, rows[k]) : 1
      b.w.push([...from.w.map(([j, x]): [string, number] => [j, x * (1 - t)]), ...w.map(([j, x]): [string, number] => [j, x * t])])
    }),
  )
  for (let i = 0; i < 40; i++)
    for (let k = 0; k + 1 < R; k++) {
      const q = [i * R + k, i * R + k + 1, (i + 1) * R + k + 1, (i + 1) * R + k]
      b.tri.push(q[0], q[2], q[1], q[0], q[3], q[2])
    }
  // skin that lies well under the cloth is not needed, and what is left there keeps away from it
  const deep = (i: number) => {
      const p = at(f, i)
      p.x = Math.abs(p.x)
      if (p.y > 147) return -9
      const r = rim[Math.round(way(p) / 4.5)]
      return Math.hypot(p.x, p.z + 5) - Math.hypot(r.x, r.z + 5) - (p.y - r.y)
    },
    under = (l: number[], k: number) => [0, 1, 2].every(c => deep(l[k - (k % 3) + c]) > 1.1)
  f.tri.head = f.tri.head.filter((_, k, l) => !under(l, k))
  f.tri.body = T.filter((_, k) => !(chest(...pieces(k - (k % 3))) && under(T, k)))
  for (const [i, d] of [...new Set(skin)].map(i => [i, deep(i)]))
    for (let c = 0; c < 3; c++) f.pos[i * 3 + c] -= f.nor[i * 3 + c] * 0.45 * ss(-0.2, 0.4, d)
  // up the front of the arm, over the shoulder and down the back
  const turn = (p: THREE.Vector3) => (Math.atan2(p.z + 6, p.y - 137) + 2 * Math.PI) % (2 * Math.PI)
  arm.sort((a, b) => turn(a) - turn(b))
  // corners of the small pieces on the shoulder lie further in and do not belong to the edge
  const sleeve = arm.filter((p, i) => p.x > (arm.at(i - 1)!.x + arm[(i + 1) % arm.length].x) / 2 - 0.25)
  // cloth presses on the skin a little: the arm goes in under the edge instead of cutting through it, and on for a bit underneath
  const own = new Set(shirt),
    // edges of the skin that nothing continues, with the corner across
    bare = new Map<string, [number, number, number, number]>(),
    limb = (i: number) => !own.has(i) && i < first && at(f, i).y > 124 && Math.abs(at(f, i).x) > 9.8 && Math.abs(at(f, i).x) < 17
  T.forEach((i, k) => {
    const [j, o] = [1, 2].map(d => T[k - (k % 3) + ((k + d) % 3)])
    if (!limb(i) || !limb(j) || chest(...pieces(k - (k % 3)))) return
    const key = [spot(at(f, i)), spot(at(f, j))].sort().join('|')
    bare.set(key, [i, j, o, (bare.get(key)?.[3] ?? 0) + 1])
  })
  for (const i of new Set(f.tri.body)) {
    if (!limb(i)) continue
    // in the picture the shirt begins right next to the arm; its colour must not show on the skin
    const across = f.uv[i * 2] - 0.5
    if (f.uv[i * 2 + 1] > 0.508 && Math.abs(across) < 0.085) f.uv[i * 2] = 0.5 + 0.085 * Math.sign(across)
    const p = at(f, i)
    p.x = Math.abs(p.x)
    let d = 9
    sleeve.forEach((a, k) => {
      const l = new THREE.Line3(a, sleeve[(k + 1) % sleeve.length])
      d = Math.min(d, l.closestPointToPoint(p, true, new THREE.Vector3()).distanceTo(p))
    })
    const g = p.x < 11.6 && p.y > 138 ? 1 : ss(2.4, 0.5, d)
    for (let c = 0; c < 3; c++) f.pos[i * 3 + c] -= f.nor[i * 3 + c] * 0.5 * g
  }
  // which way the skin goes on from each corner of its edge
  const on = new Map<string, THREE.Vector3>(),
    ends = [...bare.values()].filter(e => e[3] === 1)
  for (const [i, j, o] of ends) {
    const [a, c, q] = [i, j, o].map(n => at(f, n)),
      e = c.clone().sub(a).normalize(),
      d = a.clone().sub(q)
    d.addScaledVector(e, -d.dot(e)).normalize()
    for (const p of [a, c]) on.set(spot(p), (on.get(spot(p)) ?? new THREE.Vector3()).add(d))
  }
  for (const [i, j] of ends) {
    const q = [i, j].map(n => {
      const p = at(f, n),
        d = on.get(spot(p))!.clone().normalize(),
        // the far end moves with the cloth above it, not with the arm: so it stays below, wherever the arm goes
        over = nearest(f, shirt, p.addScaledVector(d, 1.9))
      f.pos.push(...over.p.addScaledVector(over.n, -0.6).toArray())
      for (const [l, w] of [
        [f.nor, 3],
        [f.uv, 2],
      ] as const)
        l.push(...l.slice(n * w, n * w + w))
      bind(f, over.w)
      return f.pos.length / 3 - 1
    })
    f.tri.body.push(j, i, q[0], j, q[0], q[1])
  }
  // the edge of the armhole goes down to the skin, wherever that moves, so that nobody looks through between strap and shoulder
  const corner = new Map(shirt.map(i => [spot(new THREE.Vector3(...was.slice(i * 3, i * 3 + 3))), i])),
    ring = sleeve.map(p => corner.get(spot(p))!),
    bareArm = f.tri.body.filter((_, k, l) => [0, 1, 2].every(c => !own.has(l[k - (k % 3) + c]) && at(f, l[k - (k % 3) + c]).x > 7)),
    lip = b.pos.length
  ring.forEach((c, i) => {
    const p = at(f, c),
      n = new THREE.Vector3(...f.nor.slice(c * 3, c * 3 + 3)),
      { p: q, n: up, w } = nearest(f, bareArm, p.clone().setX(p.x + 0.2)),
      // along the arm, away from the cloth
      face = new THREE.Vector3(1, 0, 0).addScaledVector(up, -up.x).normalize(),
      uv: [number, number] = [mix(u0, u1, 0.993), mix(v0, v1, 0.1 + (0.8 * i) / ring.length)]
    b.pos.push(v(p), v(q.addScaledVector(up, -0.5)))
    b.nor.push(v(face.clone().addScaledVector(n, 0.4).normalize()), v(face))
    b.uv.push(uv, uv)
    b.w.push(
      [0, 1, 2, 3].map((k): [string, number] => [f.joints[f.ji[c * 4 + k]].name.slice(6), f.jw[c * 4 + k]]),
      w,
    )
  })
  ring.forEach((_, i) => {
    const q = [0, 1].flatMap(k => [lip + ((i + k) % ring.length) * 2, lip + ((i + k) % ring.length) * 2 + 1]),
      out =
        new THREE.Triangle(
          ...([q[0], q[1], q[2]].map(k => new THREE.Vector3(...b.pos[k])) as [THREE.Vector3, THREE.Vector3, THREE.Vector3]),
        )
          .getNormal(new THREE.Vector3())
          .dot(new THREE.Vector3(...b.nor[q[1]])) > 0
    b.tri.push(...(out ? [q[0], q[1], q[2], q[2], q[1], q[3]] : [q[0], q[2], q[1], q[2], q[3], q[1]]))
  })
  both(f, b)
  return { neck: rim.map(v), old: old.map(v), yoke: grid.map(g => v(g.r[1])), arm: sleeve.map(v) }
}
/** Closes the hole at the back of the head where the library plugs its own ponytail in. */
function plug(f: Figure) {
  const T = f.tri.head,
    uses = new Map<string, [number, number, number]>()
  for (let k = 0; k < T.length; k++) {
    const a = T[k],
      b = T[k - (k % 3) + ((k + 1) % 3)],
      key = [spot(at(f, a)), spot(at(f, b))].sort().join('|')
    uses.set(key, [a, b, (uses.get(key)?.[2] ?? 0) + 1])
  }
  const ring = [...uses.values()].filter(
      e => e[2] === 1 && [e[0], e[1]].every(i => at(f, i).y > 150 && at(f, i).z < -9 && Math.abs(at(f, i).x) < 4),
    ),
    mid = new THREE.Vector3(),
    out = new THREE.Vector3(0, -0.5, -1).normalize()
  for (const [a, b] of ring) mid.add(at(f, a)).add(at(f, b))
  mid.divideScalar(ring.length * 2)
  // the neck pulls at the rim, and the lid has to go along with that
  const pull = (i: number) => [0, 1, 2, 3].map((c): [string, number] => [f.joints[f.ji[i * 4 + c]].name.slice(6), f.jw[i * 4 + c]]),
    put = (p: THREE.Vector3, n: THREE.Vector3, w: [string, number][]) => {
      f.pos.push(p.x, p.y, p.z)
      f.nor.push(n.x, n.y, n.z)
      f.uv.push(0.09 + p.x * 0.015, 0.69 + (p.y - 154.3) * 0.017)
      bind(f, w)
      return f.pos.length / 3 - 1
    },
    m = put(mid.clone().addScaledVector(out, 0.1), out, ring.flatMap(e => pull(e[0]))) // prettier-ignore
  for (const [a, b] of ring) {
    const n = (i: number) => new THREE.Vector3(...f.nor.slice(i * 3, i * 3 + 3)).lerp(out, 0.15).normalize()
    T.push(put(at(f, b), n(b), pull(b)), put(at(f, a), n(a), pull(a)), m)
  }
}

// ---- hair -----------------------------------------------------------------------------------------------------------------------------
/** Where the hair is gathered. */
export const ROOT: V3 = [0, 160.6, -14.6]
/** The ponytail's middle line, from the elastic at the back of the head to the tip, with its half width. */
const TAIL = curve([
  [0, ROOT[1], ROOT[2], 1.5],
  [0.05, 161.1, -16.6, 1.32],
  [0.1, 161.0, -18.2, 1.42],
  [0.2, 159.4, -21.0, 2.05],
  [0.32, 155.9, -23.2, 2.65],
  [0.46, 151.1, -24.2, 2.75],
  [0.6, 146.2, -24.2, 2.5],
  [0.74, 141.6, -23.6, 2.05],
  [0.88, 137.4, -22.7, 1.35],
  [1, 134.2, -21.9, 0.25],
])
/** Joints of the ponytail along that line; the first one sits at the elastic. */
const LINKS = [0.09, 0.32, 0.56, 0.78]
export const HAIR = { tail: [0.72, 0.012, 0.992, 0.284], band: [0.61, 0.012, 0.69, 0.06], strand: [0.262, 0.01, 0.99, 0.99] } as const
/** Loose locks lie side by side in their picture, from and to in parts of its width. The first ones are thick, the others a few hairs only. */
export const LANES = [[0, 0.24], [0.25, 0.49], [0.5, 0.74], [0.75, 0.87], [0.88, 1]] as const // prettier-ignore
export const THICK = 3
function tail(f: Figure) {
  const all = rest(f),
    head = jointOf(f, 'Head'),
    first = f.joints.length
  LINKS.forEach((l, k) => {
    const [y, z] = TAIL(l),
      own = new THREE.Matrix4().makeTranslation(0, y, z),
      up = k ? first + k - 1 : head
    const local = own.clone().premultiply(all[up].clone().invert()),
      j = { name: `Bip01_Tail${k}`, parent: up, t: new THREE.Vector3(), q: new THREE.Quaternion() }
    local.decompose(j.t, j.q, new THREE.Vector3())
    f.joints.push(j)
    all.push(own)
  })
  const bend = (l: number): [string, number][] => {
      if (l < LINKS[0]) return [['Head', ss(LINKS[0], LINKS[0] - 0.05, l)], ['Tail0', 1 - ss(LINKS[0], LINKS[0] - 0.05, l)]] // prettier-ignore
      // from the middle of one link to the middle of the next: a bow, no corners
      const mid = LINKS.map((a, i) => (a + (LINKS[i + 1] ?? 1)) / 2)
      let k = 0
      while (k + 1 < mid.length && l > mid[k + 1]) k++
      const next = k + 1 < mid.length ? ss(mid[k], mid[k + 1], l) : 0
      return next > 0 ? [[`Tail${k}`, 1 - next], [`Tail${k + 1}`, next]] : [[`Tail${k}`, 1]] // prettier-ignore
    },
    add = (p: V3, n: V3, uv: [number, number], w: [string, number][]) => {
      f.pos.push(...p)
      f.nor.push(...n)
      f.uv.push(...uv)
      bind(f, w)
      return f.pos.length / 3 - 1
    },
    // a frame that runs down the line: `back` points away from the head, sideways is x
    frame = (l: number) => {
      const [y0, z0] = TAIL(Math.max(0, l - 0.01)),
        [y1, z1] = TAIL(Math.min(1, l + 0.01)),
        d = Math.hypot(y1 - y0, z1 - z0)
      return { y: TAIL(l)[0], z: TAIL(l)[1], r: TAIL(l)[2], by: (z1 - z0) / d, bz: -(y1 - y0) / d }
    },
    round = (l: number, a: number, grow = 1): [V3, V3] => {
      const F = frame(l),
        // locks: the bundle is not a sausage
        r = F.r * grow * (1 + 0.1 * ss(0.12, 0.35, l) * (Math.sin(3 * a + 5 * l) + 0.7 * Math.sin(5 * a - 7 * l + 1))),
        s = Math.sin(a),
        c = Math.cos(a)
      return [
        [s * r, F.y - F.by * c * r * 0.8, F.z - F.bz * c * r * 0.8],
        [s, -F.by * c, -F.bz * c],
      ]
    }
  const [u0, v0, u1, v1] = HAIR.tail,
    A = 16,
    // ends before the locks around it do
    ls = [0, 0.05, 0.1, 0.15, 0.21, 0.28, 0.36, 0.44, 0.52, 0.6, 0.68, 0.76, 0.83, 0.88],
    ids = ls.map(l =>
      Array.from({ length: A + 1 }, (_, i) => {
        // inside the locks that lie around it
        const [p, n] = round(l, (i / A) * 2 * Math.PI, mix(1, 0.8, ss(0.08, 0.3, l)) * (0.05 + 0.95 * ss(0.88, 0.6, l)))
        return add(p, n, [mix(u0, u1, i / A), mix(v1, v0, l)], bend(l))
      }),
    )
  for (let k = 0; k + 1 < ls.length; k++)
    for (let i = 0; i < A; i++) {
      const [a, b, c, d] = [ids[k][i], ids[k][i + 1], ids[k + 1][i + 1], ids[k + 1][i]]
      f.tri.head.push(a, b, c, a, c, d)
    }
  // the elastic
  const [e0, g0, e1, g1] = HAIR.band,
    ring = Array.from({ length: A + 1 }, (_, i) =>
      Array.from({ length: 7 }, (_, j) => {
        const a = (i / A) * 2 * Math.PI,
          b = (j / 6) * 2 * Math.PI,
          F = frame(0.07),
          r = F.r + 0.16 + 0.3 * Math.cos(b),
          s = Math.sin(a),
          c = Math.cos(a),
          t = 0.5 * Math.sin(b)
        return add(
          [s * r, F.y - F.by * c * r * 0.86 + F.bz * t * -1, F.z - F.bz * c * r * 0.86 + F.by * t],
          [s * Math.cos(b), -F.by * c * Math.cos(b) - F.bz * Math.sin(b), -F.bz * c * Math.cos(b) + F.by * Math.sin(b)],
          [mix(e0, e1, i / A), mix(g0, g1, j / 6)],
          [['Head', 0.6], ['Tail0', 0.4]], // prettier-ignore
        )
      }),
    )
  for (let i = 0; i < A; i++)
    for (let j = 0; j < 6; j++) {
      const [a, b, c, d] = [ring[i][j], ring[i + 1][j], ring[i + 1][j + 1], ring[i][j + 1]]
      f.tri.head.push(a, b, c, a, c, d)
    }
  // locks around it, in three layers, each of its own length
  const [s0, t0, s1, t1] = HAIR.strand,
    cards = 30,
    seg = 8,
    strip = (rows: (n: number) => [V3, V3, [string, number][]][], lane: number) => {
      const [l0, l1] = LANES[lane],
        ids = Array.from({ length: seg + 1 }, (_, k) =>
          rows(k / seg).map(([p, n, w], i, all) =>
            add(p, n, [mix(s0, s1, mix(l0, l1, mix(0.03, 0.97, i / (all.length - 1)))), mix(t1, t0, k / seg)], w),
          ),
        )
      for (let k = 0; k < seg; k++)
        for (let i = 0; i + 1 < ids[k].length; i++) {
          const [a, b, c, d] = [ids[k][i], ids[k][i + 1], ids[k + 1][i + 1], ids[k + 1][i]]
          f.tri.opacity.push(a, b, c, a, c, d)
        }
    }
  for (let n = 0; n < cards; n++) {
    const layer = n % 3,
      own = Math.sin(n * 12.9898) * 43758.5453,
      any = own - Math.floor(own),
      a0 = n * 2.39996,
      from = 0.05 + 0.012 * layer,
      to = mix(0.8, 1.16, any) - 0.08 * layer,
      half = 0.46 - 0.05 * layer
    strip(k => {
      const l = mix(from, to, k),
        in1 = Math.min(1, l),
        past = l - in1,
        turn = a0 + 0.35 * Math.sin(n * 2.4 + 2.5 * l),
        out = mix(0.98, 0.9 + 0.13 * layer + 0.1 * any * k, ss(0, 0.25, k)),
        // towards the tip the bundle gets thin, but its locks do not
        wide = Math.max(1, 0.9 / TAIL(in1)[2])
      return [-1, 0, 1].map(e => {
        const [p, m] = round(in1, turn + e * half * Math.sqrt(wide), out * (e ? 0.98 : 1.04) * Math.min(wide, 1.8)),
          F = frame(in1)
        p[1] -= past * 27
        p[2] += past * 5 * F.by
        return [p, m, bend(in1)]
      })
    }, n % THICK)
  }
  wisps(f, strip)
}
/** Hairs that got out of the elastic: at the temples, before the ears and in the nape. Where they grow in the picture of the head, which way they
 *  start (left, up, ahead), how long they are, how far they stand off and how much their own weight pulls them down. */
const WISPS: [u: number, v: number, way: V3, long: number, off: number, sag: number][] = [
  [0.7, 0.685, [0.15, -0.5, 0.2], 8.5, 0.35, 1.3],
  [0.69, 0.7, [0.2, -0.5, 0.3], 6.5, 0.45, 1.3],
  [0.3, 0.685, [-0.15, -0.5, 0.2], 8, 0.35, 1.3],
  [0.31, 0.7, [-0.2, -0.5, 0.3], 6, 0.45, 1.3],
  [0.1, 0.56, [-0.2, -0.6, -0.4], 5, 0.35, 0.7],
  [0.9, 0.56, [0.2, -0.6, -0.4], 5, 0.35, 0.7],
  [0.03, 0.55, [0.1, -0.7, -0.4], 4.5, 0.3, 0.7],
]
type Row = [V3, V3, [string, number][]]
function wisps(f: Figure, strip: (rows: (k: number) => Row[], lane: number) => void) {
  const T = f.tri.head.slice()
  WISPS.forEach(([u, v, way, long, off, sag], n) => {
    const p = spotIn(f, T, u, v),
      go = new THREE.Vector3(...way).normalize(),
      at = p.clone(),
      line = Array.from({ length: 9 }, (_, k) => {
        const on = nearest(f, T, at),
          up = mix(0.05, off, Math.sin((k / 8) * 2.2)),
          q = on.p.clone().addScaledVector(on.n, up)
        // on along the head, and more and more down
        go.addScaledVector(on.n, -go.dot(on.n) * 0.7).add(new THREE.Vector3(0, -0.22 * sag, 0)).normalize() // prettier-ignore
        at.copy(q).addScaledVector(go, long / 8)
        return { q, n: on.n, go: go.clone() }
      })
    strip(
      k => {
        const { q, n: up, go } = line[Math.round(k * 8)],
          side = go
            .clone()
            .cross(up)
            .normalize()
            .applyAxisAngle(go, 0.5 * Math.sin(n * 7)),
          m = up
            .clone()
            .add(new THREE.Vector3(0, 0.3, 0))
            .normalize()
        return [-1, 1].map((e): Row => {
          const c = q.clone().addScaledVector(side, e * mix(0.65, 0.4, k))
          return [[c.x, c.y, c.z], [m.x, m.y, m.z], [['Head', 1]]] // prettier-ignore
        })
      },
      THICK + (n % (LANES.length - THICK)),
    )
  })
}
/** The place on the figure that a place in the picture covers. */
function spotIn(f: Figure, T: number[], u: number, v: number) {
  for (let k = 0; k < T.length; k += 3) {
    const [a, b, c] = [0, 1, 2].map(i => new THREE.Vector2(f.uv[T[k + i] * 2] - u, f.uv[T[k + i] * 2 + 1] - v)),
      g = [b.cross(c), c.cross(a), a.cross(b)],
      all = g[0] + g[1] + g[2]
    if (Math.abs(all) < 1e-9 || g.some(x => x / all < -1e-6)) continue
    return g.reduce((s, x, i) => s.addScaledVector(at(f, T[k + i]), x / all), new THREE.Vector3())
  }
  throw new Error(`nothing of the head at ${u}, ${v}`)
}

// ---- face -----------------------------------------------------------------------------------------------------------------------------
/** Moves everything around a spot, on both sides of the face. */
function nudge(f: Figure, at: V3, by: V3, reach: number) {
  for (let i = 0; i < f.pos.length / 3; i++)
    for (const s of [1, -1]) {
      const [x, y, z] = f.pos.slice(i * 3, i * 3 + 3),
        g = bell(Math.hypot(x - at[0] * s, y - at[1], z - at[2]) / reach)
      if (g < 0.01) continue
      f.pos[i * 3] += by[0] * s * g
      f.pos[i * 3 + 1] += by[1] * g
      f.pos[i * 3 + 2] += by[2] * g
    }
}
function smile(f: Figure) {
  nudge(f, [2.5, 154.4, 4.6], [0.16, 0.34, -0.16], 1.0) // corners of the mouth
  nudge(f, [4.1, 157.0, 3.7], [0.14, 0.18, 0.14], 1.7) // cheeks
  nudge(f, [3.2, 160.2, 4.3], [0, 0.07, 0.02], 0.9) // lower lids
  nudge(f, [0, 161.0, -16.4], [0, 0, -0.55], 2.6) // the hair is gathered here
}

/** How far the hair at the nape moves in, by the height over its lower edge. */
const TIED = curve([[-2, 0], [-1, 0.2], [0, 1.4], [0.6, 2.05], [1.2, 2.1], [2, 1.9], [3, 1.6], [4, 1.2], [5, 0.7], [6, 0.25], [7, 0]]) // prettier-ignore
/** Hair that is tied up lies close to the nape. */
function nape(f: Figure) {
  const to = (p: THREE.Vector3) => {
      const k = TIED(clamp(p.y - 154.3 - 0.066 * p.x * p.x, -2, 7))[0] * ss(-7.5, -11, p.z) * ss(6.4, 4.4, Math.abs(p.x))
      return p.clone().addScaledVector(new THREE.Vector3(p.x, 0, p.z + 3).normalize(), -k)
    },
    e = 0.05
  for (const i of new Set(f.tri.head)) {
    const p = at(f, i),
      q = to(p)
    if (p.distanceTo(q) < 1e-4) continue
    // two directions along the surface move with it, and tell where it faces now
    const n = new THREE.Vector3(...f.nor.slice(i * 3, i * 3 + 3)),
      a = new THREE.Vector3(n.y, -n.x, 0.1).cross(n).normalize(),
      b = n.clone().cross(a),
      [c, d] = [a, b].map(t => to(p.clone().addScaledVector(t, e)).sub(q))
    const m = c.cross(d).normalize()
    // under the hair the surface looks down, folds or not
    if (q.y < 157) m.setY(Math.min(m.y, -0.15)).normalize()
    f.pos.splice(i * 3, 3, ...q.toArray())
    f.nor.splice(i * 3, 3, ...m.toArray())
  }
}

/** Trousers, shoes and loose hair off, running clothes and ponytail on. */
export function dress(f: Figure): { figure: Figure; rims: Rims } {
  cut(f, 'body', (u, v, p) => p[1] < 12 || (v < 0.465 && (u < 0.315 || u > 0.685)))
  loose(f, 'head', (u, v) => u > 0.4 && v < 0.3)
  cut(f, 'opacity', (u, v) => u > 0.24 || v > 0.13)
  f = tidy(f)
  plug(f)
  refine(f, 1.7)
  const rims = yoke(f)
  smile(f)
  nape(f)
  legs(f)
  shoes(f)
  tail(f)
  return { figure: tidy(f), rims }
}
