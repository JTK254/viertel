// The carved pieces of the front: capitals, door, oval window, niches with saints, arms with crown.
// The sandstone carving was renewed in 1882 (Geisberg 1941). Drawn after close photographs; every piece has a plain twin for the view from afar.
import { front, GOLD, lump, mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { arched, bow, dull, GILT, oval, PALE, rim } from './clemenskirche-bow.ts'
import { disc, fan, garland, leaf, petal, scroll, spiral } from './clemenskirche-ornament.ts'
import { saint } from './clemenskirche-saints.ts'

/** Heights of the great order: where its capitals begin and end. */
export const HEAD = 8.95,
  NECK = 8.15
const OAK: Paint = { mat: 'paint', tint: '#5f3819' },
  OAK_DARK: Paint = { mat: 'paint', tint: '#4a2a11' },
  SHADE: Paint = { mat: 'stone', tint: '#a0967f' },
  /** Ground behind carving, where dust stays. */ DUST: Paint = { mat: 'stone', tint: '#9a907d' }

/** Capital with two great scrolls that stand out at the corners, a winged head between them and a garland below.
 *  Origin: middle of its foot on the face of the pilaster. */
export function capital(w: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    h = HEAD - NECK,
    x = w / 2
  if (!fine) {
    f.block(m, -x - 0.06, 0, x + 0.06, h, -0.1, 0.1, PALE)
    return p
  }
  f.block(m, -x - 0.035, 0, x + 0.035, 0.05, -0.25, 0.055, PALE)
  f.block(m, -x - 0.015, 0.05, x + 0.015, 0.085, -0.25, 0.03, PALE)
  f.block(m, -x + 0.02, 0.085, x - 0.02, h - 0.1, -0.25, 0.01, DUST)
  // slab on top, hollowed between its corners
  f.block(m, -x - 0.03, h - 0.1, x + 0.03, h, -0.25, 0.11, PALE)
  for (const s of [-1, 1]) f.block(m, s * x - 0.09, h - 0.1, s * x + 0.09, h, -0.25, 0.17, PALE)
  f.block(m, -x + 0.05, h - 0.3, x - 0.05, h - 0.15, 0, 0.09, PALE)
  const r = Math.min(0.165, w * 0.25),
    z = h - 0.12 - r,
    g = x - r * 0.55
  for (const s of [-1, 1]) {
    spiral(m, f, s * g, z, r, -s, -0.06, 0.13, PALE, 90)
    // the band of the scroll runs up under the slab
    leaf(m, f, s * g, h - 0.16, s > 0 ? 160 : 20, g * 0.8, 0.09, 0.09, 0.05)
    garland(
      m,
      f,
      [
        [s * g, z - r * 0.7],
        [s * (g + 0.015), z - r - 0.16],
      ],
      { l: 0.085, step: 0.05, d: 0.03, h: 0.05, seed: 3 },
    )
  }
  garland(
    m,
    f,
    [
      [-g + r * 0.5, z - r * 0.75],
      [-g * 0.5, z - r - 0.1],
      [0, z - r - 0.15],
      [g * 0.5, z - r - 0.1],
      [g - r * 0.5, z - r * 0.75],
    ],
    { l: 0.09, step: 0.055, d: 0.03, h: 0.06, seed: 5, bud: 0.036 },
  )
  if (w > 0.6) {
    lump(m, f.at(0, h - 0.2, 0.14), 0.078, PALE, 1.12, 4, 8)
    for (const s of [-1, 1]) fan(m, f, s * 0.05, h - 0.24, { r: 0.24, a: s > 0 ? [-8, 62] : [188, 118], n: 5, d: 0.08, h: 0.05, at: 0.7 })
  } else fan(m, f, 0, h - 0.3, { r: 0.17, a: [30, 150], n: 5, d: 0.08, h: 0.05 })
  return p
}

/** The door: frame that widens into a carved board with the founder's words, and two oak leaves with a pair of panels above. */
export function portal(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    half: V2[] = [
      [1.16, 0.4],
      [1.16, 3.86],
      [1.21, 3.93],
      [1.2, 4.35],
      [1.24, 4.7],
      [1.3, 5.02],
      [1.31, 5.24],
      [1.26, 5.41],
      [1.15, 5.47],
      [1.05, 5.43],
      [0.98, 5.33],
      [0.86, 5.31],
      [0.72, 5.38],
      [0.63, 5.54],
      [0.55, 5.72],
      [0.42, 5.8],
    ],
    hole: V2[] = [
      [0.84, 0.4],
      [0.84, 3.62],
      [0.83, 3.7],
      [0.78, 3.79],
      [0.73, 3.85],
      [0.715, 3.9],
      [0.715, 4.0],
    ],
    both = (q: V2[]): V2[] => [...q, ...[...q].reverse().map((v): V2 => [-v[0], v[1]])],
    at = (q: V2, d: number) => f.at(q[0], q[1], d),
    o = both(half),
    i = both(hole)
  if (!fine) {
    f.block(m, -1.2, 0.3, 1.2, 5.6, -0.2, 0.08, PALE)
    f.panel(m, -0.84, 0.4, 0.84, 4, 0.1, OAK)
    return p
  }
  const d = 0.12
  // the opening reaches the floor, so the frame is drawn as one outline running round it
  m.face([...o.map(q => at(q, d)), ...[...i].reverse().map(q => at(q, d))], PALE)
  for (let k = 0; k + 1 < o.length; k++) m.face([at(o[k], d), at(o[k], -0.35), at(o[k + 1], -0.35), at(o[k + 1], d)])
  for (let k = 0; k + 1 < i.length; k++) m.face([at(i[k], -0.4), at(i[k], d), at(i[k + 1], d), at(i[k + 1], -0.4)])
  // raised edges: round the opening, round the outline, round the board
  const roll: V2[] = [
      [0, 0],
      [0.045, 0.01],
      [0.05, 0.04],
      [0.02, 0.06],
      [0, 0.065],
    ],
    g = new Face([0, -d, 0], [0, -1, 0])
  mould(m, g, [...i].reverse(), roll, PALE)
  mould(
    m,
    g,
    [...o].reverse().map((q): V2 => [q[0] * 0.95, q[1] - (q[1] > 5 ? 0.06 : 0)]),
    roll,
    PALE,
  )
  const board: V2[] = [
      [0.76, 4.24],
      [0.8, 4.34],
      [0.9, 4.4],
      [1.0, 5.13],
      [0.56, 5.15],
      [0.52, 5.25],
      [0.42, 5.36],
    ],
    ring = [...both(board)].reverse()
  mould(m, g, [...ring, ring[0]], roll, PALE)
  for (const [k, t] of [
    'PRO PERENNI',
    'VERÆ MISERICORDIÆ SIGNO EXPENSIS',
    'SVIS ERIGEBAT AVGVSTVS',
    'BAVARIÆ PRINCEPS',
    'PATER PATRIÆ',
  ].entries())
    p.signs.push({
      text: t,
      at: [0, -d - 0.012, 5.19 - k * 0.18],
      bearing: 180,
      w: k === 1 ? 1.8 : 1.4,
      h: 0.135,
      kind: 'letters',
      fg: '#9b917f',
    })
  // crest: a small roof rolled up at both ends, a shell in its middle and a leafy mask hanging into the board
  for (const s of [-1, 1]) {
    scroll(
      m,
      g,
      [
        [s * 0.08, 5.92],
        [s * 0.3, 5.83],
        [s * 0.5, 5.86],
        [s * 0.62, 5.93],
      ],
      { r: 0.055, d: 0.02, to: s * 0.075, k: 4 },
    )
    f.block(m, s * 0.3 - 0.26, 5.72, s * 0.3 + 0.26, 5.82, -0.2, d + 0.03, PALE)
    // leaves on the shoulders and down the sides
    garland(
      m,
      f,
      [
        [s * 0.62, 5.66],
        [s * 0.72, 5.5],
        [s * 0.88, 5.42],
        [s * 1.02, 5.5],
        [s * 1.15, 5.57],
        [s * 1.3, 5.48],
        [s * 1.38, 5.28],
        [s * 1.36, 5.0],
        [s * 1.3, 4.66],
      ],
      { l: 0.11, step: 0.058, d: 0.05, h: 0.075, seed: 8, bud: 0.03 },
    )
  }
  fan(m, g, 0, 5.86, { r: 0.24, a: [12, 168], n: 9, d: 0.05, h: 0.07 })
  fan(m, g, 0, 5.86, { r: 0.4, a: [-118, -62], n: 5, d: 0.04, h: 0.07, at: 0.55 })
  for (const s of [-1, 1]) {
    spiral(m, g, s * 0.13, 5.78, 0.075, -s, 0, 0.09, PALE)
    leaf(m, g, s * 0.05, 5.62, s > 0 ? -35 : -145, 0.2, 0.1, 0.02, 0.06)
  }
  lump(m, g.at(0, 5.74, 0.09), 0.075, PALE, 1.2, 4, 8)
  lump(m, g.at(0, 5.43, 0.04), 0.035, PALE, 1.3, 2, 6)

  // ---- oak: two leaves and a rail, two panels above it
  const back = new Face([0, 0.3, 0], [0, -1, 0]),
    frame: V2[] = [
      [0, 0],
      [0.035, 0.012],
      [0.035, 0.03],
      [0.012, 0.045],
      [0.02, 0.06],
      [0, 0.075],
    ],
    panel = (q: V2[]) => mould(m, back, [...q, q[0]], frame, OAK_DARK)
  back.panel(m, -0.86, 0.4, 0.86, 4.02, 0, OAK)
  for (const s of [-1, 1]) {
    const c = s * 0.42,
      sq = (x: number, z0: number, z1: number, top: V2[] = []): V2[] => [[c - x, z1], ...top, [c + x, z1], [c + x, z0], [c - x, z0]]
    panel(sq(0.29, 0.68, 1.26))
    // tall panel with a rounded head
    panel(
      sq(0.29, 1.42, 2.9, [
        [c - 0.29, 2.95],
        [c + 0.29, 2.95],
      ]),
    )
    panel(
      sq(0.22, 1.5, 2.62, [
        [c - 0.2, 2.72],
        [c - 0.13, 2.82],
        [c, 2.86],
        [c + 0.13, 2.82],
        [c + 0.2, 2.72],
      ]),
    )
    panel(
      sq(0.27, 3.36, 3.68, [
        [c - 0.22, 3.72],
        [c - 0.17, 3.8],
        [c + 0.17, 3.8],
        [c + 0.22, 3.72],
      ]),
    )
    // carving: a shell over crossed scrolls, leaves dropping from it
    const W = { p: OAK_DARK }
    fan(m, back, c, 2.68, { r: 0.13, a: [20, 160], n: 7, d: 0.01, h: 0.035, ...W })
    for (const t of [-1, 1]) {
      scroll(
        m,
        back,
        [
          [c + t * 0.02, 2.78],
          [c + t * 0.15, 2.76],
          [c + t * 0.17, 2.62],
          [c + t * 0.09, 2.52],
        ],
        { r: 0.017, d: 0.01, to: -t * 0.03, from: 0.02 * t, ...W },
      )
      leaf(m, back, c, 2.56, t > 0 ? 25 : 155, 0.15, 0.07, 0.01, 0.03, OAK_DARK)
      leaf(m, back, c, 2.5, t > 0 ? -35 : -145, 0.12, 0.06, 0.01, 0.03, OAK_DARK)
      leaf(m, back, c + t * 0.12, 2.86, t > 0 ? -10 : 190, 0.13, 0.05, 0.01, 0.03, OAK_DARK)
      scroll(
        m,
        back,
        [
          [c, 3.27],
          [c + t * 0.11, 3.3],
          [c + t * 0.24, 3.25],
        ],
        { r: 0.014, d: 0.01, to: t * 0.022, ...W },
      )
    }
    for (let k = 0; k < 4; k++) leaf(m, back, c, 2.5 - k * 0.075, -90, 0.12, 0.09 - k * 0.016, 0.01, 0.035, OAK_DARK)
    fan(m, back, c, 3.24, { r: 0.1, a: [15, 165], n: 5, d: 0.01, h: 0.035, ...W })
  }
  back.block(m, -0.03, 0.5, 0.03, 3.1, 0, 0.06, OAK_DARK)
  back.block(m, -0.02, 3.18, 0.02, 4.0, 0, 0.03, OAK_DARK)
  back.block(m, -0.85, 3.07, 0.85, 3.11, 0, 0.1, OAK_DARK)
  back.block(m, -0.85, 3.11, 0.85, 3.16, 0, 0.075, OAK_DARK)
  lump(m, [0.09, 0.2, 1.62], 0.028, GILT, 1.4, 2, 6)
  tube(
    m,
    [
      [0.09, 0.2, 1.63],
      [0.09, 0.17, 1.63],
      [0.2, 0.17, 1.62],
    ],
    0.011,
    5,
    GILT,
    true,
  )
  return p
}

/** Oval window in a moulded stone ring, clasped above and below by carved clamps, with leaves beside them. Origin: its middle. */
export function eye(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    [w, h] = [1.68, 1.96],
    n = fine ? 40 : 10,
    look = {
      w,
      h,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [9, 9] as [number, number],
      frame: '#4b5352',
      fw: 0.02,
      deep: 0.3,
      arch: 0,
      room: 'dark' as const,
    }
  const ring = (k: number, d: number): V3[] => oval(0, 0, w + 2 * k, h + 2 * k, n).ring.map(q => f.at(q[0], q[1], d))
  const tier = (A: V3[], B: V3[]) => {
    for (let i = 0; i < A.length; i++) {
      const j = (i + 1) % A.length
      m.face([A[i], A[j], B[j], B[i]])
    }
  }
  if (!fine) {
    m.paint(PALE)
    tier(ring(0.28, 0.12), ring(0, 0.12))
    p.panes.add(new Face([-w / 2, 0, -h / 2], [0, -1, 0]), 0, 0, w, h, 0.09, { ...look, arch: 0.8 }, 0.3)
    dull(p.panes)
    return p
  }
  p.panes.add(new Face([-w / 2, 0, -h / 2], [0, -1, 0]), 0, 0, w, h, -0.24, look, 0.4)
  dull(p.panes)
  // three strong iron bars across
  for (const z of [-0.5, 0, 0.5]) box(m, [0, 0.2, z - 0.02], w, 0.03, 0.02, 0, { mat: 'metal', tint: '#2d3130' }, true)
  m.paint(PALE)
  tier(ring(0, 0.1), ring(0, -0.32))
  tier(ring(0.05, 0.13), ring(0, 0.1))
  tier(ring(0.14, 0.13), ring(0.05, 0.13))
  tier(ring(0.17, 0.17), ring(0.14, 0.13))
  tier(ring(0.27, 0.15), ring(0.17, 0.17))
  tier(ring(0.29, -0.25), ring(0.27, 0.15))
  const along = (from: number, to: number, k: number): V2[] =>
    Array.from({ length: 7 }, (_, i) => {
      const a = ((from + ((to - from) * i) / 6) * Math.PI) / 180
      return [Math.cos(a) * (w / 2 + k), Math.sin(a) * (h / 2 + k)]
    })
  for (const s of [-1, 1]) {
    const v = s * (h / 2 + 0.12)
    // above: leaves with flowers; below: long leaves like waves
    const line = s > 0 ? [along(76, 24, 0.31), along(104, 156, 0.31)] : [along(-78, -22, 0.3), along(-102, -158, 0.3)]
    garland(m, f, line[0], {
      l: s > 0 ? 0.14 : 0.19,
      step: s > 0 ? 0.075 : 0.085,
      d: 0.08,
      h: 0.09,
      seed: 2,
      bud: s > 0 ? 0.035 : 0,
      side: s > 0 ? undefined : 1,
    })
    garland(m, f, line[1], {
      l: s > 0 ? 0.14 : 0.19,
      step: s > 0 ? 0.075 : 0.085,
      d: 0.08,
      h: 0.09,
      seed: 2,
      bud: s > 0 ? 0.035 : 0,
      side: s > 0 ? undefined : -1,
    })
    // the clamp: narrow in the middle, spreading like a sheaf at both ends
    const b: V2[] = [
        [0.27, 0.25],
        [0.17, 0.1],
        [0.14, 0],
        [0.17, -0.1],
        [0.24, -0.23],
      ],
      out = [...b, ...[...b].reverse().map((q): V2 => [-q[0], q[1]])].reverse(),
      top = out.map(q => f.at(q[0], v + q[1], 0.23))
    m.face(top, PALE)
    out.forEach((q, i) => {
      const r = out[(i + 1) % out.length]
      m.face([f.at(q[0], v + q[1], 0.23), f.at(q[0], v + q[1], 0.05), f.at(r[0], v + r[1], 0.05), f.at(r[0], v + r[1], 0.23)])
    })
    fan(m, f, 0, v + 0.02, { r: 0.29, a: [38, 142], n: 7, d: 0.225, h: 0.025 })
    fan(m, f, 0, v - 0.02, { r: 0.26, a: [-140, -40], n: 7, d: 0.225, h: 0.025 })
    for (const t of [-1, 1])
      scroll(
        m,
        f,
        [
          [t * 0.27, v + 0.25],
          [t * 0.16, v + 0.08],
          [t * 0.16, v - 0.08],
          [t * 0.24, v - 0.22],
        ],
        { r: 0.03, d: 0.2, from: t * 0.035, to: t * 0.035 },
      )
    disc(m, f, 0, v, 0.075, 0.2, 0.28, PALE, 10)
    lump(m, f.at(0, v, 0.28), 0.03, PALE, 1, 3, 6)
  }
  return p
}

/** Niche with a saint and a child at his side, on a carved bracket. Origin: middle of the opening's foot. */
export function niche(side: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    w = 0.9,
    h = 2.64,
    r = w / 2
  if (!fine) {
    f.block(m, -0.68, -0.4, 0.68, h + 0.2, -0.2, 0.08, PALE)
    f.panel(m, -r, 0, r, h - 0.1, 0.1, { mat: 'stone', tint: '#a39c8d' })
    return p
  }
  const n = 14,
    spring = h - r,
    b = bow([-2, 0], [2, 0]),
    A = arched(2, 0, w, h, r, 14),
    B = arched(2, 0, w + 0.44, h + 0.22, r + 0.22, 14)
  // half round hollow with a quarter ball on top
  m.paint(SHADE)
  m.sheet(2, n + 1, (i, c) => {
    const a = Math.PI - (c / n) * Math.PI,
      x = Math.cos(a),
      y = Math.sin(a)
    return { p: [x * r, y * r - 0.02, i * spring], n: [-x, -y, 0], u: c * 0.12, v: i * spring }
  })
  m.sheet(7, n + 1, (i, c) => {
    const e = (i / 6) * (Math.PI / 2),
      a = Math.PI - (c / n) * Math.PI,
      q: V3 = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]
    return { p: [q[0] * r, q[1] * r - 0.02, spring + q[2] * r], n: [-q[0], -q[1], -q[2]], u: c * 0.12, v: i * 0.1 }
  })
  rim(m, b, A.ring, B.ring, 0.1, PALE, true, -0.25)
  rim(
    m,
    b,
    arched(2, 0, w + 0.24, h + 0.12, r + 0.12, 14).ring,
    arched(2, 0, w + 0.36, h + 0.18, r + 0.18, 14).ring,
    0.13,
    PALE,
    true,
    0.09,
  )
  for (const s of [-1, 1]) {
    // imposts, and leaves climbing the arch towards the keystone
    f.block(m, s * 0.56 - 0.13, spring - 0.12, s * 0.56 + 0.13, spring - 0.05, 0, 0.14, PALE)
    f.block(m, s * 0.56 - 0.155, spring - 0.05, s * 0.56 + 0.155, spring + 0.01, 0, 0.18, PALE)
    garland(
      m,
      f,
      Array.from({ length: 6 }, (_, i): V2 => {
        const a = Math.PI / 2 - s * (1.42 - i * 0.24)
        return [Math.cos(a) * (r + 0.25), spring + Math.sin(a) * (r + 0.25)]
      }),
      { l: 0.1, step: 0.065, d: 0.02, h: 0.08, seed: 4, bud: 0.025 },
    )
  }
  // keystone: a wedge with a small sheaf on it
  const key: V2[] = [
    [-0.1, h - 0.04],
    [0.1, h - 0.04],
    [0.17, h + 0.34],
    [-0.17, h + 0.34],
  ]
  m.face(
    key.map(q => f.at(q[0], q[1], 0.19)),
    PALE,
  )
  key.forEach((q, i) => {
    const t = key[(i + 1) % 4]
    m.face([f.at(q[0], q[1], 0.19), f.at(q[0], q[1], -0.2), f.at(t[0], t[1], -0.2), f.at(t[0], t[1], 0.19)])
  })
  fan(m, f, 0, h + 0.02, { r: 0.36, a: [60, 120], n: 5, d: 0.18, h: 0.05 })
  // shelf and bracket
  f.block(m, -0.78, -0.09, 0.78, 0, -0.45, 0.26, PALE)
  f.block(m, -0.73, -0.15, 0.73, -0.09, -0.3, 0.2, PALE)
  f.block(m, -0.67, -0.19, 0.67, -0.15, -0.3, 0.15, PALE)
  const K = (t: number) => Math.cos((t * Math.PI) / 2) ** 0.75,
    skinAt = (a: number, t: number): V3 => [Math.cos(a) * 0.6 * K(t), -0.02 - Math.sin(a) * 0.17 * K(t), -0.19 - t * 0.4]
  m.paint(PALE)
  m.sheet(6, 13, (i, c) => {
    const a = Math.PI - (c / 12) * Math.PI
    return { p: skinAt(a, 1 - i / 5), n: [Math.cos(a) * 0.45, -Math.sin(a) * 0.75, -0.48], u: c * 0.1, v: i / 5 }
  })
  const lap = new Face([0, -0.12, 0], [0, -1, 0])
  fan(m, lap, 0, -0.6, { r: 0.4, a: [20, 160], n: 7, d: 0.02, h: 0.07, at: 0.6 })
  for (const s of [-1, 1]) spiral(m, new Face([0, -0.02, 0], [0, -1, 0]), s * 0.53, -0.27, 0.085, -s, 0, 0.11, PALE)
  lump(m, [0, -0.08, -0.64], 0.062, PALE, 1.1, 3, 8)
  saint(p, side)
  return p
}

/** Arms of the founder in a frame of shells and scrolls, with a black and gold crown and a gilded cross on it.
 *  Origin: middle of the shield. Points are read off a photograph, 1 unit there is 2.52 mm across and 3.15 mm up. */
export function arms(fine: boolean): Part {
  const p = shield(fine)
  // the shield was drawn in the photograph's own units and is a little larger in truth
  for (let i = 0; i < p.m.verts * 3; i++) p.m.pos[i] *= 1.07
  return p
}
function shield(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front()
  if (!fine) {
    lathe(
      m,
      [0, 0, -1.05],
      [
        [0.2, 0],
        [0.75, 0.9],
        [0.85, 1.7],
        [0.3, 2.2],
      ],
      6,
      PALE,
    )
    lathe(
      m,
      [0, -0.1, 1.15],
      [
        [0.4, 0],
        [0.5, 0.3],
        [0.3, 0.5],
      ],
      6,
      { mat: 'paint', tint: '#3a3223' },
    )
    box(m, [0, -0.1, 1.65], 0.1, 0.08, 0.95, 0, GILT)
    box(m, [0, -0.1, 2.2], 0.5, 0.08, 0.1, 0, GILT)
    return p
  }
  const P = (x: number, y: number): V2 => [(x - 632) * 0.00252, (1370 - y) * 0.00315],
    L = (...q: [number, number][]) => q.map(a => P(a[0], a[1])),
    plate = L(
      [560, 990],
      [515, 1700],
      [670, 1700],
      [700, 1640],
      [800, 1620],
      [858, 1580],
      [866, 1520],
      [900, 1480],
      [945, 1430],
      [952, 1350],
      [958, 1260],
      [990, 1190],
      [990, 1115],
      [955, 1075],
      [900, 1075],
      [860, 1105],
      [790, 1085],
      [770, 1030],
      [715, 985],
      [640, 975],
    ),
    left = L(
      [500, 1035],
      [400, 1050],
      [325, 1078],
      [285, 1115],
      [285, 1180],
      [297, 1285],
      [318, 1325],
      [350, 1440],
      [330, 1480],
      [395, 1482],
      [405, 1570],
      [445, 1622],
      [515, 1640],
    ),
    edge = [plate[0], ...left, ...plate.slice(1)],
    D = 0.1
  m.face(
    edge.map(q => f.at(q[0], q[1], D)),
    DUST,
  )
  edge.forEach((q, i) => {
    const r = edge[(i + 1) % edge.length]
    m.face([f.at(q[0], q[1], D), f.at(q[0], q[1], -0.6), f.at(r[0], r[1], -0.6), f.at(r[0], r[1], D)])
  })
  // ---- shield: a swelling oval with a rounded rim, and a ruffle of small shells all round
  const [W, H] = [0.54, 0.735],
    swell = (u: number, v: number) => D + 0.07 + 0.1 * Math.sqrt(Math.max(0, 1 - 0.95 * ((u / W) ** 2 + (v / H) ** 2))),
    N = 32,
    disk = (k: number): V3[] =>
      Array.from({ length: N }, (_, i) => {
        const a = (i / N) * 6.2832,
          [u, v] = [Math.cos(a) * W * k, Math.sin(a) * H * k]
        return f.at(u, v, swell(u, v))
      })
  const rings = [1, 0.88, 0.66, 0.36].map(disk)
  m.paint({ mat: 'stone', tint: '#c2baa9' })
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < N; i++) {
      const k = (i + 1) % N
      m.face([rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]])
    }
  m.face(rings[3])
  tube(
    m,
    [...rings[0], rings[0][0]].map((q): V3 => [q[0] * 1.03, q[1] + 0.01, q[2] * 1.03]),
    0.034,
    6,
    PALE,
  )
  for (let i = 0; i < 46; i++) {
    const a = ((i + 0.5) / 46) * 6.2832,
      [c, s] = [Math.cos(a), Math.sin(a)],
      dir = (Math.atan2(s / H, c / W) * 180) / Math.PI
    if (s < -0.8) continue
    petal(m, f, c * W * 1.03, s * H * 1.03, dir, 0.18 + 0.05 * s, 0.1, D, 0.05)
  }
  // the coat: a flared cross over the whole shield, in its corners a horse and hearts, stripes and small crosses, a hatched field,
  // crosses and a wheel; on its middle an eagle with the small shield of his family
  const lift = (u: number, v: number, d: number) => f.at(u, v, swell(u, v) + d),
    on = (q: V2[], r = 0.011, k = 3) =>
      tube(
        m,
        q
          .flatMap((a, i) => {
            if (!i) return [a]
            const b = q[i - 1]
            return Array.from({ length: k }, (_, j): V2 => [b[0] + ((a[0] - b[0]) * (j + 1)) / k, b[1] + ((a[1] - b[1]) * (j + 1)) / k])
          })
          .map(([u, v]) => lift(u, v, 0)),
        r,
        5,
        PALE,
      ),
    small = (u: number, v: number, r = 0.055) => {
      on(
        [
          [u - r, v],
          [u + r, v],
        ],
        0.014,
        1,
      )
      on(
        [
          [u, v - r],
          [u, v + r],
        ],
        0.014,
        1,
      )
    }
  for (const [c, s, len, across] of [
    [0, 1, H, W],
    [0, -1, H, W],
    [1, 0, W, H],
    [-1, 0, W, H],
  ]) {
    // each arm is a strip that widens towards the rim and ends on it
    const n = 7,
      rowOf = (i: number, d: number) =>
        [1, -1].map(e => {
          const w = 0.05 + 0.1 * (i / n) ** 2.2,
            r = (i / n) * len * 0.96 * Math.sqrt(1 - (w / across) ** 2)
          return lift(c * r - s * e * w, s * r + c * e * w, d)
        }),
      up = Array.from({ length: n + 1 }, (_, i) => rowOf(i, 0.028)),
      low = Array.from({ length: n + 1 }, (_, i) => rowOf(i, -0.004))
    m.paint(PALE)
    for (let i = 0; i < n; i++) {
      m.face([up[i][1], up[i + 1][1], up[i + 1][0], up[i][0]])
      m.face([low[i][1], low[i + 1][1], up[i + 1][1], up[i][1]])
      m.face([up[i][0], up[i + 1][0], low[i + 1][0], low[i][0]])
    }
  }
  // leaping horse, drawn with a few strokes
  on(
    [
      [-0.4, 0.3],
      [-0.33, 0.37],
      [-0.22, 0.38],
      [-0.17, 0.45],
      [-0.11, 0.42],
    ],
    0.021,
    2,
  )
  on(
    [
      [-0.4, 0.3],
      [-0.45, 0.24],
    ],
    0.012,
    1,
  )
  on(
    [
      [-0.35, 0.35],
      [-0.34, 0.24],
    ],
    0.012,
    1,
  )
  on(
    [
      [-0.22, 0.38],
      [-0.15, 0.33],
    ],
    0.012,
    1,
  )
  for (const [x, y] of [
    [-0.42, 0.17],
    [-0.31, 0.17],
    [-0.365, 0.1],
  ])
    leaf(m, f, x, y - 0.045, 90, 0.085, 0.08, swell(x, y), 0.03, PALE, 0.62)
  for (const y of [0.33, 0.4, 0.47])
    on(
      [
        [0.13, y],
        [0.46 - (y - 0.33) * 0.9, y],
      ],
      0.013,
    )
  for (const [x, y] of [
    [0.32, 0.23],
    [0.43, 0.23],
    [0.375, 0.14],
  ])
    small(x, y, 0.035)
  for (let i = 0; i < 6; i++)
    on(
      [
        [-0.42 + i * 0.055, -0.13 - i * 0.012],
        [-0.42 + i * 0.055 + 0.03, -0.26 - i * 0.055],
      ],
      0.007,
    )
  small(0.2, -0.24)
  small(0.35, -0.17)
  small(0.33, -0.33, 0.04)
  const wheel = Array.from({ length: 13 }, (_, i): V2 => [
    0.2 + Math.cos((i / 12) * 6.2832) * 0.06,
    -0.45 + Math.sin((i / 12) * 6.2832) * 0.06,
  ])
  on(wheel, 0.011, 1)
  for (let i = 0; i < 3; i++) on([wheel[i * 2], wheel[i * 2 + 6]], 0.008, 1)
  const breast = swell(0, 0.05) + 0.02
  for (const s of [-1, 1]) {
    // wings: long feathers side by side, the upper ones rising
    for (let i = 0; i < 6; i++)
      leaf(m, f, s * 0.13, 0.17 - i * 0.055, s > 0 ? 62 - i * 17 : 118 + i * 17, 0.25 - i * 0.012, 0.075, breast - 0.01, 0.045, PALE, 0.6)
    // claws
    leaf(m, f, s * 0.05, -0.17, s > 0 ? -38 : -142, 0.17, 0.05, breast - 0.02, 0.04)
  }
  for (const a of [-70, -90, -110]) leaf(m, f, 0, -0.15, a, 0.23, 0.07, breast - 0.02, 0.04)
  lump(m, f.at(0, 0.27, breast + 0.02), 0.045, PALE, 1.25, 4, 8)
  leaf(m, f, -0.02, 0.285, 195, 0.09, 0.035, breast + 0.02, 0.025)
  const coat: V2[] = [
      [-0.15, 0.21],
      [-0.15, -0.03],
      [-0.1, -0.12],
      [0, -0.17],
      [0.1, -0.12],
      [0.15, -0.03],
      [0.15, 0.21],
    ],
    face = breast + 0.055,
    ridge = (a: V2, b: V2, r: number) => tube(m, [f.at(a[0], a[1], face), f.at(b[0], b[1], face)], r, 5, PALE, true)
  m.face(
    coat.map(q => f.at(q[0], q[1], face)),
    SHADE,
  )
  coat.forEach((q, i) => {
    const r = coat[(i + 1) % coat.length]
    m.face([f.at(q[0], q[1], face), f.at(q[0], q[1], breast - 0.05), f.at(r[0], r[1], breast - 0.05), f.at(r[0], r[1], face)], PALE)
    ridge(q, r, 0.012)
  })
  ridge([0, 0.21], [0, -0.17], 0.009)
  ridge([-0.15, 0.04], [0.15, 0.04], 0.009)
  for (let i = 0; i < 3; i++) {
    ridge([-0.14 + i * 0.045, 0.055], [-0.1 + i * 0.045, 0.195], 0.011)
    ridge([0.02 + i * 0.04, -0.13 + i * 0.03], [0.045 + i * 0.04, 0.025], 0.011)
  }
  for (const [u, v] of [
    [0.075, 0.12],
    [-0.07, -0.05],
  ]) {
    leaf(m, f, u - 0.045, v - 0.05, 55, 0.13, 0.05, face, 0.022)
    leaf(m, f, u + 0.02, v - 0.055, 125, 0.09, 0.03, face, 0.018)
  }
  // ---- frame: C-scrolls, no side like the other
  const S = (q: V2[], r: number, from: number, to: number) => scroll(m, f, q, { r, d: D - 0.01, from, to, k: 4 })
  S(L([345, 1075], [290, 1110], [282, 1185], [300, 1270], [360, 1312]), 0.06, 0.05, 0.05)
  S(L([300, 1290], [330, 1370], [350, 1440], [330, 1478]), 0.045, 0, -0.045)
  S(L([375, 1330], [385, 1420], [430, 1455]), 0.04, 0, 0.045)
  S(L([398, 1485], [408, 1560], [455, 1615], [525, 1600]), 0.055, 0, 0.05)
  S(L([935, 1130], [990, 1105], [993, 1185], [955, 1250], [900, 1300]), 0.06, 0.06, -0.05)
  S(L([955, 1265], [950, 1370], [915, 1455], [850, 1462]), 0.052, 0, -0.055)
  S(L([800, 1500], [862, 1530], [848, 1585], [770, 1622], [695, 1590]), 0.055, 0.045, -0.05)
  S(L([770, 1620], [690, 1640], [660, 1700]), 0.045, 0, 0.04)
  S(L([490, 1045], [530, 1010], [600, 990], [668, 1020], [665, 1085]), 0.06, 0.04, -0.055)
  S(L([330, 1078], [400, 1052], [470, 1048], [545, 1100]), 0.045, 0, 0.04)
  S(L([770, 1040], [800, 1090], [865, 1108], [900, 1075]), 0.04, 0, 0.03)
  fan(m, f, ...P(700, 1110), { r: 0.36, a: [40, 112], n: 7, d: D + 0.02, h: 0.09 })
  fan(m, f, ...P(925, 1130), { r: 0.2, a: [30, 170], n: 6, d: D + 0.02, h: 0.07 })
  fan(m, f, ...P(330, 1075), { r: 0.15, a: [60, 200], n: 5, d: D + 0.02, h: 0.06 })
  fan(m, f, ...P(610, 1600), { r: 0.33, a: [-150, -72], n: 7, d: D + 0.04, h: 0.09 })
  fan(m, f, ...P(600, 1620), { r: 0.2, a: [20, 130], n: 5, d: D + 0.04, h: 0.07 })
  // bishop's crook on one side, the tip of a feather on the other
  scroll(m, f, L([850, 1090], [845, 1040], [828, 1005], [862, 975]), { r: 0.04, d: 0, to: -0.09, k: 4 })
  disc(m, f, ...P(866, 1018), 0.045, 0, 0.09, PALE, 8)
  leaf(m, f, ...P(455, 1040), 118, 0.36, 0.12, 0, 0.06)

  // ---- crown: black cap in a gilded circlet with leaves and pearls
  const z = 1.1,
    c: V3 = [0, -0.14, z]
  lathe(
    m,
    c,
    [
      [0.38, 0.05],
      [0.43, 0.18],
      [0.48, 0.32],
      [0.47, 0.42],
      [0.38, 0.51],
      [0.2, 0.56],
      [0.001, 0.57],
    ],
    24,
    { mat: 'paint', tint: '#23241f' },
  )
  lathe(
    m,
    c,
    [
      [0.4, 0.045],
      [0.41, 0.135],
    ],
    24,
    { mat: 'paint', tint: '#4d3b1b' },
  )
  for (const [r, a, b] of [
    [0.4, 0, 0.045],
    [0.42, 0.135, 0.165],
  ])
    lathe(
      m,
      c,
      [
        [r - 0.04, a],
        [r + 0.01, a + 0.005],
        [r + 0.012, b],
        [r - 0.02, b + 0.005],
      ],
      24,
      GOLD,
    )
  for (let i = 0; i < 16; i++) {
    const t = (i / 16) * 6.2832,
      n: V3 = [Math.cos(t), Math.sin(t), 0],
      g = new Face([c[0] + n[0] * 0.45, c[1] + n[1] * 0.45, z], n),
      next = ((i + 1) / 16) * 6.2832
    if (i % 2 === 0)
      for (const [a, l] of [
        [90, 0.17],
        [35, 0.11],
        [145, 0.11],
      ])
        leaf(m, g, 0, 0.27, a, l, 0.06, 0.03, 0.03, GOLD)
    else lump(m, g.at(0, 0.32, 0.04), 0.034, GOLD, 1, 2, 7)
    // hanging loops between them
    tube(
      m,
      [0, 0.25, 0.5, 0.75, 1].map((k): V3 => {
        const a = t + (next - t) * k
        return [c[0] + Math.cos(a) * 0.465, c[1] + Math.sin(a) * 0.465, z + 0.28 - 0.07 * Math.sin(k * Math.PI)]
      }),
      0.013,
      4,
      GOLD,
    )
    if (i % 2) box(m, [c[0] + n[0] * 0.41, c[1] + n[1] * 0.41, z + 0.06], 0.05, 0.05, 0.05, t, { mat: 'paint', tint: '#4a3a1c' }, true)
  }
  // foot of the cross, then the cross itself: flat, with three rounds at every end
  lathe(
    m,
    [c[0], c[1], z + 0.55],
    [
      [0.1, 0],
      [0.1, 0.04],
      [0.05, 0.08],
      [0.075, 0.13],
      [0.05, 0.19],
      [0.035, 0.24],
    ],
    10,
    GOLD,
  )
  const X = new Face([c[0], c[1], z + 0.76], [0, -1, 0]),
    flat = 0.035
  X.block(m, -0.045, 0, 0.045, 0.72, -flat, flat, GOLD)
  X.block(m, -0.2, 0.4, 0.2, 0.49, -flat, flat, GOLD)
  for (const [u, v] of [
    [0, 0.74],
    [-0.22, 0.445],
    [0.22, 0.445],
  ])
    for (const [a, b] of [
      [u, v + (u ? 0 : 0.03)],
      [u + (u ? -Math.sign(u) * 0.03 : 0.045), v + (u ? 0.045 : -0.02)],
      [u + (u ? -Math.sign(u) * 0.03 : -0.045), v + (u ? -0.045 : -0.02)],
    ]) {
      disc(m, X, a, b, 0.042, -flat, flat + 0.004, GOLD, 10)
      disc(m, new Face([c[0], c[1], z + 0.76], [0, 1, 0]), -a, b, 0.042, -flat, flat + 0.004, GOLD, 10)
    }
  return p
}
