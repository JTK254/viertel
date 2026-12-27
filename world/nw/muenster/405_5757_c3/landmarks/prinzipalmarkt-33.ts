// Prinzipalmarkt 33: pale sandstone on round columns, string courses in pairs with rosettes between them, and a curved
// gable with quarter shells at its shoulders and a half-round shell on top.
import { mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { shine, shop } from './markt-laden.ts'
import {
  back,
  type Arch,
  BLACK,
  circle,
  course,
  edges,
  F,
  front,
  frontRing,
  hangBoard,
  houseNo,
  name,
  passage,
  pier,
  reveal,
  roof,
  site,
  type Spot,
  type Win,
  windowOf,
} from './markt-parts.ts'

const L = 6.93,
  M = 3.465, // the axis of the gable
  T = 0.31, // the gable is a thin wall, as its sides show
  t = 0.6,
  D = 3.42, // a hand before the wall of the house behind, whose own shop signs would come through
  TOP = 3.65, // ceiling of the passage
  SPRING = 2.44,
  R = 0.875, // the arches at the face of the wall
  CUT = 0.055, // how much their moulded edge takes away
  AXES = [1.235, 3.495, 5.76],
  EAVE = 10.88, // here the gable steps back from the neighbours
  WALL: Paint = { mat: 'dressed', tint: '#b4a68b' },
  STONE: Paint = { mat: 'stone', tint: '#b5a88f' },
  ARCH = '#a8957d', // the stones of the arches are redder than the wall, the columns darker
  // The picture of the material has a fine line every 60 cm. Turned and stretched it falls on the joint between the two drums instead of running down the shaft.
  DRUM = { mat: 'stone', tint: '#a18b72', uv: 0.592, turn: true } satisfies Paint,
  GREEN: Paint = { mat: 'copper', tint: '#77a497' },
  TILE: Paint = { mat: 'roof-tile', tint: '#6a4d41' }, // as the kit builds the house behind
  NORTH: Paint = { mat: 'roof-tile', tint: '#403936' }, // the side that never dries is nearly black with lichen
  SPOUT: Paint = { mat: 'metal', tint: '#4a5750' }

// ---- columns -------------------------------------------------------------------------------------------
/** Base, shaft of two drums and the hollow under the slab, as [radius, height]. */
const FOOT: V2[] = [
    [0.338, 0.18],
    [0.352, 0.225],
    [0.338, 0.27],
    [0.303, 0.276],
    [0.29, 0.33],
  ],
  JOINT: V2[] = [
    [0.288, 1.146],
    [0.276, 1.151],
    [0.287, 1.156],
  ],
  HEAD: V2[] = [
    [0.284, 1.995],
    [0.31, 2.007],
    [0.31, 2.035],
    [0.287, 2.045],
    [0.302, 2.105],
    [0.35, 2.16],
  ]
/** A free column, or its right half at the left party wall. */
function pillar(out: Part, u: number, half: boolean, fine: boolean) {
  const m = out.m,
    y = t / 2,
    h = 0.3125, // half the width of the block on top: the arches stand on it with their whole underside
    [u0, u1] = [half ? 0 : u - h, half ? AXES[0] - R + CUT : u + h]
  box(out.hit, [(u0 + u1) / 2, y, -0.25], u1 - u0, t, SPRING + 0.25, 0, 'plain')
  if (!fine) return box(m, [(u0 + u1) / 2, y, -0.25], u1 - u0, t, SPRING + 0.25, 0, DRUM)
  const a = 0.378,
    c = 0.157,
    foot: V2[] = [
      [-c, -a],
      [c, -a],
      [a, -c],
      [a, c],
      [c, a],
      [-c, a],
      [-a, c],
      [-a, -c],
    ],
    slab = half ? [0, u + 0.385] : [u - 0.385, u + 0.385]
  // eight-sided plinth, shaft, square slab; at the party wall they are cut open and closed again by a flat face
  prism(
    m,
    (half ? [[-u, -a], ...foot.slice(1, 5), [-u, a]] : foot).map(q => [u + q[0], y + q[1]] as V2),
    -0.25,
    0.18,
    { ...DRUM, k: 0.92 },
  )
  lathe(m, [u, y, 0], [...FOOT, ...JOINT, ...HEAD], half ? 9 : 16, DRUM, half ? -1.75 : -Math.PI / 2, half ? 1.75 : Math.PI * 1.5)
  if (half)
    m.face([
      [0, y + 0.29, 0],
      [0, y - 0.29, 0],
      [0, y - 0.29, 2.16],
      [0, y + 0.29, 2.16],
    ])
  box(m, [(slab[0] + slab[1]) / 2, y, 2.16], slab[1] - slab[0], t + 0.15, 0.055, 0, DRUM, true)
  // the block: its upper corners are cut off where the moulded edge of the arch runs out
  const [z0, z1, z2] = [2.215, SPRING - 0.06, SPRING],
    f = (x: number, z: number, d = 0) => F.at(x, z, -d)
  m.paint({ mat: 'stone', tint: ARCH, k: 1.02, turn: true })
  m.face([f(u0, z0), f(u1, z0), f(u1, z1), f(u1 - CUT, z2), ...(half ? [f(u0, z2)] : [f(u0 + CUT, z2), f(u0, z1)])])
  m.face([f(u1, z0), f(u1, z0, t), f(u1, z2, t), f(u1, z2, 0.085), f(u1, z1)])
  m.face([f(u1, z1), f(u1, z2, 0.085), f(u1 - CUT, z2)])
  if (!half) {
    m.face([f(u0, z1), f(u0, z2, 0.085), f(u0, z2, t), f(u0, z0, t), f(u0, z0)])
    m.face([f(u0, z1), f(u0 + CUT, z2), f(u0, z2, 0.085)])
  }
  m.face([f(u1, z0, t), f(u0, z0, t), f(u0, z2, t), f(u1, z2, t)])
}

// ---- arches --------------------------------------------------------------------------------------------
/** The moulded edge, [towards the middle, behind the wall]: a hollow, then a step down to the underside. */
const EDGE: V2[] = [
  [0, -0.012],
  [0.006, 0.034],
  [0.034, 0.05],
  [0.036, 0.085],
  [CUT, 0.088],
  [CUT, t],
]
/** Three stones to each side of the keystone, their faces level with the wall. */
function archOf(m: Mesh, c: number, seed: number) {
  const n = 16,
    r = random(`arch33${seed}`),
    at = (i: number, k: number): V2 => [c - Math.cos((i / n) * Math.PI) * k, SPRING + Math.sin((i / n) * Math.PI) * k]
  let k = 1
  for (let i = 0; i < n; i++) {
    if ([0, 3, 6, 10, 13].includes(i)) k = r.range(0.9, 1.06)
    m.paint({ mat: 'stone', tint: ARCH, k, uv: 0.3, turn: true })
    const [a, b, e, g] = [at(i, R), at(i + 1, R), at(i + 1, 1.07), at(i, 1.07)]
    m.face([F.at(...a, 0.012), F.at(...b, 0.012), F.at(...e, 0.012), F.at(...g, 0.012)])
    m.face([F.at(...g, 0.012), F.at(...e, 0.012), F.at(...e, 0), F.at(...g, 0)])
    for (let j = 0; j + 1 < EDGE.length; j++) {
      const [p, q] = [EDGE[j], EDGE[j + 1]]
      m.face([
        F.at(...at(i, R - p[0]), -p[1]),
        F.at(...at(i, R - q[0]), -q[1]),
        F.at(...at(i + 1, R - q[0]), -q[1]),
        F.at(...at(i + 1, R - p[0]), -p[1]),
      ])
    }
  }
  // the keystone hangs a little below the arch
  const [v0, v1, a, b, d] = [3.225, 3.54, 0.113, 0.136, 0.07],
    q = (s: number, v: number, e: number) => F.at(c + s * (v === v0 ? a : b), v, e)
  m.paint({ mat: 'stone', tint: ARCH, k: 1.04, turn: true })
  m.face([q(-1, v0, d), q(1, v0, d), q(1, v1, d), q(-1, v1, d)])
  for (const s of [-1, 1]) {
    const e = [q(s, v0, d), q(s, v0, -0.1), q(s, v1, -0.1), q(s, v1, d)]
    m.face(s > 0 ? e : e.reverse())
  }
  m.face([q(-1, v0, -0.1), q(1, v0, -0.1), q(1, v0, d), q(-1, v0, d)])
  m.face([q(-1, v1, d), q(1, v1, d), q(1, v1, 0), q(-1, v1, 0)])
  m.face([q(1, v0, -0.1), q(-1, v0, -0.1), q(-1, v1, -0.1), q(1, v1, -0.1)])
}

// ---- windows -------------------------------------------------------------------------------------------
const PROUD = 0.028 // how far the flat frames stand before the wall
/** White window: two sashes below and two above a broad transom at height `mid`. The stone round it is cut back in two steps. Origin: middle of its lower edge. */
function pane(w: number, h: number, mid: number, fw: number, seed: number, fine: boolean): Win {
  const part = new Part(),
    look = {
      w,
      h,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [2, 3] as [number, number],
      frame: '#e6e3da',
      fw,
      deep: 0.2,
      arch: 0,
      room: 'office' as const,
    },
    a: V2[] = [
      [-w / 2 - 0.028, 0],
      [w / 2 + 0.028, 0],
      [w / 2 + 0.028, h + 0.045],
      [-w / 2 - 0.028, h + 0.045],
    ],
    b: V2[] = [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h],
      [-w / 2, h],
    ],
    d = fine ? -0.2 : 0.04,
    r = random(`w33${seed}`)()
  part.panes.add(F, -w / 2, 0, w / 2, mid, d, { ...look, h: mid }, r)
  part.panes.add(F, -w / 2, mid, w / 2, h, d, { ...look, h: h - mid, bars: [2, 2] }, r)
  if (!fine) return { part, ring: a }
  const m = part.m,
    s = 0.08
  reveal(m, a, s, STONE, PROUD)
  for (const i of [1, 2, 3]) {
    const j = (i + 1) % 4
    m.face([F.at(...a[i], -s), F.at(...a[j], -s), F.at(...b[j], -s), F.at(...b[i], -s)])
  }
  reveal(m, b, 0.2, STONE, -s)
  // the transom stands out like a small cornice and throws a shadow on the lower sashes
  F.block(m, -w / 2, mid - 0.035, w / 2, mid + 0.03, -0.2, -0.15, { mat: 'paint', tint: '#e6e3da' })
  return { part, ring: a }
}
/** Flat stone frame round one or several windows. */
function frame(m: Mesh, u0: number, u1: number, v0: number, v1: number, list: Spot[]) {
  const q = (u: number, v: number, d = PROUD) => F.at(u, v, d)
  m.face(
    [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)],
    STONE,
    list.map(s => s.win.ring.map(p => q(s.u + p[0], s.v + p[1]))),
  )
  m.face([q(u0, v0, 0), q(u0, v0), q(u0, v1), q(u0, v1, 0)])
  m.face([q(u1, v0), q(u1, v0, 0), q(u1, v1, 0), q(u1, v1)])
  m.face([q(u0, v1), q(u1, v1), q(u1, v1, 0), q(u0, v1, 0)])
}

// ---- ornaments -----------------------------------------------------------------------------------------
/** Rosette of eight leaves: with round leaves, or as a star with ridges between them. */
function bloom(m: Mesh, star: boolean, high: boolean, d = 0, r = 0.137) {
  const at = (a: number, k: number, e: number) => F.at(Math.cos((a * Math.PI) / 4) * r * k, Math.sin((a * Math.PI) / 4) * r * k, d + e)
  m.paint(STONE)
  for (let i = 0; i < 8; i++) {
    if (high) {
      // from the pavement one sees no more than the folds
      const q = (a: number, k: number, e: number) => at(i + a, k, e)
      if (star) {
        m.face([at(0, 0, 0.03), q(-0.5, 0.97, 0.028), q(0, 1, 0.004)])
        m.face([at(0, 0, 0.03), q(0, 1, 0.004), q(0.5, 0.97, 0.028)])
      } else {
        const [a, e, g, b] = [q(-0.5, 0.86, 0.002), q(-0.27, 1, 0.026), q(0.27, 1, 0.026), q(0.5, 0.86, 0.002)]
        m.face([at(0, 0, 0.012), a, e])
        m.face([at(0, 0, 0.012), e, g])
        m.face([at(0, 0, 0.012), g, b])
      }
      continue
    }
    const c = at(0, 0, star ? 0.034 : 0.012),
      [a, b] = [at(i - 0.5, star ? 0.95 : 0.84, star ? 0.034 : 0), at(i + 0.5, star ? 0.95 : 0.84, star ? 0.034 : 0)],
      [e, f] = [at(i - 0.24, 1, 0), at(i + 0.24, 1, 0)],
      p = at(i, star ? 0.6 : 0.72, star ? 0.008 : 0.036)
    m.face([c, a, p])
    m.face([c, p, b])
    m.face([a, e, p])
    m.face([e, f, p])
    m.face([f, b, p])
    if (star) m.face([b, f, at(i + 0.76, 1, 0)])
  }
}
/** Grooves that fan out from c between two radii, `a` in half turns: the shells of the gable. */
function fan(m: Mesh, c: V2, r0: number, r1: number, a0: number, a1: number, n: number, d: number) {
  const at = (i: number, r: number, e: number) => {
    const a = (a0 + ((a1 - a0) * i) / n) * Math.PI
    return F.at(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, e)
  }
  const face = (q: V3[]) => m.face(a1 > a0 ? q : q.reverse())
  m.paint(STONE)
  for (let i = 0; i < n; i++) {
    // from the ridge down into the groove and up again; the outer ends are round
    const [x, y, z] = [i, i + 0.5, i + 1]
    face([at(x, r0, d * 0.5), at(x, r1 * 0.97, d), at(y, r1, 0.006), at(y, r0, 0.006)])
    face([at(y, r0, 0.006), at(y, r1, 0.006), at(z, r1 * 0.97, d), at(z, r0, d * 0.5)])
    if (i + 1 < n) face([at(z, r1 * 0.97, d), at(y, r1, 0.006), at(z + 0.5, r1, 0.006)])
  }
}
/** Arc about c, angles in half turns. */
const bow = (c: V2, r: number, a0: number, a1: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i): V2 => [
    c[0] + Math.cos((a0 + ((a1 - a0) * i) / n) * Math.PI) * r,
    c[1] + Math.sin((a0 + ((a1 - a0) * i) / n) * Math.PI) * r,
  ])

/** Profiles of the string courses and of the short cornices at the foot of the gable. */
const STRING: V2[] = [
    [0, -0.15],
    [0.022, -0.146],
    [0.036, -0.112],
    [0.068, -0.07],
    [0.086, -0.066],
    [0.086, 0],
    [0, 0.03],
  ],
  KNEE: V2[] = [
    [0, -0.12],
    [0.04, -0.105],
    [0.07, -0.06],
    [0.1, -0.052],
    [0.1, 0],
    [0, 0.02],
  ],
  RIM: V2[] = [
    [0, -0.1],
    [0.026, -0.092],
    [0.045, -0.045],
    [0.045, 0],
  ]

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    arches = (r: number): Arch[] => AXES.map(c => ({ u0: c - r, u1: c + r, spring: SPRING }))
  // ---- ground floor
  passage(out, { L, arches: arches(R - CUT), t, D, top: TOP }, fine)
  shop(
    out,
    {
      L,
      D,
      top: TOP,
      wall: { mat: 'plaster', tint: '#b9b4a8' },
      base: { mat: 'stone', tint: '#6f6a62' },
      goods: 'herren',
      seed: 44,
      depth: 2,
      bays: [
        { u0: 0.4, u1: 2.1, kind: 'glass', v0: 0.3, v1: 3.05 },
        { u0: 2.22, u1: 3.6, kind: 'door', v1: 2.75 },
        { u0: 3.72, u1: 4.98, kind: 'glass', v0: 0.3, v1: 3.05 },
        { u0: 5.08, u1: 6.5, kind: 'glass', v0: 0.3, v1: 3.05 },
      ],
    },
    fine,
  )
  if (fine)
    hats(out, [
      [0.72, 0.7],
      [3.98, 0.85],
    ])
  pillar(out, 0.05, true, fine)
  for (const i of [0, 1]) pillar(out, (AXES[i] + AXES[i + 1]) / 2, false, fine)
  // the column at the right joint is the other half of No 34's, with a slab right under the arch
  pier(out, { u: L, r: 0.33, spring: 2.41, round: true, side: 1, head: 0.14, t, p: STONE }, fine)
  box(m, [(AXES[2] + R - CUT + L) / 2, t / 2, 2.4], L - AXES[2] - R + CUT, t, SPRING - 2.4, 0, { mat: 'stone', tint: ARCH })

  // ---- outline of the gable, its left half from the shoulder to the shell
  const n = fine ? 5 : 2,
    half: V2[] = [
      [0.235, EAVE],
      [0.235, 12.2],
      ...bow([0.915, 12.29], 0.64, 1, 0.543, n),
      ...bow([0.275, 13.9], 1.035, -0.325, 0, n),
      [1.33, 13.9],
      [1.33, 14.5],
      ...bow([1.865, 14.52], 0.55, 1, 0.555, n),
      ...bow([1.4, 15.87], 0.785, -0.343, 0, n),
      [2.19, 15.87],
      [2.19, 16.47],
      [2.32, 16.47],
      [2.32, 16.61],
    ],
    other = half.map((q): V2 => [2 * M - q[0], q[1]]),
    shell = bow([M, 16.61], 0.935, 0, 1, fine ? 16 : 6),
    gable: V2[] = [[L, EAVE], ...other, ...shell, ...[...half].reverse(), [0, EAVE]]

  // ---- windows and the wall
  const low = pane(1.4, 2.29, 1.395, 0.105, 1, fine),
    mid = pane(1.125, 1.86, 1.14, 0.1, 2, fine),
    high = pane(1, 1.83, 1.085, 0.1, 3, fine),
    small = windowOf({ w: 0.505, h: 0.545, p: STONE, sillOut: null, sashes: 1, bars: [2, 2], fw: 0.05, deep: 0.16, seed: 4 }, fine),
    rows: Spot[][] = [
      [1.9, 3.515, 5.128].map(u => ({ u, v: 4.575, win: low })),
      [1.773, 3.535, 5.29].map(u => ({ u, v: 8.0, win: mid })),
      [2.8, 4.22].map(u => ({ u, v: 10.98, win: high })),
      [{ u: 3.483, v: 14.53, win: small }],
    ],
    blooms: [v: number, list: [u: number, star: boolean][]][] = [
      [
        4.2,
        [
          [1.1, false],
          [2.71, true],
          [4.32, false],
          [5.95, true],
        ],
      ],
      [
        7.69,
        [
          [1.1, true],
          [2.73, false],
          [4.3, true],
          [5.93, false],
        ],
      ],
      // the two in the middle carry holy names on the building; plain rosettes stand in for them
      [
        10.6,
        [
          [1.09, true],
          [2.71, false],
          [4.35, false],
          [5.92, true],
        ],
      ],
      [
        14.21,
        [
          [2, true],
          [3.465, false],
          [4.95, true],
        ],
      ],
      [
        16.215,
        [
          [2.51, true],
          [3.465, false],
          [4.42, true],
        ],
      ],
    ],
    kinds = [false, true].map(star => {
      const flat = new Part(),
        high = new Part(),
        sunk = new Part(),
        ring = circle(0.152, 12)
      if (fine) {
        bloom(flat.m, star, false)
        bloom(high.m, star, true)
        // from the arcade one looks up at the lowest row: there the rosettes lie in round hollows
        reveal(sunk.m, ring, 0.02, STONE)
        sunk.m.face(
          ring.map(q => F.at(q[0], q[1], -0.02)),
          STONE,
        )
        bloom(sunk.m, star, false, -0.02, 0.143)
      }
      return { flat, high, sunk: { part: sunk, ring } }
    }),
    holes = fine ? blooms[0][1].map(([u, star]): Spot => ({ u, v: blooms[0][0], win: kinds[+star].sunk })) : []
  front(out, frontRing(L, arches(R), gable, fine), WALL, [...rows.flat(), ...holes], fine)
  if (fine) {
    AXES.forEach((c, i) => archOf(m, c, i))
    for (const [v, list] of blooms.slice(1)) for (const [u, star] of list) out.on(F, v < 9 ? kinds[+star].flat : kinds[+star].high, u, v)
    frame(m, 0.98, 6.09, 4.53, 7.08, rows[0])
    for (const s of rows[1]) frame(m, s.u - 0.75, s.u + 0.75, 7.96, 10.03, [s])
    for (const s of rows[2]) frame(m, s.u - 0.67, s.u + 0.67, 10.89, 12.98, [s])
  }

  // ---- string courses, in pairs; those of the gable run round its sides
  for (const [v, dirt] of [
    [4.018, 0.35],
    [4.545, 0.5],
    [7.48, 0.35],
    [7.97, 0.5],
    [10.4, 0.35],
    [10.9, 0.5],
  ])
    course(out, 0.04, L - 0.14, v, STRING, STONE, fine, dirt)
  const round = (u0: number, u1: number, v: number) => {
    sweep(
      m,
      [
        [u0, T],
        [u0, 0],
        [u1, 0],
        [u1, T],
      ],
      fine ? STRING : [STRING[0], [0.086, 0], [0, 0.03]],
      v,
      STONE,
    )
    if (fine) out.stain('ledge', F, u0, v - 0.85, u1, v - 0.15, 0.4)
  }
  for (const v of [14.035, 14.508]) round(1.33, 2 * M - 1.33, v)
  for (const v of [16.03, 16.479]) round(2.19, 2 * M - 2.19, v)
  const knee = fine ? KNEE : [KNEE[0], [0.1, 0] as V2]
  sweep(
    m,
    [
      [0.215, T],
      [0.215, 0],
      [1.02, 0],
    ],
    knee,
    12.24,
    STONE,
  )
  sweep(
    m,
    [
      [L - 1.02, 0],
      [L - 0.215, 0],
      [L - 0.215, T],
    ],
    knee,
    12.24,
    STONE,
  )

  // ---- the gable: back, sheet metal on its edge, rims and shells
  back(m, gable.slice(1, -1), T, WALL)
  const left = [half.slice(2, 4 + 2 * n), half.slice(6 + 2 * n, 8 + 4 * n)],
    turned = (l: V2[]) => l.map((q): V2 => [2 * M - q[0], q[1]]).reverse()
  if (!fine) edges(m, gable, T, GREEN)
  else {
    for (const l of [[[0, EAVE], ...half.slice(0, 3)] as V2[], half.slice(3 + 2 * n, 7 + 2 * n), half.slice(7 + 4 * n)]) {
      edges(m, turned(l).reverse(), T, WALL)
      edges(m, [...l].reverse(), T, WALL)
    }
    for (const l of [...left, ...left.map(turned), [...shell].reverse()]) {
      mould(m, F, l, RIM, STONE)
      // a strip of copper covers the edge
      m.paint(GREEN)
      for (let i = 0; i + 1 < l.length; i++)
        m.face(
          [F.at(...l[i], 0.055), F.at(...l[i + 1], 0.055), F.at(...l[i + 1], -T - 0.01), F.at(...l[i], -T - 0.01)].map((q): V3 => [
            q[0],
            q[1],
            q[2] + 0.004,
          ]),
        )
    }
    for (const s of [0, 1]) {
      const c = (u: number, v: number): V2 => [s ? 2 * M - u : u, v],
        turn = (a: number) => (s ? 1 - a : a)
      fan(m, c(0.915, 12.29), 0.12, 0.52, turn(0.5), turn(1), 8, 0.032)
      fan(m, c(1.865, 14.53), 0.1, 0.44, turn(0.5), turn(1), 7, 0.03)
    }
    fan(m, [M, 16.61], 0.3, 0.83, 0, 1, 24, 0.035)
    // half a ring in the middle of the shell
    const [i, o] = [bow([M, 16.61], 0.22, 0, 1, 8), bow([M, 16.61], 0.315, 0, 1, 8)]
    m.paint(STONE)
    m.face([...i, F.at(M - 0.22, 16.61)].slice(0, 9).map(q => F.at(q[0], q[1], 0.02)))
    for (let j = 0; j < 8; j++) {
      m.face([F.at(...i[j], 0.05), F.at(...o[j], 0.05), F.at(...o[j + 1], 0.05), F.at(...i[j + 1], 0.05)])
      m.face([F.at(...o[j], 0.05), F.at(...o[j], 0), F.at(...o[j + 1], 0), F.at(...o[j + 1], 0.05)])
      m.face([F.at(...i[j], 0.02), F.at(...i[j], 0.05), F.at(...i[j + 1], 0.05), F.at(...i[j + 1], 0.02)])
    }
  }
  // dark sheet metal between the gables; dull, because the shared one shines white in the sun
  for (const u of [0, L - 0.235]) F.panel(m, u, EAVE - 0.05, u + 0.235, 12, -0.12, { mat: 'plain', tint: '#3b3937' })

  // ---- roof, rain pipe, lamps, names
  roof(
    out,
    {
      left: [
        [0, T, 10.82],
        [0.27, 3.53, 10.82],
      ],
      ridge: [
        [M, T, 16.94],
        [3.59, 3.65, 16.94],
      ],
      right: [
        [L, T, 10.82],
        [L, 3.77, 10.82],
      ],
      tile: TILE,
    },
    fine,
  )
  out.m.face(
    [
      [M + 0.12, T, 16.88],
      [L, T, 10.97],
      [L, 3.77, 10.97],
      [3.71, 3.65, 16.88],
    ],
    NORTH,
  )
  // and the same slope of the house behind
  out.m.face([
    [6.93, 3.77, 9.98],
    [7.25, 16.37, 11.11],
    [7.7, 22.46, 11.08],
    [7.91, 25.23, 11.07],
    [4.77, 25.71, 16.95],
    [3.28, 3.63, 16.77],
    [3.35, 3.64, 16.64],
    [6.39, 3.75, 10.97],
  ])
  if (fine) {
    spout(out)
    const spot = spotOn()
    for (const i of [0, 1]) out.on(F, spot, (AXES[i] + AXES[i + 1]) / 2 + 0.01, 2.76)
  }
  name(out, 'Hut & Hose', 3.5, 3.695, 3.4, 0.46, '#b8923f', 0.05)
  houseNo(out, '33', 0.21, 2.62, 0.03, 0.2)
  hangBoard(out, 'Hut & Hose', 3.5, 2.05, TOP, { w: 1.2, h: 0.3 }, fine)
  return out
}

/** Green rain pipe at the right party wall with an old copper hopper and a shoe over the plinth. */
function spout(out: Part) {
  const m = out.m,
    u = L - 0.03,
    d = 0.1,
    box4 = (w: number, e: number, v: number): V3[] => [
      F.at(u - w, v, 0.01 + e),
      F.at(u + w, v, 0.01 + e),
      F.at(u + w, v, 0.01),
      F.at(u - w, v, 0.01),
    ],
    r = [
      box4(0.055, 0.14, 11.05),
      box4(0.085, 0.19, 11.12),
      box4(0.07, 0.17, 11.16),
      box4(0.15, 0.27, 11.3),
      box4(0.15, 0.27, 11.52),
      box4(0.175, 0.3, 11.55),
      box4(0.175, 0.3, 11.62),
    ]
  tube(m, [F.at(u, 11.05, d), F.at(u, 0.5, d), F.at(u - 0.04, 0.32, d + 0.05), F.at(u - 0.07, 0.03, d + 0.11)], 0.05, 8, SPOUT)
  for (const v of [0.5, 2.05, 4.9, 8.4])
    lathe(
      m,
      F.at(u, v, d),
      [
        [0.05, 0],
        [0.064, 0.005],
        [0.064, 0.045],
        [0.05, 0.05],
      ],
      6,
      SPOUT,
    )
  m.paint({ mat: 'copper', tint: '#6d8a7e' })
  for (let i = 0; i + 1 < r.length; i++) for (const k of [0, 1, 3]) m.face([r[i][k], r[i][(k + 1) % 4], r[i + 1][(k + 1) % 4], r[i + 1][k]])
  m.face(r[r.length - 1])
}
/** Hats on stands in the windows, each at u with its height above the plinth. */
function hats(out: Part, list: V2[]) {
  const r = random('hats33')
  for (const [u, h] of list) {
    const p = new Part(),
      tint = ['#4b3a2c', '#8a7354', '#59333a', '#2f3b4c'][Math.floor(r() * 4)],
      [y, z] = [D + 0.4, 0.27]
    tube(
      p.m,
      [
        [u, y, z],
        [u, y, z + h],
      ],
      0.011,
      4,
      { mat: 'paint', tint: '#a4a8aa' },
    )
    lathe(
      p.m,
      [u, y, z + h],
      [
        [0.165, 0.012],
        [0.1, 0],
        [0.098, 0.035],
        [0.088, 0.112],
        [0.05, 0.126],
        [0.001, 0.104],
      ],
      9,
      { mat: 'paint', tint },
    )
    out.put(shine(p), [0, 0, 0])
  }
}
/** Black spotlight on a long arm between two arches. Origin: lower end of its box on the wall. */
function spotOn(): Part {
  const out = new Part(),
    m = out.m
  F.block(m, -0.053, 0, 0.053, 0.235, 0, 0.05, BLACK)
  tube(m, [F.at(0, 0.045, 0.05), F.at(0, 0.045, 0.08), F.at(0, 0.05, 0.62)], i => (i ? 0.011 : 0.022), 4, BLACK)
  lathe(
    m,
    F.at(0, 0.02, 0.665),
    [
      [0.001, 0],
      [0.046, 0.002],
      [0.046, 0.13],
      [0.001, 0.132],
    ],
    8,
    BLACK,
  )
  return out
}

export default landmark({
  title: 'Prinzipalmarkt 33',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_6882-9999.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2016_--_2446.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_33_--_2022_--_5130.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt,_Giebel_--_2019_--_3565.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_6859.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_4521-5-2.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([231.09, 212.17], [233.16, 218.78], 60.82),
  build: ({ fine }) => build(fine),
})
