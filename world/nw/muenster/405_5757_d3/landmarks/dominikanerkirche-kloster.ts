// The one wall that is left of the Dominican monastery. It stands free beside the church front: brick with stone frames, open windows
// you see the sky through, a passage in the middle and a bowed gable on top. Its back is plastered.
import { band, hole, IRON } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { BRICK, plain, plate, reveal, SOOT, TRIM, voussoirs } from './dominikanerkirche-parts.ts'
import { corner, cornice, field, grime, noise, pier, trim, type Coat } from './dominikanerkirche-shade.ts'

/** Length and thickness of the wall, the three axes of its openings, its height, how deep it goes into the ground. */
const L = 9.3,
  D = 0.75,
  AX = [1.85, 4.65, 7.55],
  TOP = 12.75,
  LOW = -1
/** Where the free end of its front stands. */ const X0 = -10.05,
  Y0 = -9.35
const BACK: Coat = { mat: 'plaster', tint: '#ddd0b6' },
  STONE: Coat = { mat: 'stone', tint: '#bbab8f' },
  /** Stone that rain runs over: ledges, plinths, the writing tablet. */ WET: Coat = { mat: 'stone', tint: '#8f8571' }
type Hole = { u: number; v: number; w: number; h: number; a: number }

/** Crossed iron bars in a frame. */
function lattice(m: Part['m'], f: Face, u0: number, u1: number, z0: number, z1: number, d: number) {
  const w = u1 - u0,
    h = z1 - z0,
    s = 0.24,
    r = 0.011
  for (let k = -Math.floor(h / s); k * s < w; k++) {
    const a = Math.max(0, k * s),
      b = Math.min(w, k * s + h)
    if (b - a < 0.05) continue
    for (const flip of [false, true]) {
      const P = (t: number) => f.at(flip ? u1 - t : u0 + t, z0 + t - k * s, d)
      tube(m, [P(a), P(b)], r, 3, IRON)
    }
  }
  for (const u of [u0, u1]) f.block(m, u - 0.02, z0, u + 0.02, z1, d - 0.02, d + 0.02, IRON)
  for (const v of [z0, z1]) f.block(m, u0, v - 0.02, u1, v + 0.02, d - 0.02, d + 0.02, IRON)
}

export function buildMonastery(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    f = new Face([X0, Y0, 0], [1, 0, 0]), // u runs from the free end to the church
    g = new Face([X0 - D, Y0 + L, 0], [-1, 0, 0])
  const holes: Hole[] = [
    { u: AX[1], v: LOW + 0.2, w: 2.95, h: 4.05 - LOW - 0.2, a: 1.475 },
    ...[AX[0], AX[2]].flatMap(u => [
      { u, v: LOW + 0.2, w: 1.15, h: 2.45 - LOW - 0.2, a: 0 },
      { u, v: 2.65, w: 1.15, h: 1.5, a: 0 },
    ]),
    ...AX.flatMap(u => [
      { u, v: 6.6, w: 1.08, h: 1.75, a: 0.1 },
      { u, v: 10.05, w: 1.08, h: 1.62, a: 0.1 },
    ]),
  ]
  const cut = (F: Face, flip: boolean): V3[][] => holes.map(h => hole(F, flip ? L - h.u : h.u, h.v, h.w, h.h, h.a))
  // the openings are cut in both versions: sky in the windows is what everybody remembers
  const soot = (v: number) => corner(12.4 - v, 0.4, 0.4) * (v > 6 ? corner(v - 6.1, 0.3, 0.4) : corner(5 - v, 0.4, 0.3)),
    front = (u: number, v: number) => grime(u + 80, v, 0.24) * soot(v),
    rear = (u: number, v: number) =>
      (0.78 + 0.26 * noise(u * 0.7, v * 0.5 + 60)) *
      grime(u, v, 0.14) *
      corner(Math.abs(v - 9.35), 0.2, 0.3) *
      corner(Math.abs(v - 5.1), 0.2, 0.3)
  if (fine) {
    field(m, f, [0, LOW, L, TOP], BRICK, front, { step: 0.8, holes: cut(f, false) })
    field(m, g, [0, LOW, L, TOP], BACK, rear, { step: 0.7, holes: cut(g, true) })
  } else {
    m.face([f.at(0, LOW), f.at(L, LOW), f.at(L, TOP), f.at(0, TOP)], plain(BRICK, fine), cut(f, false))
    m.face([g.at(0, LOW), g.at(L, LOW), g.at(L, TOP), g.at(0, TOP)], plain(BACK, fine), cut(g, true))
  }
  for (const h of holes)
    reveal(
      m,
      f,
      hole(f, h.u, h.v, h.w, h.h, h.a).map(q => f.uv(q)),
      0,
      -D,
      h.a > 1 ? { ...BRICK, k: 0.8 } : h.v > 6 ? { ...BACK, k: 0.85 } : STONE,
    )
  m.face([f.at(0, LOW, -D), f.at(0, LOW), f.at(0, TOP), f.at(0, TOP, -D)], BRICK)
  // bowed gable; its carving, the Holy Family over the convent's patron Joseph, is left out: nobody could be found who made it
  const c = AX[1],
    n = fine ? 16 : 6,
    bow = (r: number, rise: number, z: number): V2[] =>
      Array.from({ length: n + 1 }, (_, i) => [c + r * (1 - (2 * i) / n), z + rise * (1 - (1 - (2 * i) / n) ** 2)] as V2),
    /** The moulding follows the edge of the stone exactly, or sky shows between them. */ crown = [...bow(1.85, 1.0, 14.9)].reverse()
  plate(m, f, [[c - 1.85, TOP], [c + 1.85, TOP], ...bow(1.85, 1.0, 14.9)], -D, 0, STONE, { back: true })
  trim(
    m,
    f,
    crown,
    fine
      ? [
          [0, -0.1],
          [0.05, -0.08],
          [0.07, 0.02],
          [0.18, 0.08],
          [0.2, 0.18],
          [0.26, 0.26],
          [-D - 0.1, 0.3],
          [-D - 0.1, -0.02],
        ]
      : [
          [0, -0.05],
          [0.24, 0.2],
          [-D - 0.1, 0.3],
        ],
    { ...STONE, k: 0.92 },
  )
  if (fine) {
    // brick field in a stone arch, in a second arch of bricks on end
    const ring = (r: number, rise: number, z: number, d: number, paint: Paint) =>
      plate(m, f, [[c - r, 12.9], [c + r, 12.9], ...bow(r, rise, z)], 0, d, paint)
    ring(1.42, 0.72, 14.68, 0.03, { mat: 'brick', tint: '#a8715d' })
    ring(1.28, 0.64, 14.66, 0.055, STONE)
    ring(1.13, 0.56, 14.64, 0.08, { ...BRICK, tint: '#b98a75' })
    for (const s of [-1, 1]) {
      // plinths and thin ledges on the two piers
      f.block(m, c + s * 1.68 - 0.32, 12.9, c + s * 1.68 + 0.32, 13.34, 0, 0.12, WET)
      f.block(m, c + s * 1.65 - 0.24, 14.42, c + s * 1.65 + 0.24, 14.5, 0, 0.06, WET)
    }
    f.block(m, c - 1.16, 12.9, c + 1.16, 13.34, 0, 0.14, WET)
    // a blank slab keeps the place of the carving
    const slab: V2[] = [
      [c - 0.8, 13.34],
      [c + 0.8, 13.34],
      [c + 0.8, 14.42],
      [c, 14.72],
      [c - 0.8, 14.42],
    ]
    plate(m, f, slab, 0.08, 0.2, { mat: 'stone', tint: '#a89c86' })
    trim(
      m,
      f,
      [
        [c - 0.92, 14.4],
        [c, 14.74],
        [c + 0.92, 14.4],
      ],
      [
        [0.08, -0.06],
        [0.24, -0.05],
        [0.28, 0.02],
        [0.34, 0.08],
        [0.08, 0.1],
      ],
      WET,
    )
  } else plate(m, f, [[c - 1.12, 13.05], [c + 1.12, 13.05], ...bow(1.12, 0.55, 14.75)], 0, 0.03, BRICK)
  const all: V2[] = [
    [X0 - D, Y0],
    [X0, Y0],
    [X0, Y0 + L],
  ]
  const ledge = fine ? cornice : sweep
  ledge(
    m,
    all,
    fine
      ? [
          [0, 0],
          [0.06, 0.04],
          [0.1, 0.16],
          [0.26, 0.24],
          [0.32, 0.36],
        ]
      : [
          [0, 0],
          [0.32, 0.3],
        ],
    12.5,
    STONE,
  )
  ledge(
    m,
    all,
    [
      [0.32, fine ? 0.36 : 0.3],
      [-0.2, 0.46],
    ],
    12.5,
    SOOT,
  )
  ledge(
    m,
    all,
    [
      [0, 0],
      [0.06, 0],
      [0.06, 0.98],
      [0, 1],
    ],
    5.05,
    STONE,
  )
  // side wing at the free end that keeps the front from falling: a torn-off wall, lower towards the yard, plastered where rooms were
  const at = (x: number, y: number): V2 => [X0 - D - x, Y0 + x * 0.24 + y],
    torn: V2[] = [
      [0, 12.6],
      [1.5, 12.45],
      [2.9, 11.1],
      [4.6, 9.4],
      [5.4, 8.95],
      [7.9, 8.8],
    ]
  for (let i = 0; i + 1 < torn.length; i++) {
    const [[a, za], [b, zb]] = [torn[i], torn[i + 1]],
      q = (x: number, y: number, z: number): V3 => [...at(x, y), z]
    m.face([q(b, 0, LOW), q(a, 0, LOW), q(a, 0, za), q(b, 0, zb)], plain(BRICK, fine))
    m.face(
      [q(a, 0.5, LOW), q(b, 0.5, LOW), q(b, 0.5, zb), q(a, 0.5, za)],
      plain(BACK, fine),
      [],
      ([, , z]) => 0.72 + 0.022 * Math.max(0, z),
    )
    m.face([q(b, 0, zb), q(a, 0, za), q(a, 0.5, za), q(b, 0.5, zb)], SOOT)
  }
  const last = torn[torn.length - 1]
  m.face(
    [
      [...at(last[0], 0.5), LOW],
      [...at(last[0], 0), LOW],
      [...at(last[0], 0), last[1]],
      [...at(last[0], 0.5), last[1]],
    ],
    plain(BRICK, fine),
  )
  prism(out.hit, [at(7.9, 0), at(0, 0), at(0, 0.5), at(7.9, 0.5)], LOW, 8.9)
  // the joint with the corner of the church
  const joint: V2[] = [
    [X0 - D, Y0 + L - 0.02],
    [-9.42, Y0 + L - 0.02],
    [-9.42, Y0 + L + 0.7],
    [X0 - D, Y0 + L + 0.7],
  ]
  for (const [i, p] of [BRICK, BRICK, BACK, BACK].entries()) {
    const [a, b] = [joint[i], joint[(i + 1) % 4]]
    m.face(
      [
        [a[0], a[1], LOW],
        [b[0], b[1], LOW],
        [b[0], b[1], 12.5],
        [a[0], a[1], 12.5],
      ],
      { ...p, k: 0.85 },
    )
  }
  m.face(
    joint.map(q => [q[0], q[1], 12.5] as V3),
    SOOT,
  )
  prism(out.hit, joint, LOW, 12.5)
  // hit boxes leave the passage free
  const block = (u0: number, u1: number, z0: number) =>
    prism(
      out.hit,
      [
        [X0 - D, Y0 + u0],
        [X0, Y0 + u0],
        [X0, Y0 + u1],
        [X0 - D, Y0 + u1],
      ],
      z0,
      TOP,
    )
  block(0, AX[1] - 1.475, LOW)
  block(AX[1] + 1.475, L, LOW)
  block(AX[1] - 1.475, AX[1] + 1.475, 4)
  if (!fine) return out

  for (const u of AX)
    for (const [v, h] of [
      [6.6, 1.75],
      [10.05, 1.62],
    ]) {
      const e = new Face(f.at(u, v), f.n)
      band(m, e, 1.08, h, 0, 0.21, 0.05, STONE)
      f.block(m, u - 0.8, v - 0.2, u + 0.8, v, 0, 0.1, SOOT)
      if (v < 8) f.block(m, u - 0.62, 9.25, u + 0.62, 9.42, 0, 0.03, { mat: 'brick', tint: '#8d6555' })
    }
  // flat brick strips between the axes, plaster strips and ledges at the back
  for (const [a, b] of [
    [0, 0.75],
    [2.6, 3.55],
    [5.75, 6.4],
    [8.65, L],
  ]) {
    pier(m, f, [a, 6.15, b, 12.5], 0, 0.1, BRICK, front)
    pier(m, g, [L - b, LOW, L - a, 12.5], 0, 0.09, BACK, rear)
  }
  for (const z of [5.0, 9.2])
    trim(
      m,
      g,
      [
        [0, z],
        [L, z],
      ],
      [
        [0, 0],
        [0.14, 0.03],
        [0.16, 0.2],
        [0, 0.28],
      ],
      { ...BACK, k: 0.9 },
    )
  // passage and the two side openings with their grilles
  voussoirs(m, f, AX[1], 2.95, 4.05, 1.47, 0.34, 9)
  f.block(m, AX[1] - 0.2, 3.95, AX[1] + 0.2, 4.62, 0, 0.08, TRIM)
  field(m, f, [0.9, 4.4, L, 5.05], STONE, (u, v) => grime(u * 1.4 + 9, v, 0.4) * corner(4.95 - v, 0.35, 0.2), { d: 0.03, step: 0.4 })
  f.panel(m, 0.9, 4.4, L, 4.42, 0.03, STONE)
  trim(
    m,
    f,
    [
      [0, 4.95],
      [L, 4.95],
    ],
    [
      [0, 0],
      [0.12, 0.05],
      [0.18, 0.16],
      [0.06, 0.24],
    ],
    WET,
  )
  trim(
    m,
    f,
    [
      [0, 6.0],
      [L, 6.0],
    ],
    [
      [0, 0],
      [0.12, 0.04],
      [0.18, 0.12],
      [0.02, 0.2],
    ],
    SOOT,
  )
  for (const u of [AX[0], AX[2]]) {
    for (const s of [-1, 1]) f.block(m, u + s * 0.7 - 0.13, LOW, u + s * 0.7 + 0.13, 4.4, 0, 0.05, STONE)
    f.block(m, u - 0.6, 2.45, u + 0.6, 2.65, 0, 0.05, TRIM)
    for (let i = 0; i < 6; i++) tube(m, [f.at(u - 0.48 + i * 0.19, 2.65, -0.2), f.at(u - 0.48 + i * 0.19, 4.15, -0.2)], 0.014, 4, IRON)
    lattice(m, f, u - 0.575, u + 0.575, 0.05, 2.45, -0.2)
  }
  // the two leaves of the gate stand open against the back
  for (const s of [-1, 1]) lattice(m, g, L - AX[1] + s * 1.5 - (s < 0 ? 1.3 : 0), L - AX[1] + s * 1.5 + (s > 0 ? 1.3 : 0), 0.12, 2.35, 0.16)
  for (const [text, z, w] of [
    ['SANCTVS IOSEPHVS DEIPARAE SPONSVS', 13.22, 2.1],
    ['CONVENTVS NOSTRI PATRONVS', 13.02, 1.6],
  ] as const)
    out.signs.push({ text, at: f.at(AX[1], z, 0.15), bearing: 90, w, h: 0.13, kind: 'letters', fg: '#d3a53c' })
  // as Geisberg gives it, and on the photos: the words between the outer piers, the year 1731 in two halves on the piers
  for (const [text, x, w] of [
    ['17', 0.52, 0.5],
    ['CONVENTVS : F : F PRAEDICATORVM', 4.65, 7.2],
    ['31', L - 0.52, 0.5],
  ] as const)
    out.signs.push({ text, at: f.at(x, 5.55, 0.08), bearing: 90, w, h: 0.5, kind: 'letters', fg: '#d3a53c' })
  return out
}
