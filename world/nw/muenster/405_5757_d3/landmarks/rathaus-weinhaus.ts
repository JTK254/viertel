// Stadtweinhaus (1615, rebuilt after the war): sandstone front with a gable of scrolls and obelisks, the "Sentenzbogen" with
// its balcony before the door, a long brick house behind. Own axes: x 0 is the middle of the front, y 0 its face.
//
// Johann van Bocholt (died 1631) carved the front in 1615; its ornaments were renewed in 1880 and 1883 (Geisberg 1934, pages 314 to 322).
// The rebuilding of the 1950s repeats them, by a sculptor nobody names. So heads and figures stand here only where the front already had
// them in K. E. O. Fritsch, Denkmäler deutscher Renaissance, 1888 (in the public domain): two keystones and three blocks of the
// Sentenzbogen, five allegories in the posts of its balcony, the arms between lions. Everything else is plain.
import { baluster, column, holeOf, lump, mould, type Opening, wall } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { mullioned } from './rathaus-body.ts'
import { carved, flip, GILT, INK, LEAD, LEADED, lightproof, plate, reveal, shaded, shift, statue, TILE } from './rathaus-gothic.ts'

export const WARM: Paint = { mat: 'dressed', tint: '#dacba9' },
  TRIM: Paint = { mat: 'stone', tint: '#d2c5a4' },
  GREY: Paint = { mat: 'stone', tint: '#a8a091' },
  BRICKS: Paint = { mat: 'brick', tint: '#7f4c3a' }
const WHITE: Paint = { mat: 'paint', tint: '#e9e6dd' },
  RED: Paint = { mat: 'paint', tint: '#b0453a' },
  SILVER: Paint = { mat: 'plain', tint: '#c4c1b8' }
const both = [-1, 1] as const
const wallAt = (y: number) => new Face([0, y, 0], [0, -1, 0])
const rect = (x0: number, z0: number, x1: number, z1: number): V2[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
]
/** Round arch from the left springer over the top to the right one. */
const arc = (c: number, r: number, z: number, n = 14): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => [c - r * Math.cos((Math.PI * i) / n), z + r * Math.sin((Math.PI * i) / n)] as V2)
/** Adds a polygon so that it looks up (or to the side the given direction points to). */
export function facet(m: Mesh, q: V3[], p: Paint, to: V3 = [0, 0, 1]) {
  const [a, b, c] = q,
    u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  m.face(n[0] * to[0] + n[1] * to[1] + n[2] * to[2] > 0 ? q : [...q].reverse(), p)
}

/** White wooden window with leaded panes behind a plain stone edge. */
function whiteWindow(w: number, h: number, t: number, fine: boolean): Part {
  const p = new Part(),
    f = wallAt(0)
  if (!fine) {
    f.panel(p.m, -w / 2, 0, w / 2, h, 0.12, { mat: 'paint', tint: '#6d7680' })
    return p
  }
  reveal(p.m, f, rect(-w / 2, 0, w / 2, h), -0.2, 0, shaded(TRIM, 0.85))
  p.panes.add(
    new Face([-w / 2, 0, 0], [0, -1, 0]),
    0,
    0,
    w,
    h,
    -0.17,
    { ...LEADED, w, h, bars: [6, Math.round(h * 4.4)] as [number, number], fw: 0.009, frame: '#7f8688', room: 'dark' },
    0.45,
  )
  const bar = (x0: number, z0: number, x1: number, z1: number) => f.block(p.m, x0, z0, x1, z1, -0.18, -0.12, WHITE)
  bar(-w / 2, 0, w / 2, 0.07)
  bar(-w / 2, h - 0.06, w / 2, h)
  for (const s of both) bar(s > 0 ? w / 2 - 0.06 : -w / 2, 0, s > 0 ? w / 2 : -w / 2 + 0.06, h)
  bar(-0.05, 0, 0.05, h)
  if (t) bar(-w / 2, t - 0.045, w / 2, t + 0.045)
  f.block(p.m, -w / 2 - 0.06, -0.08, w / 2 + 0.06, 0, -0.2, 0.04, shaded(TRIM, 0.9))
  return p
}
/** Two narrow lights with a stone post between them. */
function twin(w: number, h: number, fine: boolean): Part {
  const p = new Part(),
    f = wallAt(0),
    q = w / 2 - 0.06
  if (!fine) {
    f.panel(p.m, -w / 2, 0, w / 2, h, 0.12, { mat: 'paint', tint: '#6d7680' })
    return p
  }
  reveal(p.m, f, rect(-w / 2, 0, w / 2, h), -0.2, 0, shaded(TRIM, 0.85))
  f.block(p.m, -0.06, 0, 0.06, h, -0.2, 0, TRIM)
  for (const x of [-w / 2, 0.06]) {
    p.panes.add(
      new Face([x, 0, 0], [0, -1, 0]),
      0,
      0,
      q,
      h,
      -0.17,
      { ...LEADED, w: q, h, bars: [3, Math.round(h * 4.4)] as [number, number], fw: 0.009, frame: '#7f8688', room: 'dark' },
      0.5,
    )
    for (const [a, b, c, d] of [
      [0, 0, 0.045, h],
      [q - 0.045, 0, q, h],
      [0, 0, q, 0.05],
      [0, h - 0.05, q, h],
    ])
      f.block(p.m, x + a, b, x + c, d, -0.18, -0.13, WHITE)
  }
  return p
}

/** Obelisk of the gable: small pedestal, banded needle, golden ball with a flame. */
function obelisk(ped: number, h: number, fine: boolean, w = 0.46): Part {
  const p = new Part(),
    m = p.m,
    a = w * 0.4,
    b = 0.055
  box(m, [0, 0, 0], w * 0.86, w * 0.86, ped, 0, GREY)
  if (fine)
    for (const [z, k, t] of [
      [0, 1.15, 0.08],
      [ped - 0.2, 1.02, 0.05],
      [ped - 0.12, 1.12, 0.05],
      [ped - 0.07, 1.28, 0.07],
    ])
      box(m, [0, 0, z], w * k, w * k, t, 0, GREY, true)
  const needle = (z0: number, z1: number, r0: number, r1: number) => {
    m.paint(GREY)
    for (let i = 0; i < 4; i++) {
      const c = Math.cos((i * Math.PI) / 2),
        s = Math.sin((i * Math.PI) / 2),
        P = (x: number, y: number, z: number): V3 => [x * c - y * s, x * s + y * c, z]
      m.face([P(-r0, -r0, z0), P(r0, -r0, z0), P(r1, -r1, z1), P(-r1, -r1, z1)])
    }
  }
  const n = fine ? 6 : 1
  for (let i = 0; i < n; i++) {
    // each block is a little wider at its foot than the one below at its head
    const r = (k: number) => a + (b - a) * k,
      z0 = ped + (h * i) / n,
      z1 = ped + (h * (i + 1)) / n
    needle(z0, z1, r(i / n) + (fine ? 0.018 : 0), r((i + 1) / n) - 0.004)
    if (fine && i) box(m, [0, 0, z0 - 0.012], (r(i / n) + 0.018) * 2, (r(i / n) + 0.018) * 2, 0.012, 0, GREY, true)
  }
  const z = ped + h
  if (fine)
    for (const s of both)
      tube(m, [[0, 0, z + 0.27], [s * 0.1, 0, z + 0.29], [s * 0.115, 0, z + 0.38], [s * 0.1, 0, z + 0.48]], i => [0.02, 0.022, 0.018, 0.006][i], 5, GILT, true) // prettier-ignore
  lathe(
    m,
    [0, 0, z - 0.02],
    fine
      ? [
          [0.04, 0],
          [0.05, 0.05],
          [0.1, 0.1],
          [0.115, 0.17],
          [0.09, 0.24],
          [0.04, 0.28],
          [0.035, 0.32],
          [0.06, 0.4],
          [0.05, 0.5],
          [0.02, 0.62],
          [0, 0.7],
        ]
      : [
          [0.1, 0.1],
          [0.1, 0.35],
          [0, 0.65],
        ],
    fine ? 10 : 4,
    GILT,
  )
  return p
}

/** Right half of the gable with its scrolls, tier by tier: base, scroll, wall above. Read off a straight photo, metres from the middle axis.
 * Between the hook that hangs from the wall and the horn that curls up from below there is open sky. */
const TIERS: { z: number; top: number; half: number; scroll: V2[]; rough: V2[] }[] = [
  {
    z: 11.27,
    top: 14.03,
    half: 6.18,
    scroll: [
      [7.24, 11.27], [7.4, 11.56], [7.45, 11.8], [7.4, 12.02], [7.26, 12.18], [7.03, 12.28], [6.72, 12.3], [6.32, 12.3], [6.23, 12.18], [6.34, 12.09], [6.32, 11.98], [6.38, 11.9], [6.33, 11.82], [6.24, 11.86],
      [6.1, 11.81], [5.94, 11.92], [5.82, 12.1], [5.76, 12.31], [5.79, 12.53], [5.86, 12.65], [5.95, 12.67], [6.0, 12.59], [6.0, 12.49], [6.07, 12.45], [6.15, 12.48], [6.18, 12.58], [6.18, 12.95],
    ], // prettier-ignore
    rough: [[7.4, 11.27], [7.4, 12.2], [6.3, 12.3], [5.8, 11.95], [6.18, 12.9]], // prettier-ignore
  },
  {
    z: 14.03,
    top: 16.9,
    half: 4.39,
    scroll: [
      [6.14, 14.03], [6.08, 14.19], [5.96, 14.29], [5.82, 14.34], [5.75, 14.55], [5.4, 14.55], [5.36, 14.66], [5.26, 14.8], [5.12, 14.9], [4.89, 14.94], [4.85, 15.06], [4.95, 15.26], [5.03, 15.48], [5.0, 15.65],
      [4.91, 15.72], [4.79, 15.71], [4.73, 15.62], [4.72, 15.48], [4.81, 15.5], [4.83, 15.42], [4.72, 15.34], [4.5, 15.37], [4.27, 15.5], [4.11, 15.72], [4.05, 15.91], [4.08, 16.04], [4.17, 16.08],
      [4.23, 16.01], [4.21, 15.82], [4.34, 15.79], [4.39, 15.91], [4.39, 16.2],
    ], // prettier-ignore
    rough: [[6.1, 14.03], [5.9, 14.4], [5.2, 14.85], [5.0, 15.6], [4.4, 15.3], [4.1, 15.8], [4.39, 16.2]], // prettier-ignore
  },
  {
    z: 16.9,
    top: 19.35,
    half: 2.54,
    scroll: [
      [4.43, 16.9], [4.46, 17.07], [4.4, 17.19], [4.28, 17.26], [4.07, 17.33], [3.96, 17.45], [3.58, 17.45], [3.5, 17.35], [3.38, 17.29], [3.2, 17.33], [3.08, 17.44], [3.03, 17.56], [3.05, 17.67],
      [3.16, 17.79], [3.23, 17.94], [3.23, 18.11], [3.14, 18.27], [3.02, 18.33], [2.9, 18.29], [2.86, 18.18], [2.85, 18.06], [2.95, 18.03], [2.98, 17.96], [2.88, 17.9], [2.72, 17.9], [2.6, 17.94],
      [2.52, 18.05], [2.41, 18.1], [2.32, 18.08], [2.29, 18.21], [2.3, 18.34], [2.36, 18.4], [2.41, 18.32], [2.42, 18.18], [2.5, 18.17], [2.54, 18.31], [2.54, 18.6],
    ], // prettier-ignore
    rough: [[4.4, 16.9], [4.3, 17.3], [3.5, 17.4], [3.1, 17.6], [3.1, 18.3], [2.4, 18.0], [2.54, 18.6]], // prettier-ignore
  },
  {
    z: 19.35,
    top: 21.87,
    half: 1.12,
    scroll: [
      [2.56, 19.35], [2.56, 19.58], [2.43, 19.77], [2.17, 19.91], [2.1, 20.1], [1.43, 20.1], [1.4, 19.93], [1.2, 19.85], [0.94, 19.94], [0.74, 20.15], [0.64, 20.4], [0.66, 20.68], [0.75, 20.83],
      [0.87, 20.79], [0.91, 20.59], [1.0, 20.51], [1.08, 20.62], [1.12, 20.95],
    ], // prettier-ignore
    rough: [[2.5, 19.35], [2.4, 19.8], [1.4, 20.0], [0.9, 19.95], [0.7, 20.4], [1.12, 20.9]], // prettier-ignore
  },
  {
    z: 21.87,
    top: 23.2,
    half: 0.43,
    scroll: [
      [1.02, 21.87], [1.04, 22.17], [0.9, 22.38], [0.83, 22.46], [0.87, 22.61], [0.77, 22.74], [0.65, 22.73], [0.61, 22.63], [0.69, 22.57], [0.62, 22.5], [0.48, 22.56], [0.43, 22.8],
    ], // prettier-ignore
    rough: [[1.0, 21.87], [0.9, 22.6], [0.43, 22.7]], // prettier-ignore
  },
]
/** Cuts the corners off once, so that the scrolls look carved and not sawn. */
const smooth = (r: V2[]): V2[] =>
  r.flatMap((q, i) => {
    if (!i || i === r.length - 1) return [q]
    const [a, b] = [r[i - 1], r[i + 1]],
      to = (p: V2): V2 => [q[0] + (p[0] - q[0]) * 0.27, q[1] + (p[1] - q[1]) * 0.27]
    return [to(a), to(b)]
  })
/** Spiral of stone, half round, on the face of a scroll. */
function curl(m: Mesh, f: Face, u: number, v: number, r: number, from: number, dir: number, p: Paint) {
  const n = 13,
    line = Array.from({ length: n + 1 }, (_, i): V3 => {
      const t = from + (dir * i * 9.4) / n,
        k = r * (1 - (0.82 * i) / n)
      return f.at(u + Math.cos(t) * k, v + Math.sin(t) * k, 0.02)
    })
  tube(m, line, i => 0.055 * r * 2.2 * (1 - (0.5 * i) / n) + 0.012, 5, p)
}

function gable(out: Part, fine: boolean) {
  const m = out.m,
    f = wallAt(0),
    D = 0.42
  type Row = [u: number, v: number, w: number, h: number, part: Part]
  const row = (us: number[], v: number, w: number, h: number, part: Part): Row[] => us.map(u => [u, v, w, h, part]),
    list = [
      ...row([-3.97, -2.3, 2.3, 3.97], 11.38, 1.16, 1.78, whiteWindow(1.16, 1.78, 0, fine)),
      ...row([0], 12.06, 1.16, 1.1, whiteWindow(1.16, 1.1, 0, fine)),
      ...row([-2.53, -0.85, 0.85, 2.53], 14.8, 1.18, 1.27, twin(1.18, 1.27, fine)),
      ...row([-0.85, 0.85], 17.5, 1.18, 1.08, twin(1.18, 1.08, fine)),
    ]
  for (const [u, v, , , p] of list) out.on(f, p, u, v)
  TIERS.forEach((t, i) => {
    const round = smooth(t.scroll),
      side: V2[] = [...(fine ? round : t.rough), [t.half, t.top]],
      ring = [...side, ...flip(side)],
      holes = fine ? list.filter(q => q[1] > t.z && q[1] < t.top).map(([u, v, w, h]) => rect(u - w / 2, v, u + w / 2, v + h)) : []
    if (fine && i === 3) {
      const eye = arc(0, 0.12, 20.84, 8).slice(0, -1),
        low = arc(0, 0.12, 20.84, 8).map(q => [-q[0], 41.68 - q[1]] as V2).slice(0, -1) // prettier-ignore
      const o = [...eye, ...low].reverse() as V2[]
      holes.push(o)
      m.face(
        o.map(q => f.at(q[0], q[1], -0.2)),
        INK,
      )
    }
    plate(m, f, ring, holes, -D, 0, WARM, { cut: 0, back: true, rim: true })
    if (!fine) return
    lightproof(m, f, ring, -D * 0.6)
    for (const s of both) {
      // a rounded lip along the scroll, and a second, thinner one inside it
      const edge = round.slice(0, -1).map(q => f.at(s * q[0], q[1], -0.01))
      tube(m, edge, 0.05, 6, TRIM)
      const c = (u: number, v: number, r: number, from: number, dir: number) =>
          curl(m, f, s * u, v, r, s > 0 ? from : Math.PI - from, s * dir, TRIM),
        rib = (pts: V2[], r: number) =>
          tube(
            m,
            pts.map(q => f.at(s * q[0], q[1], 0.015)),
            k => r * (k && k < pts.length - 1 ? 1 : 0.5),
            6,
            TRIM,
          ),
        rose = (u: number, v: number, r: number) => {
          lump(m, f.at(s * u, v, 0.02), r, TRIM, 1, i + 4, 9)
          lump(m, f.at(s * u, v, 0.02 + r * 0.8), r * 0.45, shaded(TRIM, 0.85), 1, i + 9, 7)
        }
      if (i === 0) {
        // big shell: spiral with a fan of ribs around it, then a band that climbs the wall
        c(6.86, 11.72, 0.27, 1.2, -1)
        for (let k = 0; k < 9; k++) {
          const a = -0.75 + k * 0.33
          rib(
            [0.32, 0.41, 0.5].map(q => [6.86 + Math.cos(a) * q, 11.74 + Math.sin(a) * q * 0.96] as V2),
            0.045,
          )
        }
        rose(6.25, 11.54, 0.1)
        rib([[6.05, 11.62], [5.86, 11.78], [5.71, 12.0], [5.63, 12.25], [5.6, 12.5]], 0.055) // prettier-ignore
      } else if (i === 1) {
        // empty shield in a frame of cut leather, a rose on the horn above it
        const shield: V2[] = [[0, -0.36], [0.16, -0.22], [0.3, 0.02], [0.27, 0.22], [0.13, 0.3], [0, 0.26], [-0.13, 0.3], [-0.27, 0.22], [-0.3, 0.02], [-0.16, -0.22]], // prettier-ignore
          moved = shift(shield, s * 4.62, 14.56)
        plate(m, f, moved, [shift(ogival(0.13), s * 4.62, 14.62)], 0, 0.09, TRIM, { cut: 0.03, rim: true })
        rose(4.62, 15.2, 0.085)
        rib([[4.9, 15.25], [4.75, 15.12], [4.45, 15.18], [4.22, 15.34], [4.08, 15.55]], 0.04) // prettier-ignore
        c(5.86, 14.17, 0.1, 1.2, -1)
        c(5.3, 14.2, 0.13, 2, 1)
        rib([[5.05, 14.2], [5.0, 14.5], [5.12, 14.72]], 0.04) // prettier-ignore
      } else if (i === 2) {
        rose(2.56, 17.66, 0.14)
        rose(2.88, 17.68, 0.07)
        c(4.25, 17.09, 0.13, 1.4, -1)
        c(3.77, 17.12, 0.1, 2, 1)
        rib([[3.13, 18.18], [3.13, 17.95], [2.98, 17.76], [2.9, 17.55], [3.0, 17.32], [3.25, 17.16]], 0.04) // prettier-ignore
      } else if (i === 3) {
        c(2.34, 19.58, 0.15, 1.2, -1)
        c(1.2, 19.6, 0.15, 2, 1)
        rib([[1.95, 19.95], [1.88, 19.62], [1.76, 19.45], [1.64, 19.62], [1.57, 19.95]], 0.035) // prettier-ignore
        rib([[1.05, 19.72], [0.78, 19.85], [0.6, 20.05]], 0.035) // prettier-ignore
      } else {
        c(0.74, 22.12, 0.16, 1.2, -1)
        rib([[0.45, 22.05], [0.3, 22.3], [0.14, 22.42], [0, 22.3]], 0.035) // prettier-ignore
      }
    }
  })
  // cornices between the tiers, returning at the ends
  const cornice = (h: number, z: number, big = false) => {
    const path: V2[] = [[-h, D + 0.02], [-h, 0], [h, 0], [h, D + 0.02]] // prettier-ignore
    sweep(
      m,
      path,
      fine
        ? big
          ? [[0, -0.42], [0.05, -0.4], [0.05, -0.3], [0.1, -0.26], [0.1, -0.12], [0.2, -0.05], [0.26, 0.02], [0.3, 0.12]]
          : [[0, -0.3], [0.04, -0.28], [0.05, -0.2], [0.12, -0.12], [0.2, -0.06], [0.24, 0.04]]
        : [[0, -0.2], [0.26, 0.05]],
      z,
      shaded(TRIM, 0.92),
    ) // prettier-ignore
    sweep(m, path, big ? [[0.3, 0.12], [0.3, 0.17], [-0.1, 0.25]] : [[0.24, 0.04], [0.24, 0.09], [-0.1, 0.16]], z, LEAD) // prettier-ignore
  }
  cornice(6.22, 14.03 - 0.12)
  cornice(4.43, 16.9 - 0.12)
  cornice(2.58, 19.35 - 0.12)
  cornice(1.16, 21.87 - 0.12)
  const y = D / 2
  for (const s of both) {
    out.put(obelisk(0.9, 2.08, fine), [s * 5.58, y, 14.03])
    out.put(obelisk(0.92, 2.15, fine), [s * 3.8, y, 16.9])
    out.put(crest(0.67, 1.24, 0.95, fine), [s * 1.77, y, 20.08])
    out.put(obelisk(0.06, 2.12, fine), [s * 1.77, y, 21.02])
    lathe(m, [s * 6.86, y, 12.42], [[0.16, 0], [0.16, 0.1], [0.07, 0.16], [0.17, 0.3], [0.19, 0.4], [0.14, 0.52], [0.05, 0.57]], fine ? 12 : 4, GREY) // prettier-ignore
    lathe(m, [s * 6.86, y, 12.96], [[0.05, 0], [0.1, 0.08], [0.1, 0.16], [0.04, 0.22], [0.075, 0.32], [0.03, 0.48], [0, 0.55]], fine ? 10 : 4, GILT) // prettier-ignore
  }
  f.block(m, -0.43, 22.6, 0.43, 23.2, -D, 0, TRIM)
  out.put(crest(0.86, 1.26, 1.02, fine), [0, y, 23.15])
  out.put(obelisk(0.06, 2.15, fine, 0.5), [0, y, 24.15])
}
/** Little eye-shaped opening for the shields of the gable. */
const ogival = (r: number): V2[] => Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.6283) * r, Math.sin(i * 0.6283) * r * 1.25] as V2)
/** Pedestal of the three upper obelisks: a block that opens like a flower, a bent cornice over it and a fluted bracket in the middle. `w0` wide below, `w1` above. */
function crest(w0: number, w1: number, h: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    a = w0 / 2,
    b = w1 / 2,
    d = 0.23,
    side: V2[] = [[a, 0], [a, h * 0.16], [b - 0.06, h * 0.22], [b - 0.03, h * 0.56], [b * 0.62, h * 0.8], [0.22, h * 0.93], [0.22, h]], // prettier-ignore
    f = wallAt(-d)
  plate(m, f, [...side, ...flip(side)], [], -2 * d, 0, GREY, { cut: 0, back: true, rim: true })
  if (!fine) return p
  for (const g of [f, new Face([0, d, 0], [0, 1, 0])]) {
    for (const s of both) {
      const line: V2[] = [[b + 0.02, h * 0.62], [b * 0.8, h * 0.72], [0.2, h * 0.93]], // prettier-ignore
        l = s > 0 ? [...line].reverse() : line.map(q => [-q[0], q[1]] as V2)
      mould(m, g, l, [[0, -0.12], [0.07, -0.09], [0.1, 0], [0.1, 0.05], [0, 0.06]], GREY) // prettier-ignore
    }
    g.block(m, -0.17, h * 0.1, 0.17, h * 0.96, 0, 0.1, GREY)
    for (const x of [-0.1, 0, 0.1]) g.panel(m, x - 0.028, h * 0.42, x + 0.028, h * 0.88, 0.104, shaded(GREY, 0.8))
    for (let i = 0; i < 6; i++)
      if (i < 2 || i > 3) g.block(m, -a + 0.02 + (i * (w0 - 0.1)) / 5, h * 0.3, -a + 0.08 + (i * (w0 - 0.1)) / 5, h * 0.36, 0, 0.05, TRIM)
    lump(m, g.at(0, h * 0.1, 0.07), 0.07, GREY, 1.4, 5, 7)
  }
  box(m, [0, 0, h - 0.03], 0.52, 0.52, 0.06, 0, GREY, true)
  return p
}

/** Arms of the city between two lions, over them a helmet with a golden fan. Origin: middle of the lower edge. */
function arms(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = wallAt(0),
    W = 0.36
  const stripe = (z0: number, z1: number, q: Paint, w0 = W, w1 = W) =>
    m.face([f.at(-w0, z0, 0.2), f.at(w0, z0, 0.2), f.at(w1, z1, 0.2), f.at(-w1, z1, 0.2)], q)
  if (!fine) {
    f.block(m, -0.8, 0, 0.8, 1.7, 0, 0.15, TRIM)
    stripe(0.75, 0.95, GILT)
    stripe(0.5, 0.75, RED)
    stripe(0.2, 0.5, SILVER)
    return p
  }
  // helmet cloth and feathers: curled bands on a slab with a lively outline
  const edge: V2[] = [[0.72, 0], [0.8, 0.2], [0.76, 0.5], [0.82, 0.8], [0.8, 1.05], [0.86, 1.25], [0.76, 1.45], [0.62, 1.52], [0.5, 1.7], [0.32, 1.72], [0.18, 1.56]] // prettier-ignore
  plate(m, f, [...smooth(edge), ...flip(smooth(edge))], [], 0, 0.09, shaded(TRIM, 0.72), { rim: true })
  const front = new Face([0, -0.09, 0], [0, -1, 0])
  for (const s of both) {
    for (const [u, v, r, from, dir] of [[0.62, 1.3, 0.17, 0.5, 1], [0.4, 1.5, 0.17, 1, 1], [0.36, 1.16, 0.14, 0, -1], [0.7, 1.02, 0.1, 2, 1], [0.2, 1.42, 0.1, 2.5, 1], [0.62, 0.06, 0.1, 0, 1], [0.3, 0.1, 0.09, 3, -1]]) curl(m, front, s * u, v, r, s > 0 ? from : Math.PI - from, s * dir, TRIM) // prettier-ignore
    for (const [u, v, r] of [[0.5, 1.32, 0.1], [0.72, 1.4, 0.08], [0.28, 1.3, 0.08], [0.52, 1.62, 0.08], [0.2, 1.62, 0.07], [0.72, 1.18, 0.07]]) lump(m, [s * u, -0.12, v], r, TRIM, 0.9, Math.round(u * 40), 7) // prettier-ignore
  }
  stripe(0.74, 0.93, GILT)
  stripe(0.5, 0.74, RED)
  m.face([[-W, 0.5], [-W, 0.3], [-W * 0.75, 0.2], [0, 0.13], [W * 0.75, 0.2], [W, 0.3], [W, 0.5]].map(q => f.at(q[0], q[1], 0.2)), SILVER) // prettier-ignore
  reveal(m, f, [[-W, 0.93], [W, 0.93], [W, 0.3], [W * 0.75, 0.2], [0, 0.13], [-W * 0.75, 0.2], [-W, 0.3]], 0, 0.2, TRIM) // prettier-ignore
  for (const s of both) {
    // a lion standing on its hind legs, holding the shield
    const X = (x: number) => s * x
    tube(m, [[X(0.56), -0.16, 0.2], [X(0.66), -0.2, 0.4], [X(0.64), -0.23, 0.62], [X(0.56), -0.24, 0.84], [X(0.53), -0.24, 0.98]], i => [0.1, 0.105, 0.11, 0.135, 0.11][i], 9, TRIM, true) // prettier-ignore
    for (const [x, y, z, r] of [[0.53, -0.27, 1.02, 0.14], [0.62, -0.24, 0.94, 0.11], [0.6, -0.27, 0.82, 0.1], [0.5, -0.3, 0.86, 0.09], [0.58, -0.22, 1.12, 0.09]]) lump(m, [X(x), y, z], r, TRIM, 1, Math.round(z * 30) + 3, 8) // prettier-ignore
    lump(m, [X(0.49), -0.39, 1.02], 0.075, TRIM, 0.85, 7, 8)
    for (const z of [0, 1]) tube(m, [[X(0.56), -0.3, 0.84 - z * 0.12], [X(0.46), -0.36, 0.86 - z * 0.14], [X(0.36), -0.28, 0.9 - z * 0.16]], i => [0.055, 0.045, 0.05][i], 7, TRIM, true) // prettier-ignore
    tube(m, [[X(0.62), -0.24, 0.34], [X(0.48), -0.32, 0.4], [X(0.5), -0.3, 0.2], [X(0.4), -0.32, 0.12]], i => [0.1, 0.085, 0.05, 0.045][i], 7, TRIM, true) // prettier-ignore
    tube(m, [[X(0.6), -0.16, 0.24], [X(0.66), -0.18, 0.12], [X(0.56), -0.24, 0.03]], i => [0.09, 0.06, 0.045][i], 7, TRIM, true) // prettier-ignore
    tube(m, [[X(0.7), -0.16, 0.3], [X(0.82), -0.16, 0.42], [X(0.76), -0.16, 0.6], [X(0.84), -0.16, 0.78]], i => [0.03, 0.028, 0.03, 0.05][i], 6, TRIM, true) // prettier-ignore
  }
  lathe(m, [0, -0.18, 1.0], [[0.1, 0], [0.17, 0.1], [0.18, 0.22], [0.12, 0.34], [0.16, 0.38], [0.16, 0.42]], 10, TRIM) // prettier-ignore
  for (let i = 0; i < 7; i++) {
    const a = 0.35 + i * 0.407
    tube(m, [[Math.cos(a) * 0.05, -0.2, 1.42], [Math.cos(a) * 0.24, -0.23, 1.42 + Math.sin(a) * 0.26]], 0.035, 5, GILT, true) // prettier-ignore
  }
  return p
}

/** Head on the two keystones and three blocks of the Sentenzbogen, as in the plate of 1888. */
function mask(s: number): Part {
  const p = new Part()
  lump(p.m, [0, -0.05 * s, 0], 0.15 * s, TRIM, 1.25, 4, 9)
  lump(p.m, [0, -0.18 * s, -0.02 * s], 0.045 * s, TRIM, 1.3, 2, 6)
  for (const k of both) {
    lump(p.m, [k * 0.07 * s, -0.14 * s, 0.05 * s], 0.035 * s, TRIM, 0.7, 6, 5)
    lump(p.m, [k * 0.14 * s, -0.02 * s, 0.05 * s], 0.09 * s, TRIM, 1.4, 8 + k, 6)
  }
  lump(p.m, [0, -0.06 * s, 0.17 * s], 0.1 * s, TRIM, 0.7, 9, 7)
  lump(p.m, [0, -0.12 * s, -0.15 * s], 0.06 * s, TRIM, 1, 3, 6)
  return p
}
/** Keystone like a fluted bracket that leans forward at the top. Origin: middle of its foot on the wall. */
function keystone(w: number, h: number): Part {
  const p = new Part(),
    f = wallAt(0),
    a = w / 2,
    face = (d: number, v: number) => 0.07 + (0.1 * v) / h + d,
    slab = (u0: number, u1: number, v0: number, v1: number, d: number, q: Paint) =>
      p.m.face([f.at(u0, v0, face(d, v0)), f.at(u1, v0, face(d, v0)), f.at(u1, v1, face(d, v1)), f.at(u0, v1, face(d, v1))], q)
  slab(-a, a, 0, h, 0, TRIM)
  for (const s of both) {
    const side: V3[] = [f.at(s * a, 0, 0), f.at(s * a, 0, face(0, 0)), f.at(s * a, h, face(0, h)), f.at(s * a, h, 0)]
    p.m.face(s > 0 ? side.reverse() : side, shaded(TRIM, 0.8))
  }
  p.m.face([f.at(-a, 0, 0), f.at(a, 0, 0), f.at(a, 0, face(0, 0)), f.at(-a, 0, face(0, 0))], shaded(TRIM, 0.7))
  for (const k of [-0.3, 0, 0.3]) slab((k - 0.09) * w, (k + 0.09) * w, h * 0.18, h * 0.76, 0.004, shaded(TRIM, 0.7))
  f.block(p.m, -a - 0.03, h * 0.86, a + 0.03, h, 0, 0.21, TRIM)
  return p
}
const ARCHIVOLT: V2[] = [[0, 0], [0.05, 0.02], [0.05, 0.11], [0.025, 0.13], [0.025, 0.22], [0.07, 0.25], [0.08, 0.31], [0, 0.34]] // prettier-ignore
const SPRING = 3.5,
  ARCHES: [number, number][] = [
    [-4.45, 1.48],
    [-1.22, 0.95],
    [1.22, 0.95],
    [4.45, 1.48],
  ],
  PIERS: [number, number][] = [
    [-7, -5.93],
    [-2.97, -2.17],
    [-0.27, 0.27],
    [2.17, 2.97],
    [5.93, 7],
  ],
  BACK = 4.9,
  CEILING = 5.35

/** Ground floor with the arcade, first floor, cornice and the plain storey under the gable. */
function front(out: Part, fine: boolean) {
  const m = out.m,
    f = wallAt(0),
    big = whiteWindow(1.2, 2.45, 1.32, fine),
    windows = [-5.53, -3.6, -1.33, 1.33, 3.6, 5.53],
    chain = ARCHES.flatMap(([c, r]) => arc(c, r, SPRING, fine ? 14 : 5))
  for (const u of windows) out.on(f, big, u, 6.85)
  m.face(
    [[-7, SPRING] as V2, ...chain, [7, SPRING] as V2, [7, 11.27] as V2, [-7, 11.27] as V2].map(q => f.at(q[0], q[1])),
    WARM,
    fine ? windows.map(u => rect(u - 0.6, 6.85, u + 0.6, 9.3).map(q => f.at(q[0], q[1]))) : [],
  )
  const inner = new Face([0, 0.85, 0], [0, 1, 0]),
    dim = shaded(WARM, 0.62)
  m.face([[-7, SPRING] as V2, ...chain, [7, SPRING] as V2, [7, CEILING] as V2, [-7, CEILING] as V2].map(q => inner.at(-q[0], q[1])).reverse(), dim) // prettier-ignore
  for (const [c, r] of ARCHES) {
    const line = arc(c, r, SPRING, fine ? 14 : 5)
    mould(m, f, line, [[-0.85, 0], [0, 0]], shaded(WARM, 0.8)) // prettier-ignore
    if (!fine) continue
    carved(m, f, line, ARCHIVOLT, TRIM, 0.7)
    if (r > 1) {
      // fluted keystone; these arches came with the rebuilding
      out.on(f, keystone(0.4, 0.64), c, SPRING + r - 0.02)
    }
  }
  for (const [a, b] of PIERS) {
    const ring: V2[] = [[a, 0], [b, 0], [b, 0.85], [a, 0.85]] // prettier-ignore
    prism(m, ring, -0.8, SPRING, WARM, false)
    prism(out.hit, ring, -0.8, SPRING)
    if (!fine) continue
    sweep(m, ring, [[0, -0.26], [0.05, -0.24], [0.05, -0.17], [0.02, -0.15], [0.03, -0.1], [0.1, -0.04], [0.1, 0], [0, 0.02]], SPRING, TRIM, true) // prettier-ignore
    sweep(m, ring, [[0.05, -0.8], [0.05, 0.62], [0, 0.68]], 0, shaded(TRIM, 0.85), true) // prettier-ignore
  }
  // sides of the arcade: an arch to the alley and one to the neighbour, stone up to the main cornice
  for (const s of both) {
    const g = new Face([s * 7, 0, 0], [s, 0, 0]),
      gi = new Face([s * 6.15, 0, 0], [-s, 0, 0]),
      to = (r: V2[]) => (s > 0 ? r : flip(r)),
      a = arc(2.9, 1.45, SPRING, fine ? 14 : 5),
      z1 = s > 0 ? 10.35 : 9.2
    m.face(
      to([[0, SPRING], ...a, [BACK, SPRING], [BACK, 6.0], [1.05, 6.0], [1.05, 10.35], [0, 10.35]] as V2[]).map(q => g.at(q[0], q[1])),
      WARM,
    )
    m.face(to([[1.05, 6.0], [BACK, 6.0], [BACK, z1], [1.05, z1]] as V2[]).map(q => g.at(q[0], q[1])), BRICKS) // prettier-ignore
    m.face([[0.85, SPRING] as V2, ...a, [BACK, SPRING] as V2, [BACK, CEILING] as V2, [0.85, CEILING] as V2].map(q => gi.at(-s * q[0], q[1])).slice()[s > 0 ? 'reverse' : 'slice'](), dim) // prettier-ignore
    mould(m, g, s > 0 ? a : a.map(q => [-q[0], q[1]] as V2).reverse(), [[-0.85, 0], [0, 0]], shaded(WARM, 0.8)) // prettier-ignore
    if (fine) carved(m, g, s > 0 ? a : a.map(q => [-q[0], q[1]] as V2).reverse(), ARCHIVOLT, TRIM, 0.7)
    const x0 = Math.min(s * 7, s * 6.15),
      ring: V2[] = [[x0, 4.35], [x0 + 0.85, 4.35], [x0 + 0.85, 5.2], [x0, 5.2]] // prettier-ignore
    prism(m, ring, -0.8, SPRING, WARM, false)
    prism(out.hit, ring, -0.8, SPRING)
  }
  // inside: brick wall with three glazed arches
  const b = wallAt(BACK),
    dark: Paint = { mat: 'brick', tint: '#6b4b3c', k: 0.9 },
    doors: V2[][] = [-4.45, 0, 4.45].map(c => [[c - 1.15, 0.1], [c + 1.15, 0.1], ...arc(c, 1.15, 2.9, 12).reverse()] as V2[]) // prettier-ignore
  m.face([[-6.15, -0.6], [6.15, -0.6], [6.15, CEILING], [-6.15, CEILING]].map(q => b.at(q[0], q[1])), dark, fine ? doors.map(d => d.map(q => b.at(q[0], q[1]))) : []) // prettier-ignore
  facet(m, [[-7, 0.85, CEILING], [7, 0.85, CEILING], [7, BACK, CEILING], [-7, BACK, CEILING]], shaded({ mat: 'plaster', tint: '#cbbfa4' }, 0.6), [0, 0, -1]) // prettier-ignore
  if (fine) {
    lightproof(m, b, rect(-6.9, -1, 6.9, 6), -0.75)
    lightproof(m, f, rect(-6.8, 5.6, 6.8, 11.1), -0.4)
    facet(m, [[-6.8, 0.3, CEILING + 0.5], [6.8, 0.3, CEILING + 0.5], [6.8, BACK, CEILING + 0.5], [-6.8, BACK, CEILING + 0.5]], INK, [0, 0, -1]) // prettier-ignore
  }
  if (fine) {
    for (const [i, d] of doors.entries()) {
      const c = [-4.45, 0, 4.45][i]
      reveal(m, b, d, -0.3, 0, dark)
      out.panes.add(
        new Face([c - 1.15, BACK, 0.1], [0, -1, 0]),
        0,
        0,
        2.3,
        4,
        -0.28,
        { ...LEADED, w: 2.3, h: 4, sashes: 3, transom: 0.68, bars: [1, 2], frame: '#4c3a2c', fw: 0.07, room: 'shop' },
        0.6,
      )
      box(m, [c, BACK - 0.1, -0.5], 2.7, 0.5, 0.66, 0, shaded(TRIM, 0.7))
    }
    // ribs across the ceiling, from pier to pier
    for (const x of [-5.95, -2.57, 0, 2.57, 5.95])
      box(m, [x, (BACK + 0.85) / 2, CEILING - 0.28], 0.45, BACK - 0.85, 0.28, 0, shaded(WARM, 0.6), true)
  }
  // string course, main cornice with its small teeth, string under the gable windows
  const path: V2[] = [[-7, 1.05], [-7, 0], [7, 0], [7, 1.05]] // prettier-ignore
  sweep(m, path, fine ? [[0, -0.18], [0.04, -0.16], [0.05, -0.08], [0.14, -0.02], [0.16, 0.05]] : [[0, -0.1], [0.16, 0.05]], 6.0, shaded(TRIM, 0.9)) // prettier-ignore
  sweep(m, path, [[0.16, 0.05], [0.16, 0.09], [0, 0.14]], 6.0, LEAD) // prettier-ignore
  sweep(m, path, fine ? [[0, -0.55], [0.05, -0.52], [0.05, -0.4], [0.09, -0.38], [0.09, -0.24], [0.17, -0.16], [0.24, -0.1], [0.27, 0.02], [0.3, 0.06]] : [[0, -0.3], [0.3, 0.06]], 10.25, shaded(TRIM, 0.9)) // prettier-ignore
  sweep(m, path, [[0.3, 0.06], [0.3, 0.11], [0, 0.2]], 10.25, LEAD) // prettier-ignore
  if (fine) for (let i = 0; i < 93; i++) f.block(m, -6.98 + i * 0.151, 9.89, -6.91 + i * 0.151, 9.99, 0.09, 0.14, TRIM)
  const upper: V2[] = [[-7, 0.44], [-7, 0], [7, 0], [7, 0.44]] // prettier-ignore
  sweep(m, upper, [[0, -0.12], [0.06, -0.06], [0.12, 0.02]], 11.2, shaded(TRIM, 0.9)) // prettier-ignore
  sweep(m, upper, [[0.12, 0.02], [0.12, 0.05], [-0.1, 0.1]], 11.2, LEAD) // prettier-ignore
  for (const s of both) {
    // the low storey over the cornice is only a screen
    const e = new Face([s * 7, 0, 0], [s, 0, 0])
    e.panel(m, s > 0 ? 0 : -0.42, 10.2, s > 0 ? 0.42 : 0, 11.27, 0, WARM)
  }
  facet(m, [[-7, 0.42, 10], [7, 0.42, 10], [7, 0.42, 11.27], [-7, 0.42, 11.27]], WARM, [0, 1, 0]) // prettier-ignore
  facet(m, [[-7, 0, 11.27], [7, 0, 11.27], [7, 0.42, 11.27], [-7, 0.42, 11.27]], LEAD) // prettier-ignore
  out.on(f, arms(fine), 0, 10.4)
}

/** The Sentenzbogen: court and city news were read out from here. Three columns, arches on three sides, a balcony on top. */
function bogen(out: Part, fine: boolean) {
  const m = out.m,
    cx = -0.17,
    h = 2.6,
    d = 2.95,
    t = 0.42,
    F = 6.02,
    f = new Face([cx, -d, 0], [0, -1, 0]),
    A: [number, number][] = [
      [-1.17, 0.86],
      [1.17, 0.86],
    ],
    n = fine ? 12 : 4
  const chain = A.flatMap(([c, r]) => arc(c, r, SPRING, n))
  m.face([[-h, SPRING] as V2, ...chain, [h, SPRING] as V2, [h, F] as V2, [-h, F] as V2].map(q => f.at(q[0], q[1])), WARM) // prettier-ignore
  const back = new Face([cx, -d + t, 0], [0, 1, 0]),
    dim = shaded(WARM, 0.68)
  m.face([[-h, SPRING] as V2, ...chain, [h, SPRING] as V2, [h, 5.2] as V2, [-h, 5.2] as V2].map(q => back.at(-q[0], q[1])).reverse(), dim) // prettier-ignore
  for (const [c, r] of A) {
    mould(m, f, arc(c, r, SPRING, n), [[-t, 0], [0, 0]], shaded(WARM, 0.8)) // prettier-ignore
    if (!fine) continue
    carved(
      m,
      f,
      arc(c, r, SPRING, n),
      ARCHIVOLT.map(q => [q[0], q[1] * 0.8] as V2),
      TRIM,
      0.7,
    )
    f.block(m, c - 0.15, SPRING + r - 0.02, c + 0.15, SPRING + r + 0.42, 0, 0.12, TRIM)
    out.on(f, mask(0.95), c, SPRING + r + 0.22, 0.12)
  }
  for (const s of both) {
    const g = new Face([cx + s * h, 0, 0], [s, 0, 0]),
      gi = new Face([cx + s * (h - t), 0, 0], [-s, 0, 0]),
      a = arc(-d / 2 - 0.06, 1.0, SPRING, n),
      to = (r: V2[]) => (s > 0 ? r : flip(r))
    m.face(to([[-d, SPRING], ...a, [0, SPRING], [0, F], [-d, F]] as V2[]).map(q => g.at(q[0], q[1])), WARM) // prettier-ignore
    m.face([[-d + t, SPRING] as V2, ...a, [0, SPRING] as V2, [0, 5.2] as V2, [-d + t, 5.2] as V2].map(q => gi.at(-s * q[0], q[1])).slice()[s > 0 ? 'reverse' : 'slice'](), dim) // prettier-ignore
    const line = s > 0 ? a : a.map(q => [-q[0], q[1]] as V2).reverse()
    mould(m, g, line, [[-t, 0], [0, 0]], shaded(WARM, 0.8)) // prettier-ignore
    if (!fine) continue
    carved(
      m,
      g,
      line,
      ARCHIVOLT.map(q => [q[0], q[1] * 0.8] as V2),
      TRIM,
      0.7,
    )
    out.on(g, keystone(0.3, 0.44), s * (-d / 2 - 0.06), SPRING + 0.98)
  }
  facet(m, [[cx - h, -d, 5.2], [cx + h, -d, 5.2], [cx + h, 0, 5.2], [cx - h, 0, 5.2]], shaded(WARM, 0.6), [0, 0, -1]) // prettier-ignore
  facet(m, [[cx - h, -d, F + 0.2], [cx + h, -d, F + 0.2], [cx + h, 0, F + 0.2], [cx - h, 0, F + 0.2]], LEAD) // prettier-ignore
  // columns: carved drum, ring, plain shaft, curled capital
  const col = column({ r: 0.235, h: 2.62, p: TRIM, cap: 0.42 }, fine)
  for (const x of [-h + 0.3, 0, h - 0.3]) {
    const at: V3 = [cx + x, -d + 0.27, 0]
    if (fine) {
      box(m, [at[0], at[1], -0.8], 0.64, 0.6, 1.08, 0, shaded(TRIM, 0.85))
      lathe(m, [at[0], at[1], 0.28], [[0.29, 0], [0.29, 0.06], [0.25, 0.1], [0.25, 0.14], [0.27, 0.18], [0.27, 0.56], [0.3, 0.6], [0.3, 0.66], [0.24, 0.7]], 16, TRIM) // prettier-ignore
      for (let i = 0; i < 6; i++)
        lump(m, [at[0] + Math.cos(i * 1.047) * 0.265, at[1] + Math.sin(i * 1.047) * 0.265, 0.65], 0.075, TRIM, 1.5, i, 6)
      out.put(col, [at[0], at[1], 0.88])
      box(m, [at[0], at[1], 3.38], 0.72, 0.62, 0.13, 0, TRIM, true)
    } else box(m, [at[0], at[1], -0.8], 0.5, 0.5, 4.3, 0, TRIM)
    box(out.hit, [at[0], at[1], -0.8], 0.62, 0.6, 4.3)
  }
  // entablature with corbels under the balcony
  const path: V2[] = [[cx - h, 0], [cx - h, -d], [cx + h, -d], [cx + h, 0]] // prettier-ignore
  sweep(m, path, fine ? [[0, -0.05], [0.05, -0.02], [0.07, 0.08], [0.16, 0.14], [0.24, 0.17], [0.26, 0.26]] : [[0, 0], [0.26, 0.26]], F - 0.05, shaded(TRIM, 0.9)) // prettier-ignore
  sweep(m, path, [[0.26, 0.26], [0.26, 0.3], [-0.2, 0.34]], F - 0.05, LEAD) // prettier-ignore
  if (fine) {
    sweep(m, path, [[0, -0.05], [0.035, -0.03], [0.05, 0.03], [0, 0.06]], 5.42, TRIM) // prettier-ignore
    const head = mask(0.85)
    for (const [i, x] of [-h + 0.27, -h / 2, 0, h / 2, h - 0.27].entries()) {
      f.block(m, x - 0.24, 5.45, x + 0.24, F - 0.06, 0, 0.13, TRIM)
      for (let k = 0; k < 5; k++) f.block(m, x - 0.21 + k * 0.095, 5.36, x - 0.16 + k * 0.095, 5.46, 0, 0.1, TRIM)
      if (i % 2) {
        const c = f.at(x, 5.74, 0.22)
        for (const [p, q] of [[[-0.18, -0.1], [0.18, -0.1]], [[0.18, -0.1], [0.18, 0.1]], [[0.18, 0.1], [-0.18, 0.1]], [[-0.18, 0.1], [-0.18, -0.1]]]) m.face([f.at(x + p[0], 5.74 + p[1], 0.13), f.at(x + q[0], 5.74 + q[1], 0.13), c], TRIM) // prettier-ignore
      } else out.on(f, head, x, 5.74, 0.13)
    }
  }
  // balustrade with little figures in the posts: allegories after Bocholt; the railing was renewed in 1880, when only four of his nine were still whole
  const z = F + 0.27,
    e = 0.05,
    rail: V2[] = [[cx - h - e, 0], [cx - h - e, -d - e], [cx + h + e, -d - e], [cx + h + e, 0]], // prettier-ignore
    R = 0.95
  if (!fine) {
    prism(m, [[cx - h, -d], [cx + h, -d], [cx + h, 0], [cx - h, 0]], z, z + R, shaded(TRIM, 0.75)) // prettier-ignore
    return
  }
  sweep(m, rail, [[0.02, 0], [0.04, 0.1], [-0.24, 0.12], [-0.26, 0]], z, TRIM) // prettier-ignore
  sweep(m, rail, [[-0.22, R - 0.14], [0, R - 0.14], [0.05, R - 0.09], [0.05, R], [-0.27, R], [-0.27, R - 0.09], [-0.22, R - 0.14]], z, TRIM) // prettier-ignore
  const fat = baluster(R - 0.26),
    posts = [-h + 0.12, -h / 2, 0, h / 2, h - 0.12]
  posts.forEach((x, i) => {
    box(m, [cx + x, -d + 0.07, z + 0.1], 0.42, 0.26, R - 0.24, 0, TRIM)
    f.panel(m, x - 0.15, z + 0.13, x + 0.15, z + R - 0.16, 0.064, shaded(TRIM, 0.55))
    out.put(statue(0.58, 90 + i, true, TRIM, 1.15), [cx + x, -d - 0.12, z + 0.13])
    if (i) for (let k = 0; k < 3; k++) out.put(fat, [cx + posts[i - 1] + ((x - posts[i - 1]) * (k + 1.35)) / 4.7, -d + 0.08, z + 0.12])
  })
  for (const s of both) for (let k = 0; k < 8; k++) out.put(fat, [cx + s * (h - 0.08), -d + 0.5 + k * 0.31, z + 0.12])
  // geraniums, as every summer
  const r = random('geranien'),
    leaf: Paint = { mat: 'foliage', tint: '#46682f' },
    tones: Paint[] = [{ mat: 'plain', tint: '#c22a26' }, { mat: 'plain', tint: '#d13a30' }, { mat: 'plain', tint: '#b01f22' }, { mat: 'plain', tint: '#efe9e4' }] // prettier-ignore
  const row = (from: V2, to: V2, out2: V2) => {
    const L = Math.hypot(to[0] - from[0], to[1] - from[1]),
      k = Math.round(L / 0.24)
    for (let i = 0; i <= k; i++) {
      const p = (j: number, o: number, up: number): V3 => [
        from[0] + ((to[0] - from[0]) * (i + j)) / k + out2[0] * o,
        from[1] + ((to[1] - from[1]) * (i + j)) / k + out2[1] * o,
        z + R + up,
      ]
      lump(m, p(0, 0.06, 0.02), r.range(0.13, 0.17), leaf, 0.85, i, 6)
      lump(m, p(0.3, 0.2, -0.12), r.range(0.1, 0.16), leaf, 1, i + 7, 5)
      for (let j = 0; j < 10; j++)
        lump(m, p(r.range(-0.5, 0.5), r.range(0.05, 0.4), r.range(-0.26, 0.22)), r.range(0.05, 0.085), r.pick(tones), 0.8, i * 6 + j, 5)
    }
  }
  row([cx - h, -d], [cx + h, -d], [0, -1])
  for (const s of both) row([cx + s * h, -d], [cx + s * h, -0.3], [s, 0])
}

const SOUTH: V2[] = [[7, BACK], [7.28, 7.47], [7.77, 28.74], [7.86, 35.97], [8.02, 47.22]], // prettier-ignore
  NORTH: V2[] = [[-6.95, BACK], [-6.81, 18.53], [-6.7, 35.22], [-6.6, 45.47]], // prettier-ignore
  TOP = 20.46,
  RIDGE: [V3, V3] = [
    [-0.16, 2.51, TOP],
    [0.8, 47.44, TOP],
  ]
const lerp = (line: V2[], y: number) => {
  const i = Math.max(0, Math.min(line.length - 2, line.findIndex(q => q[1] > y) - 1)),
    k = y >= line[line.length - 1][1] ? line.length - 2 : i,
    [a, b] = [line[k], line[k + 1]]
  return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])
}
const eaveN = (y: number) => 9.19 - (0.95 * y) / 47.5,
  eaveS = 10.35

/** The long brick house with its tiled roof. */
function body(out: Part, fine: boolean) {
  const m = out.m,
    tall = mullioned(1.15, 2.0, 2, 1.2, fine, { frame: '#d9d6cc', bars: [2, 4] }),
    low = mullioned(1.15, 1.6, 2, 0, fine, { frame: '#d9d6cc', bars: [2, 4] })
  const holes = (y0: number, y1: number, ys: number[], z: number, part: Part, h: number, back: boolean): Opening[] =>
    ys.filter(y => y > y0 + 0.8 && y < y1 - 0.8).map(y => ({ u: back ? y1 - y : y - y0, v: z, part, ring: holeOf(1.15, h) }))
  for (let i = 0; i + 1 < SOUTH.length; i++) {
    const [a, b] = [SOUTH[i], SOUTH[i + 1]],
      ys = i === 0 ? [] : [31.2, 34, 38, 41, 44.4]
    wall(out, a, b, -1, eaveS, BRICKS, [...holes(a[1], b[1], ys, 1.3, tall, 2, false), ...holes(a[1], b[1], ys, 5.6, tall, 2, false)], fine)
  }
  for (let i = NORTH.length - 1; i > 0; i--) {
    const [a, b] = [NORTH[i], NORTH[i - 1]],
      ys = [21, 25, 29, 33]
    wall(out, a, b, -1, 9.3, BRICKS, [...holes(b[1], a[1], ys, 1.4, tall, 2, true), ...holes(b[1], a[1], ys, 5.4, tall, 2, true)], fine)
  }
  // roof: two planes, hipped behind the front gable
  const R = (y: number): V3 => [RIDGE[0][0] + ((RIDGE[1][0] - RIDGE[0][0]) * (y - 2.51)) / 44.93, y, TOP],
    ys = fine ? [0.44, 14, 28, 47.3] : [0.44, 47.3],
    HIP = 16.15
  for (const s of both) {
    const line = s > 0 ? SOUTH : NORTH,
      edge = (y: number, d: number): V3 => {
        const x = lerp(line, y),
          z = s > 0 ? eaveS : eaveN(y),
          r = R(y),
          k = (TOP - z) / Math.abs(r[0] - x)
        return [x + s * d, y, z - k * d]
      },
      e0 = edge(0.44, 0),
      r0 = R(0.44),
      k = (HIP - e0[2]) / (TOP - e0[2]),
      h0: V3 = [e0[0] + (r0[0] - e0[0]) * k, 0.44, HIP]
    for (let i = 0; i + 1 < ys.length; i++) {
      const q: V3[] = i
        ? [edge(ys[i], 0.3), edge(ys[i + 1], 0.3), R(ys[i + 1]), R(ys[i])]
        : [edge(ys[0], 0.3), edge(ys[1], 0.3), R(ys[1]), RIDGE[0], h0]
      facet(m, q, TILE)
    }
    facet(m, [[r0[0], 0.44, HIP], h0, RIDGE[0]], TILE)
    if (!fine) continue
    tube(m, [0.5, 14, 28, 47.2].map((y): V3 => [edge(y, 0.36)[0], y, edge(y, 0.36)[2] - 0.02]), 0.08, 7, { mat: 'metal', tint: '#565b5c' }) // prettier-ignore
    for (const y of ys.slice(1)) facet(m, [edge(0.44, 0.3), edge(y, 0.3), edge(y, 0), edge(0.44, 0)], INK, [0, 0, -1])
  }
  if (fine) tube(m, [[RIDGE[0][0], 2.51, TOP - 0.02], [RIDGE[1][0], 47.3, TOP - 0.02]], 0.11, 6, shaded(TILE, 0.92)) // prettier-ignore
  // cross roof on the north side
  const w: V2[] = [[-6.86, 18.09], [-4.32, 18.25], [-4.49, 6.16], [-6.97, 6.2]], // prettier-ignore
    E = 11.83
  prism(m, [...w].reverse(), 8.6, E, BRICKS, false)
  const c: V3[] = w.map((q, i) => [q[0] + (i === 0 || i === 3 ? -0.3 : 0), q[1] + (i < 2 ? 0.3 : -0.3), E - 0.25])
  facet(m, [c[3], c[0], [-4.61, 12.13, 18.65]], TILE)
  for (const [p, q] of [
    [c[0], c[1]],
    [c[3], c[2]],
  ]) {
    facet(m, [p, q, [-0.66, 12.02, 18.65]], TILE)
    facet(m, [p, [-0.66, 12.02, 18.65], [-4.61, 12.13, 18.65]], TILE)
  }
  // rear wing towards the north
  const wing: V2[] = [[-8.74, 45.44], [-7.82, 35.15], [-6.7, 35.22], [-6.6, 45.47]] // prettier-ignore
  prism(m, [...wing].reverse(), -1, E, BRICKS, false)
  prism(m, [[-7.52, 35.16], [-7.34, 28.84], [-7.21, 23.55], [-6.86, 19.16], [-6.7, 35.22]].reverse() as unknown as V2[], -1, 10.6, BRICKS) // prettier-ignore
  const g: V3 = [-8.28, 40.29, 14.94],
    g2: V3 = [-2.68, 40.59, 14.94]
  facet(m, [[-8.74, 45.44, E], [-7.82, 35.15, E], g], BRICKS, [-1, 0, 0])
  facet(m, [[-7.9, 34.9, E - 0.15], [-5.2, 35.0, E - 0.15], g2, g], TILE)
  facet(m, [[-8.8, 45.7, E - 0.15], [-5.0, 45.6, E - 0.15], g2, g], TILE)
  const stub: V2[] = [[-8.74, 45.44], [-6.6, 45.47], [-5.19, 47.62], [-5.55, 48.42], [-8.3, 48.5], [-9.69, 45.48]] // prettier-ignore
  prism(m, stub, -1, E, BRICKS, false)
  facet(
    m,
    stub.map(([x, y], i): V3 => [x, y, i === 1 || i === 2 ? 13.18 : E]),
    TILE,
  )
  // gable to the square
  const A: V2 = SOUTH[SOUTH.length - 1],
    B: V2 = [-5.19, 47.62],
    L = Math.hypot(B[0] - A[0], B[1] - A[1]),
    f = new Face([A[0], A[1], 0], [-(A[1] - B[1]) / L, (A[0] - B[0]) / L, 0]),
    top = 7.22,
    ring: V2[] = [[0, -1], [L, -1], [L, 10.75], [top, TOP + 0.25], [0, eaveS + 0.2]], // prettier-ignore
    list: [number, number, Part, number][] = []
  for (const u of [1.9, 5, 8.2, 11.3]) list.push([u, 1.3, tall, 2], [u, 5.6, tall, 2])
  for (const u of [3.4, 5.9, 8.5, 11]) list.push([u, 10.3, low, 1.6])
  for (const u of [5.6, 8.6]) list.push([u, 13.7, low, 1.6])
  for (const [u, v, p] of list) out.on(f, p, u, v)
  m.face(ring.map(q => f.at(q[0], q[1])), BRICKS, fine ? list.map(([u, v, , h]) => rect(u - 0.575, v, u + 0.575, v + h).map(q => f.at(q[0], q[1]))) : []) // prettier-ignore
  m.face([[0, 9], [L, 9], [L, 10.75], [top, TOP + 0.25], [0, eaveS + 0.2]].reverse().map(q => f.at(q[0], q[1], -0.36)), BRICKS) // prettier-ignore
  for (const l of [[[L, 10.75], [top, TOP + 0.25]], [[top, TOP + 0.25], [0, eaveS + 0.2]]] as [V2, V2][]) mould(m, f, [l[1], l[0]], [[0, -0.12], [0.07, -0.08], [0.07, 0.06], [-0.42, 0.08], [-0.42, -0.06]], shaded(TRIM, 0.9)) // prettier-ignore
  if (fine) for (const z of [0.7, 4.7, 9.4]) f.block(m, 0, z, L, z + 0.16, 0, 0.05, shaded(TRIM, 0.9))
  // collision; the upper floor hangs over the arcade
  prism(out.hit, rect(-7, 0, 7, BACK), 5.4, 11.2)
  prism(out.hit, [...SOUTH, [-5.19, 47.62], [-6.6, 45.47], ...[...NORTH].reverse()] as V2[], -1, 9.4)
  prism(out.hit, wing.slice().reverse() as V2[], -1, E)
  prism(out.hit, stub, -1, E)
}

export function weinhaus(fine: boolean): Part {
  const out = new Part()
  front(out, fine)
  gable(out, fine)
  bogen(out, fine)
  body(out, fine)
  return out
}

/** The bridge between the two houses over the alley. Same axes as the Rathaus. */
export function bridge(out: Part, fine: boolean) {
  const m = out.m,
    Z = 5,
    ends: [V2, V2, number][] = [
      [[-11.1, 13.98], [-8.75, 14.11], 11.83],
      [[-10.0, 35.24], [-12.8, 35.19], 9.0],
    ] // prettier-ignore
  for (const [i, [a, b, top]] of ends.entries()) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
      c = L / 2 + (i ? 0.1 : -0.05),
      r = i ? 1.12 : 0.98,
      line = arc(c, r, 3.65, fine ? 12 : 4),
      w = i ? 2.0 : 1.8,
      v = i ? 5.85 : 5.95,
      win = mullioned(w, 2.35, 4, 0, fine, { frame: '#d9d6cc', bars: [2, 4] })
    out.on(f, win, c, v)
    m.face(
      [[0, -0.8], [c - r, -0.8], ...line, [c + r, -0.8], [L, -0.8], [L, top], [0, top]].map(q => f.at(q[0], q[1])),
      shaded(BRICKS, 0.9),
      fine ? [rect(c - w / 2, v, c + w / 2, v + 2.35).map(q => f.at(q[0], q[1]))] : [],
    ) // prettier-ignore
    mould(m, f, [[c - r, -0.8], ...line, [c + r, -0.8]], [[-0.5, 0], [0, 0]], shaded(BRICKS, 0.75)) // prettier-ignore
    if (fine) {
      const n = 18
      for (let k = 0; k < n; k++) {
        const t = (q: number, e: number) =>
          f.at(c - (r + e) * Math.cos((Math.PI * q) / n), 3.65 + (r + e) * Math.sin((Math.PI * q) / n), 0.015)
        m.face([t(k, 0), t(k, 0.36), t(k + 1, 0.36), t(k + 1, 0)].reverse(), {
          mat: 'brick',
          tint: '#7d4a3b',
          k: k % 2 ? 1.05 : 0.86,
          turn: true,
        })
      }
      f.block(m, 0, 5.35, L, 5.5, 0, 0.05, shaded(TRIM, 0.85))
    }
  }
  const [n, s] = [
    [[-11.0, 14], [-11.34, 18.08], [-12.7, 35.2]],
    [[-8.7, 14.1], [-9.02, 18.16], [-9.98, 35.24]],
  ] as V2[][] // prettier-ignore
  facet(m, [[n[0][0] - 0.2, 14, Z], [s[0][0] + 0.2, 14.1, Z], [s[2][0] + 0.2, 35.2, Z], [n[2][0] - 0.2, 35.2, Z]], { mat: 'plaster', tint: '#b9ad97', k: 0.6 }, [0, 0, -1]) // prettier-ignore
  facet(m, [[n[1][0] - 0.2, 18.08, 9.45], [s[1][0] + 0.2, 18.16, 9.45], [s[2][0] + 0.2, 35.2, 8.7], [n[2][0] - 0.2, 35.2, 8.7]], { mat: 'metal', tint: '#6f7b82' }) // prettier-ignore
  facet(m, [[n[1][0], 18.1, 9.2], [s[1][0], 18.1, 9.2], [s[1][0], 18.1, 11.83], [n[1][0], 18.1, 11.83]], BRICKS, [0, 1, 0]) // prettier-ignore
  const e = 11.75,
    q: V3[] = [[n[0][0] - 0.1, 13.7, e], [s[0][0] + 0.1, 13.8, e], [s[1][0] + 0.1, 18.4, e], [n[1][0] - 0.1, 18.4, e]], // prettier-ignore
    mid = (n[0][0] + s[0][0]) / 2 - 0.15
  facet(m, [q[0], q[1], [mid, 15.2, 12.94]], LEAD)
  facet(m, [q[1], q[2], [mid - 0.1, 16.9, 12.94], [mid, 15.2, 12.94]], LEAD)
  facet(m, [q[2], q[3], [mid - 0.1, 16.9, 12.94]], LEAD)
  facet(m, [q[3], q[0], [mid, 15.2, 12.94], [mid - 0.1, 16.9, 12.94]], LEAD)
}
