// The street fronts of Rothenburg 2 above the arcade: thin slabs of sandstone on piers and fields, a pale strip on both sides of
// every window, white casements, iron rails on the first floor, spotlights and lamps.
// Measured in the photo of 12 August 2019 through a solved camera, good to about 3 cm. Everything is drawn on the sheet F of
// markt-parts.ts: u runs from the left end of a front, v is the height above z 59.63, d stands out of the wall.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { lathe, random, tube, type Random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { F, reveal } from './markt-parts.ts'

/** Heights: underside and upper edge of the beam, lower edge of the frieze, underside of the eaves. */
export const BEAM = 3.17,
  TOP = 3.99,
  FRIEZE = 13.72,
  SOFFIT = 14.35
/** Depths: the slabs of the fields lie 2 cm behind those of the piers (their shadows in the photo say so). Far behind all of
 *  them is the dark ground that one sees in the joints. */
const FIELD = -0.022,
  BACK = -0.12,
  JOINT = 0.004
/** Tints of single slabs, measured in the shade against the white of the window frames. A few slabs were renewed in a yellower stone. */
const STONE = ['#a49889', '#a09385', '#a69789', '#a39687', '#a19587', '#a49381', '#9e9284'],
  OCHRE = ['#a58d6d', '#a38a69', '#a1876c']
export const STRIP: Paint = { mat: 'plaster', tint: '#ded8cd' },
  WHITE = '#e6e3da',
  GROUND: Paint = { mat: 'plaster', tint: '#776a59' },
  IRON: Paint = { mat: 'paint', tint: '#25282b' },
  GILT = '#c0943a'

/** One storey: from the band below to the band above, the window, the joints beside it, the raised panel under it. */
const STOREYS: { v0: number; v1: number; win: V2; cuts: number[]; panel?: V2; k: number }[] = [
  { v0: TOP, v1: 7.15, win: [4.47, 7.12], cuts: [5.37, 6.27], k: 0.95 },
  { v0: 7.4, v1: 10.32, win: [8.33, 10.29], cuts: [9.33], panel: [7.59, 8.16], k: 1 },
  { v0: 10.58, v1: FRIEZE, win: [11.53, 13.49], cuts: [12.51], panel: [10.77, 11.33], k: 1.02 },
]
/** Joints of the piers. */
const COURSES = [TOP, 5.09, 6.19, 7.29, 8.35, 9.41, 10.47, 11.56, 12.64, FRIEZE],
  WIDE = 1.43 // the window opening

export type Front = {
  L: number
  /** Left edge of the first bay, width of a bay, from bay to bay, how many. */ bays: [u0: number, w: number, step: number, n: number]
  /** Width of the pale strips. */ strip: number
  /** How light this front is, its corner piers and its beam: soot and rain treat every side differently. */ tone?: number
  corner?: number
  beam?: number
  /** Width of the shadow that the piers throw on the strips to their right, where the sun grazes the front. */ graze?: number
  /** Where the yellower slabs sit: u0, v0, u1, v1. */ warm?: [number, number, number, number][]
  seed: number
}
/** Middles of the free piers. */
export const piersOf = ({ bays: [u0, w, step, n] }: Front) =>
  Array.from({ length: Math.max(0, n - 1) }, (_, i) => u0 + i * step + (w + step) / 2)
/** Middles of the bays. */
export const midsOf = ({ bays: [u0, w, step, n] }: Front) => Array.from({ length: n }, (_, i) => u0 + i * step + w / 2)

const slab = (m: Mesh, u0: number, v0: number, u1: number, v1: number, d: number, p: Paint) =>
  F.panel(m, u0 + JOINT, v0 + JOINT, u1 - JOINT, v1 - JOINT, d, p)
/** The game takes the light of a face from a point 1.3 m along its normal. For the narrow sides of a flat relief that point lies in the
 *  wall, and they come out nearly black. So the normals of all sides drawn since `from` lean out to the street. */
export function lean(m: Mesh, from: number) {
  for (let i = from; i < m.verts; i++) {
    const [x, z] = [m.nor[i * 4], m.nor[i * 4 + 2]]
    if (Math.abs(x) < 100 && Math.abs(z) < 100) continue
    m.nor[i * 4] = x * 0.5
    m.nor[i * 4 + 1] = -110
    m.nor[i * 4 + 2] = z * 0.4
  }
}
/** Rectangle standing on v = 0 around the middle u = 0, made smaller by `by` all round. */
const frameRing = (x: number, h: number, by: number): V2[] => [
  [-x + by, by],
  [x - by, by],
  [x - by, h - by],
  [-x + by, h - by],
]
/** Flat frame between two such rectangles. */
function flat(m: Mesh, a: V2[], b: V2[], d: number, p: Paint) {
  m.paint(p)
  a.forEach((q, i) => {
    const j = (i + 1) % a.length
    m.face([F.at(...q, d), F.at(...a[j], d), F.at(...b[j], d), F.at(...b[i], d)])
  })
}
/** White casement of 3 panes across in a flat frame. The origin is the middle of its lower edge in the plane of the slabs. */
function windowOf(h: number, v0: number, rows: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    x = WIDE / 2,
    look: WindowLook = {
      w: WIDE,
      h,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [3, rows],
      frame: WHITE,
      fw: 0.055,
      deep: 0.06,
      arch: 0,
      room: v0 < 6 ? 'office' : v0 < 10 ? 'home' : 'dark',
    }
  if (!fine) {
    p.panes.add(F, -x, 0, x, h, 0.05, { ...look, fw: 0.09 }, 0.4)
    return p
  }
  const d = -0.055,
    line = v0 < 11,
    [a, b, c] = [frameRing(x, h, 0), frameRing(x, h, 0.055), frameRing(x, h, line ? 0.064 : 0.055)]
  reveal(m, a, -d, { mat: 'plaster', tint: '#8f806d' })
  lean(m, 0)
  flat(m, a, b, d, { mat: 'paint', tint: WHITE })
  // frame and casement lie in one plane, a dark line between them stands for the step; nobody sees it on the third floor
  if (line) flat(m, b, c, d, { mat: 'paint', tint: '#8f8b81' })
  p.panes.add(F, c[0][0], c[0][1], c[2][0], c[2][1], d, look, random(`r2${v0}`)())
  // sill: front, underside, top
  const [s, e] = [-x - 0.025, x + 0.025]
  m.paint({ mat: 'paint', tint: WHITE, k: 0.98 })
  F.panel(m, s, -0.032, e, 0.014, 0.016)
  m.face([F.at(s, 0.014, 0.016), F.at(e, 0.014, 0.016), F.at(e, 0.014, d), F.at(s, 0.014, d)])
  m.face([F.at(s, -0.032, 0), F.at(e, -0.032, 0), F.at(e, -0.032, 0.016), F.at(s, -0.032, 0.016)], { mat: 'paint', tint: '#6f675a' })
  return p
}
/** Iron rail before the lower part of a first-floor window: three fields, each a cross in a ring with a gilt knob. */
function railOf(): Part {
  const p = new Part(),
    m = p.m,
    [x, v0, v1, d] = [0.735, 0.05, 0.53, 0.05],
    w = (2 * x) / 3,
    /** Flat bar from a to b, `t` thick. */
    bar = (a: V2, b: V2, t: number, at = d) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        [s, c] = [(-(b[1] - a[1]) / l) * (t / 2), ((b[0] - a[0]) / l) * (t / 2)]
      m.face([F.at(a[0] - s, a[1] - c, at), F.at(b[0] - s, b[1] - c, at), F.at(b[0] + s, b[1] + c, at), F.at(a[0] + s, a[1] + c, at)])
    }
  m.paint(IRON)
  for (const v of [v0, v1]) {
    bar([-x, v], [x, v], 0.022)
    m.face([F.at(-x, v + 0.011, d), F.at(x, v + 0.011, d), F.at(x, v + 0.011, d - 0.025), F.at(-x, v + 0.011, d - 0.025)])
    m.face([F.at(-x, v - 0.011, d - 0.025), F.at(x, v - 0.011, d - 0.025), F.at(x, v - 0.011, d), F.at(-x, v - 0.011, d)])
  }
  for (const s of [-1, 1]) {
    // the end posts carry a small knob and hold the rail in the wall
    for (const [e, a, b, c] of [
      [0.013, v0 - 0.02, v1 + 0.05, d + 0.012],
      [0.019, v1 + 0.05, v1 + 0.095, d + 0.018],
    ]) {
      F.panel(m, s * x - e, a, s * x + e, b, c)
      m.face([F.at(s * x - e, a, -0.03), F.at(s * x - e, a, c), F.at(s * x - e, b, c), F.at(s * x - e, b, -0.03)])
      m.face([F.at(s * x + e, a, c), F.at(s * x + e, a, -0.03), F.at(s * x + e, b, -0.03), F.at(s * x + e, b, c)])
    }
  }
  for (let i = 0; i < 3; i++) {
    const c = -x + w * (i + 0.5),
      v = (v0 + v1) / 2,
      n = 10,
      on = (k: number, r: number): V2 => [c + Math.cos((k / n) * Math.PI * 2) * r, v + Math.sin((k / n) * Math.PI * 2) * r]
    if (i) bar([c - w / 2, v0], [c - w / 2, v1], 0.016)
    bar([c - w / 2, v0], [c + w / 2, v1], 0.014, d - 0.004)
    bar([c - w / 2, v1], [c + w / 2, v0], 0.014, d - 0.004)
    for (let k = 0; k < n; k++)
      m.face([
        F.at(...on(k, 0.161), d + 0.004),
        F.at(...on(k, 0.174), d + 0.004),
        F.at(...on(k + 1, 0.174), d + 0.004),
        F.at(...on(k + 1, 0.161), d + 0.004),
      ])
    m.face(
      [0, 1, 2, 3].map(k => F.at(c + Math.cos((k / 2) * Math.PI) * 0.03, v + Math.sin((k / 2) * Math.PI) * 0.03, d + 0.016)),
      { mat: 'metal', tint: GILT },
    )
    m.paint(IRON)
  }
  return p
}
/** Half-round grey spotlight that washes the front from an arm before the pier. Origin on the pier, in its middle. */
function spotOf(): Part {
  const p = new Part(),
    m = p.m,
    [r, n, c] = [0.14, 4, 0.17],
    at = (i: number, v: number) => F.at(-Math.cos((i / n) * Math.PI) * r, v, c + Math.sin((i / n) * Math.PI) * r),
    skin: Paint = { mat: 'paint', tint: '#6d6e73' }
  m.paint(skin)
  for (let i = 0; i < n; i++) m.face([at(i, -0.165), at(i + 1, -0.165), at(i + 1, 0.165), at(i, 0.165)])
  const lid = Array.from({ length: n + 1 }, (_, i) => i)
  m.face(
    lid.map(i => at(i, 0.165)),
    { ...skin, k: 0.8 },
  )
  m.face(lid.map(i => at(i, -0.165)).reverse(), { ...skin, k: 0.55 })
  m.paint({ mat: 'paint', tint: '#3a3b3e' })
  m.face([F.at(-0.05, -0.07, 0), F.at(-0.05, -0.07, c), F.at(-0.05, 0.07, c), F.at(-0.05, 0.07, 0)])
  m.face([F.at(0.05, -0.07, c), F.at(0.05, -0.07, 0), F.at(0.05, 0.07, 0), F.at(0.05, 0.07, c)])
  m.face([F.at(-0.05, -0.07, 0), F.at(0.05, -0.07, 0), F.at(0.05, -0.07, c), F.at(-0.05, -0.07, c)])
  return p
}
/** Lamp on a corner pier: a tall milk glass, wider above, under a flat black hat. Origin on the wall at the upper end of its bracket. */
export function lampOf(): Part {
  const p = new Part(),
    m = p.m,
    c = F.at(0, 0, 0.27),
    iron: Paint = { mat: 'metal', tint: '#33372f' }
  F.block(m, -0.095, -0.28, 0.095, 0, 0, 0.27, iron)
  lathe(
    m,
    c,
    [
      [0.1, -0.05],
      [0.16, 0.02],
      [0.155, 0.055],
    ],
    8,
    iron,
  )
  lathe(
    m,
    c,
    [
      [0.145, 0.055],
      [0.185, 0.71],
    ],
    8,
    { mat: 'glow', tint: '#e6e4dc', k: 0.86 },
  )
  lathe(
    m,
    c,
    [
      [0.18, 0.7],
      [0.235, 0.72],
      [0.02, 0.82],
    ],
    8,
    iron,
  )
  tube(
    m,
    [
      [c[0], c[1], 0.8],
      [c[0], c[1], 0.88],
    ],
    0.012,
    3,
    iron,
  )
  return p
}

const inBox = (s: Front, u: number, v: number) => !!s.warm?.some(q => u > q[0] && u < q[2] && v > q[1] && v < q[3])
/** Stone of the slab whose middle is at u, v. */
const stoneAt = (s: Front, r: Random, u: number, v: number, k = 1): Paint => ({
  mat: 'plaster',
  tint: inBox(s, u, v) || r() < 0.035 ? r.pick(OCHRE) : r.pick(STONE),
  k: k * (s.tone ?? 1) * r.range(0.96, 1.04),
})
/** Joints of a row of slabs about 0.72 m wide. */
function cuts(L: number, first: number): number[] {
  const n = Math.max(1, Math.round((L - first) / 0.716)),
    l = [0]
  for (let i = 0; i < n; i++) l.push(first + i * 0.716)
  if (L - l[l.length - 1] < 0.3) l.pop()
  return [...l, L]
}

/** A front from the beam to the eaves. */
export function frontOf(s: Front, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    { L, strip } = s,
    [u0, w, step, n] = s.bays,
    r = random(`rothenburg-2 ${s.seed}`)
  out.hit.face([F.at(0, BEAM), F.at(L, BEAM), F.at(L, SOFFIT), F.at(0, SOFFIT)])
  const wins = STOREYS.map(t => windowOf(t.win[1] - t.win[0], t.win[0], t.win[1] - t.win[0] > 2.2 ? 4 : 3, fine)),
    mids = midsOf(s)
  if (!fine) {
    F.panel(m, 0, BEAM, L, SOFFIT, 0, { mat: 'plaster', tint: '#a39482' })
    for (const c of mids) {
      for (const k of [-1, 1])
        F.panel(m, c + k * (w / 2 - strip / 2) - strip / 2, TOP, c + k * (w / 2 - strip / 2) + strip / 2, FRIEZE, 0.03, STRIP)
      STOREYS.forEach((t, i) => out.on(F, wins[i], c, t.win[0]))
    }
    return out
  }
  F.panel(m, 0, BEAM, L, SOFFIT + 0.1, BACK, GROUND)
  // piers, course by course, with the narrow sides that lead back to the fields
  const edges = [0, ...Array.from({ length: n }, (_, i) => [u0 + i * step, u0 + i * step + w]).flat(), L]
  for (let i = 0; i < edges.length; i += 2) {
    const [a, b] = [edges[i], edges[i + 1]]
    for (let k = 0; k + 1 < COURSES.length; k++)
      slab(m, a, COURSES[k], b, COURSES[k + 1], 0, stoneAt(s, r, (a + b) / 2, (COURSES[k] + COURSES[k + 1]) / 2, a && b < L ? 1 : s.corner))
    m.paint({ mat: 'plaster', tint: '#a08f7c', k: 0.94 })
    const from = m.verts
    if (i) m.face([F.at(a, TOP, BACK), F.at(a, TOP, 0), F.at(a, FRIEZE, 0), F.at(a, FRIEZE, BACK)])
    if (i + 2 < edges.length) m.face([F.at(b, TOP, 0), F.at(b, TOP, BACK), F.at(b, FRIEZE, BACK), F.at(b, FRIEZE, 0)])
    lean(m, from)
  }
  // frieze under the eaves and beam over the arcade
  for (const [first, a, b, k] of [
    [0.36, FRIEZE, SOFFIT, 1],
    [0.25, BEAM, TOP, s.beam ?? 0.94],
  ] as const) {
    const l = cuts(L, first)
    for (let i = 0; i + 1 < l.length; i++) slab(m, l[i], a, l[i + 1], b, 0, stoneAt(s, r, (l[i] + l[i + 1]) / 2, (a + b) / 2, k))
  }
  // the upper edge of the beam before the fields, and the lower one of the frieze
  const rail = railOf()
  for (const c of mids) {
    const [a, e] = [c - w / 2, c + w / 2],
      [f, g] = [a + strip, e - strip],
      [p, q] = [c - WIDE / 2, c + WIDE / 2]
    m.face([F.at(a, TOP, 0), F.at(e, TOP, 0), F.at(e, TOP, BACK), F.at(a, TOP, BACK)], { mat: 'plaster', tint: '#a08e79', k: 0.85 })
    for (const v of [7.15, 10.32]) {
      const h = v === 7.15 ? 0.25 : 0.26,
        l = [a, c - 0.4, c + 0.42, e]
      for (let i = 0; i < 3; i++) slab(m, l[i], v, l[i + 1], v + h, FIELD + 0.008, stoneAt(s, r, l[i], v, 1.03))
    }
    STOREYS.forEach((t, i) => {
      const pale: Paint = { ...(STRIP as object), k: t.k * (s.tone ?? 1) * r.range(0.98, 1.02) } as Paint
      for (const x of [a, g]) {
        const x1 = x === a ? f : e
        // rain leaves the foot of a strip a little darker
        const x0 = x + (x === a && s.graze ? s.graze : JOINT)
        m.face(
          [
            F.at(x0, t.v0 + JOINT, FIELD),
            F.at(x1 - JOINT, t.v0 + JOINT, FIELD),
            F.at(x1 - JOINT, t.v1 - JOINT, FIELD),
            F.at(x0, t.v1 - JOINT, FIELD),
          ],
          pale,
          [],
          z => (z[2] < t.v0 + 1 ? 0.93 : 1),
        )
        if (x0 > x + JOINT) F.panel(m, x, t.v0, x0, t.v1, FIELD, { ...(pale as object), k: 0.62 } as Paint)
      }
      const rows = [t.win[0], ...t.cuts, i === 2 ? t.win[1] : t.v1]
      for (let k = 0; k + 1 < rows.length; k++) {
        slab(m, f, rows[k], p, rows[k + 1], FIELD, stoneAt(s, r, f, rows[k] + 0.4))
        slab(m, q, rows[k], g, rows[k + 1], FIELD, stoneAt(s, r, g, rows[k] + 0.4))
      }
      if (i === 2) slab(m, f, t.win[1], g, t.v1, FIELD, stoneAt(s, r, c, 13.6))
      else F.panel(m, p, t.win[1], q, t.v1, FIELD, stoneAt(s, r, c, t.v1)) // the thin rest over the window
      const thirds = [c - 0.745, c - 0.25, c + 0.25, c + 0.745]
      if (t.panel) {
        const [v0, v1] = t.panel,
          d = FIELD + 0.014
        slab(m, f, t.v0, g, t.win[0], FIELD, stoneAt(s, r, c, t.v0))
        for (let k = 0; k < 3; k++)
          F.panel(m, thirds[k] + (k ? 0.003 : 0), v0, thirds[k + 1] - (k < 2 ? 0.003 : 0), v1, d, stoneAt(s, r, thirds[k], v0, 1.02))
        // its edges, dark as in the photo
        const ring: V2[] = [
          [thirds[0], v0],
          [thirds[3], v0],
          [thirds[3], v1],
          [thirds[0], v1],
        ]
        m.paint({ mat: 'plaster', tint: '#5d5143' })
        const from = m.verts
        ring.forEach((o, k) => {
          const z = ring[(k + 1) % 4]
          if (k !== 2) m.face([F.at(...o, FIELD - 0.006), F.at(...z, FIELD - 0.006), F.at(...z, d), F.at(...o, d)])
        })
        lean(m, from)
      } else {
        const l = [f, c - 0.42, c + 0.3, g]
        for (let k = 0; k < 3; k++) slab(m, l[k], t.v0, l[k + 1], t.win[0], FIELD, stoneAt(s, r, l[k], t.v0, 0.97))
      }
      out.on(F, wins[i], c, t.win[0], FIELD)
      out.stain('sill', F, p - 0.08, t.win[0] - 0.75, q + 0.08, t.win[0] - 0.03, 0.4, FIELD + 0.028)
    })
    out.on(F, rail, c, STOREYS[0].win[0], FIELD)
    // rain runs down the strips and draws dark tongues on the beam
    for (const x of [a + strip / 2, e - strip / 2]) out.stain('ledge', F, x - 0.2, BEAM + 0.1, x + 0.2, TOP, 0.55)
  }
  const spot = spotOf()
  for (const u of piersOf(s)) out.on(F, spot, u, 4.73)
  return out
}
