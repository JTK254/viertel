// Königsstraße 59, built for a printing works around 1900: a gable of red brick between two neighbours of concrete and slate, with
// late Gothic windows, an oriel under a copper roof, two turrets on its shoulders and dark glazed bricks laid in figures. The
// ground floor was made new in the 1920s (koenigsstrasse-59-laden.ts); the ornaments are in koenigsstrasse-59-teile.ts.
//
// Measured in two photos whose cameras were solved together with the survey's corners; they agree within 3 to 10 cm. The survey's
// roof leans to one side and its northern eaves are three metres too high: the photos and the aerial picture show an even roof
// between equal eaves. No photo shows the lane in the north and the back, these walls are guessed and quiet.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { entrance, FOOT, groundFloor, LOW, WALL } from './koenigsstrasse-59-laden.ts'
import { EDGES, SITE } from './koenigsstrasse-59-plan.ts'
import {
  crown,
  HOOD,
  LEAD,
  ledge,
  oriel,
  pairOf,
  petals,
  rect,
  slab,
  TRIM,
  turret,
  whirls,
  WHITE,
  ZINC,
} from './koenigsstrasse-59-teile.ts'
import { coping, F, pipe, site } from './markt-parts.ts'
import { sheet } from './rothenburg-plan.ts'

const BRICK: Paint = { mat: 'paving-red', tint: '#91533f', uv: 1.3 },
  GLAZED: Paint = { mat: 'paving-red', tint: '#694842', uv: 1.3 }, // the darker, greyer bricks of the figures, the same size as the rest
  OLD: Paint = { mat: 'brick-fine', tint: '#74463a', uv: 1.2 }, // side wall between the houses
  CLINKER: Paint = { mat: 'paving-red', tint: '#a45c44', uv: 1.89 },
  CONCRETE: Paint = { mat: 'concrete', tint: '#a39c8f' },
  TILE: Paint = { mat: 'roof-tile', tint: '#8b4b39' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#565a5f' },
  TIMBER: Paint = { mat: 'wood', tint: '#744638' },
  SILVER = '#c6c9c8',
  W = 10.67,
  MID = 5.335,
  AXES = [1.83, 8.84],
  APEX = 20.2, // upper edge of the gable, under its cover
  RISE = 1.38,
  /** Height of the gable's edge. */ slope = (x: number) => APEX - RISE * Math.abs(x - MID)

// ---- the front above the ground floor ----------------------------------------------------------------------
/** Half the width of the brick between the steps of plaster, and the height where each step ends, from below. */
const STEPS: V2[] = [
    [4.65, 13.5],
    [4.28, 14.0],
    [3.97, 14.42],
    [3.65, 14.85],
    [3.4, 15.2],
    [3.065, 15.8],
    [2.655, 16.28],
    [2.345, 16.68],
    [2.07, 17.08],
    [1.84, 17.42],
    [1.5, 17.86],
    [1.17, 18.45],
  ],
  /** Figures of dark bricks, half of each: from and to the axis, foot and head. */ FIGURES: [number, number, number, number][] = [
    [0, 0.33, 17.6, 18.22],
    [0, 0.18, 17.17, 17.6],
    [0, 0.43, 16.82, 17.17],
    [0, 1.15, 16.3, 16.82],
    [0, 1.02, 15.97, 16.3],
    [1.47, 1.82, 16.6, 17.4],
    [1.56, 1.9, 15.97, 16.6],
    [3.0, 3.42, 14.6, 15.2],
    [3.08, 3.6, 14.15, 14.6],
    [2.9, 3.76, 13.62, 14.15],
  ]
function front(out: Part, fine: boolean) {
  const m = out.m,
    at = (r: readonly V2[], d = 0) => r.map(q => F.at(q[0], q[1], d)),
    ring: V2[] = [
      [0, 4.5],
      [W, 4.5],
      [W, slope(W)],
      [MID, APEX],
      [0, slope(0)],
    ]
  if (!fine) {
    m.face(at(ring), BRICK)
    const l: V2[] = [
      [0.3, slope(0.3)],
      [MID, APEX],
      [W - 0.3, slope(W - 0.3)],
    ]
    coping(out, l, { T: 0.45, p: ZINC, over: 0.1, h: 0.35 }, false)
    F.block(m, -0.1, 4.42, W + 0.1, 4.62, 0, 0.13, TRIM)
    for (const u of AXES) {
      F.panel(m, u - 0.98, 4.62, u + 0.98, 12.9, 0.03, TRIM)
      for (const [a, b] of [
        [5.37, 7.67],
        [9.43, 11.59],
      ])
        out.panes.add(F, u - 0.73, a, u + 0.73, b, 0.05, { ...LOOK, w: 1.46, h: b - a, sashes: 2, transom: 0.67 }, u / 11)
    }
    F.panel(m, MID - 1.08, 13.5, MID + 1.08, 15.9, 0.03, TRIM)
    out.panes.add(F, MID - 0.71, 13.7, MID + 0.71, 15.3, 0.05, { ...LOOK, w: 1.42, h: 1.6, sashes: 2, transom: 0.55 }, 0.4)
    for (const s of [0, W]) box(m, [s + (s ? -0.09 : 0.09), 0.1, 11], 0.6, 0.6, 2.3, 0, TRIM)
    return
  }
  m.face(at(ring), BRICK, [
    ...AXES.map(u => at(rect(u - 0.93, 4.6, u + 0.93, 12.1))),
    at(rect(3.85, 4.66, 6.87, 12.35)),
    at(rect(MID - 1, 13.63, MID + 1, 15.72)),
  ])
  for (const [a, b, z0, z1] of FIGURES)
    if (a) for (const s of [-1, 1]) F.panel(m, MID + (s > 0 ? a : -b), z0, MID + (s > 0 ? b : -a), z1, 0.011, GLAZED)
    else F.panel(m, MID - b, z0, MID + b, z1, 0.011, GLAZED)
  // plaster between the brick and the slope, stepping up with it
  for (const s of [-1, 1]) {
    const stair: V2[] = [],
      put = (l: V2[], z: number) => {
        const q = l.map((e): V2 => [MID + s * e[0], e[1]])
        m.face(at(s > 0 ? q : q.reverse(), z), TRIM)
      }
    STEPS.forEach(([h], i) => stair.push([h, i ? STEPS[i - 1][1] : 13.05], [h, STEPS[i][1]]))
    put([[(APEX - 13.05) / RISE, 13.05], [(APEX - 18.45) / RISE, 18.45], ...stair.reverse()], 0.015)
    put(
      [
        [(APEX - 18.5) / RISE, 18.5],
        [0, APEX],
        [0, APEX - 0.37],
        [(APEX - 18.5) / RISE - 0.27, 18.5],
      ],
      0.015,
    )
    // two flat bands that tie the gable together, broken by its window
    for (const [z0, z1, h] of [
      [13.44, 13.59, 4.65],
      [15.69, 15.9, 3.08],
    ])
      F.block(m, MID + (s > 0 ? 1.0 : -h), z0, MID + (s > 0 ? h : -1.0), z1, 0, 0.032, TRIM)
  }
  ledge(out, MID - 1.24, MID + 1.24, 18.6, HOOD, 0.3, 0.014)
  coping(
    out,
    [
      [0.3, slope(0.3)],
      [MID, APEX],
      [W - 0.3, slope(W - 0.3)],
    ],
    { T: 0.6, p: ZINC, over: 0.08, h: 0.05, up: 0.035 },
    fine,
  )
  // the back of the cover stands on the tiles
  m.face(
    [
      [MID, 0.6, APEX - 0.3],
      [0.3, 0.6, slope(0.3) - 0.3],
      [0.3, 0.6, slope(0.3)],
      [MID, 0.6, APEX],
    ],
    ZINC,
  )
  m.face([
    [W - 0.3, 0.6, slope(0.3) - 0.3],
    [MID, 0.6, APEX - 0.3],
    [MID, 0.6, APEX],
    [W - 0.3, 0.6, slope(0.3)],
  ])
  const [low, belt, cap] = [whirls(), petals(), crown()]
  AXES.forEach((u, i) => {
    out.on(F, low, u, 0)
    out.on(F, pairOf('first', 0.18 + 0.41 * i), u, 0)
    out.on(F, belt, u, 0)
    out.on(F, pairOf('second', 0.62 + 0.27 * i), u, 0)
    out.on(F, cap, u, 0)
  })
  out.on(F, pairOf('top', 0.35), MID, 0)
  turret(out, -1)
  turret(out, 1)
  // small hooks and the pale pipe that runs along the cornice and up beside the oriel
  for (const u of [0.62, 2.96, 7.68, 9.98]) F.block(m, u - 0.012, 5.42, u + 0.012, 5.56, 0, 0.045, TRIM)
  tube(
    m,
    [
      [0.02, -0.1, 4.7],
      [3.55, -0.1, 4.7],
      [3.6, -0.03, 4.8],
      [3.6, -0.03, 12.0],
    ],
    0.024,
    4,
    TRIM,
  )
  for (const [a, b] of [
    [0.1, 0.75],
    [2.9, 3.6],
    [7.1, 7.75],
    [9.95, 10.6],
  ])
    out.stain('ledge', F, a, 8.2, b, 12.4, 0.2)
}
const LOOK: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: WHITE,
  fw: 0.07,
  deep: 0.15,
  arch: 0,
  room: 'office',
}

/** What runs round both sides: the cornice over the ground floor and the string under the first windows. */
function strings(out: Part, fine: boolean) {
  if (!fine) return
  const path: V2[] = [
    [-0.035, 0.26],
    [0, 0],
    [W, 0],
    [10.42, 2.67],
    [9.33, 13.97],
  ]
  sweep(
    out.m,
    path,
    [
      [0, 4.41],
      [0.05, 4.43],
      [0.055, 4.46],
      [0.135, 4.47],
      [0.14, 4.57],
      [0.1, 4.6],
      [0, 4.67],
    ],
    0,
    TRIM,
  )
  sweep(
    out.m,
    path,
    [
      [0, 5.14],
      [0.035, 5.16],
      [0.06, 5.21],
      [0.06, 5.29],
      [0, 5.33],
    ],
    0,
    TRIM,
  )
}

// ---- the roof ----------------------------------------------------------------------------------------------
const EAVE = 12.2,
  FRONT = 1.12, // the windows of the dormers, measured inwards from the eaves
  SILL = 13.32,
  /** Southern dormers: middle, width, number of casements. */ SHEDS: [number, number, number][] = [
    [1.55, 2.1, 2],
    [6.4, 3.7, 4],
  ],
  /** Northern ones, over the lane. */ NORTHERN: [number, number, number][] = [
    [2.4, 1.9, 2],
    [5.2, 1.9, 2],
    [8.6, 1.9, 2],
    [11.8, 1.9, 2],
  ],
  /** Ends of the eaves as one faces them: south from the back to the front, north the other way. */ SOUTH: [V2, V2] = [
    [-1.92, 12.95],
    [-0.389, 0.3],
  ],
  NORTH: [V2, V2] = [
    [11, 0.3],
    [9.68, 14.02],
  ],
  RIDGE: [V3, V3] = [
    [5.305, 0.3, 20.05],
    [3.93, 13.44, 20.2],
  ]
function roof(out: Part, fine: boolean) {
  const m = out.m,
    q = (a: V2, z = EAVE): V3 => [a[0], a[1], z]
  // the tiles; before the southern dormers they lie flatter, so that one does not see them from the street
  const s = sheet(...SOUTH, 0).f,
    on = (u: number, k: number, z = EAVE + RISE * k): V3 => s.at(u, z, -k),
    cuts = fine ? SHEDS.map(([y, w]): V2 => [(12.95 - y) / 0.9928 - w / 2, (12.95 - y) / 0.9928 + w / 2]).reverse() : []
  m.face(
    [q(SOUTH[0]), ...cuts.flatMap(([a, b]) => [on(a, 0), on(a, FRONT), on(b, FRONT), on(b, 0)]), q(SOUTH[1]), RIDGE[0], RIDGE[1]],
    TILE,
  )
  for (const [a, b] of cuts) {
    m.face([on(a, 0), on(b, 0), on(b, FRONT, SILL), on(a, FRONT, SILL)], TILE)
    m.face([on(a, FRONT), on(a, 0), on(a, FRONT, SILL)], LEAD)
    m.face([on(b, 0), on(b, FRONT), on(b, FRONT, SILL)], LEAD)
  }
  m.face([q(NORTH[0]), q(NORTH[1]), RIDGE[1], RIDGE[0]], TILE)
  // one sheet inside that looks away from the sun, or it would shine through the southern slope onto the northern dormers
  m.face(
    [
      [0.2, 0.4, 12.4],
      [-1.3, 12.7, 12.4],
      [RIDGE[1][0], 13.2, 19.6],
      [RIDGE[0][0], 0.4, 19.6],
    ],
    LEAD,
  )
  for (const [l, len] of [
    [SOUTH, 0],
    [NORTH, 1],
  ] as [[V2, V2], number][]) {
    const f = sheet(...l, 0).f,
      L = Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1])
    f.block(m, 0, EAVE - 0.16, L, EAVE + 0.02, -0.5, 0.0, LEAD)
    if (fine)
      sweep(
        m,
        l,
        [
          [0, EAVE - 0.13],
          [0.05, EAVE - 0.13],
          [0.12, EAVE - 0.06],
          [0.13, EAVE + 0.05],
          [0.1, EAVE + 0.05],
          [0.02, EAVE - 0.03],
        ],
        0,
        LEAD,
      )
    if (fine) {
      // the end of the gutter beside the turret
      const [e, n] = [l[len ? 0 : 1], len ? 1 : -1],
        end = [
          [0, EAVE - 0.13],
          [0.05, EAVE - 0.13],
          [0.12, EAVE - 0.06],
          [0.13, EAVE + 0.05],
          [0, EAVE + 0.05],
        ].map((o): V3 => [e[0] + n * o[0], e[1], o[1]])
      m.face(len ? end : end.reverse(), LEAD)
    }
    // dormers under flat roofs of their own; two in the south as in the photo, four in the north as from above
    for (const [y, w, n] of len ? NORTHERN : SHEDS)
      dormer(out, f, len ? (y - 0.3) / 0.9954 - w / 2 : (12.95 - y) / 0.9928 - w / 2, w, n, fine)
    if (fine)
      for (const y of len ? [2.5, 6.7, 9.95] : [2.24, 6.9, 10.4]) {
        const u = len ? (y - 0.3) / 0.9954 : (12.95 - y) / 0.9928,
          p = (du: number, k: number, up: number) => f.at(u + du, EAVE + RISE * k + up * 0.587, -k + up * 0.81)
        const [a, b] = [
          [p(-0.42, 3.45, 0.07), p(0.42, 3.45, 0.07), p(0.42, 4.0, 0.07), p(-0.42, 4.0, 0.07)],
          [p(-0.42, 3.45, 0), p(0.42, 3.45, 0), p(0.42, 4.0, 0), p(-0.42, 4.0, 0)],
        ]
        m.face(a, { mat: 'metal', tint: '#53585b' })
        for (const [i, j] of [
          [0, 1],
          [1, 2],
          [3, 0],
        ])
          m.face([b[i], b[j], a[j], a[i]])
        m.face([p(-0.35, 3.51, 0.08), p(0.35, 3.51, 0.08), p(0.35, 3.95, 0.08), p(-0.35, 3.95, 0.08)], { mat: 'lacquer', tint: '#3a444c' })
      }
  }
  // a grey housing at the end of the ridge
  box(m, [3.1, 13.9, 17.2], 1.5, 1.0, 1.9, 0.12, { mat: 'metal', tint: '#8d9294' }, true)
  if (!fine) return
  const cap = (l: V3[]) =>
    tube(
      m,
      l.map((e): V3 => [e[0], e[1], e[2] + 0.02]),
      0.1,
      6,
      { ...(TILE as object), k: 0.9 } as Paint,
    )
  cap([[RIDGE[0][0], 0.42, 20.05], RIDGE[1]])
}
/** Shed dormer of red-brown timber with white casements, cheeks of slate and a tiled roof of its own. `u` runs along the eaves. */
function dormer(out: Part, f: Face, u: number, w: number, n: number, fine: boolean) {
  const m = out.m,
    south = f.n[0] < 0,
    [D, E, z] = [FRONT, 0.9, 15.08], // its front and the edge of its roof
    foot = south && fine ? SILL : EAVE + RISE * D,
    fall = 0.4,
    K = (z - fall * E - EAVE) / (RISE - fall), // where its roof meets the big one
    far = EAVE + RISE * K,
    P = (a: number, v: number, d: number) => f.at(u + a, v, -d),
    head = z + fall * (D - E)
  m.face([P(0, foot - 0.3, D), P(w, foot - 0.3, D), P(w, head, D), P(0, head, D)], TIMBER)
  m.face([P(0, head, D), P(0, far, K), P(0, foot, D)], SLATE)
  m.face([P(w, foot, D), P(w, far, K), P(w, head, D)])
  const o = fine ? 0.18 : 0
  m.face([P(-o, z, E), P(w + o, z, E), P(w + o, far, K), P(-o, far, K)], TILE)
  if (fine) m.face([P(-o, z - 0.07, E), P(-o, head - 0.07, D), P(w + o, head - 0.07, D), P(w + o, z - 0.07, E)], TIMBER)
  const c = w / n
  for (let i = 0; i < n; i++)
    out.panes.add(
      f,
      u + i * c + 0.09,
      foot + 0.04,
      u + (i + 1) * c - 0.09,
      head - 0.24,
      -D + 0.02,
      { ...LOOK, w: c - 0.18, h: head - foot - 0.28, bars: [1, south ? 4 : 3], fw: 0.06, room: 'home' },
      (u + 0.31 * i) % 1,
    )
  if (!fine) return
  f.block(m, u - 0.3, z - 0.1, u + w + 0.3, z + 0.01, -E - 0.02, -E + 0.11, LEAD)
  for (let i = 0; i <= n; i++) f.panel(m, u + i * c - 0.055, foot - 0.05, u + i * c + 0.055, head, -D + 0.05, TIMBER)
  // the edges of its tiles, seen from the street beside the gable
  for (const a of [-o, w + o]) {
    const e = [P(a, z - 0.07, E), P(a, z, E), P(a, far, K), P(a, far - 0.07, K)]
    m.face(a < 0 ? e : e.reverse(), TILE)
    const [i, j] = a < 0 ? [a, 0] : [w, a]
    m.face([P(i, z - 0.07, E), P(i, far - 0.07, K), P(j, far - 0.07, K), P(j, z - 0.07, E)], TIMBER)
  }
}

// ---- the sides ---------------------------------------------------------------------------------------------
function sides(out: Part, fine: boolean) {
  const m = out.m,
    wall = (e: [V2, V2], z0: number, z1: number, p: Paint, solid = true) => {
      const { f, L } = sheet(...e, 0)
      f.panel(m, 0, z0, L, z1, 0, p)
      if (solid) out.hit.face([f.at(0, z0), f.at(L, z0), f.at(L, z1), f.at(0, z1)])
      return { f, L }
    }
  // towards the south the old side wall, a joint of glass, and the brick pier that belongs to the house next door
  const south = wall(EDGES['9589a565/7'], LOW, EAVE, OLD)
  if (fine) {
    south.f.block(m, 0, LOW, south.L, 0.38, 0, 0.03, FOOT)
    // the rain pipe starts behind the turret, bends round the cornice and ends on the pavement
    const zinc: Paint = { mat: 'metal', tint: '#666663' }
    box(m, [-0.42, 0.72, 12.1], 0.3, 0.36, 0.22, 0, LEAD, true)
    tube(
      m,
      [
        [-0.4, 0.62, 12.12],
        [-0.36, 0.55, 11.85],
        [-0.17, 0.47, 11.6],
        [-0.15, 0.45, 11.4],
        [-0.15, 0.45, 5.5],
        [-0.25, 0.43, 5.32],
        [-0.25, 0.43, 4.35],
        [-0.15, 0.45, 4.15],
        [-0.15, 0.45, 0.1],
      ],
      0.05,
      7,
      zinc,
    )
    out.stain('damp', south.f, 0, 0, south.L, 1.2, 0.6, 0.04)
  }
  const joint = wall(EDGES['9589a565/6'], LOW, 11.42, { mat: 'metal', tint: SILVER })
  const [a, b] = [0.06, joint.L - 0.09]
  ;(fine
    ? [
        [0.33, 2.56],
        [2.62, 4.02],
        [4.5, 5.27],
        [5.33, 7.65],
        [8.14, 9.01],
        [9.07, 10.84],
      ]
    : [
        [0.33, 4.02],
        [4.5, 7.65],
        [8.14, 10.84],
      ]
  ).forEach(
    ([z0, z1], i) =>
      joint.f &&
      out.panes.add(joint.f, a, z0, b, z1, 0.02, { ...LOOK, w: b - a, h: z1 - z0, frame: SILVER, fw: 0.03 }, (0.17 + 0.29 * i) % 1),
  )
  for (const [z0, z1] of [
    [4.05, 4.47],
    [7.68, 8.11],
    [10.87, 11.42],
  ])
    joint.f.panel(m, a, z0, b, z1, 0.02, { mat: 'lacquer', tint: '#26292c' })
  if (fine) for (const u of [0, joint.L - 0.09]) joint.f.block(m, u, LOW, u + 0.06, 11.42, 0, 0.07, { mat: 'metal', tint: SILVER })
  clinker(out, fine)
  const pier: V2[] = [
    [-1.73, 5.18],
    [-2.45, 5.16],
    [-2.38, 0.67],
    [-1.65, 0.68],
    [-1.65, 1.45],
  ]
  sweep(
    m,
    pier,
    fine
      ? [
          [0, 11.71],
          [0.1, 11.72],
          [0.1, 11.93],
          [0.07, 11.98],
          [-0.1, 11.99],
        ]
      : [
          [0.1, 11.71],
          [0.1, 11.98],
        ],
    0,
    CONCRETE,
    false,
    false,
  )
  m.face(
    [
      [-2.4, 0.72, 11.94],
      [-1.7, 0.72, 11.94],
      [-1.7, 5.18, 11.94],
      [-2.4, 5.16, 11.94],
    ],
    { mat: 'roof-flat', tint: '#8b8880' },
  )
  m.face(
    [
      [-1.7, 1.4, 11.43],
      [-0.2, 1.56, 11.43],
      [-0.6, 4.88, 11.43],
      [-1.7, 4.76, 11.43],
    ],
    { mat: 'roof-flat', tint: '#77756e' },
  )
  wall(
    [
      [-0.63, 4.86],
      [-0.22, 1.58],
    ],
    11,
    EAVE,
    OLD,
    false,
  )
  wall(
    [
      [-1.54, 12.76],
      [-0.63, 4.86],
    ],
    11,
    EAVE,
    OLD,
    false,
  )
  // the lane in the north and the back: no photo shows them
  const lane = sheet(...EDGES['9589a565/10'], 0),
    over = sheet([W, 0], [10.42, 2.67], 0)
  over.f.panel(m, 0, 4.4, over.L, EAVE + 0.7, 0, BRICK)
  lane.f.panel(m, 0, LOW, lane.L, 4.6, 0, WALL)
  lane.f.panel(m, 0, 4.6, lane.L, EAVE, 0, BRICK)
  out.hit.face([lane.f.at(0, LOW), lane.f.at(lane.L, LOW), lane.f.at(lane.L, 6), lane.f.at(0, 6)])
  if (fine) lane.f.block(m, 0, LOW, lane.L, 0.24, 0, 0.03, FOOT)
  const [tall, small] = [quiet(1.15, 2.2, fine), quiet(1.15, 1.35, fine)]
  for (const u of [1.6, 4.3, 7.0, 9.7]) {
    if (fine) out.on(lane.f, small, u, 1.55)
    out.on(lane.f, tall, u, 5.42)
    out.on(lane.f, tall, u, 9.43)
  }
  const [c, d]: V2[] = [
      [8.28, 13.9],
      [-1.54, 12.76],
    ],
    back = sheet(c, d, 0)
  m.face(
    [
      [c[0], c[1], LOW],
      [d[0], d[1], LOW],
      [d[0], d[1], EAVE + 0.45],
      [3.95, 13.4, 20.1],
      [c[0], c[1], 14.1],
    ],
    BRICK,
  )
  m.face([
    [9.33, 13.97, LOW],
    [c[0], c[1], LOW],
    [c[0], c[1], 14.1],
    [9.33, 13.97, 12.6],
  ])
  out.hit.face([
    [9.33, 13.97, LOW],
    [d[0], d[1], LOW],
    [d[0], d[1], 6],
    [9.33, 13.97, 6],
  ])
  if (fine)
    for (const [u, v] of [
      [1.6, 1.55],
      [4.6, 1.55],
      [1.6, 5.42],
      [4.6, 5.42],
      [7.6, 5.42],
      [1.6, 9.43],
      [4.6, 9.43],
      [7.6, 9.43],
      [4.6, 13.1],
    ])
      out.on(back.f, small, u, v)
}
/** The end of the house next door: a wall of thin clinker with one window that the photos show, dark joints at every storey, and four plates without words. */
function clinker(out: Part, fine: boolean) {
  const skin = new Part(),
    m = skin.m,
    [w0, w1, w2, w3] = [1.9, 3.93, 8.01, 9.97], // the window, its left edge guessed
    dark: Paint = { mat: 'paint', tint: '#4d2c22' }
  for (const e of ['5', '4', '3', '2']) {
    const { f, L } = sheet(...EDGES[`9589a565/${e}`], 0),
      hole = rect(w0, w2, w1, w3),
      wide = e === '3'
    m.face(
      rect(0, LOW, L, 11.75).map(q => f.at(q[0], q[1], 0)),
      CLINKER,
      wide && fine ? [hole.map(q => f.at(q[0], q[1], 0))] : [],
    )
    if (wide && fine)
      hole.forEach((q, i) => m.face([f.at(...q, 0), f.at(...hole[(i + 1) % 4], 0), f.at(...hole[(i + 1) % 4], -0.13), f.at(...q, -0.13)]))
    out.hit.face([f.at(0, LOW), f.at(L, LOW), f.at(L, 6), f.at(0, 6)])
    if (wide)
      out.panes.add(f, w0, w2, w1, w3, fine ? -0.12 : 0.02, { ...LOOK, w: w1 - w0, h: w3 - w2, sashes: 2, frame: '#cfd1ce', fw: 0.08 }, 0.4)
    if (!fine || e === '5' || e === '2') continue
    if (!wide) for (const u of [0.13, L - 0.11]) f.panel(out.m, u - 0.01, LOW, u + 0.01, 11.72, 0.011, dark)
    for (const z of [6.87, 10.55]) f.panel(out.m, 0, z, L, z + 0.018, 0.011, dark)
    for (const [z0, z1, t] of [
      [1.2, 1.41, '#77746d'],
      [1.43, 1.63, '#5f524d'],
      [1.67, 1.86, '#8f8d86'],
      [1.92, 2.07, '#85827a'],
    ] as [number, number, string][])
      f.block(out.m, wide ? L - 0.95 : 0, z0, wide ? L + 0.02 : 0.6, z1, 0, 0.02, { mat: 'metal', tint: t })
  }
  // the bricks are 24 cm long and only 5 high, longer than those of the material
  for (let i = 0; i < m.verts; i++) m.uv[i * 2] *= 0.44
  out.put(skin, [0, 0, 0])
}
/** A plain window for the walls nobody has photographed: a pane in its reveal under a flat stone. Origin: middle of its sill. */
function quiet(w: number, h: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m
  if (fine) {
    F.block(m, -w / 2 - 0.12, h, w / 2 + 0.12, h + 0.2, 0, 0.03, TRIM)
    F.block(m, -w / 2 - 0.12, -0.12, w / 2 + 0.12, 0, 0, 0.07, TRIM)
    for (const s of [-1, 1]) F.panel(m, s < 0 ? -w / 2 - 0.1 : w / 2, 0, s < 0 ? -w / 2 : w / 2 + 0.1, h, 0.02, TRIM)
  }
  out.panes.add(F, -w / 2, 0, w / 2, h, 0.015, { ...LOOK, w, h, sashes: 2, transom: h > 1.6 ? 0.68 : 0, deep: 0.1 }, 0.3)
  return out
}

export function build(fine: boolean): Part {
  const out = new Part()
  groundFloor(out, fine)
  entrance(out, fine)
  strings(out, fine)
  front(out, fine)
  oriel(out, fine)
  roof(out, fine)
  sides(out, fine)
  return out
}
export default landmark({
  title: 'Königsstraße 59',
  sources: [
    'https://commons.wikimedia.org/wiki/File:K%C3%B6nigsstra%C3%9Fe_59_WestfVereinsdruckerei_A_IMG_0833.jpg',
    'https://commons.wikimedia.org/wiki/File:K%C3%B6nigsstra%C3%9Fe_59_WestfVereinsdruckerei_B_IMG_0834.jpg',
    'https://commons.wikimedia.org/wiki/File:K%C3%B6nigsstra%C3%9Fe_59_WestfVereinsdruckerei_C_IMG_0836.jpg',
    'Geobasis NRW: building models, terrain and aerial picture',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
