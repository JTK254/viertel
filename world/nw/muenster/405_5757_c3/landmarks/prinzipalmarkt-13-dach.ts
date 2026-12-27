// The roofs of Prinzipalmarkt 13 and the walls nobody faces: the steep saddle roof behind the gable runs back into the
// slated wall of the wing, whose higher roof ends over it in a half hip. Heights are read off photo 2226 with the plan of the
// survey, whose own heights for this house are 2 m off.
import { Part } from '../../../../../kit/landmark.ts'
import { cross, type Mesh, sub, unit, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { TURRET } from './prinzipalmarkt-13-seite.ts'
import { L, LEAD, SASH, SLATE, south, TILES, tone, toward, WING } from './prinzipalmarkt-13-zier.ts'

const BROWN = { mat: 'wood', tint: '#54402f' } as const,
  /** Ridge of the front roof and of the wing. */ [RX, RZ] = [5.36, 21.62],
  FRONT_EAVES = 13.5,
  [WX, WZ] = [5.25, 24.45],
  WEST = 3.56, // the slated wall
  VERGE = 3.3,
  LOOK: WindowLook = { w: 1, h: 1, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: SASH, fw: 0.06, deep: 0.05, arch: 0, room: 'home' }
/** Line of the eaves of the wing, its kink and its ridge: the side wall draws in by 1 cm on 1.20 m, the roof with it. */
const lean = (y: number) => -y / 120,
  eave = (y: number): V3 => [L + 0.3 + lean(y), y, 16.42],
  kink = (y: number): V3 => [9.72 + lean(y), y, 17.2],
  ridge = (y: number): V3 => [WX + lean(y - 7.2), y, WZ],
  nKink = (y: number): V3 => [0.79 + lean(y), y, 17.2]
/** Party walls to the north, from the street to the back, and the back wall. */
const NORTH: V2[] = [
  [0.02, 0.3],
  [0.3, 2.92],
  [0.35, 3.62],
  [1.05, 14.52],
  [0.7, 14.54],
  [-0.48, 14.62],
  [-0.23, 17.63],
  [-0.11, 19.06],
  [0, 20.45],
  [0.32, 22.35],
  [0.68, 24.34],
  [10.32, 24],
]

/** Half-round tiles over the ridge, from a to b; each covers the end of the one before. */
function coverTiles(m: Mesh, a: V3, b: V3) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    n = Math.max(1, Math.round(l / 0.38)),
    t = unit(sub(b, a)),
    r = unit([t[1], -t[0], 0]),
    up = unit(cross(r, t)),
    at = (s: number, R: number, i: number): V3 => {
      const w = -0.9 + ((Math.PI + 1.8) * i) / 5
      return [0, 1, 2].map(k => a[k] + t[k] * s + (r[k] * Math.cos(w) + up[k] * Math.sin(w)) * R) as unknown as V3
    }
  for (let j = 0; j < n; j++) {
    const [s0, s1] = [(l * j) / n - 0.03, (l * (j + 1)) / n]
    m.paint(tone(TILES, j % 3 === 1 ? 0.86 : 0.94))
    for (let i = 0; i < 5; i++) m.face([at(s0, 0.135, i), at(s1, 0.108, i), at(s1, 0.108, i + 1), at(s0, 0.135, i + 1)])
  }
}
/** Lead over a seam between roof and wall. */
const strip = (m: Mesh, a: V3, b: V3, off: V3, out: V3) =>
  toward(m, [a, b, [b[0] + off[0], b[1] + off[1], b[2] + off[2]], [a[0] + off[0], a[1] + off[1], a[2] + off[2]]], out, LEAD)

export function roofs(out: Part, fine: boolean) {
  const m = out.m,
    y0 = 0.3,
    pitch = (RZ - FRONT_EAVES) / (L + 0.25 - RX),
    // front roof: its height over a point of the plan
    z = (x: number) => (x > RX ? FRONT_EAVES + pitch * (L + 0.25 - x) : FRONT_EAVES + pitch * (x + 0.05)),
    hip = 19.8, // lower edge of the half hip
    xs = L + 0.25 - (hip - FRONT_EAVES) / pitch,
    xn = (hip - FRONT_EAVES) / pitch - 0.05
  // ---- the saddle roof behind the gable
  const S: V3[] = [
      [L + 0.25, y0, FRONT_EAVES],
      [L + 0.22, WEST, FRONT_EAVES + 0.045],
      [xs, WEST, hip],
      [RX, 4.9, RZ],
      [RX, y0, RZ],
    ],
    on = (s: number, x: number): V3 => [x, s, z(x)],
    // cut out where the turret stands
    { c, b, e, back } = TURRET
  m.face(
    [
      S[0],
      on(c - b, L + 0.25),
      on(c - b, L + 0.03),
      on(c - e, L - back),
      on(c + e, L - back),
      on(c + b, L + 0.03),
      on(c + b, L + 0.235),
      ...S.slice(1),
    ],
    TILES,
  )
  m.face(
    [
      [-0.05, WEST, z(-0.05)],
      [-0.05, y0, z(-0.05)],
      [RX, y0, RZ],
      [RX, 4.9, RZ],
      [xn, WEST, hip],
    ],
    TILES,
  )
  out.hit.face(S)

  // ---- the wing: south slope with a flatter foot, half hip to the market, hip to the back
  const w0 = VERGE + 0.02,
    e1 = 24.3,
    P: V3 = [8.1, VERGE, hip],
    Q: V3 = [2.48, VERGE, hip],
    A = ridge(7.2),
    B = ridge(17)
  m.face([eave(w0), eave(e1), kink(e1 - 1), kink(w0)], TILES)
  m.face([kink(w0), kink(e1 - 1), B, A, P], TILES)
  m.face([Q, P, A], TILES)
  const nz = (x: number, y: number) => 17.2 + (x - nKink(y)[0]) * 0.67, // the northern foot of the roof
    ne: V3 = [-0.55, 24.5, nz(-0.55, 24.5)],
    nw: V3 = [0.15, w0, nz(0.15, w0)]
  m.face([nKink(e1 - 1), nKink(w0), Q, A, B], TILES)
  m.face([ne, nw, nKink(w0), nKink(e1 - 1)], TILES)
  m.face([kink(e1 - 1), nKink(e1 - 1), B], TILES)
  m.face([eave(e1), ne, nKink(e1 - 1), kink(e1 - 1)], TILES)
  out.hit.face([eave(w0), eave(e1), B, A])

  // ---- slated wall over the front roof, with a brown board under the tiles
  const wl: V3[] = [
    [L - 0.03, WEST, 13.4],
    [L - 0.03, WEST, 16.62],
    [9.72, WEST, 17.14],
    [8.12, WEST, hip - 0.05],
    [2.46, WEST, hip - 0.05],
    [0.8, WEST, 17.14],
    [0.35, WEST, 16.88],
    [0.35, WEST, 13.4],
  ]
  toward(m, wl, [0, -1, 0], SLATE)
  const board = (a: V3, b: V3, h: number) => {
    toward(m, [a, b, [b[0], b[1], b[2] - h], [a[0], a[1], a[2] - h]], [0, -1, 0], BROWN)
    if (fine)
      toward(
        m,
        [
          [a[0], a[1], a[2] - h],
          [b[0], b[1], b[2] - h],
          [b[0], WEST, b[2] - h],
          [a[0], WEST, a[2] - h],
        ],
        [0, 0, -1],
        BROWN,
      )
  }
  board(eave(VERGE), kink(VERGE), 0.2)
  board(kink(VERGE), P, 0.2)
  board([P[0], VERGE, hip], [Q[0], VERGE, hip], 0.2)
  board([Q[0], VERGE, hip], nKink(VERGE), 0.2)

  // ---- walls to the yards: they follow the survey and end under the roof
  const roofOver = (x: number, y: number) => {
    if (y < WEST) return z(Math.max(0, x)) - 0.05
    const k = nKink(y)[0],
      main = x > WX ? 0 : 17.2 + ((WZ - 17.2) / (WX - 0.79)) * (x - k)
    return Math.min(x < k ? nz(x, y) : main, 24) - 0.05
  }
  const yard = fine ? NORTH : NORTH.filter((_, i) => [0, 1, 2, 4, 6, 10, 11].includes(i))
  for (let i = 0; i + 1 < yard.length; i++) {
    const [a, b] = [yard[i], yard[i + 1]],
      last = i === yard.length - 2,
      [za, zb] = last ? [nz(0.68, 24.3) - 0.05, 16.4] : [roofOver(...a), roofOver(...b)],
      foot = a[1] < 3.5 ? 4.6 : -0.4 // the arcade runs on into No 12
    m.face(
      [
        [b[0], b[1], foot],
        [a[0], a[1], foot],
        [a[0], a[1], za],
        [b[0], b[1], zb],
      ],
      tone(WING, 0.96),
    )
    out.hit.face([
      [b[0], b[1], foot],
      [a[0], a[1], foot],
      [a[0], a[1], za],
      [b[0], b[1], zb],
    ])
  }

  dormers(out, fine)
  if (!fine) return
  // lead on the roof along both cheeks of the turret, 17 cm wide
  for (const k of [-1, 1]) {
    const p = [on(c + k * b, L + 0.03), on(c + k * e, L - back), on(c + k * (e + 0.17), L - back), on(c + k * (b + 0.17), L + 0.03)]
    toward(
      m,
      p.map((q): V3 => [q[0] + 0.008, q[1], q[2] + 0.006]),
      [1, 0, 0.6],
      LEAD,
    )
  }
  coverTiles(m, [RX, y0 + 0.05, RZ - 0.01], [RX, 4.85, RZ - 0.01])
  // lead where the front roof meets the slates, a hand's breadth on both sides
  strip(m, [L + 0.2, WEST - 0.13, FRONT_EAVES + 0.09], [xs, WEST - 0.13, hip + 0.02], [0, 0.14, 0], [1, 0, 0.6])
  strip(m, [L - 0.02, WEST - 0.012, 13.6], [xs, WEST - 0.012, hip - 0.02], [0, 0, 0.13], [0, -1, 0])
  strip(m, [L + 0.2, y0 + 0.02, FRONT_EAVES + 0.09], [RX + 0.1, y0 + 0.02, RZ - 0.13], [0, 0.17, 0], [1, 0, 0.6])
  // wing: cover tiles on hips and ridge. The rows of tiles come from the texture, which gives every tile its own shade.
  tube(m, [P, A, B], 0.12, 6, tone(TILES, 0.9))
  tube(m, [B, kink(e1 - 1), eave(e1)], 0.12, 6, tone(TILES, 0.88))
  tube(m, [Q, A], 0.12, 6, tone(TILES, 0.88))
}
/** Dormers and skylight of the wing: slated boxes with a sloping lid. The first two are seen in the photos. */
function dormers(out: Part, fine: boolean) {
  const m = out.m
  for (const s0 of [5.22, 11.83]) {
    const s1 = s0 + 1.04,
      f = -0.4, // the front lies this far behind the wall
      [z0, z1, z2] = [16.85, 18.6, 19.45],
      q = (s: number, d: number, h: number) => south(s, d, h),
      deep = -2.05
    toward(m, [q(s0, f, z0), q(s1, f, z0), q(s1, f, z1), q(s0, f, z1)], [1, 0, 0], SLATE)
    toward(m, [q(s0, f, z0), q(s0, f, z1), q(s0, deep, z2), q(s0, deep, z0)], [0, -1, 0], SLATE)
    toward(m, [q(s1, f, z0), q(s1, f, z1), q(s1, deep, z2), q(s1, deep, z0)], [0, 1, 0], SLATE)
    const lid = (h: number, o: number) => [
      q(s0 - o, f + 0.16, z1 + h),
      q(s1 + o, f + 0.16, z1 + h),
      q(s1 + o, deep, z2 + h),
      q(s0 - o, deep, z2 + h),
    ]
    // from afar the lid lies right on the cheeks, as nothing closes the gap under it
    toward(m, fine ? lid(0.1, 0.1) : lid(0, 0.02), [0, 0, 1], { mat: 'metal', tint: '#5a5d60' })
    const wall = new Face(q(s0, f, 0), [Math.sin(1.579), -Math.cos(1.579), 0])
    out.panes.add(wall, 0.2, 16.95, 0.96, 18.45, 0.025, { ...LOOK, w: 0.76, h: 1.5 }, s0 / 20)
    if (!fine) continue
    const [lo, hi] = [lid(-0.08, 0.1), lid(0.1, 0.1)]
    toward(m, [lo[0], lo[1], hi[1], hi[0]], [1, 0, 0], BROWN)
    toward(m, [lo[0], lo[3], hi[3], hi[0]], [0, -1, 0], BROWN)
    toward(m, [lo[1], lo[2], hi[2], hi[1]], [0, 1, 0], BROWN)
    toward(m, lo, [0, 0, -1], BROWN)
    strip(m, q(s0 - 0.03, f + 0.1, z0 + 0.02), q(s1 + 0.03, f + 0.1, z0 + 0.02), [-0.12, 0, 0.09], [1, 0, 1])
  }
  if (!fine) return
  // skylight between them
  const at = (s: number, h: number, k: number): V3 => {
      const x = 9.72 - (h - 17.2) / 1.629 // on the main slope
      return [x + 0.85 * k, s, h + 0.52 * k]
    },
    c = (o: number, k: number): V3[] => [
      at(8.72 + o, 17.4 - o * 0.8, k),
      at(8.72 + o, 18.2 + o * 0.8, k),
      at(7.98 - o, 18.2 + o * 0.8, k),
      at(7.98 - o, 17.4 - o * 0.8, k),
    ]
  const [a, b] = [c(0.07, 0.1), c(0.07, -0.05)]
  for (let i = 0; i < 4; i++) toward(m, [b[i], b[(i + 1) % 4], a[(i + 1) % 4], a[i]], sub(a[i], at(8.35, 17.8, 0)), LEAD)
  toward(m, a, [0.85, 0, 0.52], LEAD)
  toward(m, c(-0.02, 0.112), [0.85, 0, 0.52], { mat: 'lacquer', tint: '#46586a' })
}
