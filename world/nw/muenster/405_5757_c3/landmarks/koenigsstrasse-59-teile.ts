// Königsstraße 59, the late Gothic dress of its upper storeys: stone windows with curtain arches, sunk panels full of tracery,
// ogee gables with a leaf in them, the oriel and the two small turrets.
//
// Coordinates are those of the front: x from its left end, y < 0 out to the street, z above the pavement. Measures come from two
// photos whose cameras were solved together. The pure ornament is repeated here; there are no figures or arms on this house.
import { mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, sweep } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { F } from './markt-parts.ts'

export const TRIM: Paint = { mat: 'plaster', tint: '#c9c0ac' }, // painted stone
  SHADED: Paint = { ...(TRIM as object), k: 0.8 } as Paint, // ground of the sunk panels, where little light comes in
  ZINC: Paint = { mat: 'metal', tint: '#b3b9ba' },
  LEAD: Paint = { mat: 'metal', tint: '#54524e' },
  GREEN: Paint = { mat: 'copper', tint: '#a4bfa8' },
  WHITE = '#e4e2da'

// ---- tools ---------------------------------------------------------------------------------------------
/** Bar along a line on the front, what tracery is made of: `w` wide at its foot, with a ridge or, given `flat`, a level top. All of it stands above our heads, so flanks that look up are left away. */
export function rib(m: Mesh, l: readonly V2[], w: number, d0: number, d1: number, flat = 0) {
  const o = mitres(l, false),
    at = (i: number, s: number, d: number) => F.at(l[i][0] + o[i][0] * s, l[i][1] + o[i][1] * s, d),
    rows: V2[] = flat
      ? [
          [w / 2, d0],
          [flat / 2, d1],
          [-flat / 2, d1],
          [-w / 2, d0],
        ]
      : [
          [w / 2, d0],
          [0, d1],
          [-w / 2, d0],
        ]
  for (let i = 0; i + 1 < l.length; i++)
    for (let k = 0; k + 1 < rows.length; k++) {
      const s = rows[k][0] + rows[k + 1][0]
      if (Math.sign(s) * (o[i][1] + o[i + 1][1]) > 0.9) continue
      m.face([at(i, ...rows[k]), at(i + 1, ...rows[k]), at(i + 1, ...rows[k + 1]), at(i, ...rows[k + 1])])
    }
}
const on = (f: Face, r: readonly V2[], d: number): V3[] => r.map(q => f.at(q[0], q[1], d))
/** Wall with openings cut down to a ground behind it. Nobody sees their lower edges from the street. */
export function fret(m: Mesh, f: Face, ring: readonly V2[], holes: readonly V2[][], d: number, back: number, p: Paint = TRIM) {
  m.face(
    on(f, ring, d),
    p,
    holes.map(h => on(f, h, d)),
  )
  for (const h of holes) {
    m.face(on(f, h, back), SHADED)
    m.paint(p)
    h.forEach((a, i) => {
      const b = h[(i + 1) % h.length]
      if (b[0] > a[0] && Math.abs(b[1] - a[1]) < 0.01) return
      m.face([f.at(...a, d), f.at(...b, d), f.at(...b, back), f.at(...a, back)])
    })
  }
}
/** Slab standing `d` before the wall, with openings. */
export function slab(m: Mesh, ring: readonly V2[], holes: readonly V2[][], d: number, p: Paint = TRIM) {
  m.face(
    on(F, ring, d),
    p,
    holes.map(h => on(F, h, d)),
  )
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([F.at(...a, 0), F.at(...b, 0), F.at(...b, d), F.at(...a, d)])
  })
}
export const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
/** Moulding with closed ends; its upper edge lies at `v`. */
export function ledge(out: Part, u0: number, u1: number, v: number, l: readonly V2[], dirt = 0, d = 0.052, p: Paint = TRIM) {
  mould(
    out.m,
    F,
    [
      [u0, v],
      [u1, v],
    ],
    l,
    p,
  )
  out.m.face(l.map(q => F.at(u0, v + q[1], q[0])))
  out.m.face(l.map(q => F.at(u1, v + q[1], q[0])).reverse())
  if (dirt) out.stain('ledge', F, u0 + 0.06, v + l[0][1] - 0.7, u1 - 0.06, v + l[0][1], dirt, d)
}
export const HOOD: V2[] = [
    [0, -0.23],
    [0.06, -0.215],
    [0.07, -0.15],
    [0.12, -0.1],
    [0.145, -0.085],
    [0.145, -0.03],
    [0, 0],
  ],
  SILL: V2[] = [
    [0, -0.17],
    [0.055, -0.15],
    [0.065, -0.1],
    [0.115, -0.065],
    [0.115, -0.02],
    [0, 0.01],
  ]

// ---- windows -------------------------------------------------------------------------------------------
/** Heights of a storey's windows: lower light, transom, upper light, then the curtain arch cut into the lintel, which hangs in two or three folds. */
type Row = { z0: number; t0: number; t1: number; z1: number; spring: number; rise: number; stop: number; head: 'two' | 'three' | 'arch' }
const FIRST: Row = { z0: 5.37, t0: 6.84, t1: 7.05, z1: 7.67, spring: 7.84, rise: 0.17, stop: 5.95, head: 'two' },
  SECOND: Row = { z0: 9.43, t0: 10.79, t1: 11.03, z1: 11.59, spring: 11.69, rise: 0.25, stop: 9.95, head: 'three' },
  TOP: Row = { z0: 13.7, t0: 14.44, t1: 14.71, z1: 15.26, spring: 15.36, rise: 0.27, stop: 13.96, head: 'three' },
  SPLAY = 0.065,
  DEEP = 0.185
/** Lower edge of a lintel, from right to left. */
function headLine(kind: Row['head'], a: number, b: number, z: number, h: number): V2[] {
  const P = (t: number, v: number): V2 => [b - t * (b - a), z + v * h]
  if (kind === 'two') return [0, 0.26, 0.41, 0.5, 0.59, 0.74, 1].map(t => P(t, (1 - Math.abs(t - 0.5) * 2) ** 2.1))
  if (kind === 'three')
    return (
      [
        [0, 0],
        [0.1, 0.07],
        [0.17, 0.42],
        [0.2, 1],
        [0.35, 0.83],
        [0.5, 0.77],
        [0.65, 0.83],
        [0.8, 1],
        [0.83, 0.42],
        [0.9, 0.07],
        [1, 0],
      ] as V2[]
    ).map(q => P(...q))
  return [0, 1, 2, 3, 4, 5, 6].map(i => P(i / 6, 1 - (i / 3 - 1) ** 2))
}
const look = (w: number, h: number): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: WHITE,
  fw: 0.062,
  deep: DEEP,
  arch: 0,
  room: 'office',
})
/** One light with its upper half behind a transom: jambs square at the foot and bevelled above, panes. Returns the edge of the opening in the stone, whose face lies at `d`. */
function light(out: Part, a: number, b: number, r: Row, d: number, seed: number): V2[] {
  const m = out.m,
    [A, B, i, mid, low, up] = [a - SPLAY, b + SPLAY, d - DEEP, d - 0.1, r.z0 - 0.045, r.stop + 0.07],
    P = (u: number, v: number, e: number) => F.at(u, v, e),
    line = headLine(r.head, A, B, r.spring, r.rise),
    inner = headLine(r.head, a - 0.03, b + 0.03, r.spring - 0.035, r.rise)
  m.paint(TRIM)
  m.face([P(b, low, d), P(b, r.stop, d), P(b, r.stop, i), P(b, low, i)])
  m.face([P(b, r.stop, d), P(B, up, d), P(b, up, i), P(b, r.stop, i)])
  m.face([P(B, up, d), P(B, r.spring, d), P(b, r.spring, i), P(b, up, i)])
  m.face([P(a, r.stop, d), P(a, low, d), P(a, low, i), P(a, r.stop, i)])
  m.face([P(A, up, d), P(a, r.stop, d), P(a, r.stop, i), P(a, up, i)])
  m.face([P(A, r.spring, d), P(A, up, d), P(a, up, i), P(a, r.spring, i)])
  for (let k = 0; k + 1 < line.length; k++)
    m.face([P(...line[k], d), P(...line[k + 1], d), P(...inner[k + 1], mid), P(...inner[k], mid)], {
      ...(TRIM as object),
      k: 0.86,
    } as Paint)
  m.face([P(a - 0.03, r.z1, mid), P(b + 0.03, r.z1, mid), ...inner.map(q => P(...q, mid))], { ...(TRIM as object), k: 0.9 } as Paint)
  m.face([P(a, r.z1, i), P(b, r.z1, i), P(b, r.z1, mid), P(a, r.z1, mid)], TRIM)
  m.face([P(a, low, d), P(b, low, d), P(b, r.z0, i), P(a, r.z0, i)])
  // the transom, weathered on top
  const [l, q, e] = [a - 0.045, b + 0.045, d - 0.055]
  m.face([P(l, r.t0, e), P(q, r.t0, e), P(q, r.t1 - 0.07, e), P(l, r.t1 - 0.07, e)])
  m.face([P(l, r.t1 - 0.07, e), P(q, r.t1 - 0.07, e), P(q, r.t1, i), P(l, r.t1, i)])
  m.face([P(l, r.t0, i), P(q, r.t0, i), P(q, r.t0, e), P(l, r.t0, e)])
  out.panes.add(F, a, r.z0, b, r.t0, i, look(b - a, r.t0 - r.z0), seed % 1)
  out.panes.add(F, a, r.t1, b, r.z1, i, look(b - a, r.z1 - r.t1), (seed + 0.37) % 1)
  return [[a, low], [b, low], [b, r.stop], [B, up], ...line, [A, up], [a, r.stop]]
}
/** Outline of a surround with ears: half its width, foot and head, and the pieces that reach further out. */
function eared(h: number, z0: number, z1: number, ears: [z0: number, z1: number][], by = 0.1): V2[] {
  const r: V2[] = [[h, z0]]
  for (const [a, b] of ears) r.push([h, a], [h + by, a], [h + by, b], [h, b])
  if (Math.abs(r[r.length - 1][1] - z1) < 0.001) r.pop()
  else r.push([h, z1])
  return [...r, ...r.map((q): V2 => [-q[0], q[1]]).reverse()]
}
/** Two lights side by side in their stone surround. Origin: their axis, at the height of the pavement. */
export function pairOf(which: 'first' | 'second' | 'top', seed: number): Part {
  const out = new Part(),
    r = which === 'first' ? FIRST : which === 'second' ? SECOND : TOP,
    [n, w] = which === 'top' ? [0.205, 0.71] : [0.115, 0.715],
    holes = [light(out, -w, -n, r, 0.04, seed), light(out, n, w, r, 0.04, seed + 0.53)],
    ring =
      which === 'first'
        ? eared(0.99, 5.22, 8.2, [
            [6.94, 7.1],
            [7.81, 8.2],
          ])
        : which === 'second'
          ? eared(0.985, 9.26, 12.16, [[10.95, 11.09]])
          : eared(1.08, 13.55, 15.8, [[14.62, 14.75]], 0.085)
  slab(out.m, ring, holes, 0.04)
  if (which === 'first') ledge(out, -1.13, 1.13, 8.36, HOOD, 0.35)
  if (which === 'second') {
    ledge(out, -1.09, 1.09, 9.36, SILL, 0.3)
    ledge(out, -1.12, 1.12, 12.29, HOOD, 0.35)
  }
  if (which === 'top') {
    ledge(out, -1.24, 1.24, 15.93, HOOD, 0.3)
    ledge(out, -1.2, 1.2, 13.68, SILL)
  }
  return out
}

// ---- sunk panels ---------------------------------------------------------------------------------------
const [GROUND, FACE] = [-0.04, 0.028] // depth of the ground of a panel, and how far its bars reach
/** Panel of three fields below the first floor: four bladders whirl round a quatrefoil. */
export function whirls(): Part {
  const out = new Part(),
    m = out.m,
    [H, z0, z1] = [0.768, 4.63, 5.12],
    w = (2 * H) / 3
  fret(m, F, rect(-0.99, 4.5, 0.99, 5.26), [rect(-H, z0, H, z1)], 0.04, GROUND)
  m.face([F.at(-0.99, 4.5, 0), F.at(-0.99, 4.5, 0.04), F.at(-0.99, 5.26, 0.04), F.at(-0.99, 5.26, 0)], TRIM)
  m.face([F.at(0.99, 4.5, 0.04), F.at(0.99, 4.5, 0), F.at(0.99, 5.26, 0), F.at(0.99, 5.26, 0.04)])
  for (const u of [-w, 0, w])
    for (let k = 0; k < 4; k++) {
      const at = (l: V2[]) =>
        l.map((q): V2 => {
          let [x, y] = q
          for (let i = 0; i < k; i++) [x, y] = [y, -x]
          return [u + (x * w) / 2, (z0 + z1) / 2 + (y * (z1 - z0)) / 2]
        })
      // the long bow round the head of one bladder and over the head of the next, and the bow that closes the middle
      rib(
        m,
        at([
          [-1, 0.7],
          [-0.78, 0.48],
          [-0.42, 0.49],
          [0, 0.8],
          [0.4, 0.95],
          [0.78, 0.78],
          [1, 0.4],
        ]),
        0.05,
        GROUND,
        FACE,
        0.024,
      )
      rib(
        m,
        at([
          [0, 0.8],
          [0.32, 0.5],
          [0.58, 0.14],
          [0.84, -0.22],
        ]),
        0.046,
        GROUND,
        FACE - 0.006,
        0.02,
      )
      // the nose between two lobes of the quatrefoil
      const nose = at([
          [0.26, 0.6],
          [0.28, 0.43],
          [0.2, 0.2],
          [0.43, 0.28],
          [0.6, 0.26],
        ]),
        d = FACE - 0.014
      m.face(on(F, nose, d), TRIM)
      for (let i = 0; i < 4; i++)
        m.face([F.at(...nose[i], GROUND), F.at(...nose[i + 1], GROUND), F.at(...nose[i + 1], d), F.at(...nose[i], d)])
    }
  for (const u of [-w / 2, w / 2])
    rib(
      m,
      [
        [u, z0],
        [u, z1],
      ],
      0.04,
      GROUND,
      FACE,
      0.016,
    )
  return out
}
/** Panel of three fields below the second floor: circles that cut each other and leave four petals in every field. */
export function petals(): Part {
  const out = new Part(),
    m = out.m,
    [H, z0, z1] = [0.775, 8.58, 9.1],
    r = H / 3
  fret(m, F, rect(-0.965, 8.3, 0.965, 9.3), [rect(-H, z0, H, z1)], 0.04, GROUND)
  m.face([F.at(-0.965, 8.3, 0), F.at(-0.965, 8.3, 0.04), F.at(-0.965, 9.3, 0.04), F.at(-0.965, 9.3, 0)], TRIM)
  m.face([F.at(0.965, 8.3, 0.04), F.at(0.965, 8.3, 0), F.at(0.965, 9.3, 0), F.at(0.965, 9.3, 0.04)])
  for (const u of [-2 * r, 0, 2 * r])
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        for (const k of [0, 1]) {
          const l = [0, 1, 2, 3].map((i): V2 => {
            const [s, c] = [Math.sin((i * Math.PI) / 6), 1 - Math.cos((i * Math.PI) / 6)]
            return [u + x * r * (k ? s : c), (z0 + z1) / 2 + y * ((z1 - z0) / 2) * (k ? c : s)]
          })
          rib(m, l, 0.04, GROUND, FACE)
        }
  return out
}
/** What crowns the windows of the second floor: an ogee arch over two cusped ones, a leaf with four lobes between them, a small cap on the tip. */
export function crown(): Part {
  const out = new Part(),
    m = out.m,
    Z = 12.27,
    half: V2[] = [
      [0.985, Z],
      [0.985, 12.87],
      [0.4, 12.87],
      [0.4, 13.07],
      [0.2, 13.07],
      [0.2, 13.4],
    ]
  slab(m, [...half, ...half.map((q): V2 => [-q[0], q[1]]).reverse()], [], 0.03)
  for (const s of [-1, 1]) {
    const go = (l: V2[]) => (s > 0 ? l : [...l].reverse()).map((q): V2 => [s * q[0], q[1]])
    rib(
      m,
      go([
        [0.885, Z],
        [0.875, 12.45],
        [0.79, 12.62],
        [0.62, 12.74],
        [0.42, 12.82],
        [0.25, 12.92],
        [0.13, 13.08],
        [0.06, 13.3],
      ]),
      0.15,
      0.03,
      0.115,
      0.07,
    )
    const c = 0.415,
      ring = (r: number, a: number): V2 => [c + r * Math.cos((a * Math.PI) / 180), Z + 0.05 + r * 1.02 * Math.sin((a * Math.PI) / 180)]
    rib(
      m,
      go([[c + 0.36, Z], ring(0.355, 25), ring(0.355, 60), ring(0.355, 95), ring(0.355, 130), ring(0.36, 165), [c - 0.37, Z]]),
      0.06,
      0.03,
      0.085,
      0.025,
    )
    for (const [a, b] of [
      [4, 62],
      [118, 176],
    ])
      rib(m, go([ring(0.34, a), ring(0.215, (a + b) / 2 + (a < 90 ? 6 : -6)), ring(0.34, b)]), 0.04, 0.03, 0.07)
  }
  // the leaf: four lobes with a raised rib in the middle, and a bud
  const P = (x: number, y: number, d: number) => F.at(x, 12.8 + y, d)
  m.paint(TRIM)
  for (let k = 0; k < 4; k++) {
    const t = (q: V2, d: number) => {
      const a = (k * Math.PI) / 2,
        [c, s] = [Math.cos(a), Math.sin(a)]
      return P((q[0] * c - q[1] * s) * (k % 2 ? 1 : 1.05), q[0] * s + q[1] * c, d)
    }
    const [o, l, r, e] = [t([0, 0], 0.09), t([0.12, -0.075], 0.035), t([0.12, 0.075], 0.035), t([0.25, 0], 0.045)],
      h = t([0.13, 0], 0.1)
    m.face([o, l, h])
    m.face([l, e, h])
    m.face([e, r, h])
    m.face([r, o, h])
  }
  box(m, F.at(0, 12.77, 0.09), 0.06, 0.05, 0.06, 0, TRIM, true)
  box(m, [0, -0.07, 13.26], 0.13, 0.13, 0.14, Math.PI / 4, TRIM)
  box(m, [0, -0.08, 13.38], 0.2, 0.2, 0.06, Math.PI / 4, TRIM, true)
  box(m, [0, -0.08, 13.44], 0.27, 0.27, 0.12, Math.PI / 4, TRIM, true)
  return out
}

// ---- the oriel -----------------------------------------------------------------------------------------
export const ORIEL = { x0: 3.68, x1: 7.03, out: 0.62 }
/** Thin round shaft at a corner of the oriel, with a ring near its foot and a small leafy head. Origin: its foot. */
function shaftOf(h: number): Part {
  const out = new Part()
  lathe(
    out.m,
    [0, 0, 0],
    [
      [0.07, 0],
      [0.07, 0.06],
      [0.043, 0.1],
      [0.043, h - 0.3],
      [0.06, h - 0.27],
      [0.045, h - 0.23],
      [0.1, h - 0.05],
      [0.1, h],
    ],
    6,
    TRIM,
    -Math.PI * 1.15,
    Math.PI * 0.15,
  )
  return out
}
/** Pointed niche with two cusps, `w` wide and `h` high, standing at u, v. */
const niche = (u: number, v: number, w: number, h: number): V2[] => {
  const k = w / 2,
    r: V2[] = [
      [k, 0],
      [k, h - 0.2],
      [k * 0.55, h - 0.165],
      [k * 0.72, h - 0.1],
      [k * 0.4, h - 0.05],
    ]
  return [...r, [0, h] as V2, ...r.map((q): V2 => [-q[0], q[1]]).reverse()].map((q): V2 => [u + q[0], v + q[1]])
}
export function oriel(out: Part, fine: boolean) {
  const { x0, x1, out: D } = ORIEL,
    m = out.m,
    bay = new Part(),
    b = bay.m,
    path: V2[] = [
      [x0, 0.02],
      [x0, -D],
      [x1, -D],
      [x1, 0.02],
    ],
    lights: V2[] = [
      [4.2, 4.69],
      [4.9, 5.83],
      [6.07, 6.55],
    ]
  if (!fine) {
    F.block(m, x0, 4.45, x1, 12.4, 0, D, TRIM)
    F.block(m, x0 - 0.14, 8.15, x1 + 0.12, 8.36, 0, D + 0.13, TRIM)
    F.block(m, x0 - 0.14, 12.1, x1 + 0.12, 12.42, 0, D + 0.13, TRIM)
    for (const [z0, z1] of [
      [5.34, 7.66],
      [9.44, 11.63],
    ])
      for (const [u, v] of lights) out.panes.add(F, u, z0, v, z1, D + 0.03, { ...look(v - u, z1 - z0), transom: 0.68 }, u)
  } else {
    // front, from below: blind arcade, windows, panel of tracery, windows
    const zone = (z0: number, z1: number, holes: V2[][]) =>
        b.face(
          on(F, rect(x0, z0, x1, z1), 0),
          TRIM,
          holes.map(h => on(F, h, 0)),
        ),
      n = 10,
      w = (6.56 - 4.09) / n
    fret(
      b,
      F,
      rect(x0, 4.55, x1, 5.22),
      [
        niche(3.885, 4.65, 0.2, 0.47),
        ...Array.from({ length: n }, (_, i) => niche(4.09 + (i + 0.5) * w, 4.65, w - 0.045, 0.47)),
        niche(6.76, 4.65, 0.2, 0.47),
      ],
      0,
      -0.06,
    )
    zone(
      5.22,
      8.25,
      lights.map(([u, v], i) => light(bay, u, v, { ...FIRST, z0: 5.34, spring: 7.82, rise: 0.27 * (v - u + 0.1) }, 0, 0.13 + 0.29 * i)),
    )
    fret(
      b,
      F,
      rect(x0, 8.25, x1, 9.3),
      [niche(3.875, 8.63, 0.2, 0.52), rect(4.08, 8.62, 6.58, 9.15), niche(6.78, 8.63, 0.2, 0.52)],
      0,
      -0.06,
    )
    zone(
      9.3,
      12.2,
      lights.map(([u, v], i) =>
        light(
          bay,
          u,
          v,
          { ...SECOND, t0: 10.86, t1: 11.07, z1: 11.63, head: 'arch', spring: 11.76, rise: 0.12 + 0.1 * (v - u) },
          0,
          0.61 + 0.23 * i,
        ),
      ),
    )
    // four pointed quatrefoils: arcs from one field cross those of the next
    const [z0, z1, c] = [8.62, 9.15, 2.5 / 4]
    for (let i = 0; i < 4; i++) {
      const u = 4.08 + (i + 0.5) * c
      for (const s of [-1, 1])
        for (const k of [0, 1]) {
          const y = (t: number) => (k ? z1 - (z1 - z0) * t : z0 + (z1 - z0) * t),
            arcOf = (
              [
                [1, 0],
                [0.86, 0.3],
                [0.64, 0.6],
                [0.36, 0.84],
                [0, 1],
              ] as V2[]
            ).map((q): V2 => [u + (s * q[0] * c) / 2, y(q[1])]),
            l = k ? arcOf.slice(0, -1).concat([[u + s * 0.05 * c, y(0.99)]]) : arcOf
          rib(b, l, 0.05, -0.06, 0.004, 0.02)
          rib(
            b,
            (
              [
                [0.72, 0.42],
                [0.44, 0.47],
                [0.42, 0.74],
              ] as V2[]
            ).map((q): V2 => [u + (s * q[0] * c) / 2, y(k ? 0.98 - q[1] + 0.02 : q[1])]),
            0.036,
            -0.06,
            -0.004,
          )
        }
    }
    out.put(bay, [0, -D, 0])
    // its two sides, each with a narrow window in both storeys
    for (const s of [-1, 1]) {
      const f = s < 0 ? new Face([x0, 0, 0], [-1, 0, 0]) : new Face([x1, -D, 0], [1, 0, 0]),
        c = s < 0 ? D * 0.47 : D * 0.53,
        cut: V2[][] = [rect(c - 0.13, 5.34, c + 0.13, 7.7), rect(c - 0.13, 9.44, c + 0.13, 11.7)]
      fret(m, f, rect(0, 4.55, D, 5.25), [niche(c - 0.12, 4.65, 0.19, 0.47), niche(c + 0.12, 4.65, 0.19, 0.47)], 0, -0.05)
      fret(m, f, rect(0, 8.2, D, 9.3), [niche(c, 8.63, 0.36, 0.52)], 0, -0.05)
      m.face(on(f, rect(0, 5.25, D, 8.2), 0), TRIM, [on(f, cut[0], 0)])
      m.face(on(f, rect(0, 9.3, D, 12.2), 0), TRIM, [on(f, cut[1], 0)])
      for (const h of cut) {
        m.paint(TRIM)
        h.forEach((q, i) => m.face([f.at(...q, 0), f.at(...h[(i + 1) % 4], 0), f.at(...h[(i + 1) % 4], -0.17), f.at(...q, -0.17)]))
        const t = h[0][1] + (h[2][1] - h[0][1]) * 0.64
        f.block(m, h[0][0], t, h[1][0], t + 0.17, -0.17, -0.05, TRIM)
        out.panes.add(f, h[0][0], h[0][1], h[1][0], t, -0.17, look(0.26, t - h[0][1]), 0.3)
        out.panes.add(f, h[0][0], t + 0.17, h[1][0], h[2][1], -0.17, look(0.26, h[2][1] - t - 0.17), 0.8)
      }
    }
    for (const [z, h] of [
      [5.42, 2.4],
      [9.55, 2.28],
    ]) {
      const shaft = shaftOf(h)
      out.put(shaft, [x0 + 0.02, -D + 0.02, z], -Math.PI / 4)
      out.put(shaft, [x1 - 0.02, -D + 0.02, z], Math.PI / 4)
    }
    sweep(
      m,
      path,
      [
        [0, 5.12],
        [0.035, 5.13],
        [0.04, 5.17],
        [0.08, 5.2],
        [0.08, 5.27],
        [0, 5.32],
      ],
      0,
      TRIM,
      false,
      false,
    )
    sweep(
      m,
      path,
      [
        [0, 8.12],
        [0.05, 8.13],
        [0.06, 8.19],
        [0.13, 8.25],
        [0.14, 8.33],
        [0, 8.38],
      ],
      0,
      TRIM,
      false,
      false,
    )
    sweep(
      m,
      path,
      [
        [0, 9.2],
        [0.055, 9.21],
        [0.065, 9.26],
        [0.11, 9.3],
        [0.11, 9.36],
        [0, 9.41],
      ],
      0,
      TRIM,
      false,
      false,
    )
    sweep(
      m,
      path,
      [
        [0, 12.08],
        [0.05, 12.1],
        [0.06, 12.17],
        [0.13, 12.24],
        [0.14, 12.33],
      ],
      0,
      TRIM,
      false,
      false,
    )
    sweep(
      m,
      path,
      [
        [0.14, 12.33],
        [0.165, 12.33],
        [0.165, 12.43],
        [0.1, 12.45],
      ],
      0,
      LEAD,
      false,
      false,
    )
    for (const [v, h] of [
      [8.12, 0.45],
      [12.08, 0.4],
    ])
      out.stain('ledge', new Face([0, -D, 0], [0, -1, 0]), x0 + 0.1, v - h, x1 - 0.1, v, 0.35)
  }
  // the foot: a hollow moulding under a broad slab
  const foot: V2[] = fine
    ? [
        [-0.26, 4.1],
        [-0.2, 4.2],
        [-0.09, 4.29],
        [0.03, 4.34],
        [0.04, 4.4],
        [0.13, 4.42],
        [0.13, 4.53],
        [0, 4.6],
      ]
    : [
        [-0.26, 4.1],
        [0.13, 4.42],
        [0.13, 4.6],
      ]
  sweep(m, path, foot, 0, TRIM, false, false)
  m.face(
    [
      [x0 + 0.26, -D + 0.26, 4.1],
      [x0 + 0.26, 0.02, 4.1],
      [x1 - 0.26, 0.02, 4.1],
      [x1 - 0.26, -D + 0.26, 4.1],
    ],
    TRIM,
  )
  // copper roof, leaning against the sill of the gable's window
  const [e, z, t, a, c] = [0.17, 12.43, 13.46, 4.26, 6.4]
  m.face(
    [
      [x0 - e, -D - e, z],
      [x1 + e, -D - e, z],
      [c, -0.02, t],
      [a, -0.02, t],
    ],
    GREEN,
  )
  m.face([
    [x0 - e, 0.02, z],
    [x0 - e, -D - e, z],
    [a, -0.02, t],
  ])
  m.face([
    [x1 + e, -D - e, z],
    [x1 + e, 0.02, z],
    [c, -0.02, t],
  ])
}

// ---- the turrets on both shoulders of the gable ----------------------------------------------------------
export function turret(out: Part, side: -1 | 1) {
  const m = out.m,
    [a, b, y0, y1] = [side < 0 ? -0.19 : 10.3, side < 0 ? 0.37 : 10.86, -0.17, 0.4],
    path: V2[] =
      side < 0
        ? [
            [a, y1],
            [a, y0],
            [b, y0],
            [b, 0.02],
          ]
        : [
            [a, 0.02],
            [a, y0],
            [b, y0],
            [b, y1],
          ],
    front = new Face([a, y0, 0], [0, -1, 0]),
    flank = side < 0 ? new Face([a, y1, 0], [-1, 0, 0]) : new Face([b, y0, 0], [1, 0, 0]),
    inner = side < 0 ? new Face([b, y0, 0], [1, 0, 0]) : new Face([a, 0.02, 0], [-1, 0, 0]),
    W = b - a
  // its foot: rolls that shrink from the side towards the front, which stays flat and carries a leaf in a sunk triangle
  const toe: V2[] = [
      [0, 11.03],
      [0.005, 10.95],
      [0.05, 10.92],
      [0.105, 10.9],
      [0.105, 10.82],
      [0.15, 10.79],
      [0.205, 10.77],
      [0.205, 10.69],
      [0.25, 10.66],
      [0.305, 10.64],
      [0.31, 10.56],
      [0.42, 10.46],
      [W, 10.44],
    ],
    X = (o: number) => (side < 0 ? a + o : b - o),
    toes = (y: number, e = 0): V3[] => [[X(W), y, 11.03], ...toe.map((q): V3 => [X(q[0] + e), y, q[1] + e])],
    plate = toes(y0)
  m.face(side < 0 ? plate : [...plate].reverse(), TRIM)
  for (let i = 0; i + 1 < toe.length; i++) {
    const [p, q] = [toe[i], toe[i + 1]],
      l: V3[] = [
        [X(p[0]), y1, p[1]],
        [X(q[0]), y1, q[1]],
        [X(q[0]), y0, q[1]],
        [X(p[0]), y0, p[1]],
      ]
    m.face(side < 0 ? l : l.reverse())
  }
  const inside: V3[] = [
    [X(W), y0, 10.44],
    [X(W), 0.02, 10.44],
    [X(W), 0.02, 11.03],
    [X(W), y0, 11.03],
  ]
  m.face(side < 0 ? inside : inside.reverse())
  const T = (u: number, v: number, d: number) => F.at(X(u), v, -y0 + d),
    tri = (l: V3[], p?: Paint) => m.face(side < 0 ? l : l.reverse(), p)
  tri([T(0.33, 10.63, 0.011), T(0.5, 10.97, 0.011), T(0.13, 10.97, 0.011)], SHADED)
  for (const [u, v] of [
    [0.33, 10.68],
    [0.46, 10.94],
    [0.19, 10.94],
  ]) {
    const [cu, cv] = [0.325, 10.87],
      [nu, nv] = [-(v - cv) * 0.35, (u - cu) * 0.35],
      [mu, mv] = [(u + cu) / 2, (v + cv) / 2]
    tri([T(cu, cv, 0.035), T(mu - nu, mv - nv, 0.015), T(u, v, 0.02)], TRIM)
    tri([T(cu, cv, 0.035), T(u, v, 0.02), T(mu + nu, mv + nv, 0.015)])
  }
  for (const [f, w] of [
    [front, W],
    [flank, y1 - y0],
  ] as const) {
    fret(m, f, rect(0, 11.02, w, 12.05), [rect(0.075, 11.14, w - 0.075, 11.95)], 0, -0.03)
    fret(m, f, rect(0, 12.46, w, 13.12), [rect(0.075, 12.58, w - 0.075, 13.0)], 0, -0.025)
  }
  inner.panel(m, 0, 11.02, 0.19, 12.05, 0, TRIM)
  inner.panel(m, 0, 12.46, 0.19, 13.12, 0, TRIM)
  const g = new Part(),
    c = W / 2
  g.m.paint(TRIM)
  for (const s of [-1, 1]) {
    const l: V2[] = [
      [c + s * 0.2, 11.55],
      [c + s * 0.19, 11.72],
      [c + s * 0.12, 11.85],
      [c, 11.94],
    ]
    rib(g.m, s > 0 ? l : [...l].reverse(), 0.035, -0.03, 0, 0.012)
    const k: V2[] = [
      [c, 11.9],
      [c + s * 0.04, 11.72],
      [c + s * 0.09, 11.6],
      [c + s * 0.2, 11.53],
    ]
    rib(g.m, k, 0.03, -0.03, -0.005)
  }
  out.on(front, g, 0, 0)
  sweep(
    m,
    path,
    [
      [0, 12.03],
      [0.05, 12.05],
      [0.055, 12.12],
      [0.02, 12.15],
      [0.07, 12.22],
      [0.18, 12.34],
      [0.2, 12.37],
      [0.2, 12.45],
      [0, 12.49],
    ],
    0,
    TRIM,
    false,
    false,
  )
  // a saddle roof of sheet metal, its ridge along the front, dying into the cover of the gable
  const [e, z, t, ym] = [0.05, 13.06, 13.54, (y0 + y1) / 2],
    [p, q] = side < 0 ? [a - e, b + 0.06] : [a - 0.06, b + e],
    x = side < 0 ? p + 0.012 : q - 0.012,
    k: V3[] = [
      [x, y0 - e, z - 0.05],
      [x, y1 + e, z - 0.05],
      [x, ym, t - 0.05],
    ]
  // where it meets the gable its ridge is shorter than its eaves
  const [pt, qt] = side < 0 ? [p, b - 0.02] : [a + 0.02, q]
  m.face(
    [
      [p, y0 - e, z],
      [q, y0 - e, z],
      [qt, ym, t],
      [pt, ym, t],
    ],
    ZINC,
  )
  m.face([
    [q, y1 + e, z],
    [p, y1 + e, z],
    [pt, ym, t],
    [qt, ym, t],
  ])
  m.face([
    [p, y0 - e, z - 0.05],
    [q, y0 - e, z - 0.05],
    [q, y0 - e, z],
    [p, y0 - e, z],
  ])
  m.face([
    [p, y0 - e, z - 0.05],
    [p, y1 + e, z - 0.05],
    [q, y1 + e, z - 0.05],
    [q, y0 - e, z - 0.05],
  ])
  m.face(side < 0 ? [k[1], k[0], k[2]] : k, TRIM)
  // the verge of the small roof seen from the side
  for (const [y, s] of [
    [y0 - e, 1],
    [y1 + e, -1],
  ]) {
    const v: V3[] = [
      [side < 0 ? p : q, y, z - 0.05],
      [side < 0 ? p : q, ym, t - 0.05],
      [side < 0 ? p : q, ym, t],
      [side < 0 ? p : q, y, z],
    ]
    m.face(s * side > 0 ? v : v.reverse(), ZINC)
  }
}
