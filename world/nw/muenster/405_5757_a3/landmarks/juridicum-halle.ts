// The street wing of the Juridicum: reading rooms behind tall windows in deep stone frames, a ribbed barrel vault through the middle,
// steel stairs to the court. Its front looks to −y, the arch stands on x = 0.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import {
  BASE,
  BRICK,
  DARK,
  doorway,
  flat,
  front as clinker,
  GRID,
  PALE,
  pipe,
  STEEL,
  STONE,
  TALL,
  TOP,
  UPRIGHT,
  WHITE,
  windows,
  ZINC,
  type Gap,
} from './juridicum-teile.ts'

export const DEPTH = 15.87
const spring = 6,
  /** Half the width of the arch in the wall, and of the vault behind a rebate of 0.11 m. */ FACE = 2.15,
  R = 2.04,
  /** How far the walls and the vault step back between the ribs. */ STEP = 0.24,
  FRAME: Paint = { mat: 'stone', tint: '#b9a988' },
  VAULT = { mat: 'brick', tint: '#734a3f', uv: 1.27 } as const satisfies Paint
/** Clear opening of a reading-room window, the lower edge of it, its stone frame (sides, top and bottom), how deep the glass sits. */
const TW = 1.78,
  TH = 5.32,
  TV = 2.92,
  SIDE = 0.195,
  ENDS = 0.255,
  SET = 0.69

const JOINT: Paint = { mat: 'plain', tint: '#8b7d62' }
const arc = (r: number, n: number, low: number): V2[] => [
  [-r, low],
  ...Array.from({ length: n + 1 }, (_, i): V2 => {
    const a = (i * Math.PI) / n
    return [-r * Math.cos(a), spring + r * Math.sin(a)]
  }),
  [r, low],
]
/** A strip of brick between two lines with as many points. The courses run across the strip, as bricks on edge do in an arch. */
function strip(m: Mesh, a: readonly V3[], b: readonly V3[], n: (i: number) => V3, p: Paint) {
  m.paint(p)
  let s = 0
  const way = a.map((q, i) => (s += i ? Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1], q[2] - a[i - 1][2]) : 0)),
    wide = Math.hypot(b[0][0] - a[0][0], b[0][1] - a[0][1], b[0][2] - a[0][2])
  for (let i = 0; i + 1 < a.length; i++) {
    const v = (q: V3, k: number, u: number) => m.vert(q[0], q[1], q[2], ...n(k), u, way[k]),
      q = [v(a[i], i, 0), v(b[i], i, wide), v(b[i + 1], i + 1, wide), v(a[i + 1], i + 1, 0)],
      [A, B, C] = [a[i], b[i], a[i + 1]],
      e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
      f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]],
      k = n(i),
      out = (e[1] * f[2] - e[2] * f[1]) * k[0] + (e[2] * f[0] - e[0] * f[2]) * k[1] + (e[0] * f[1] - e[1] * f[0]) * k[2]
    if (out > 0) {
      m.tri(q[0], q[1], q[2])
      m.tri(q[0], q[2], q[3])
    } else {
      m.tri(q[0], q[2], q[1])
      m.tri(q[0], q[3], q[2])
    }
  }
}
/** The passage: ribs of brick on a stone base, the outer ones flush with the fronts. */
function barrel(out: Part, fine: boolean) {
  const m = out.m,
    n = fine ? 26 : 8
  for (const s of [-1, 1]) {
    // stone base, its top seen between the ribs
    flat(
      m,
      [
        [s * R, 0, -1.2],
        [s * R, DEPTH, -1.2],
        [s * R, DEPTH, BASE],
        [s * R, 0, BASE],
      ],
      [-s, 0, 0],
      STONE,
    )
    // and a skin behind it against the bright line that sunlight leaves at the foot of a thin wall
    if (fine)
      flat(
        m,
        [
          [s * (R + 0.95), 0.8, -1.2],
          [s * (R + 0.95), DEPTH - 0.8, -1.2],
          [s * (R + 0.95), DEPTH - 0.8, TOP],
          [s * (R + 0.95), 0.8, TOP],
        ],
        [-s, 0, 0],
        VAULT,
      )
    if (fine) box(m, [s * (R + STEP / 2), DEPTH / 2, BASE - 0.02], STEP, DEPTH, 0.02, 0, PALE)
  }
  const low = arc(R, n, BASE),
    high = arc(R + STEP, n, BASE),
    inward =
      (l: V2[]) =>
      (i: number): V3 => {
        const [x, z] = l[i]
        if (z <= spring) return [x < 0 ? 1 : -1, 0, 0]
        const r = Math.hypot(x, z - spring)
        return [-x / r, 0, -(z - spring) / r]
      },
    at = (l: V2[], y: number) => l.map(([x, z]): V3 => [x, y, z])
  if (!fine) return strip(m, at(low, 0), at(low, DEPTH), inward(low), VAULT)
  const ribs = 12,
    wide = 0.5,
    end = 0.95,
    pitch = (DEPTH - 2 * end + (DEPTH - 2 * end) / ribs) / (ribs + 1)
  // solid ends, then rib and hollow in turn
  const edges: V2[] = [[0.11, end]]
  for (let i = 1; i <= ribs; i++) edges.push([end + i * pitch - wide, end + i * pitch])
  edges.push([DEPTH - end, DEPTH - 0.11])
  // Paler towards the middle: the light grid does not see the two ends of a long vault and would leave its bricks black, where the photo of the
  // court shows every course.
  const deep = (y: number) => ({ ...VAULT, k: 1 + 0.95 * Math.min(1, Math.max(0, Math.min(y, DEPTH - y) - 0.6) / 4) })
  for (const [i, [a, b]] of edges.entries()) {
    const p = deep((a + b) / 2)
    strip(m, at(low, a), at(low, b), inward(low), p)
    if (i) strip(m, at(low, a), at(high, a), () => [0, -1, 0], p)
    const next = edges[i + 1]
    if (!next) continue
    strip(m, at(low, b), at(high, b), () => [0, 1, 0], p)
    strip(m, at(high, b), at(high, next[0]), inward(high), { ...p, k: p.k * 0.95 })
  }
}

/** A tall window of the reading rooms: a deep sandstone frame, white metal windows in three storeys, a railing of slanting bars. `box`: a white box
 *  for the blind under the lintel. */
function tall(o: { rail: boolean; box: boolean }, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    w = TW,
    h = TH,
    f = new Face([-w / 2, 0, 0], [0, -1, 0]),
    look = {
      w,
      h: 1,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [1, 1] as [number, number],
      frame: '#e9e8e2',
      fw: 0.08,
      deep: 0.1,
      arch: 0,
      room: 'office' as const,
    },
    // middle of both bars above the sill
    a = 2.06,
    b = 4.085
  if (!fine) {
    f.panel(m, -SIDE, -ENDS, w + SIDE, h + ENDS, 0.015, FRAME)
    p.panes.add(f, 0, 0, w, h, 0.03, { ...look, h, transom: 0.76, bars: [1, 2] }, 0.4)
    return p
  }
  const d = SET
  m.paint(FRAME)
  m.face([f.at(0, 0, 0), f.at(0, 0, -d), f.at(0, h, -d), f.at(0, h, 0)])
  m.face([f.at(w, 0, -d), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -d)])
  m.face([f.at(0, h, -d), f.at(w, h, -d), f.at(w, h, 0), f.at(0, h, 0)])
  m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0.06, -d), f.at(0, 0.06, -d)])
  // the frame lies almost flush with the bricks
  const e = 0.018
  f.block(m, -SIDE, -ENDS, 0, h + ENDS, 0, e, FRAME)
  f.block(m, w, -ENDS, w + SIDE, h + ENDS, 0, e, FRAME)
  f.block(m, 0, h, w, h + ENDS, 0, e, FRAME)
  f.block(m, 0, -ENDS, w, 0, 0, e, FRAME)
  // joints of the stones in the reveals
  for (const z of [1.28, 2.63, 3.98])
    for (const u of [0, w]) {
      const s = u ? -0.002 : 0.002
      flat(m, [f.at(u + s, z, 0), f.at(u + s, z, -d), f.at(u + s, z + 0.012, -d), f.at(u + s, z + 0.012, 0)], [u ? -1 : 1, 0, 0], JOINT)
    }
  p.panes.add(f, 0, 0.05, w, a, -d, look, 0.21)
  p.panes.add(f, 0, a, w, b, -d, look, 0.43)
  p.panes.add(f, 0, b, w, h, -d, { ...look, sashes: 1 }, 0.67)
  // transoms, the door leaves and the middle post stand in front of the glass
  for (const z of [a, b]) f.block(m, 0, z - 0.078, w, z + 0.078, -d, -d + 0.07, WHITE)
  f.block(m, 0, 0.03, w, 0.17, -d, -d + 0.05, WHITE)
  f.block(m, w / 2 - 0.095, 0.05, w / 2 + 0.095, a, -d, -d + 0.06, WHITE)
  f.block(m, w / 2 - 0.053, a, w / 2 + 0.053, b, -d, -d + 0.06, WHITE)
  if (o.box) f.block(m, 0, h - 0.29, w, h - 0.02, -d, -d + 0.14, WHITE)
  p.stain('sill', f, -0.25, -1.1, w + 0.25, -ENDS, 0.45)
  if (!o.rail) return p
  f.block(m, 0, 0.75, w, 0.785, -0.12, -0.085, ZINC)
  f.block(m, 0, 0.03, w, 0.055, -0.115, -0.09, ZINC)
  const n = 8
  for (let i = 0; i < n; i++) {
    const [u, v] = [(i * w) / n, ((i + 0.5) * w) / n]
    tube(m, [f.at(u, 0.05, -0.1), f.at(v, 0.76, -0.1), f.at(((i + 1) * w) / n, 0.05, -0.1)], 0.01, 4, ZINC)
  }
  return p
}
/** Openings and bricks on end for a row of reading-room windows with the axes `us`; the low windows of the basement stand under them. */
export function reading(
  out: Part,
  f: Face,
  us: readonly number[],
  fine: boolean,
  o: { box?: (u: number) => boolean; exit?: (u: number) => boolean; low?: readonly number[] },
) {
  const win = windows(fine),
    kinds = new Map<string, Part>(),
    make = (rail: boolean, box: boolean) => {
      const k = `${rail}${box}`
      if (!kinds.has(k)) kinds.set(k, tall({ rail, box }, fine))
      return kinds.get(k)!
    }
  const list = us.map((u): Opening => ({
    u,
    v: TV,
    part: make(!o.exit?.(u), !!o.box?.(u)),
    ring: (g, p, q) => [g.at(p - TW / 2, q), g.at(p + TW / 2, q), g.at(p + TW / 2, q + TH), g.at(p - TW / 2, q + TH)],
  }))
  if (fine) for (const u of us) f.panel(out.m, u - TW / 2 - SIDE, TV + TH + ENDS, u + TW / 2 + SIDE, TV + TH + ENDS + 0.3, 0.006, UPRIGHT)
  for (const u of o.low ?? us) list.push(win(u, BASE + 0.02, 1.5, 0.92, { transom: 0, sashes: 2, fw: 0.075, deep: 0.28, upright: 0.25 }))
  return list
}

/** A steel stair along a wall. It lies to −y of the wall, runs to +x and is mirrored by `s`. */
export type Flight = {
  s: 1 | -1
  /** Landing along the wall and out from it. */ land: V2
  out: V2
  /** The same for the steps, where they are narrower than the landing. */ way?: V2
  z: number
  run: number
  low: number
  steps: number
}
export function flight({ s, land: [l0, l1], out: [d0, d1], way = [d0, d1], z: top, run, low, steps }: Flight): Part {
  const part = new Part(),
    m = part.m,
    x = (t: number) => s * (l1 + t * run),
    z = (t: number) => top - (top - low) * t,
    mid = -(d0 + d1) / 2,
    wide = d1 - d0,
    c = (s * (l0 + l1)) / 2
  box(m, [c, mid, top - 0.21], l1 - l0, wide, 0.19, 0, ZINC, true)
  box(m, [c, mid, top - 0.02], l1 - l0 - 0.06, wide - 0.06, 0.02, 0, STEEL)
  box(part.hit, [c, mid, top - 0.21], l1 - l0, wide, 0.21)
  const post = (px: number, py: number, pz: number, h: number) => box(m, [px, py, pz], 0.018, 0.018, h, 0, ZINC)
  const narrow = way[0] > d0 + 0.1
  for (const [y, side] of [
    [-way[0] - 0.05, !narrow],
    [-d1 + 0.05, true],
  ] as const) {
    tube(
      m,
      [
        [x(1), y, z(1) - 0.02],
        [x(0), y, z(0) - 0.1],
      ],
      0.085,
      6,
      ZINC,
    )
    tube(m, [[x(1), y, z(1) + 1], [x(0), y, z(0) + 1], ...(side ? [[s * (l0 + 0.03), y, top + 1] as V3] : [])], 0.024, 8, ZINC, true)
    const n = Math.round(run / 0.14)
    for (let i = 0; i <= n; i++) post(x(i / n), y, z(i / n), 1)
    if (!side) continue
    const k = Math.round((l1 - l0) / 0.14)
    for (let i = 0; i < k; i++) post(s * (l0 + 0.03 + i * 0.14), y, top, 1)
    tube(
      m,
      [
        [s * (l0 + 0.12), y, -0.6],
        [s * (l0 + 0.12), y, top - 0.15],
      ],
      0.045,
      10,
      ZINC,
    )
  }
  // thin braces between the posts
  tube(
    m,
    [
      [s * (l0 + 0.12), -d0 - 0.05, 0.1],
      [s * (l0 + 0.12), -d1 + 0.05, top - 0.3],
    ],
    0.012,
    5,
    ZINC,
  )
  tube(
    m,
    [
      [s * (l0 + 0.12), -d1 + 0.05, 0.1],
      [s * (l0 + 0.12), -d0 - 0.05, top - 0.3],
    ],
    0.012,
    5,
    ZINC,
  )
  tube(
    m,
    [
      [s * (l0 + 0.03), -d0 - 0.05, top + 1],
      [s * (l0 + 0.03), -d1 + 0.05, top + 1],
    ],
    0.024,
    8,
    ZINC,
  )
  for (let y = d0 + 0.18; y < d1 - 0.1; y += 0.14) post(s * (l0 + 0.03), -y, top, 1)
  // beside narrower steps the landing has a railing of its own
  if (narrow) {
    tube(
      m,
      [
        [x(0), -d0 - 0.05, top + 1],
        [x(0), -way[0] - 0.05, top + 1],
      ],
      0.024,
      8,
      ZINC,
    )
    for (let y = d0 + 0.05; y < way[0]; y += 0.14) post(x(0), -y, top, 1)
    box(part.hit, [x(0), -(d0 + way[0]) / 2, top], 0.06, way[0] - d0, 1)
  }
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps
    box(
      m,
      [x(t), -(way[0] + way[1]) / 2, z((i + 1) / (steps + 1)) - 0.04],
      (run / steps) * 1.02,
      way[1] - way[0] - 0.14,
      0.04,
      0,
      STEEL,
      true,
    )
  }
  const ramp: V3[] = [
    [x(0), -d1, z(0)],
    [x(1), -d1, z(1)],
    [x(1), -way[0], z(1)],
    [x(0), -way[0], z(0)],
  ]
  part.hit.face(s > 0 ? ramp : ramp.reverse())
  return part
}
/** Half a globe on the wall, dark above and pale below. */
export function globe(): Part {
  const p = new Part(),
    half = (from: number, to: number): V2[] =>
      Array.from({ length: 7 }, (_, i) => {
        const a = from + ((to - from) * i) / 6
        return [0.16 * Math.cos(a), 0.16 * Math.sin(a)]
      })
  lathe(p.m, [0, -0.2, 0], half(-Math.PI / 2, 0), 18, { mat: 'glow', tint: '#cfcdc4', k: 0.6 })
  lathe(p.m, [0, -0.2, 0], [[0.175, 0], ...half(0, Math.PI / 2)], 18, DARK)
  box(p.m, [0, -0.04, -0.03], 0.12, 0.1, 0.14, 0, DARK, true)
  return p
}
/** Double glass door half a metre deep in the corner of the court, in a field of smooth stone under a thin canopy. */
const DOOR = 19.58
function corner(out: Part, f: Face, s: number, end: number, fine: boolean) {
  const m = out.m,
    u = s * DOOR,
    [l, r] = [u - 1.05, u + 1.05],
    [a, b] = s > 0 ? [17.27, end] : [-end, -17.27],
    glass = {
      w: 1,
      h: 2,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1] as [number, number],
      frame: '#eceae4',
      fw: 0.1,
      deep: 0.1,
      arch: 0,
      room: 'hall' as const,
    }
  for (const [p, q, z] of [
    [a, l, BASE],
    [r, b, BASE],
    [l, r, 1.97],
  ])
    f.block(m, p, z, q, 2.65, 0, 0.012, STONE)
  // the canopy ends before the rain pipe in the corner
  const [c0, c1] = s > 0 ? [Math.max(a, u - 2.1), Math.min(b - 0.5, u + 2.1)] : [Math.max(a + 0.5, u - 2.1), Math.min(b, u + 2.1)]
  f.block(m, c0, 2.17, c1, 2.22, -0.05, 0.9, WHITE)
  m.face([f.at(c0, 2.515, -0.05), f.at(c0, 2.22, 0.9), f.at(c1, 2.22, 0.9), f.at(c1, 2.515, -0.05)], ZINC)
  if (!fine) {
    f.panel(m, l, -0.1, r, 1.97, 0, DARK)
    return
  }
  for (const [p, n] of [
    [l, 1],
    [r, -1],
  ])
    flat(m, [f.at(p, -0.4, 0), f.at(p, -0.4, -0.5), f.at(p, 1.97, -0.5), f.at(p, 1.97, 0)], [f.t[0] * n, f.t[1] * n, 0], STONE)
  flat(m, [f.at(l, 1.97, 0), f.at(r, 1.97, 0), f.at(r, 1.97, -0.5), f.at(l, 1.97, -0.5)], [0, 0, -1], STONE)
  f.block(m, l, -0.6, r, -0.06, -0.55, 0.35, PALE)
  for (const [p, q] of [
    [l, u],
    [u, r],
  ])
    out.panes.add(f, p, -0.06, q, 1.97, -0.5, glass, 0.5)
  for (const z of [0.75, 1.05]) f.block(m, l + 0.1, z, r - 0.1, z + 0.04, -0.47, -0.42, DARK)
  out.on(f, globe(), s * 17.2, 2.26)
}

export function hall(fine: boolean, [west, east, court]: [west: number, east: number, court: number]): Part {
  const out = new Part(),
    m = out.m,
    win = windows(fine),
    n = fine ? 32 : 10,
    street = new Face([0, 0, 0], [0, -1, 0]),
    yard = new Face([0, DEPTH, 0], [0, 1, 0]),
    arch: Gap = { l: -FACE, r: FACE, top: arc(FACE, n, BASE).slice(1, -1), foot: [-R, R] },
    row = (us: readonly number[]) => us.map(u => win(u, 9.82, 1.24, 2.16, { upright: 0.37 })),
    axes = (from: number, to: number, step: number, first = 0) => Array.from({ length: to - from + 1 }, (_, i) => first + (from + i) * step)
  // street front: 22 windows west of the arch and two more at the very end, 15 east of it; tall ones 13 and 8
  clinker(
    out,
    street,
    west,
    east,
    [],
    [
      ...row([-41.65, -39.95, ...axes(-22, 15, GRID)]),
      ...reading(out, street, [...axes(-12, 0, TALL, -6.11), ...axes(0, 7, TALL, 6.11)], fine, { box: u => u > 0 }),
    ],
    [arch],
    fine,
  )
  // court front: 27 windows, seven tall ones on either side; the first of each is the way out to the stairs
  const tall7 = [...axes(-6, 0, TALL, -6.106), ...axes(0, 6, TALL, 6.106)]
  clinker(
    out,
    yard,
    -court,
    court,
    [],
    [
      ...row(axes(-13, 13, GRID)),
      ...reading(out, yard, tall7, fine, { exit: u => Math.abs(u) < 7, low: tall7.filter(u => Math.abs(u) < 16) }),
    ],
    [arch, doorway(DOOR, 2.1, 1.97), doorway(-DOOR, 2.1, 1.97)],
    fine,
  )
  for (const s of [-1, 1]) corner(out, yard, s, court, fine)
  for (const f of [street, yard]) {
    // the rebate of the arch
    const at = (r: number, d: number, low: number) => arc(r, n, low).map(([x, z]) => f.at(x, z, d)),
      inward = (i: number): V3 => {
        const [x, z] = arc(FACE, n, BASE)[i],
          k = z <= spring ? [-Math.sign(x), 0] : [-x / FACE, -(z - spring) / FACE]
        return [f.t[0] * k[0], f.t[1] * k[0], k[1]]
      }
    strip(m, at(FACE, 0, BASE), at(FACE, -0.11, BASE), inward, BRICK)
    strip(m, at(FACE, -0.11, BASE), at(R, -0.11, BASE), () => f.n, BRICK)
    if (!fine) continue
    // three rings of bricks on end over the half circle, worn stones at its feet, a lamp to either side
    const ringAt = (r: number) =>
      arc(r, n, spring - 0.02)
        .slice(1, -1)
        .map(([x, z]) => f.at(x, z, 0.008))
    for (let k = 0; k < 3; k++)
      strip(m, ringAt(FACE + 0.01 + k * 0.253), ringAt(FACE + 0.255 + k * 0.253), () => f.n, {
        mat: 'brick',
        tint: k % 2 ? '#744c43' : '#69443d',
        uv: 1.27,
      })
    for (const s of [-1, 1]) {
      const [x, y] = f.at(s * (FACE + 0.02), 0, 0.02)
      lathe(
        m,
        [x, y, -0.4],
        [
          [0.27, 0],
          [0.25, 0.62],
          [0.17, 0.86],
          [0, 0.95],
        ],
        14,
        PALE,
      )
      if (f === yard || s > 0) out.on(f, globe(), s * 2.38, 2.26)
    }
  }
  for (const u of [7.35, -22, -43.6]) pipe(m, street, u, fine)
  for (const u of [4.1, -court + 0.2, court - 0.2]) pipe(m, yard, u, fine)
  barrel(out, fine)
  for (const [a, b] of [
    [west, -R],
    [R, east + 5],
  ])
    box(out.hit, [(a + b) / 2, DEPTH / 2, -1], b - a, DEPTH, 15)
  if (!fine) return out
  // The sun stands almost in line with the court front, behind it: the skin has to run on into the east wing to stop it.
  yard.panel(m, -court - 6, -1.2, -court + 0.9, TOP + 0.3, -0.8, STONE)
  for (const s of [-1, 1] as const) {
    out.put(flight({ s, land: [5.1, 6.98], out: [0.05, 2.05], z: 2.84, run: 4.32, low: -0.14, steps: 16 }), [0, DEPTH, 0], Math.PI)
    // a small globe on a thin pole between the first two windows
    const [x, y] = yard.at(s * 7.33, 0, 0.12)
    tube(
      m,
      [
        [x, y, 2.6],
        [x, y, 4.6],
      ],
      0.012,
      6,
      ZINC,
    )
    lathe(
      m,
      [x, y, 4.65],
      Array.from({ length: 9 }, (_, i): V2 => [0.075 * Math.sin((i * Math.PI) / 8), -0.075 * Math.cos((i * Math.PI) / 8)]),
      12,
      { mat: 'glow', tint: '#e8e4d8', k: 0.6 },
    )
  }
  return out
}
