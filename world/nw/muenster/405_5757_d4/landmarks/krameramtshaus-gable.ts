// The front of 1589: hall windows and portal in sandstone, a brick storey with stone crosses, then three stepped tiers with
// half columns, pierced shells and stone balls. Heights were read from a photo that was straightened on the known width of the front.
import { volute } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, compass, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { about, type Rect, speckle } from './krameramtshaus-brick.ts'
import {
  anchor,
  at,
  bracket,
  brickArch,
  cornice,
  CORNICE,
  ARCHITRAVE,
  DENTIL,
  cross,
  faceOf,
  halfColumn,
  lights,
  LOW,
  P,
  pedestal,
  plain,
  pull,
  rect,
  reveal,
  shell,
  slab,
  STRING,
  teeth,
  vane,
} from './krameramtshaus-parts.ts'

export const FRONT = faceOf(at(104.91, 60.3), at(113.4, 55.45))
export const WIDTH = Math.hypot(113.4 - 104.91, 60.3 - 55.45)
const f = FRONT,
  C = WIDTH / 2,
  /** Column axes of the gable, from the middle. */ AXES = [-4.56, -2.735, -0.912, 0.912, 2.735, 4.56],
  THICK = 0.5,
  /** Where one storey ends and the next begins: lower edge of the architrave and top of the cornice. */
  E: [number, number][] = [
    [10.1, 10.85],
    [13.62, 14.2],
    [16.92, 17.6],
    [19.55, 20.3],
  ],
  HALF = [WIDTH / 2, 4.74, 2.915, 1.09],
  HALL = 4.02 // transom of the tall windows
export const TOP = E[3][1]
/** Colours of the odd bricks: in the old walls, and in the darker tiers of the gable. */
export const BURNT = [
    ['#473936', 5],
    ['#57403a', 4],
    ['#8f5a41', 3],
    ['#a06a4a', 1.5],
  ] as const,
  PURPLE = [
    ['#443839', 5],
    ['#54423f', 4],
    ['#86594a', 3],
  ] as const

/** Portal leaf of narrow boards in a zigzag, dark and pale by turns. */
function leaf(w: number, h: number, flip: boolean): Part {
  const out = new Part(),
    m = out.m,
    g = new Face([0, 0, 0], [0, -1, 0]),
    rows = 6,
    n = 5
  g.block(m, 0, 0, w, h, -0.05, 0, P.oak)
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < 2; c++) {
      const u = (c * w) / 2,
        v = (r * h) / rows,
        W = w / 2,
        H = h / rows,
        up = (r + c + (flip ? 1 : 0)) % 2 === 0
      for (let i = 0; i < n; i++) {
        // a slanting board inside one square, cut off by its edges
        const a = (2 * i) / n + 0.03,
          b = (2 * (i + 1)) / n - 0.03,
          cut = (t: number): [V2, V2] =>
            t <= 1
              ? [
                  [0, t],
                  [t, 0],
                ]
              : [
                  [t - 1, 1],
                  [1, t - 1],
                ],
          [p0, p1] = cut(a),
          [q0, q1] = cut(b),
          ring: V2[] = a < 1 && b > 1 ? [p1, [1, 0], q1, q0, [0, 1], p0] : [p1, q1, q0, p0],
          pts = ring.map(([x, y]) => [u + (up ? x : 1 - x) * W, v + y * H] as V2)
        slab(m, g, up ? pts : pts.reverse(), [], 0.02, i % 2 ? P.oakPale : P.oak, null)
      }
    }
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c < 3; c++)
      box(m, [0.04 + (c * (w - 0.08)) / 2, -0.02, Math.min(h - 0.03, (r * h) / rows + 0.01)], 0.035, 0.03, 0.035, 0, P.iron)
  return out
}

/** Carved corbel in an upper corner of the portal: how far it reaches into the opening and down. Counter-clockwise on the left. */
const CORBEL: V2[] = [
  [0, 0],
  [0, -0.42],
  [0.035, -0.42],
  [0.05, -0.36],
  [0.1, -0.32],
  [0.12, -0.26],
  [0.12, -0.21],
  [0.16, -0.19],
  [0.22, -0.18],
  [0.26, -0.14],
  [0.27, -0.09],
  [0.33, -0.07],
  [0.33, 0],
]
/** Outline of the hollow in the niche. */
const HOLLOW: V2[] = [
  [-0.29, 0.62],
  [0.29, 0.62],
  ...Array.from({ length: 11 }, (_, i) => [Math.cos((Math.PI * i) / 10) * 0.29, 1.62 + Math.sin((Math.PI * i) / 10) * 0.29] as V2),
]
/** S-shaped scroll beside the niche: a wide curl below, a small one above, and the sweep between them. */
const SCROLL: V2[] = [
  ...Array.from({ length: 15 }, (_, i) => {
    const a = -Math.PI * 2.4 * (1 - i / 14),
      r = 0.06 + (0.09 * i) / 14
    return [0.7 + Math.cos(a) * r, 0.83 + Math.sin(a) * r] as V2
  }),
  ...Array.from({ length: 7 }, (_, i) => {
    const t = (i + 1) / 8,
      s = 1 - t,
      mix = (a: number, b: number, c: number, d: number) => a * s ** 3 + 3 * b * s * s * t + 3 * c * s * t * t + d * t ** 3
    return [mix(0.85, 0.85, 0.62, 0.62), mix(0.83, 1.12, 1.14, 1.47)] as V2
  }),
  ...Array.from({ length: 12 }, (_, i) => {
    const a = Math.PI - (Math.PI * 1.9 * i) / 11,
      r = 0.08 - (0.045 * i) / 11
    return [0.7 + Math.cos(a) * r, 1.47 + Math.sin(a) * r] as V2
  }),
]
/** Little temple on brackets over the portal, renewed in 1896. The figure in it, Justitia, is left out: who carved it is not known. */
function niche(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    g = new Face([0, 0, 0], [0, -1, 0])
  if (!fine) {
    g.block(m, -0.55, 0.1, 0.55, 2.3, 0, 0.2, P.old)
    return out
  }
  const N = 10,
    arch = HOLLOW
  slab(m, g, rect(-0.56, 0.5, 0.56, 2.0), [arch], 0.06, P.old)
  // hollow with a ribbed half dome
  m.paint(P.old)
  for (let i = 0; i < N; i++) {
    const q = (k: number, z: number, r = 0.29): V3 => {
        const a = (Math.PI * k) / N
        return [Math.cos(a) * r, Math.sin(a) * r - 0.06, z]
      },
      n = (i % 2 ? 1 : 0.8) as number
    m.face([q(i + 1, 0.62), q(i, 0.62), q(i, 1.62), q(i + 1, 1.62)], { ...P.old, k: 0.86 })
    for (let j = 0; j < 4; j++) {
      const e = (x: number) => Math.cos((Math.PI * x) / 8) * 0.29,
        z = (x: number) => 1.62 + Math.sin((Math.PI * x) / 8) * 0.29
      m.face(
        j < 3
          ? [q(i + 1, z(j), e(j)), q(i, z(j), e(j)), q(i, z(j + 1), e(j + 1)), q(i + 1, z(j + 1), e(j + 1))]
          : [q(i + 1, z(3), e(3)), q(i, z(3), e(3)), [0, -0.06, 1.91]],
        { ...P.old, k: 0.95 * n },
      )
    }
  }
  m.face(
    [
      [-0.29, -0.06, 0.62],
      [0.29, -0.06, 0.62],
      [0.29, 0.24, 0.62],
      [-0.29, 0.24, 0.62],
    ],
    P.oldDark,
  )
  // plain stone where the figure stands
  box(m, [0, 0.02, 0.62], 0.34, 0.24, 0.2, 0, P.stone)
  // foot, columns, beam and round pediment
  pull(
    m,
    g,
    [
      [0, 0.02],
      [0.1, 0.05],
      [0.16, 0.22],
      [0.32, 0.36],
      [0.36, 0.42],
      [0.36, 0.52],
      [0, 0.52],
    ],
    -0.3,
    0.3,
    P.old,
  )
  pull(
    m,
    g,
    [
      [0, 0.36],
      [0.36, 0.42],
      [0.4, 0.46],
      [0.4, 0.54],
      [0, 0.54],
    ],
    -0.64,
    0.64,
    P.oldDark,
  )
  for (const s of [-1, 1]) {
    pull(
      m,
      g,
      [
        [0, 0.02],
        [0.08, 0.02],
        [0.12, 0.12],
        [0.3, 0.3],
        [0.32, 0.4],
        [0, 0.4],
      ],
      s * 0.46 - 0.1,
      s * 0.46 + 0.1,
      P.old,
    )
    box(m, [s * 0.44, -0.24, 0.54], 0.2, 0.2, 0.2, 0, P.old)
    lathe(
      m,
      [s * 0.44, -0.24, 0.74],
      [
        [0.085, 0],
        [0.085, 0.04],
        [0.065, 0.07],
        [0.068, 0.4],
        [0.082, 0.42],
        [0.066, 0.45],
        [0.055, 1.02],
        [0.08, 1.07],
        [0.095, 1.14],
      ],
      10,
      P.old,
    )
    // scrolls at the sides
    tube(
      m,
      SCROLL.map(q => [s * q[0], -0.05, q[1]] as V3),
      i => 0.022 + 0.02 * Math.sin((Math.PI * i) / (SCROLL.length - 1)),
      6,
      P.old,
    )
    for (const [x, z, r] of [
      [0.7, 0.83, 0.045],
      [0.7, 1.47, 0.03],
    ])
      lathe(
        m,
        [s * x, -0.05, z - r],
        [
          [0, 0],
          [r, r * 0.5],
          [r, r * 1.5],
          [0, r * 2],
        ],
        8,
        P.old,
      )
  }
  pull(
    m,
    g,
    [
      [0, 1.88],
      [0.34, 1.88],
      [0.34, 1.98],
      [0.4, 2.04],
      [0.4, 2.1],
      [0, 2.12],
    ],
    -0.58,
    0.58,
    P.old,
  )
  const bow: V2[] = Array.from({ length: 13 }, (_, i) => [-0.6 + i * 0.1, 2.1 + 0.3 * Math.sqrt(1 - ((i - 6) / 6.6) ** 2) - 0.1] as V2)
  slab(m, g, [[-0.6, 2.1], [0.6, 2.1], ...[...bow].reverse()], [], 0.28, P.old)
  for (let i = 0; i < 12; i++) {
    const [a, b] = [bow[i], bow[i + 1]]
    m.face(
      [g.at(a[0], a[1] - 0.06, 0.4), g.at(b[0], b[1] - 0.06, 0.4), g.at(b[0], b[1] + 0.03, 0.4), g.at(a[0], a[1] + 0.03, 0.4)],
      P.oldDark,
    )
    m.face([g.at(a[0], a[1] + 0.03, 0.4), g.at(b[0], b[1] + 0.03, 0.4), g.at(b[0], b[1] + 0.03, 0), g.at(a[0], a[1] + 0.03, 0)])
    m.face([g.at(b[0], b[1] - 0.06, 0.4), g.at(a[0], a[1] - 0.06, 0.4), g.at(a[0], a[1] - 0.06, 0.28), g.at(b[0], b[1] - 0.06, 0.28)])
  }
  lathe(
    m,
    [0, -0.2, 2.4],
    [
      [0.07, 0],
      [0.04, 0.04],
      [0.075, 0.1],
      [0.05, 0.17],
      [0, 0.19],
    ],
    8,
    P.old,
  )
  return out
}

/** Five steps up to the portal, open on three sides. */
export const SILL = 0.86
function steps(out: Part, m: Mesh, hit: Mesh) {
  const n = 5,
    // the pavement lies a hand's breadth higher here than at the corner
    G = 0.11,
    r = (SILL - G) / n,
    turn = Math.atan2(f.t[1], f.t[0])
  for (let i = 0; i < n; i++) {
    const k = n - 1 - i,
      w = 2.1 + k * 0.68,
      d = 0.62 + k * 0.34,
      c = f.at(4.88, 0, d / 2 - 0.05),
      top = G + (i + 1) * r,
      z = i ? G + i * r : LOW + 1.6
    box(m, [c[0], c[1], z], w, d + 0.1, top - z - 0.05, turn, { ...P.tread, k: 0.8 })
    box(
      m,
      [c[0] + f.n[0] * 0.015, c[1] + f.n[1] * 0.015, top - 0.05],
      w + 0.06,
      d + 0.13,
      0.05,
      turn,
      { ...P.tread, k: 0.94 + (i % 2) * 0.08 },
      true,
    )
  }
  // to walk on: twice as many steps half as high, because a walker stops at 15 cm
  for (let i = 0; i < 2 * n; i++) {
    const k = Math.min(n - 1, (2 * n - 1 - i) / 2),
      d = 0.62 + k * 0.34,
      c = f.at(4.88, 0, d / 2 - 0.05)
    box(hit, [c[0], c[1], -0.4], 2.1 + k * 0.68, d + 0.1, G + ((i + 1) * r) / 2 + 0.4, turn)
  }
  // rail on the wall
  tube(m, [f.at(5.95, 1.72, 0.02), f.at(5.97, 1.72, 0.1), f.at(7.5, 0.92, 0.1), f.at(7.52, 0.9, 0.02)], 0.018, 6, P.iron)
}

export function gable(out: Part, fine: boolean) {
  const m = out.m,
    on = (part: Part, u: number, v: number, d = 0) => out.on(f, part, u, v, d)

  // ---- ground floor and first floor: rubble foot, brick, big slabs of sandstone round the hall windows
  const left = lights({ w: 2.0, h: 3.13, n: 3, t: HALL - 2.82, bar: false }, fine),
    right = lights({ w: 2.06, h: 3.13, n: 3, t: HALL - 2.82, bar: false }, fine),
    middle = lights({ w: 1.98, h: 2.1, n: 3, up: [5, 14] }, fine),
    LU = 2.25,
    RU = 7.57,
    MU = 4.89,
    D0 = 4.05,
    D1 = 5.75,
    DT = 3.35,
    hallHoles = [rect(LU - 1, 2.82, LU + 1, 5.95), rect(RU - 1.03, 2.82, RU + 1.03, 5.95), rect(MU - 0.99, 3.85, MU + 0.99, 5.95)],
    W1: [number, number][] = [
      [1.32, 1.16],
      [3.08, 1.14],
      [6.72, 1.2],
      [8.55, 1.18],
    ],
    w1 = W1.map(([, w]) => cross({ w, h: 1.83, t: 1.1 }, fine)),
    recess = HOLLOW.map(q => [q[0] + MU, q[1] + 7.08] as V2)
  if (fine) {
    slab(
      m,
      f,
      [
        [0, LOW],
        [WIDTH, LOW],
        [WIDTH, 0.95],
        [D1, 0.95],
        [D1, SILL],
        [D0, SILL],
        [D0, 0.95],
        [0, 0.95],
      ],
      [],
      0,
      P.rubble,
      null,
    )
    slab(
      m,
      f,
      [
        [0, 0.95],
        [D0, 0.95],
        [D0, DT],
        [D1, DT],
        [D1, 0.95],
        [WIDTH, 0.95],
        [WIDTH, 10.1],
        [0, 10.1],
      ],
      [...hallHoles, ...W1.map(([u, w]) => rect(u - w / 2, 7.95, u + w / 2, 9.78)), recess],
      0,
      P.brick,
      null,
    )
  } else {
    slab(m, f, rect(0, LOW, WIDTH, 0.95), [], 0, P.rubble, null)
    slab(m, f, rect(0, 0.95, WIDTH, 10.1), [], 0, plain(P.brick, false), null)
  }
  // sandstone: one piece with the portal in it
  const stone: V2[] = [
    [1.02, 2.6],
    [3.5, 2.6],
    [3.5, 0.6],
    [D0, 0.6],
    [D0, DT],
    [D1, DT],
    [D1, 0.6],
    [6.2, 0.6],
    [6.2, 2.6],
    [8.86, 2.6],
    [8.86, 6.36],
    [1.02, 6.36],
  ]
  slab(m, f, fine ? stone : rect(1.02, 2.6, 8.86, 6.36), fine ? hallHoles : [], fine ? 0.025 : 0.06, P.dressed, fine ? 0 : null)
  if (fine) {
    slab(m, f, rect(0, 6.0, 1.02, 6.36), [], 0.025, P.dressed)
    for (const [u, v, w, h] of [
      [0.52, 3.05, 0.52, 0.36],
      [0.72, 4.5, 0.32, 0.42],
      [0.62, 5.3, 0.42, 0.4],
    ])
      f.block(m, u, v, u + w, v + h, 0, 0.024, P.stone)
    for (const [u, v, w, h] of [
      [6.18, 1.75, 0.3, 0.38],
      [6.18, 0.95, 0.42, 0.4],
    ])
      f.block(m, u, v, u + w, v + h, 0, 0.024, P.stone)
  }
  on(left, LU, 2.82)
  on(right, RU, 2.82)
  on(middle, MU, 3.85)
  // string course that is the transom of the hall windows
  if (fine)
    for (const [a, b] of [
      [0, 3.62],
      [6.2, WIDTH + 0.06],
    ]) {
      pull(
        m,
        f,
        STRING.map(q => [q[0] + 0.025, q[1] + HALL - 0.08] as V2),
        a,
        b,
        P.soot,
      )
      for (const [u, w] of [
        [LU, 1],
        [RU, 1.03],
      ])
        if (u > a && u < b) f.block(m, u - w, HALL - 0.07, u + w, HALL + 0.06, -0.24, 0.03, P.stone)
    }

  // ---- portal
  if (fine) {
    const door = rect(D0, SILL, D1, DT)
    reveal(m, f, door, -0.36, 0.025, P.stone)
    const l = leaf(0.84, DT - SILL - 0.1, false),
      r = leaf(0.84, DT - SILL - 0.1, true)
    on(l, D0 + 0.01, SILL + 0.02, -0.3)
    on(r, D0 + 0.85, SILL + 0.02, -0.3)
    f.block(m, D0, DT - 0.09, D1, DT, -0.36, -0.2, P.oak)
    // carved brackets in the upper corners and a row of small teeth round the opening
    for (const s of [-1, 1]) {
      const u = s < 0 ? D0 : D1
      const ring = CORBEL.map(q => [u - s * q[0], DT + q[1]] as V2)
      slab(m, f, s < 0 ? ring : ring.reverse(), [], 0.02, P.stone, -0.2)
      volute(m, f.at(u - s * 0.12, DT - 0.115, 0.02), f.n, 0.07, 0.03)
      for (let v = SILL + 0.3; v < DT; v += 0.115) f.block(m, u + s * 0.05 - 0.03, v, u + s * 0.05 + 0.03, v + 0.06, 0.02, 0.065, P.old)
    }
    for (let u = D0 - 0.05; u < D1 + 0.05; u += 0.115) f.block(m, u, DT + 0.03, u + 0.06, DT + 0.09, 0.02, 0.065, P.old)
    // walled-up arch and sunk panel beside it, two bronze plates on the other side
    const ring = (r0: number, r1: number, p: typeof P.stone | typeof P.arch, d: number) => {
      for (let i = 0; i < 14; i++) {
        const q = (a: number, r: number) => f.at(2.85 + Math.cos(a) * r, 1.36 + Math.sin(a) * r * 0.95, d),
          [a, b] = [(Math.PI * i) / 14, (Math.PI * (i + 1)) / 14]
        m.face([q(a, r0), q(a, r1), q(b, r1), q(b, r0)], p)
      }
    }
    ring(0.6, 0.78, P.stone, 0.024)
    for (const s of [-1, 1]) f.block(m, 2.85 + s * 0.69 - 0.09, 0.3, 2.85 + s * 0.69 + 0.09, 1.36, 0, 0.024, P.stone)
    brickArch(m, f, 2.78, 1.9, 1.06, 0.24, 0.2, 8)
    slab(m, f, rect(1.02, 1.42, 1.76, 2.26), [rect(1.12, 1.52, 1.66, 2.16)], 0.03, P.old)
    slab(m, f, rect(1.12, 1.52, 1.66, 2.16), [], 0.006, P.oldDark, null)
    f.block(m, 6.55, 1.34, 7.12, 1.78, 0, 0.03, P.bronze)
    f.block(m, 6.55, 1.86, 7.12, 2.1, 0, 0.03, { mat: 'paint', tint: '#4f5f55' })
    f.block(m, 6.05, 3.22, 6.17, 3.34, 0.02, 0.035, { mat: 'paint', tint: '#e8e6df' })
    out.signs.push({
      text: '7',
      at: f.at(6.11, 3.28, 0.042),
      bearing: compass(f.n),
      w: 0.09,
      h: 0.09,
      kind: 'number',
      bg: '#e8e6df',
      fg: '#26282a',
    })
  }
  steps(out, m, out.hit)

  // ---- main cornice, relieving arches with anchors, first floor
  cornice(
    m,
    f,
    0,
    WIDTH,
    6.36,
    fine
      ? CORNICE
      : [
          [0, 0],
          [0.15, 0.2],
          [0, 0.33],
        ],
    P.soot,
    { dentil: fine ? DENTIL : undefined },
  )
  if (fine) {
    brickArch(m, f, 2.3, 6.69, 2.7, 0.52, 0.28, 11)
    brickArch(m, f, 4.89, 6.69, 2.3, 0.34, 0.28, 12)
    brickArch(m, f, 7.5, 6.69, 2.7, 0.52, 0.28, 13)
    const big = anchor(0.5, true)
    for (const u of [0.86, 2.16, 3.62, 6.18, 7.55, 9.2]) on(big, u, 7.12, 0.03)
    // the string course runs through all windows of the floor
    const W = W1.map(([u, w]) => [u - w / 2 - 0.2, u + w / 2 + 0.2])
    for (const [a, b] of [
      [0, W[0][0]],
      [W[0][1], W[1][0]],
      [W[1][1], MU - 0.6],
      [MU + 0.6, W[2][0]],
      [W[2][1], W[3][0]],
      [W[3][1], WIDTH + 0.06],
    ])
      if (b > a)
        pull(
          m,
          f,
          STRING.map(q => [q[0] * 0.9, q[1] + 8.98] as V2),
          a,
          b,
          P.oldDark,
        )
  }
  W1.forEach(([u], i) => on(w1[i], u, 7.95))
  on(niche(fine), MU, 7.08)

  // ---- the gable: one stepped wall with its back, its stone edges and its tops
  const outline: V2[] = [
    [0, 10.1],
    [WIDTH, 10.1],
  ]
  for (const s of [1, 2, 3]) {
    const v = E[s][1]
    outline.push([C + HALF[s], s === 1 ? E[0][1] : E[s - 1][1]], [C + HALF[s], v])
  }
  const mirrored = outline
      .slice(2)
      .reverse()
      .map(q => [2 * C - q[0], q[1]] as V2),
    ring: V2[] = [[0, 10.1], [WIDTH, 10.1], [WIDTH, E[0][1]], ...outline.slice(2), ...mirrored, [0, E[0][1]]],
    W2: [number, number, number][] = [
      [C - 1.823, 1.1, 11.4],
      [C, 1.1, 11.4],
      [C + 1.823, 1.12, 11.4],
      [C, 1.16, 14.84],
    ]
  slab(
    m,
    f,
    ring,
    fine ? W2.map(([u, w, v]) => rect(u - w / 2, v, u + w / 2, v + (v > 14 ? 1.52 : 1.85))) : [],
    0,
    plain(P.gable, fine),
    null,
  )
  m.face(
    [...ring].reverse().map(q => f.at(q[0], q[1], -THICK)),
    P.brickBack,
  )
  ring.forEach((q, i) => {
    const r = ring[(i + 1) % ring.length]
    if (i) m.face([f.at(q[0], q[1], -THICK), f.at(r[0], r[1], -THICK), f.at(r[0], r[1], 0), f.at(q[0], q[1], 0)], P.old)
  })
  for (const [u, w, v] of W2)
    on(v > 14 ? cross({ w, h: 1.52, t: 0.86, ears: false }, fine) : cross({ w, h: 1.85, t: 1.09, ears: false }, fine), u, v)

  // ---- orders: brackets, architrave, frieze with anchors, cornice; pedestal and half column above
  const small = anchor(0.34, fine),
    under = bracket(0.62, 0.26, fine)
  E.forEach(([a, b], s) => {
    const half = Math.max(HALF[s], HALF[Math.min(3, s + 1)] - 0.02) - (s ? 0 : 0.1),
      axes = AXES.filter(x => Math.abs(x) < half + 0.01).map(x => C + x),
      frieze = fine ? 0.13 : 0.06
    cornice(
      m,
      f,
      C - half,
      C + half,
      a,
      fine
        ? ARCHITRAVE
        : [
            [0, 0],
            [0.13, 0.1],
            [0, 0.19],
          ],
      P.soot,
      { over: fine ? axes : [], out: 0.13, back: s ? THICK : 0.12 },
    )
    cornice(
      m,
      f,
      C - half,
      C + half,
      b - 0.27,
      fine
        ? CORNICE
        : [
            [0, 0],
            [0.2, 0.2],
            [0, 0.33],
          ],
      P.soot,
      { over: fine ? axes : [], out: 0.13, back: s ? THICK : 0.12, dentil: fine ? DENTIL : undefined },
    )
    for (const u of axes) {
      f.block(m, u - 0.17, a + 0.12, u + 0.17, b - 0.26, 0, frieze, P.old)
      if (s < 3) on(small, u, (a + b) / 2 - 0.065, frieze)
      if (!s) on(under, u, a + 0.02)
    }
    if (fine && s < 3)
      // flat arches of brick in the frieze
      for (let i = 0; i + 1 < axes.length; i++)
        if (s < 1 || Math.abs((axes[i] + axes[i + 1]) / 2 - C) < HALF[s] - 1.5)
          brickArch(m, f, (axes[i] + axes[i + 1]) / 2, a + 0.17, 1.38, 0.04, 0.2, 20 + s * 7 + i)
  })
  for (const s of [1, 2, 3]) {
    const v = E[s - 1][1],
      up = E[s][0],
      ph = s === 3 ? 0.12 : 0.8,
      ped = s === 3 ? null : pedestal(ph, 0.36, fine),
      col = halfColumn(up - v - ph, 0.135, fine)
    for (const x of AXES.filter(x => Math.abs(x) < HALF[s])) {
      if (ped) on(ped, C + x, v)
      else f.block(m, C + x - 0.18, v, C + x + 0.18, v + ph, 0, 0.2, P.old)
      on(col, C + x, v + ph, 0.02)
    }
  }
  if (fine)
    // sunk panels on the narrow sides of the steps
    for (const s of [1, 2, 3])
      for (const e of [-1, 1]) {
        const o = f.at(C + e * HALF[s], 0, e > 0 ? 0 : -THICK),
          side = new Face([o[0], o[1], 0], [f.t[0] * e, f.t[1] * e, 0])
        slab(
          m,
          side,
          rect(0, E[s - 1][1] + 0.05, THICK, E[s][0]),
          [rect(0.1, E[s - 1][1] + 0.25, THICK - 0.1, E[s][0] - 0.16)],
          0.03,
          P.old,
        )
      }

  // ---- shells on every step and on top, inscriptions of the three restorations, weather vane
  // 1663 stood on the top step until 1896 and was then moved to the right, 1865 to the left (Geisberg's inventory of Münster)
  const wide = shell(1.36, 0.78, fine)
  for (const [x, v] of [
    [-3.8, E[1][1]],
    [3.8, E[1][1]],
    [-1.99, E[2][1]],
    [1.99, E[2][1]],
    [0, E[3][1]],
  ])
    on(wide, C + x, v - 0.01, -0.02)
  if (fine) {
    const say = (text: string, u: number, v: number, w: number) =>
      out.signs.push({ text, at: f.at(u, v, 0.03), bearing: compass(f.n), w, h: 0.17, kind: 'letters', fg: '#b3a27f' })
    say('RENOVATVM · A · 1865', C - 1.82, 17.2, 1.35)
    say('RENOVATVM · A · 1663', C + 1.82, 17.2, 1.35)
    say('RENOVATVM · A · 1896', C, 18.55, 1.35)
    // stays that hold the thin wall against the roof
    for (const [u, v, x, y, z] of [
      [C, 19.4, -4.55, 3.4, 16.95],
      [C - 1.0, 17.9, -4.75, 2.6, 16.75],
      [C + 2.2, 15.6, -2.3, 2.3, 13.7],
    ])
      tube(m, [f.at(u, v, -THICK), [x, y, z]], 0.028, 5, P.zinc)
  }
  const top = f.at(C, E[3][1] + 0.78, -0.2)
  out.put(vane(fine), top)

  // ---- burnt and pale bricks among the others
  if (fine) {
    const low: Rect[] = [
        [0.98, 2.55, 8.9, 6.7],
        [3.46, 0.5, 6.66, 3],
        about(2.85, 1.7, 0, 2.3),
        [1, 1.4, 1.78, 2.3],
        [6.5, 1.3, 7.16, 2.14],
        [0, 5.95, WIDTH, 6.66],
        ...W1.map(([u, w]) => about(u, w + 0.72, 7.7, 10.05)),
        [MU - 0.72, 7, MU + 0.72, 9.75],
      ],
      high: Rect[] = [
        ...W2.map(([u, w, v]) => about(u, w + 0.42, v - 0.22, v + (v > 14 ? 1.75 : 2.08))),
        ...E.map(([a, b]) => [0, a - 0.02, WIDTH, b + 0.02] as Rect),
        ...AXES.map(x => about(C + x, 0.36, 10, 21)),
      ]
    speckle(m, f, [[0, 0.95, WIDTH - 0.5, 10.1]], low, BURNT, 0.3, 301)
    speckle(
      m,
      f,
      [1, 2, 3].map(s => [C - HALF[s] + 0.05, E[s - 1][1], C + HALF[s] - 0.05, E[s][0]] as Rect),
      high,
      PURPLE,
      0.34,
      302,
    )
  }

  // ---- corner to the east: long and short stones
  if (fine) {
    teeth(m, f, WIDTH, -1, LOW + 1.2, 6.34, { seed: 41, past: 0.022 })
    teeth(m, f, WIDTH, -1, 6.7, 9.48, { seed: 43, past: 0.022 })
  } else f.block(m, WIDTH - 0.45, LOW, WIDTH, 9.5, 0, 0.02, P.stone)
}
