// The long side of Prinzipalmarkt 13 at Klemensstraße: one more arch of the arcade, the sandstone oriel of 1898 over it, a
// slated turret with a spire on the eaves, and the plain wing behind. It is drawn like a front of its own: s runs from the
// corner to the right, d stands out into the side street.
//
// Heights and widths come from the straightened photo 0229 (2022), depths from 2226, which sees the oriel from the left.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { lathe, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { type Arch, F, frontRing, lineOf, PALE, reveal, rosetteOf } from './markt-parts.ts'
import {
  ball,
  bar,
  bow,
  bowStones,
  type Bow,
  flat,
  frameOf,
  fresh,
  gaps,
  knob,
  L,
  LEAD,
  LOW,
  onBow,
  ORIEL,
  ORIEL_AT,
  PIPE,
  pyramid,
  ridge,
  run,
  SASH,
  SHADE,
  SLATE,
  spiral,
  STONE,
  teeth,
  tone,
  SLAB,
  toward,
  TURN,
  WHITE,
  WING,
  WINGFRAME,
} from './prinzipalmarkt-13-zier.ts'

const T = 0.62,
  SPRING = 2.42,
  /** The arch to the side street, and the pier at its right. */ ARCH: Arch = {
    u0: 0.6,
    u1: 3.37,
    spring: SPRING,
    rise: 1.85,
    kind: 'pointed',
  },
  BOW: Bow = { u0: 0.6, u1: 3.37, spring: SPRING, apex: 4.27 },
  /** The front house ends here, the wing begins. */ JOINT = 3.96,
  /** Eaves of the front house and of the wing. */ EAVES = 13.5,
  HIGH = 16.3,
  END = 24,
  LOOK: WindowLook = {
    w: 1,
    h: 2,
    sill: 0,
    sashes: 1,
    transom: 0,
    bars: [1, 1],
    frame: SASH,
    fw: 0.07,
    deep: 0.13,
    arch: 0,
    room: 'office',
  }
const at = (l: readonly V2[], d = 0) => l.map(q => F.at(q[0], q[1], d)),
  rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ]
/** The camera of photo 0229 stood 33.7 m before the wall. What stands out by d looks larger in the straightened picture; this takes that out, so that lines read there can be written down as they are. */
const near = (d: number) => {
  const k = 1 - d / 33.7
  return (s: number, v: number): V2 => [4.8 + (s - 4.8) * k, 1.57 + (v - 1.57) * k]
}

// ---- the arch, the corner and the white wall ------------------------------------------------------------------------------
/** Heights at which the corner stones are long on this side and short on the front. */
const LONG: V2[] = [
  [3.715, 4.02],
  [4.35, 4.65],
  [4.97, 5.28],
  [5.81, 6.11],
  [6.46, 6.81],
  [7.17, 7.49],
  [7.86, 8.2],
  [9.3, 9.56],
  [9.9, 10.37],
  [10.85, 11.32],
  [11.66, 12.05],
]
function wall(out: Part, fine: boolean) {
  const m = out.m,
    r = random('side13')
  fresh(
    m,
    () =>
      m.face(
        at(
          frontRing(
            JOINT,
            [ARCH],
            [
              [JOINT, EAVES],
              [0, EAVES],
            ],
            fine,
          ),
        ),
        WHITE,
      ),
    0.5,
  )
  out.hit.face(
    at(
      frontRing(
        JOINT,
        [ARCH],
        [
          [JOINT, EAVES],
          [0, EAVES],
        ],
        false,
      ),
    ),
  )
  // stones of the arch: some reach further into the plaster than their neighbours
  bowStones(m, BOW, {
    w: 0.355,
    t: T,
    lip: fine ? 0.014 : 0.01,
    n: fine ? 20 : 4,
    steps: 1,
    p: STONE,
    tones: () => (fine ? r.range(0.94, 1.05) : 1),
    wide: fine ? i => ([3, 5, 7, 12, 14, 16].includes(i) ? 0.47 : 0.355) : undefined,
  })
  // inner side of the wall and the right pier
  m.face(
    at(
      lineOf(ARCH, fine ? 16 : 6).length ? [[0.55, SPRING], ...lineOf(ARCH, fine ? 16 : 6), [3.6, SPRING], [3.6, 4.6], [0.55, 4.6]] : [],
      -T,
    ).reverse(),
    PALE,
  )
  F.block(m, 3.37, -0.3, JOINT, 2.26, -T, 0.012, SLAB) // the same pale slabs as at the shop
  F.block(out.hit, 3.37, -0.3, JOINT, SPRING, -T, 0.012, 'plain')
  if (!fine) {
    F.panel(m, 3.37, 2.26, JOINT, SPRING, 0.014, STONE)
    F.panel(m, -0.012, SPRING, 0.4, 12.6, 0.012, STONE)
    return
  }
  F.block(m, 3.33, 2.24, JOINT + 0.01, 2.33, -T - 0.03, 0.045, tone(STONE, 0.95))
  F.block(m, 3.32, 2.335, JOINT + 0.01, SPRING, -T - 0.04, 0.06, STONE)
  const outer = Array.from({ length: 5 }, (_, i) => onBow(BOW, 0.21 - (0.21 * i) / 4, 0.35)).filter(q => q[1] < 3.4)
  // foot of the corner: two dark, worn blocks on the slab of the column
  flat(m, [[-0.012, 3.05], [-0.012, 3.41], [0.45, 3.41], ...outer.filter(q => q[1] > 3.05), [0.3, 3.05]], 0.012, STONE)
  flat(m, [[-0.012, SPRING], [-0.012, 3.05], [0.33, 3.05], ...outer.filter(q => q[1] <= 3.05)], 0.012, tone(STONE, 0.72))
  let v = 3.41
  for (const [a, b] of LONG) {
    if (a > v + 0.02) stone(v, a, 0.307)
    stone(a, b, 0.464)
    v = b
  }
  function stone(v0: number, v1: number, w: number) {
    // under the strings lies one block each
    if (v1 - v0 < 0.8) F.panel(m, -0.012, v0, w, v1, 0.012, tone(STONE, r.range(0.93, 1.05)))
  }
  // the keystone carries a mask by an unknown hand; here a plain block of the same size stands for it
  const key: V2[] = [
      [1.8, 4.29],
      [2.16, 4.29],
      [2.27, 4.8],
      [1.69, 4.8],
    ],
    face = (d: number) => at(key, d)
  m.face(face(0.17), tone(ORIEL, 0.97))
  for (let i = 0; i < 4; i++)
    toward(
      m,
      [F.at(...key[i], 0), F.at(...key[(i + 1) % 4], 0), F.at(...key[(i + 1) % 4], 0.17), F.at(...key[i], 0.17)],
      F.at((key[i][0] + key[(i + 1) % 4][0]) / 2 - 1.98, (key[i][1] + key[(i + 1) % 4][1]) / 2 - 4.55, 0),
      ORIEL,
    )
  frameOf(m, 1.84, 4.36, 2.12, 4.74, 0.035, 0.17, 0.188, tone(ORIEL, 1.02))
  out.stain('ledge', F, 0.35, 12.0, 3.6, 12.57, 0.45)
  out.stain('ledge', F, 3.3, 8.6, 3.9, 11.9, 0.55)
  out.stain('damp', F, 3.4, 5.0, 3.95, 8.6, 0.35)
}

// ---- the oriel -------------------------------------------------------------------------------------------------------------
const { s0: S0, s1: S1, d: OUT, strip: STRIP, step: STEP } = ORIEL_AT,
  AXIS = 2.025,
  /** Its outline in plan, with the two pilasters that stand a little further out. */
  ROUND: V2[] = [
    [S0, 0],
    [S0, -OUT - STEP],
    [S0 + STRIP, -OUT - STEP],
    [S0 + STRIP, -OUT],
    [S1 - STRIP, -OUT],
    [S1 - STRIP, -OUT - STEP],
    [S1, -OUT - STEP],
    [S1, 0],
  ],
  BOX: V2[] = [
    [S0, 0],
    [S0, -OUT - STEP],
    [S1, -OUT - STEP],
    [S1, 0],
  ]
/** Openings: two lights, below with a beam of stone across. */
const LIGHTS: V2[] = [
    [1.14, 1.92],
    [2.13, 2.92],
  ],
  STOREYS: V2[] = [
    [5.81, 7.35],
    [7.54, 8.58],
    [10.1, 11.68],
  ]
const FOOTING: V2[] = [
    [0, 4.78],
    [0.03, 4.785],
    [0.03, 4.81],
    [0.05, 4.815],
    [0.05, 4.875],
    [0.1, 4.89],
    [0.13, 4.915],
    [0.13, 4.945],
    [0.085, 4.965],
    [0.07, 5.06],
    [0, 5.1],
  ],
  SILL: V2[] = [
    [0, 5.655],
    [0.03, 5.66],
    [0.03, 5.69],
    [0.05, 5.695],
    [0.05, 5.745],
    [0.1, 5.76],
    [0.13, 5.785],
    [0.13, 5.81],
    [0, 5.83],
  ],
  BEAM: V2[] = [
    [0, 8.57],
    [0.02, 8.575],
    [0.02, 8.62],
    [0.035, 8.625],
    [0.035, 8.665],
    [0.07, 8.69],
    [0.07, 8.72],
    [0, 8.735],
  ],
  CORNICE: V2[] = [
    [0, 8.955],
    [0.03, 8.97],
    [0.05, 9.02],
    [0.05, 9.105],
    [0.11, 9.115],
    [0.14, 9.13],
    [0.16, 9.16],
    [0.2, 9.17],
    [0.2, 9.205],
    [0.22, 9.225],
  ],
  LID: V2[] = [
    [0.22, 9.225],
    [0.225, 9.25],
    [0, 9.275],
  ],
  SILL2: V2[] = [
    [0, 9.93],
    [0.02, 9.935],
    [0.02, 9.955],
    [0.045, 9.96],
    [0.045, 10.01],
    [0.09, 10.025],
    [0.12, 10.05],
    [0.12, 10.08],
    [0, 10.11],
  ],
  CAP2: V2[] = [
    [0, 11.76],
    [0.03, 11.775],
    [0.04, 11.82],
    [0.04, 11.885],
    [0.1, 11.9],
    [0.14, 11.925],
    [0.17, 11.965],
    [0.17, 12.0],
    [0.175, 12.02],
    [0, 12.055],
  ]
/** Half of a carved panel written down as raised lines, bars and rings in the coordinates of the photo, and mirrored. */
type Carving = { lines: [V2[], number][]; bars: [number, number, number, number][]; rings: [number, number, number][] }
const LOWER: Carving = {
    lines: [
      [
        [
          [1.24, 5.33],
          [1.29, 5.38],
          [1.24, 5.44],
          [1.15, 5.41],
          [1.12, 5.31],
          [1.17, 5.22],
          [1.29, 5.18],
          [1.4, 5.24],
          [1.45, 5.36],
          [1.46, 5.48],
          [1.5, 5.59],
          [1.6, 5.655],
          [1.7, 5.62],
          [1.745, 5.53],
          [1.7, 5.45],
          [1.62, 5.45],
          [1.6, 5.53],
        ],
        0.065,
      ],
      [
        [
          [1.12, 5.52],
          [1.23, 5.54],
          [1.29, 5.61],
          [1.3, 5.68],
        ],
        0.05,
      ],
      [
        [
          [1.77, 5.3],
          [1.8, 5.22],
          [1.9, 5.19],
        ],
        0.05,
      ],
      [
        [
          [1.77, 5.52],
          [1.8, 5.6],
          [1.9, 5.66],
          [1.965, 5.68],
        ],
        0.05,
      ],
    ],
    bars: [
      [1.33, 5.4, 1.53, 5.465],
      [1.55, 5.385, 1.72, 5.46],
      [1.135, 5.6, 1.24, 5.66],
    ],
    rings: [
      [1.63, 5.27, 0.065],
      [1.8, 5.42, 0.05],
    ],
  },
  UPPER: Carving = {
    lines: [
      [
        [
          [1.16, 9.87],
          [1.13, 9.81],
          [1.06, 9.84],
          [1.06, 9.94],
          [1.15, 9.985],
          [1.26, 9.94],
          [1.32, 9.83],
          [1.35, 9.71],
          [1.38, 9.59],
          [1.45, 9.49],
          [1.57, 9.465],
          [1.67, 9.52],
          [1.695, 9.62],
          [1.63, 9.69],
          [1.56, 9.64],
          [1.59, 9.58],
        ],
        0.065,
      ],
      [
        [
          [1.04, 9.64],
          [1.13, 9.66],
          [1.2, 9.6],
          [1.24, 9.5],
        ],
        0.05,
      ],
      [
        [
          [1.7, 9.78],
          [1.76, 9.9],
          [1.87, 9.96],
          [1.965, 9.98],
        ],
        0.045,
      ],
      [
        [
          [1.72, 9.6],
          [1.78, 9.51],
          [1.88, 9.46],
          [1.965, 9.44],
        ],
        0.045,
      ],
    ],
    bars: [
      [1.25, 9.66, 1.46, 9.735],
      [1.515, 9.6, 1.55, 9.8],
      [1.47, 9.69, 1.6, 9.725],
      [1.3, 9.96, 1.76, 9.99],
      [1.87, 9.93, 1.965, 9.97],
    ],
    rings: [
      [1.43, 9.89, 0.06],
      [1.64, 9.89, 0.06],
    ],
  }
function carve(m: Mesh, c: Carving, d: number) {
  const q = near(d),
    p = tone(ORIEL, 1.04),
    axis = 1.965
  for (const s of [1, -1]) {
    const x = (u: number, v: number): V2 => q(axis + (u - axis) * s, v)
    for (const [l, w] of c.lines)
      ridge(
        m,
        l.map(e => x(...e)),
        w,
        0.032,
        p,
        d,
      )
    for (const b of c.bars) {
      const [e, f] = [x(b[0], b[1]), x(b[2], b[3])]
      bar(m, F, Math.min(e[0], f[0]), e[1], Math.max(e[0], f[0]), f[1], d, d + 0.036, p)
    }
    for (const [u, v, r] of c.rings) ridge(m, bow(...x(u, v), r * 0.8, 0, 360, 6), 0.034, 0.026, p, d)
  }
}
/** Pilaster of the oriel, origin at the middle of its foot on the plane of the strip. The lower one stands on a pedestal. */
function pilaster(upper: boolean): Part {
  const out = new Part(),
    m = out.m,
    p = tone(ORIEL, 1.02),
    slab = (w: number, v0: number, v1: number, d: number, k = 1.02) => F.block(m, -w / 2, v0, w / 2, v1, 0, d, tone(ORIEL, k)),
    d = 0.035
  if (!upper) {
    // heights over the sill at 5.81
    slab(0.4, 0, 0.09, 0.055)
    bar(m, F, -0.158, 0.09, 0.158, 0.6, 0, d + 0.01, p)
    frameOf(m, -0.13, 0.13, 0.13, 0.58, 0.03, d + 0.011, d + 0.024, p)
    slab(0.36, 0.6, 0.64, 0.055)
    slab(0.4, 0.64, 0.7, 0.085, 1.05)
    slab(0.33, 0.7, 0.78, 0.05)
    bar(m, F, -0.127, 0.78, 0.127, 2.62, 0, d, p)
    frameOf(m, -0.127, 0.78, 0.127, 2.62, 0.045, d, d + 0.016, p)
    pyramid(m, -0.075, 0.84, 0.075, 0.92, d + 0.002, 0.035, p)
    // a tongue where the beam of the window passes, a chain of rings under the head
    bar(m, F, -0.09, 1.61, 0.09, 1.65, d, d + 0.035, p)
    knob(m, 0, 1.56, 0.055, d, 0.04, p, 7)
    for (const [v, r] of [
      [2.3, 0.045],
      [2.41, 0.045],
      [2.52, 0.055],
    ])
      ridge(m, bow(0, v, r * 0.8, 0, 360, 6), 0.03, 0.025, p, d)
    // head with two scrolls
    slab(0.27, 2.62, 2.665, 0.06)
    slab(0.3, 2.665, 2.72, 0.1, 1.06)
    for (const s of [-1, 1]) {
      const u = s * 0.165
      m.paint(p)
      const l = bow(u, 2.685, 0.058, 0, 360, 9)
      for (let i = 0; i < 9; i++) m.face([F.at(...l[i], 0.1), F.at(...l[i], 0), F.at(...l[i + 1], 0), F.at(...l[i + 1], 0.1)])
      m.face(at(l.slice(0, 9), 0.1))
      knob(m, u, 2.685, 0.022, 0.1, 0.014, tone(ORIEL, 0.92), 6)
    }
    slab(0.4, 2.735, 2.765, 0.09, 1.05)
    return out
  }
  // heights over the sill at 10.10
  slab(0.36, 0, 0.06, 0.05)
  slab(0.31, 0.06, 0.1, 0.04)
  bar(m, F, -0.127, 0.1, 0.127, 1.52, 0, d, p)
  frameOf(m, -0.127, 0.1, 0.127, 1.52, 0.045, d, d + 0.016, p)
  ridge(m, bow(0, 0.24, 0.056, 0, 360, 8), 0.034, 0.024, p, d)
  knob(m, 0, 0.24, 0.026, d, 0.014, p, 6)
  // long boss between two studs
  ridge(
    m,
    [
      [0.05, 0.68],
      [0.05, 0.88],
      [0, 0.94],
      [-0.05, 0.88],
      [-0.05, 0.68],
      [0, 0.62],
      [0.05, 0.68],
    ],
    0.03,
    0.022,
    p,
    d,
  )
  knob(m, 0, 0.78, 0.035, d, 0.03, p, 7, [1, 2.4])
  for (const v of [0.56, 1.0]) knob(m, 0, v, 0.022, d, 0.02, p, 6)
  // a little shield under the head
  for (const s of [-1, 1]) ridge(m, spiral(s * 0.042, 1.41, 0.036, s > 0 ? 200 : -20, s * 330, 6), 0.024, 0.025, p, d)
  knob(m, 0, 1.32, 0.04, d, 0.028, p, 6, [1, 1.3])
  slab(0.29, 1.5, 1.55, 0.05)
  slab(0.35, 1.55, 1.585, 0.075, 1.04)
  slab(0.39, 1.585, 1.63, 0.1, 1.05)
  return out
}
/** Console under the oriel: an S that ends in a flat plate at the wall, scales on its two bulges. Origin at the middle of its lower edge. */
function bracket(): Part {
  const out = new Part(),
    m = out.m,
    w = 0.155,
    l: V2[] = [
      [0.1, 0],
      [0.13, 0.035],
      [0.15, 0.09],
      [0.145, 0.18],
      [0.125, 0.235],
      [0.15, 0.28],
      [0.24, 0.31],
      [0.35, 0.33],
      [0.43, 0.37],
      [0.465, 0.43],
      [0.46, 0.51],
    ]
  m.paint(ORIEL)
  for (let i = 0; i + 1 < l.length; i++)
    m.face(
      [F.at(-w, l[i][1], l[i][0]), F.at(w, l[i][1], l[i][0]), F.at(w, l[i + 1][1], l[i + 1][0]), F.at(-w, l[i + 1][1], l[i + 1][0])],
      tone(ORIEL, i > 4 && i < 8 ? 0.93 : 1.03),
    )
  const side: V2[] = [[0, 0], ...l, [0, 0.51]]
  toward(
    m,
    side.map(q => F.at(-w, q[1], q[0])),
    [-1, 0, 0],
    ORIEL,
  )
  toward(
    m,
    side.map(q => F.at(w, q[1], q[0])),
    [1, 0, 0],
    ORIEL,
  )
  m.face([F.at(-w, 0, 0), F.at(w, 0, 0), F.at(w, 0, 0.1), F.at(-w, 0, 0.1)])
  F.block(m, -w - 0.02, -0.035, w + 0.02, 0.005, 0, 0.13, tone(ORIEL, 0.95))
  // scales, every second row shifted by half a scale
  m.paint(tone(ORIEL, 1.08))
  for (const [v, d, n] of [
    [0.45, 0.462, 3],
    [0.385, 0.45, 4],
    [0.16, 0.148, 3],
    [0.1, 0.152, 4],
  ] as const)
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * 0.088,
        r = 0.044
      if (Math.abs(u) + r > w) continue
      m.face([
        F.at(u - r, v + 0.035, d + 0.004),
        ...[200, 235, 270, 305, 340].map(a =>
          F.at(u + Math.cos((a * Math.PI) / 180) * r, v + Math.sin((a * Math.PI) / 180) * r + 0.01, d + 0.02),
        ),
        F.at(u + r, v + 0.035, d + 0.004),
      ])
    }
  return out
}
function oriel(out: Part, fine: boolean) {
  const m = out.m,
    holes = STOREYS.flatMap(([v0, v1]) => LIGHTS.map(([a, b]) => rect(a, v0, b, v1))),
    glass = OUT - 0.14
  out.hit.face([F.at(S0, 4.5, OUT + 0.1), F.at(S1, 4.5, OUT + 0.1), F.at(S1, 12.1, OUT + 0.1), F.at(S0, 12.1, OUT + 0.1)])
  if (!fine) {
    F.block(m, S0, 4.79, S1, 12.05, 0, OUT, ORIEL)
    for (const [v0, v1] of [
      [5.81, 8.58],
      [10.1, 11.68],
    ])
      for (const [a, b] of LIGHTS) out.panes.add(F, a, v0, b, v1, OUT + 0.03, { ...LOOK, transom: v0 < 6 ? 0.6 : 0 }, 0.5)
    // the three strings that stand out furthest, each as one slope that throws its line of shadow
    for (const [v0, v1, p] of [
      [4.78, 5.0, 0.13],
      [8.96, 9.26, 0.22],
      [11.76, 12.05, 0.17],
    ])
      run(
        m,
        BOX,
        [
          [0, v0],
          [p, v1],
        ],
        0,
        tone(ORIEL, 0.9),
        [false, false],
      )
    const g: V2[] = [
      [0.75, 12.05],
      [3.3, 12.05],
      [3.25, 12.35],
      [2.6, 12.76],
      [2.2, 13.0],
      [2.13, 13.38],
      [1.92, 13.38],
      [1.85, 13.0],
      [1.45, 12.76],
      [0.8, 12.35],
    ]
    flat(m, g, OUT, ORIEL)
    m.face(at(g, OUT - 0.25).reverse())
    return
  }
  // front and flanks
  m.face(
    at(rect(S0, 4.79, S1, 12.03), OUT),
    ORIEL,
    holes.map(h => at(h, OUT)),
  )
  for (const s of [-1, 1]) {
    const a = s < 0 ? S0 : S1,
      strip = s < 0 ? [S0, S0 + STRIP] : [S1 - STRIP, S1],
      e = s < 0 ? S0 + STRIP : S1 - STRIP,
      n: V3 = [s, 0, 0]
    toward(m, [F.at(a, 4.79, 0), F.at(a, 4.79, OUT + STEP), F.at(a, 12.03, OUT + STEP), F.at(a, 12.03, 0)], n, tone(ORIEL, 0.99))
    // the strips behind the pilasters
    F.panel(m, strip[0], 4.79, strip[1], 12.03, OUT + STEP, ORIEL)
    toward(m, [F.at(e, 4.79, OUT), F.at(e, 4.79, OUT + STEP), F.at(e, 12.03, OUT + STEP), F.at(e, 12.03, OUT)], [-s, 0, 0], ORIEL)
    // the plaster of the house reaches a little way round into the flank of the upper storey
    toward(
      m,
      [F.at(a + s * 0.006, 10.1, 0), F.at(a + s * 0.006, 10.1, 0.21), F.at(a + s * 0.006, 11.2, 0.21), F.at(a + s * 0.006, 11.2, 0)],
      n,
      WHITE,
    )
  }
  m.face([F.at(S0, 4.79, 0), F.at(S1, 4.79, 0), F.at(S1, 4.79, OUT), F.at(S0, 4.79, OUT)], tone(ORIEL, 0.9))
  m.face([F.at(S0, 12.045, OUT + STEP), F.at(S1, 12.045, OUT + STEP), F.at(S1, 12.045, 0), F.at(S0, 12.045, 0)], LEAD)
  F.block(m, S0, LOW, S1, 4.8, 0, 0.03, STONE)

  // windows with their posts and beam
  for (const [k, h] of holes.entries()) {
    reveal(m, h, -(glass - 0.01), tone(ORIEL, 0.98), OUT)
    out.panes.add(
      F,
      h[0][0],
      h[0][1],
      h[1][0],
      h[2][1],
      glass,
      { ...LOOK, w: h[1][0] - h[0][0], h: h[2][1] - h[0][1], fw: 0.068 },
      [0.12, 0.61, 0.12, 0.61, 0.35, 0.83][k],
    )
  }
  // mouldings; the pilasters make them step forward
  for (const p of [FOOTING, SILL, BEAM, SILL2, CAP2]) run(m, ROUND, p, 0, ORIEL, [false, false])
  run(m, ROUND, CORNICE, 0, ORIEL, [false, false])
  run(m, ROUND, LID, 0, LEAD, [false, false])
  // so small and so high up that every second one stands for two
  const small = (v0: number, v1: number, d: number, step: number) => gaps(m, ROUND, { step: step * 1.9, w: step * 0.8, d, v0, v1 }, SHADE)
  small(4.822, 4.868, 0.053, 0.068)
  small(5.7, 5.74, 0.053, 0.066)
  small(9.965, 10.005, 0.048, 0.066)
  small(11.83, 11.878, 0.043, 0.07)
  teeth(m, ROUND, { step: 0.104, w: 0.06, d0: 0.05, d1: 0.1, v0: 9.03, v1: 9.107 }, tone(ORIEL, 1.04))

  // pilasters and what is carved on the parapets
  const [low, high, hold] = [pilaster(false), pilaster(true), bracket()]
  for (const s of [S0 + STRIP / 2 + 0.03, S1 - STRIP / 2 - 0.03]) {
    out.on(F, low, s, 5.81, OUT + STEP)
    out.on(F, high, s, 10.1, OUT + STEP)
    out.on(F, hold, s - (s < AXIS ? 0.03 : -0.03), 4.28, 0)
    // pedestals: below a tongue, above a long cut stone
    const d = OUT + STEP,
      l: V2[] = [[s - 0.13, 5.6], [s - 0.13, 5.25], ...bow(s, 5.235, 0.085, 180, 360, 5), [s + 0.13, 5.25], [s + 0.13, 5.6]]
    flat(m, l, d + 0.016, tone(ORIEL, 1.04))
    m.paint(tone(ORIEL, 0.9))
    for (let i = 0; i + 1 < l.length; i++)
      m.face([F.at(...l[i], d), F.at(...l[i + 1], d), F.at(...l[i + 1], d + 0.016), F.at(...l[i], d + 0.016)])
    pyramid(m, s - 0.075, 9.37, s + 0.075, 9.9, d + 0.002, 0.05, tone(ORIEL, 1.03))
  }
  carve(m, LOWER, OUT)
  carve(m, UPPER, OUT)
  // the shield and the oval: their letter and year are left out, their fields are flat and smooth
  const field = (e: V2, r: number, k: number) =>
    m.face(
      at(
        bow(0, 0, r, 0, 360, 14)
          .slice(0, 14)
          .map(([x, y]): V2 => [e[0] + x * k, e[1] + y]),
        OUT + 0.012,
      ),
      tone(ORIEL, 1.02),
    )
  const q = near(OUT),
    [c, o] = [q(1.965, 5.42), q(1.965, 9.7)]
  ridge(m, bow(...c, 0.155, 0, 360, 12), 0.05, 0.04, tone(ORIEL, 1.04), OUT)
  field(c, 0.128, 1)
  const oval = (r: number) => bow(0, 0, r, 0, 360, 16).map(([x, y]): V2 => [o[0] + x * 1.18, o[1] + y])
  ridge(m, oval(0.225), 0.045, 0.034, tone(ORIEL, 1.04), OUT)
  ridge(m, oval(0.175), 0.028, 0.026, tone(ORIEL, 1.06), OUT)
  field(o, 0.16, 1.18)
  crown(m)
  // a lion's head by an unknown hand looks out of the arch; a plain rosette keeps its place
  out.on(F, rosetteOf(0.2, tone(ORIEL, 1.03), true), ...q(1.965, 12.7), OUT - 0.01)
  for (const [v, k] of [
    [5.655, 0.3],
    [9.93, 0.35],
    [8.57, 0.2],
  ])
    out.stain('ledge', F, S0, v - 0.5, S1, v, k, OUT + STEP + 0.05)
}
/** The gable over the oriel: scrolls with a band of leaves, a round arch between them, a ball on top. */
function crown(m: Mesh) {
  const d = OUT - 0.02,
    back = OUT - 0.28,
    q = near(OUT),
    axis = 1.965,
    // left half of the outline, read off the photo from the foot to the slab
    l: V2[] = [
      [0.76, 12.19],
      [0.68, 12.26],
      [0.66, 12.4],
      [0.7, 12.5],
      [0.79, 12.55],
      [0.88, 12.52],
      [0.92, 12.43],
      [0.94, 12.37],
      [1.02, 12.36],
      [1.1, 12.42],
      [1.2, 12.55],
      [1.28, 12.68],
      [1.36, 12.77],
      [1.43, 12.82],
      [1.43, 12.9],
      [1.6, 12.9],
      [1.67, 13.01],
      [1.76, 13.09],
      [1.85, 13.13],
      [1.85, 13.2],
    ],
    half = (s: number) => l.map(([u, v]) => q(axis + (u - axis) * s, v)),
    [a, b] = [half(1), half(-1).reverse()],
    ring = [...a, ...b]
  flat(m, ring, d, ORIEL)
  m.face(at(ring, back), tone(ORIEL, 0.95))
  m.paint(tone(ORIEL, 0.96))
  for (let i = 0; i + 1 < ring.length; i++)
    m.face([F.at(...ring[i + 1], back), F.at(...ring[i], back), F.at(...ring[i], d), F.at(...ring[i + 1], d)])
  const p = tone(ORIEL, 1.05)
  for (const s of [1, -1]) {
    const x = (e: V2[]) => e.map(([u, v]) => q(axis + (u - axis) * s, v)),
      c = (u: number, v: number) => q(axis + (u - axis) * s, v)
    // the band runs from the eye of the lower scroll up into the upper one
    ridge(
      m,
      x([
        [0.8, 12.38],
        [0.84, 12.42],
        [0.8, 12.48],
        [0.73, 12.45],
        [0.71, 12.36],
        [0.77, 12.27],
        [0.9, 12.25],
        [1.04, 12.3],
        [1.14, 12.41],
        [1.22, 12.55],
        [1.31, 12.67],
        [1.41, 12.74],
        [1.52, 12.75],
        [1.61, 12.68],
        [1.63, 12.57],
        [1.56, 12.49],
        [1.47, 12.51],
        [1.44, 12.59],
        [1.48, 12.65],
      ]),
      0.085,
      0.045,
      p,
      d,
    )
    knob(m, ...c(0.8, 12.42), 0.035, d, 0.035, p, 6)
    knob(m, ...c(1.51, 12.61), 0.045, d, 0.045, p, 7)
    ridge(
      m,
      x([
        [1.6, 12.22],
        [1.57, 12.33],
        [1.65, 12.41],
        [1.76, 12.37],
        [1.77, 12.28],
        [1.69, 12.26],
      ]),
      0.05,
      0.03,
      p,
      d,
    )
    knob(m, ...c(1.7, 12.92), 0.03, d, 0.03, p, 6)
  }
  const [cu, cv] = q(axis, 12.66)
  ridge(m, bow(cu, cv, 0.37, 165, 15, 9), 0.07, 0.045, p, d)
  const [, z] = q(axis, 13.2)
  F.block(m, cu - 0.115, z - 0.03, cu + 0.115, z + 0.02, back, d + 0.01, ORIEL)
  F.block(m, cu - 0.17, z + 0.02, cu + 0.17, z + 0.06, back - 0.02, d + 0.03, ORIEL)
  F.block(m, cu - 0.205, z + 0.06, cu + 0.205, z + 0.13, back - 0.04, d + 0.06, tone(ORIEL, 1.04))
  const top = F.at(cu, 0, (d + back) / 2 + 0.05)
  ball(m, [top[0], top[1], 13.28], 0.127, tone(ORIEL, 0.92), 12)
}

// ---- eaves, turret, pipes --------------------------------------------------------------------------------------------------
/** Turret on the eaves: its axis, half the width of its front and of the place where its cheeks meet the roof, how far behind the wall that is. */
export const TURRET = { c: 2.01, b: 0.535, e: 0.7, back: 0.88 }
const GUTTER: V2[] = [
  [0.19, 13.5],
  [0.2, 13.45],
  [0.25, 13.42],
  [0.31, 13.43],
  [0.345, 13.48],
  [0.35, 13.545],
  [0.325, 13.55],
  [0.19, 13.54],
]
function eaves(out: Part, fine: boolean) {
  const m = out.m,
    way: V2[] = [
      [0.36, 0],
      [3.7, 0],
    ],
    p: V2[] = [
      [0, 13.13],
      [0.03, 13.14],
      [0.03, 13.235],
      [0.075, 13.245],
      [0.1, 13.28],
      [0.1, 13.325],
      [0.165, 13.35],
      [0.19, 13.4],
      [0.19, 13.5],
      [0, 13.52],
    ]
  if (!fine) {
    run(
      m,
      way,
      [
        [0, 13.14],
        [0.33, 13.45],
        [0.33, 13.55],
      ],
      0,
      tone(STONE, 0.85),
      [true, false],
    )
    return
  }
  run(m, way, p, 0, tone(ORIEL, 0.98))
  run(m, way, GUTTER, 0, PIPE)
  out.stain('ledge', F, 0.4, 12.85, 3.6, 13.13, 0.4)
  // the rain pipe of the wing, with the short one of the front house running into it
  const x = 3.985,
    pipe = (l: V3[], r: number) => tube(m, l, r, 8, PIPE)
  pipe([F.at(x, 16.3, 0.32), F.at(x, 16.12, 0.28), F.at(x, 15.9, 0.1), F.at(x, 8, 0.1), F.at(x, -0.15, 0.1)], 0.055)
  pipe(
    [
      F.at(3.42, 13.44, 0.27),
      F.at(3.42, 13.22, 0.25),
      F.at(3.47, 13.07, 0.18),
      F.at(3.6, 12.97, 0.12),
      F.at(3.85, 12.88, 0.1),
      F.at(x, 12.7, 0.1),
    ],
    0.05,
  )
  for (const v of [16.0, 13.65, 11.6, 9.55, 7.55, 5.55, 3.4, 1.4])
    lathe(
      m,
      F.at(x, v, 0.1),
      [
        [0.055, 0],
        [0.07, 0.005],
        [0.07, 0.04],
        [0.055, 0.045],
      ],
      8,
      PIPE,
    )
}
/** The turret stands on the eaves: a white window between posts, cheeks that spread backwards to the roof, a spire with an ogee line. */
function turret(out: Part, fine: boolean) {
  const m = out.m,
    { c, b, e, back: y1 } = TURRET,
    post: Paint = { mat: 'roof-slate', tint: '#e4e5e8', uv: 1.6 }, // posts and head of the window are covered with pale slates, nearly white in photo 0229
    zinc: Paint = { mat: 'metal', tint: '#a9adae' },
    a = 0.32, // half the width of the window
    top = 15.12
  F.panel(m, c - b, 13.5, c + b, top, -0.05, post)
  // cheeks of slate
  for (const s of [-1, 1]) {
    const f = [F.at(c + s * b, 13.45, -0.05), F.at(c + s * b, top, -0.05), F.at(c + s * e, top, -y1)]
    toward(m, f, [s, -0.6, 0], SLATE)
  }
  const look = { ...LOOK, w: 2 * a, h: 1.43, fw: 0.06, room: 'home' as const }
  out.panes.add(F, c - a, 13.56, c + a, 14.99, fine ? -0.02 : 0.0, look, 0.44)
  const way: V2[] = [
      [c - e, y1],
      [c - b - 0.02, 0.03],
      [c + b + 0.02, 0.03],
      [c + e, y1],
    ],
    rows = (k: number): [number, number][] =>
      [
        [0.53, 15.36],
        [0.5, 15.55],
        [0.465, 15.85],
        [0.41, 16.27],
        [0.33, 16.5],
        [0.25, 16.68],
        [0.185, 16.88],
        [0.14, 17.1],
        [0.105, 17.35],
        [0.075, 17.65],
        [0.05, 18.1],
      ].filter((_, i) => i % k === 0 || i === 10) as [number, number][],
    l = rows(fine ? 1 : 3),
    y0 = 0.58
  if (fine) {
    // boards round the window, lead on their lower edge
    for (const s of [-1, 1]) F.block(m, s < 0 ? c - b : c + a, 13.5, s < 0 ? c - a : c + b, 15.06, -0.05, 0.012, post)
    F.block(m, c - b, 14.99, c + b, top, -0.05, 0.012, post)
    F.block(m, c - a, 13.5, c + a, 13.565, -0.05, 0.03, { mat: 'paint', tint: SASH })
    // from below: a dark soffit, a thin white board, a pale gutter of zinc
    run(
      m,
      way,
      [
        [0, 15.02],
        [0.17, 15.08],
      ],
      0,
      { mat: 'paint', tint: '#4a4641' },
      [false, false],
    )
    run(
      m,
      way,
      [
        [0.17, 15.08],
        [0.17, 15.13],
      ],
      0,
      { mat: 'paint', tint: SASH },
      [false, false],
    )
    run(
      m,
      way,
      [
        [0.17, 15.13],
        [0.2, 15.12],
        [0.235, 15.14],
        [0.25, 15.2],
        [0.25, 15.29],
        [0.225, 15.31],
        [0.17, 15.31],
      ],
      0,
      zinc,
      [false, false],
    )
  } else
    run(
      m,
      way,
      [
        [0, 15.05],
        [0.25, 15.3],
      ],
      0,
      zinc,
      [false, false],
    )
  // lead between gutter and spire, down to the tiles
  m.face(
    [
      F.at(c - b - 0.19, 15.31, 0.17),
      F.at(c + b + 0.19, 15.31, 0.17),
      F.at(c + e + 0.17, 15.33, -y1 - 0.05),
      F.at(c - e - 0.17, 15.33, -y1 - 0.05),
    ],
    LEAD,
  )
  // the spire: four sides, covered with small slates
  const slate: Paint = { mat: 'roof-slate', tint: '#83827e', uv: 1.6 },
    at4 = (i: number, k: number): V3 => {
      const [r, z] = l[i],
        [x, y] = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ][k % 4]
      return [c + x * r, y0 + y * r, z]
    }
  for (let i = 0; i + 1 < l.length; i++)
    for (let k = 0; k < 4; k++)
      m.face([at4(i, k), at4(i, k + 1), at4(i + 1, k + 1), at4(i + 1, k)], l[i][1] > 16.9 ? tone(LEAD, 0.95) : slate)
  const tip: V3 = [c, y0, 0]
  if (!fine)
    return lathe(
      m,
      tip,
      [
        [0.05, 18.05],
        [0.12, 18.24],
        [0.03, 18.4],
        [0.004, 18.88],
      ],
      4,
      tone(LEAD, 1.05),
    )
  lathe(
    m,
    tip,
    [
      [0.05, 18.05],
      [0.045, 18.12],
      [0.09, 18.15],
      [0.14, 18.24],
      [0.1, 18.33],
      [0.035, 18.38],
      [0.03, 18.5],
      [0.004, 18.88],
    ],
    9,
    tone(LEAD, 1.05),
  )
  // lead over the four edges
  for (let k = 0; k < 4; k++) {
    const line = l.map((_, i) => at4(i, k)).filter(q => q[2] < 17.2)
    tube(m, line, i => (i === 0 ? 0.045 : 0.038), 5, tone(LEAD, 1.08))
  }
}

// ---- the wing --------------------------------------------------------------------------------------------------------------
/** Six windows on each floor, 3.25 m apart. The first three axes are seen in the photos, the others continue them. */
const WAXES = Array.from({ length: 6 }, (_, i) => 5.29 + 3.25 * i),
  FLOORS = [
    { v0: 5.765, v1: 8.215, w: 1.54, bar: 7.55, frame: [0.95, 5.58, 8.415], sill: false, seed: 0.13 },
    { v0: 9.885, v1: 11.92, w: 1.1, bar: 11.21, frame: [0.75, 9.7, 12.1], sill: false, seed: 0.47 },
    { v0: 13.39, v1: 15.415, w: 1.1, bar: 14.78, frame: [0.75, 13.39, 15.61], sill: true, seed: 0.71 },
  ]
function wing(out: Part, fine: boolean) {
  const m = out.m,
    foot = 2.6,
    doors: Arch[] = WAXES.map(u => ({ u0: u - 0.95, u1: u + 0.95, spring: foot, rise: 1.5, kind: 'pointed' })),
    holes = FLOORS.flatMap(f => WAXES.map(u => rect(u - f.w / 2, f.v0, u + f.w / 2, f.v1)))
  // the narrow white strip between slate wall and pipe
  F.panel(m, 3.53, EAVES, 3.67, HIGH, 0, { mat: 'roof-slate', tint: '#83868a', uv: 1.6 }) // pale slates cover the end of the slated wall
  F.panel(m, 3.67, EAVES, JOINT, HIGH, 0, WHITE)
  const upper: V2[] = rect(JOINT, 4.72, END, HIGH),
    low: V2[] = [
      [JOINT, -0.3],
      ...doors.flatMap((a): V2[] => [[a.u0, -0.3], ...lineOf(a, fine ? 12 : 3), [a.u1, -0.3]]),
      [END, -0.3],
      [END, 4.72],
      [JOINT, 4.72],
    ],
    ground: Paint = { mat: 'plaster', tint: '#cfcbc3' },
    dark: Paint = { mat: 'metal', tint: '#2f3133' }
  // painted new before 2022: clean, as in photo 0229
  fresh(m, () => m.face(at(upper), WING, fine ? holes.map(h => at(h)) : []), 0.4)
  m.face(at(low), ground)
  out.hit.face(at(rect(JOINT, -0.3, END, HIGH)))
  // ground floor: pointed arches with dark metal frames, glass a hand behind
  for (const [i, a] of doors.entries()) {
    const l: V2[] = [[a.u0, -0.3], ...lineOf(a, fine ? 12 : 4), [a.u1, -0.3]],
      look: WindowLook = { ...LOOK, w: 1.9, h: 4, sashes: 2, transom: 0.6, frame: '#2f3133', fw: 0.05, room: 'shop' }
    if (!fine) {
      out.panes.add(F, a.u0 - 0.1, -0.15, a.u1 + 0.1, 4.15, -0.03, look, 0.3)
      continue
    }
    m.paint(ground)
    for (let k = 0; k + 1 < l.length; k++) m.face([F.at(...l[k], 0), F.at(...l[k], -0.26), F.at(...l[k + 1], -0.26), F.at(...l[k + 1], 0)])
    // frame along the arch
    const line = l.map((q, k): V2 => (k === 0 || k === l.length - 1 ? [q[0], 0.02] : q)),
      inner = line.map((q): V2 => [a.u0 + 0.95 + (q[0] - a.u0 - 0.95) * 0.945, q[1] > foot ? foot + (q[1] - foot) * 0.955 : q[1]])
    m.paint(dark)
    for (let k = 0; k + 1 < line.length; k++)
      m.face([F.at(...inner[k], -0.18), F.at(...inner[k + 1], -0.18), F.at(...line[k + 1], -0.18), F.at(...line[k], -0.18)])
    out.panes.add(F, a.u0 - 0.02, 0.02, a.u1 + 0.02, 4.12, -0.235, look, (0.17 + i * 0.31) % 1)
    F.block(m, a.u0, -0.3, a.u1, i === 2 ? 0.04 : 0.36, -0.24, -0.19, dark)
  }
  // a dark sheet-metal string between the shops and the rooms above
  if (fine)
    run(
      m,
      [
        [3.44, 0],
        [END, 0],
      ],
      [
        [0, 4.7],
        [0.02, 4.72],
        [0.02, 4.78],
        [0.07, 4.8],
        [0.07, 4.9],
        [0.1, 4.915],
        [0.1, 4.945],
        [0, 4.965],
      ],
      0,
      { mat: 'metal', tint: '#33363a' },
    )
  else
    run(
      m,
      [
        [3.44, 0],
        [END, 0],
      ],
      [
        [0, 4.7],
        [0.1, 4.9],
        [0, 4.96],
      ],
      0,
      { mat: 'metal', tint: '#33363a' },
      [false, false],
    )
  for (const f of FLOORS) {
    const h = f.v1 - f.v0,
      look: WindowLook = { ...LOOK, w: f.w, h, sashes: 2, fw: 0.065 }
    if (!fine) {
      for (const u of WAXES) out.panes.add(F, u - f.w / 2, f.v0, u + f.w / 2, f.v1, 0.03, { ...look, transom: (f.bar - f.v0) / h }, 0.5)
      continue
    }
    const win = new Part(),
      n = win.m,
      [half, z0, z1] = f.frame as [number, number, number],
      ring = rect(-f.w / 2, f.v0, f.w / 2, f.v1)
    flat(n, rect(-half, z0, half, z1), 0.012, WINGFRAME, [ring])
    reveal(n, ring, 0.16, WINGFRAME, 0.012)
    // two casements below, one light above the beam
    win.panes.add(F, -f.w / 2, f.v0, f.w / 2, f.bar, -0.15, { ...look, h: f.bar - f.v0 }, f.seed)
    win.panes.add(F, -f.w / 2, f.bar, f.w / 2, f.v1, -0.15, { ...look, h: f.v1 - f.bar, sashes: 1 }, f.seed)
    if (f.sill) {
      run(
        n,
        [
          [-0.82, 0],
          [0.82, 0],
        ],
        [
          [0, 13.17],
          [0.03, 13.18],
          [0.03, 13.25],
          [0.07, 13.28],
          [0.1, 13.33],
          [0.1, 13.375],
          [0, 13.4],
        ],
        0,
        WINGFRAME,
      )
      win.stain('sill', F, -0.85, 12.4, 0.85, 13.17, 0.5)
    } else {
      F.block(n, -f.w / 2 - 0.03, f.v0 - 0.045, f.w / 2 + 0.03, f.v0 + 0.01, -0.15, 0.05, LEAD)
      win.stain('sill', F, -half, z0 - 0.7, half, z0, 0.5)
    }
    for (const u of WAXES) out.put(win, [u, 0, 0])
  }
  // eaves
  const way: V2[] = [
    [JOINT, 0],
    [END, 0],
  ]
  if (fine) {
    run(
      m,
      way,
      [
        [0, 15.9],
        [0.03, 15.92],
        [0.03, 15.985],
        [0.07, 16.0],
        [0.09, 16.06],
        [0.09, 16.09],
        [0.2, 16.12],
        [0.2, 16.21],
        [0.23, 16.235],
        [0.23, 16.43],
      ],
      0,
      WINGFRAME,
      [true, true],
    )
    run(
      m,
      [
        [JOINT - 0.1, 0],
        [END, 0],
      ],
      GUTTER.map(([d, v]): V2 => [d + 0.04, v + 2.83]),
      0,
      PIPE,
    )
    out.stain('ledge', F, JOINT + 0.2, 15.3, END, 15.9, 0.35)
  } else
    run(
      m,
      way,
      [
        [0, 15.92],
        [0.25, 16.2],
        [0.38, 16.28],
        [0.38, 16.4],
      ],
      0,
      tone(WINGFRAME, 0.8),
      [false, false],
    )
}

/** Triangles of each piece, for counting while modelling. */
export const pieces = { wall, oriel, eaves, turret, wing }
export function side(out: Part, fine: boolean) {
  const p = new Part()
  for (const f of Object.values(pieces)) f(p, fine)
  console13(p.m, fine)
  out.put(p, [L, 0, 0], TURN)
}
/** The gable is wider than the house. A console, a roll and a hollow above it, carries its foot over the side street. */
function console13(m: Mesh, fine: boolean) {
  const l: V2[] = [
      [0.02, 12.03],
      [0.045, 12.0],
      [0.075, 12.02],
      [0.08, 12.06],
      [0.05, 12.09],
      [0.045, 12.14],
      [0.06, 12.22],
      [0.1, 12.31],
      [0.15, 12.4],
      [0.175, 12.48],
      [0.18, 12.57],
    ],
    q = fine ? l : [l[0], l[6], l[10]],
    [a, b] = [-0.012, 0.36]
  m.paint(STONE)
  for (let i = 0; i + 1 < q.length; i++)
    m.face([F.at(a, q[i][1], q[i][0]), F.at(b, q[i][1], q[i][0]), F.at(b, q[i + 1][1], q[i + 1][0]), F.at(a, q[i + 1][1], q[i + 1][0])])
  const side: V2[] = [[0, 12.0], ...q, [0, 12.57]]
  toward(
    m,
    side.map(e => F.at(a, e[1], e[0])),
    [-1, 0, 0],
  )
  toward(
    m,
    side.map(e => F.at(b, e[1], e[0])),
    [1, 0, 0],
  )
}
