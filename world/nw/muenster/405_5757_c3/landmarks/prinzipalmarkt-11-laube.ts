// The arcade of Prinzipalmarkt 11: four pointed arches to the market and a fifth one to the lane, on stout round columns with
// eight-sided feet and heads. One walks past them at arm's length, so every moulding is there. Heights and widths were read
// off photos taken from two sides; they agree within three centimetres.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, type Face, lathe, random, sweep } from '../../../../../kit/shapes.ts'

/** A paint with a tint, not only the name of a material: only such a one can be changed a little for a single stone. */
type Coat = Exclude<Paint, string>
export const SPRING = 2.53, // top of the slabs on the columns
  HALF = 1.12, // half the width of an opening
  R = 2 * HALF, // each half of an arch is drawn round the foot of the other
  LIP = 0.007 // stones that lie flush stand so much before the wall behind them, or the two would flicker
const CUT = 0.065, // the hollow along the edge
  RING = 0.36, // length of the arch stones
  STONE: Coat = { mat: 'plain', tint: '#c3b395' },
  HEAD: Coat = { mat: 'plain', tint: '#9c8f79' }, // slab and rolls hold the dust
  GAP: Coat = { mat: 'plain', tint: '#4a4236' },
  JOINT: Coat = { mat: 'plain', tint: '#77694f' },
  FOOT: Coat = { mat: 'plain', tint: '#6d675b' },
  RINGS = ['#cbb892', '#bcab8b', '#c9ae82', '#b6a88e', '#d0be9c'] // the arch stones differ more than the wall does

/** Point of an arch round `mid`: s runs from the left foot (0) over the tip (1) to the right foot (2), e is the distance outside the edge of the opening. */
const on = (mid: number, s: number, e = 0): V2 => {
  const r = R + e,
    a = Math.acos(HALF / r) * (s > 1 ? 2 - s : s),
    x = Math.cos(a) * r - HALF
  return [s > 1 ? mid + x : mid - x, SPRING + Math.sin(a) * r]
}
/** Where an arch is divided. The hollow begins between the second and the third point: below it the edge stays square. */
const FEW = [0, 0.4, 0.75, 1],
  LEFT = [0, 0.155, 0.205, 0.34, 0.5, 0.67, 0.84, 1],
  cut = (s: number) => (Math.min(s, 2 - s) > 0.16 ? CUT : 0),
  both = (l: number[]) => [
    ...l,
    ...l
      .slice(0, -1)
      .reverse()
      .map(s => 2 - s),
  ]
/** Lower edge of the wall over an arch, from the left foot to the right one. The feet dip into the slabs, or a gap would show from below. */
const DIP = 0.03
export const edgeOf = (mid: number, fine: boolean): V2[] =>
  both(fine ? LEFT : FEW).map((s): V2 => {
    const [u, v] = on(mid, s, fine ? cut(s) : 0)
    return [u, s % 2 ? v : v - DIP]
  })

/** Is this point of the wall inside an arch? */
export const inArch = (mid: number, u: number, v: number): boolean =>
  v > SPRING && Math.hypot(Math.abs(u - mid) + HALF, v - SPRING) < R + CUT + 0.03

/** The stones of an arch: face, hollow edge and underside through a wall `deep` thick. */
export function arch(m: Mesh, f: Face, mid: number, deep: number, seed: number, fine: boolean) {
  if (!fine) {
    const l = both(FEW).map(s => on(mid, s))
    m.paint({ mat: 'stone', tint: '#72684f' })
    for (let i = 0; i + 1 < l.length; i++) m.face([f.at(...l[i]), f.at(...l[i], -deep), f.at(...l[i + 1], -deep), f.at(...l[i + 1])])
    return
  }
  const r = random(`bogen11${seed}`)
  for (const side of [0, 1]) {
    const S = side ? LEFT.map(s => 2 - s).reverse() : LEFT,
      n = (s: number): V2 => {
        const [u, v] = on(mid, s),
          x = (mid + (side ? -HALF : HALF) - u) / R
        return [x, (SPRING - v) / R]
      },
      out = (s: number, k: number, d: number): V3 => {
        // normal of a point: k towards the middle of the arch, d out of the wall
        const [x, y] = n(s),
          l = Math.hypot(k, d)
        return [(f.t[0] * x * k + f.n[0] * d) / l, (f.t[1] * x * k + f.n[1] * d) / l, (y * k) / l]
      }
    // the hollow: a quarter circle in two strips
    m.paint({ ...STONE, k: 0.86 })
    const H = side ? S.slice(0, -1) : S.slice(1) // where the edge is still square there is no hollow
    m.sheet(
      3,
      H.length,
      (row, c) => {
        const s = H[c],
          w = Math.max(cut(s), 0.004),
          [e, d] = [
            [w, LIP],
            [w * 0.7, -w * 0.7],
            [0, -w],
          ][row]
        return { p: f.at(...on(mid, s, e), d), n: out(s, 0.6 + 0.4 * (1 - row), 0.6 + 0.4 * (row - 1)), u: s * 2.3, v: d }
      },
      true,
    )
    m.paint({ mat: 'dressed', tint: '#a99a7f', uv: 1.2, turn: true })
    m.sheet(
      2,
      S.length,
      (row, c) => ({
        p: f.at(on(mid, S[c])[0], on(mid, S[c])[1] - (S[c] % 2 ? 0 : DIP), row ? -deep - 0.015 : cut(S[c]) ? -CUT : LIP),
        n: out(S[c], 1, 0),
        u: S[c] * 2.35 + seed,
        v: row ? deep : 0,
      }),
      true,
    )
    // stones on the face; the lowest one is part of the block both arches spring from
    for (let i = 2; i + 1 < LEFT.length; i++) {
      const [a, b] = side ? [S[S.length - 2 - i], S[S.length - 1 - i]] : [S[i], S[i + 1]],
        stone = (e: number, far: number, d: number, p: Paint) =>
          m.face(
            [on(mid, a + e, CUT), on(mid, a + e, far), on(mid, b - e, far), on(mid, b - e, CUT)].reverse().map(q => f.at(...q, d)),
            p,
          )
      // every stone lies on a slightly larger dark one: what looks out is the joint
      stone(0, RING + 0.01, LIP, JOINT)
      stone(0.0028, RING, LIP + 0.005, { mat: 'plain', tint: r.pick(RINGS), k: r.range(0.94, 1.05) })
    }
  }
}

const ROUND = 14 // corners of the round parts
const EIGHT = (a: number): V2[] =>
  Array.from({ length: 8 }, (_, i): V2 => {
    const w = ((i + 0.5) * Math.PI) / 4,
      r = a / Math.cos(Math.PI / 8)
    return [Math.cos(w) * r, Math.sin(w) * r]
  })
/** A column with its slab. Origin on its axis at the height of the pavement; the front looks to −y. */
export function columnOf(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    y0 = -0.46,
    y1 = 0.465
  box(out.hit, [0, 0, -0.25], 0.84, 0.84, SPRING + 0.25, 0, 'plain')
  if (!fine) {
    box(m, [0, 0, -0.25], 0.76, 0.76, 2.63, 0, STONE)
    box(m, [0, (y0 + y1) / 2, 2.38], 1, y1 - y0, 0.15, 0, HEAD, true)
    return out
  }
  // foot: a dark plinth with a slanting edge, then an eight-sided block
  sweep(
    m,
    EIGHT(0.415),
    [
      [0.065, -0.25],
      [0.055, 0.168],
    ],
    0,
    FOOT,
    true,
  )
  sweep(
    m,
    EIGHT(0.415),
    [
      [0.055, 0.168],
      [0.048, 0.18],
    ],
    0,
    GAP,
    true,
  )
  sweep(
    m,
    EIGHT(0.415),
    [
      [0.048, 0.18],
      [0, 0.245],
    ],
    0,
    { ...FOOT, k: 1.25 },
    true,
  )
  sweep(
    m,
    EIGHT(0.415),
    [
      [0, 0.245],
      [0, 0.722],
    ],
    0,
    STONE,
    true,
  )
  m.face(EIGHT(0.415).map((q): V3 => [q[0], q[1], 0.722]))
  // two rolls with a gap between them, a hollow, a thin ring; then the shaft in two drums
  lathe(
    m,
    [0, 0, 0],
    [
      [0.4, 0.716],
      [0.447, 0.736],
      [0.422, 0.763],
    ],
    ROUND,
    { ...STONE, k: 1.04 },
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.422, 0.763],
      [0.464, 0.784],
    ],
    ROUND,
    GAP,
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.464, 0.784],
      [0.445, 0.818],
      [0.38, 0.893],
    ],
    ROUND,
    { ...STONE, k: 1.04 },
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.38, 0.893],
      [0.378, 1.437],
    ],
    ROUND,
    STONE,
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.378, 1.437],
      [0.377, 1.445],
    ],
    ROUND,
    { ...STONE, k: 0.55 },
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.377, 1.445],
      [0.374, 2.0],
    ],
    ROUND,
    { ...STONE, tint: '#cab999' },
  )
  // head: ring, bell, two eight-sided rolls, a neck that runs out to the square slab
  lathe(
    m,
    [0, 0, 0],
    [
      [0.374, 1.994],
      [0.412, 2.011],
      [0.39, 2.045],
      [0.462, 2.138],
    ],
    ROUND,
    HEAD,
  )
  sweep(
    m,
    EIGHT(0.47),
    [
      [-0.06, 2.134],
      [0.028, 2.146],
      [0.018, 2.19],
    ],
    0,
    HEAD,
    true,
  )
  sweep(
    m,
    EIGHT(0.47),
    [
      [0.018, 2.19],
      [-0.004, 2.208],
    ],
    0,
    GAP,
    true,
  )
  sweep(
    m,
    EIGHT(0.47),
    [
      [-0.002, 2.208],
      [-0.014, 2.262],
    ],
    0,
    { ...HEAD, k: 1.08 },
    true,
  )
  sweep(
    m,
    EIGHT(0.47),
    [
      [-0.014, 2.262],
      [-0.045, 2.38],
    ],
    0,
    { ...HEAD, k: 0.72 },
    true,
  )
  // on the cut corners a tongue reaches out to the corner of the slab
  m.paint(HEAD)
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) * Math.PI) / 2,
      [c, s] = [Math.cos(a), Math.sin(a)],
      at = (r: number, w: number, z: number): V3 => [c * r - s * w, s * r + c * w, z]
    m.face([at(0.505, -0.06, 2.15), at(0.505, 0.06, 2.15), at(0.62, 0.03, 2.376), at(0.62, -0.03, 2.376)])
    m.face([at(0.505, 0.06, 2.15), at(0.43, 0.07, 2.26), at(0.44, 0.05, 2.376), at(0.62, 0.03, 2.376)])
    m.face([at(0.43, -0.07, 2.26), at(0.505, -0.06, 2.15), at(0.62, -0.03, 2.376), at(0.44, -0.05, 2.376)])
  }
  const slab: V2[] = [
    [-0.465, y0 + 0.035],
    [0.465, y0 + 0.035],
    [0.465, y1 - 0.035],
    [-0.465, y1 - 0.035],
  ]
  m.face(
    [...slab].reverse().map((q): V3 => [q[0] + Math.sign(q[0]) * 0.014, q[1] + Math.sign(q[1]) * 0.014, 2.375]),
    { ...HEAD, k: 0.6 },
  )
  sweep(
    m,
    slab,
    [
      [0.012, 2.374],
      [0.035, 2.388],
      [0.035, 2.43],
    ],
    0,
    HEAD,
    true,
  )
  sweep(
    m,
    slab,
    [
      [0.004, 2.43],
      [0.004, 2.456],
      [0.035, 2.459],
    ],
    0,
    GAP,
    true,
  )
  sweep(
    m,
    slab,
    [
      [0.035, 2.459],
      [0.035, 2.505],
      [-0.09, 2.54],
    ],
    0,
    { ...HEAD, k: 1.12 },
    true,
  )
  return out
}
