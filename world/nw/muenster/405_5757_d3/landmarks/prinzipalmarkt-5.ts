// Prinzipalmarkt 5: a broad sandstone house with three stepped gables, a lower one between two high ones, over eight arches on round columns.
//
// The survey knows it as a hipped strip along the street, a wing at the lane and two saddle roofs behind. Front and gables were measured
// on two solved photos, see NOTES.md. How the three roofs go on behind the front is not known: here they run back to the depth of the
// surveyed wing and are as high as the survey has them there.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, sweep } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import { shop, type Bay } from './prinzipalmarkt-5-laden.ts'
import {
  archStones,
  capital,
  columnOf,
  cover,
  diamonds,
  F,
  GREY,
  holeOf,
  INNER,
  lampOf,
  lanternOf,
  LEAD,
  lineOf,
  pipeOf,
  raise,
  relief,
  roof,
  spotOf,
  STONE,
  WALL,
  windowOf,
  type Arch,
  type Near,
} from './prinzipalmarkt-5-teile.ts'

const L = 24.62, // length of the front
  C = L / 2,
  D = 3.4, // from the front to the shops; here the front part of the house ends
  T = 0.42, // thickness of the gables
  LOW = 0.8, // thickness of the wall over the arches
  SPRING = 2.17,
  CROWN = 3.66,
  CEIL = 3.95,
  EAVE = 14.7, // top of the wall between the gables, below its cover
  SIDE = 13.98 // top of the walls at the sides, below their cornice
/** The arches stand 2.975 m apart, the windows 2.235 m: eight and ten in the length of the front, both even about its middle. */
const ARCH = 2.975,
  BAY = 2.235,
  WIDE = 1.13,
  axis = (i: number) => C + BAY * (i - 4.5) // window 0 to 9 from the north
/** The gables: middle, half width and top of every step, the lowest first, height of the ridge behind. */
const GABLES = [
  {
    c: C - 7.71,
    steps: [
      [3.515, 16.78],
      [2.47, 19.02],
      [1.415, 21.42],
    ],
    ridge: 21.12,
  },
  {
    c: C,
    steps: [
      [2.45, 16.69],
      [1.37, 18.91],
    ],
    ridge: 19.1,
  },
  {
    c: C + 7.71,
    steps: [
      [3.515, 16.78],
      [2.47, 19.02],
      [1.415, 21.42],
    ],
    ridge: 21.12,
  },
] as const
/** Where the roofs of two gables meet, and how high. */
const VALLEY = [9.08, L - 9.08] as const,
  DIP = 14.42
/** The south side is not square to the front: it runs to the corner of No 6. */
const S1: V2 = [24.24, 3.38],
  slant = Math.hypot(S1[0] - L, S1[1]),
  SOUTH = new Face([L, 0, 0], [S1[1] / slant, (L - S1[0]) / slant, 0]),
  NORTH = new Face([0, D, 0], [-1, 0, 0])

/** Outline of the front above the capitals, counter-clockwise. */
function outline(arches: Arch[], fine: boolean): V2[] {
  const l: V2[] = [[0, SPRING]]
  for (const a of arches) l.push(...lineOf(a, fine ? 16 : 5))
  l.push([L, SPRING], [L, EAVE])
  for (const g of [...GABLES].reverse()) {
    let v = EAVE
    for (const [h, top] of g.steps) {
      l.push([g.c + h, v], [g.c + h, top])
      v = top
    }
    for (const [i, [h]] of [...g.steps.entries()].reverse()) l.push([g.c - h, v], [g.c - h, (v = i ? g.steps[i - 1][1] : EAVE)])
  }
  l.push([0, EAVE])
  return l
}

function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    arches = Array.from({ length: 8 }, (_, i): Arch => ({ c: C + ARCH * (i - 3.5), half: 1.11, foot: SPRING, crown: CROWN })),
    columns = Array.from({ length: 9 }, (_, i) => C + ARCH * (i - 4)).map((x, i) => (i === 0 ? 0.41 : i === 8 ? L - 0.41 : x))

  // ---- the front, one sheet with its windows and carved panels
  const first = windowOf(WIDE, 2.4, 4, 'first', fine),
    second = windowOf(WIDE, 2.2, 4, 'second', fine),
    small = windowOf(WIDE, 2, 3, 'gable', fine),
    [g1, g2, g3] = GABLES.map(g => g.c),
    spots: [Part, number, number, number][] = [
      ...Array.from({ length: 10 }, (_, i): [Part, number, number, number] => [first, axis(i), 5.88, 2.4]),
      ...[0, 1, 2, 4, 5, 7, 8, 9].map((i): [Part, number, number, number] => [second, axis(i), 9.88, 2.2]),
      ...[g1 - 1.02, g1 + 1.02, g2, g3 - 1.02, g3 + 1.02].map((u): [Part, number, number, number] => [small, u, 13.74, 2]),
    ],
    slits = [g1, g3].map(u => holeOf(u, 17.62, 0.26, 0.5)),
    ring = outline(arches, fine),
    old = ([, , z]: V3) => 1 - 0.24 * Math.min(1, Math.max(0, (z - 14.2) / 6)) // the gables are greyer than the wall below
  m.face(
    ring.map(q => F.at(...q)),
    WALL,
    fine ? [...spots.map(([, u, v, h]) => holeOf(u, v, WIDE, h)), ...slits].map(h => h.map(q => F.at(...q))) : [],
    old,
  )
  out.hit.face(ring.map(q => F.at(...q)))
  for (const [part, u, v] of spots) out.on(F, part, u, v)
  const carved = [0, 1, 4, 7, 8],
    panel = [diamonds(BAY - WIDE - 0.03, 2.2, fine), diamonds(BAY - WIDE - 0.03, 2, fine)]
  for (const i of carved) {
    out.on(F, panel[0], axis(i) + BAY / 2, 5.98)
    out.on(F, panel[1], axis(i) + BAY / 2, 9.98)
  }
  if (fine) {
    for (const i of [0, 1, 2, 4, 5, 7, 8, 9]) relief(m, F, axis(i), 12.27)
    for (const i of [3, 6]) relief(m, F, axis(i), 8.45)
    for (const u of [g1, g3]) {
      // the slit near the top of the high gables
      for (const [a, b] of [
        [-0.13, -0.1],
        [0.1, 0.13],
      ])
        F.block(m, u + a, 17.62, u + b, 18.12, -0.2, 0.002, STONE)
      F.panel(m, u - 0.13, 17.62, u + 0.13, 18.12, -0.2, { mat: 'paint', tint: '#24211d' })
      F.block(m, u - 0.13, 17.56, u + 0.13, 17.625, -0.2, 0.012, STONE)
      F.block(m, u - 0.13, 18.115, u + 0.13, 18.18, -0.2, 0.012, STONE)
    }
  }

  // ---- backs, edges and covers of the gables
  const top = ring.slice(ring.findIndex(q => q[1] === EAVE)),
    n = top.length
  m.face(
    [...top, [0, 11] as V2, [L, 11] as V2].reverse().map(q => F.at(q[0], q[1], -T)),
    GREY,
  )
  for (let i = 0; i + 1 < n; i++) {
    const [a, b] = [top[i], top[i + 1]]
    if (a[0] === b[0]) m.face([F.at(...a, -T), F.at(...b, -T), F.at(...b, 0), F.at(...a, 0)], GREY)
    else cover(m, Math.min(a[0], b[0]) - 0.03, Math.max(a[0], b[0]) + 0.03, a[1], T, fine)
  }
  // at both corners the gable wall stands out over the side on a corbel
  for (const [x, s] of [
    [0, -1],
    [L, 1],
  ] as const) {
    const w = 0.1
    box(m, [x + (s * w) / 2, T / 2, 9.4], w, T, EAVE - 9.4, 0, WALL)
    cover(m, Math.min(x, x + s * w) - 0.03, Math.max(x, x + s * w) + 0.03, EAVE, T, fine)
    if (fine)
      for (const [e, z] of [
        [0.14, 9.28],
        [0.08, 9.16],
        [0.04, 9.04],
      ])
        box(m, [x + (s * e) / 2, T / 2 + 0.01, z], e, T + 0.02, 0.12, 0, STONE, true)
  }
  // the middle gable wears a carved shield under a crouching figure; both are left out, their maker is not known
  {
    const shield: V2[] = [
      [0, 17.25],
      [0.42, 17.6],
      [0.5, 18.2],
      [0.42, 18.62],
      [-0.42, 18.62],
      [-0.5, 18.2],
      [-0.42, 17.6],
    ]
    if (fine) {
      m.face(
        shield.map(([u, v]) => F.at(C + u, v, 0.1)),
        STONE,
      )
      shield.forEach((a, i) => {
        const b = shield[(i + 1) % shield.length]
        m.face([F.at(C + a[0], a[1], 0), F.at(C + b[0], b[1], 0), F.at(C + b[0], b[1], 0.1), F.at(C + a[0], a[1], 0.1)])
      })
    }
    box(m, [C, T / 2, 19], 0.72, 0.52, 0.3, 0, GREY)
    lathe(
      m,
      [C, T / 2, 19.3],
      [
        [0.16, 0],
        [0.13, 0.08],
        [0.25, 0.22],
        [0.29, 0.38],
        [0.24, 0.55],
        [0.001, 0.66],
      ],
      fine ? 14 : 6,
      GREY,
    )
  }

  // ---- the two sides, 3.4 m deep, with one arch each
  const across: Arch = { c: 1.765, half: 0.955, foot: SPRING, crown: CROWN }
  for (const f of [NORTH, SOUTH]) {
    const north = f === NORTH,
      W = north ? D : slant,
      u = (y: number) => (north ? D - y : y),
      a = { ...across, c: u(across.c) },
      wall: V2[] = [[0, SPRING], ...lineOf(a, fine ? 16 : 5), [W, SPRING], [W, SIDE], [0, SIDE]],
      mid = u(1.78)
    m.face(
      wall.map(q => f.at(...q)),
      WALL,
      fine ? [holeOf(mid, 5.88, WIDE, 2.4), holeOf(mid, 9.88, WIDE, 2.2)].map(h => h.map(q => f.at(...q))) : [],
    )
    out.hit.face(wall.map(q => f.at(...q)))
    out.on(f, first, mid, 5.88)
    out.on(f, second, mid, 9.88)
    // the pier at the shops, with half a capital
    const [p0, p1] = north ? [0, D - 2.72] : [2.72, W]
    f.block(m, p0, -0.25, p1, SPRING - 0.2, -0.45, 0, { mat: 'stone', tint: '#b59b70' })
    f.block(out.hit, p0, -0.25, p1, SPRING, -0.45, 0)
    f.block(m, north ? p0 : p0 - 0.07, SPRING - 0.21, north ? p1 + 0.07 : p1, SPRING, -0.45, 0.05, { mat: 'stone', tint: '#a08c68' })
    // cornice, and a low cover behind it
    if (fine) {
      archStones(m, f, a, 0.45, 0.31, north ? 'north' : 'south')
      relief(m, f, mid, 12.27)
      m.face(
        [...wall.slice(0, -2), [W, CEIL] as V2, [0, CEIL] as V2].reverse().map(q => f.at(q[0], q[1], -0.45)),
        INNER,
      )
    }
    const c0 = north ? 0 : T,
      c1 = north ? W - T : W
    f.block(m, c0, SIDE, c1, SIDE + 0.17, -0.35, 0.13, GREY)
    if (fine) f.block(m, c0, SIDE - 0.1, c1, SIDE, 0, 0.07, STONE)
  }

  // ---- string course round all three sides, under a cover of lead
  const round: V2[] = [[0, D], [0, 0], [L, 0], S1]
  if (fine) {
    sweep(
      m,
      round,
      [
        [0, -0.3],
        [0.03, -0.29],
        [0.045, -0.23],
        [0.1, -0.18],
        [0.13, -0.17],
        [0.13, -0.13],
        [0.19, -0.1],
        [0.19, -0.05],
      ],
      5.02,
      STONE,
      false,
      false,
    )
  }
  sweep(
    m,
    round,
    fine
      ? [
          [0.19, -0.05],
          [0.21, -0.06],
          [0.21, -0.03],
          [0, 0.02],
        ]
      : [
          [0, -0.3],
          [0.2, -0.05],
          [0, 0.02],
        ],
    5.02,
    LEAD,
    false,
    false,
  )
  if (fine) out.stain('ledge', F, 0, 3.8, L, 4.72, 0.45)

  // ---- arcade: columns, arches, ceiling, shops
  const col = columnOf(0.395, SPRING - 0.2, fine)
  for (const x of columns) {
    out.put(col, [x, 0.41, 0])
    capital(m, x - 0.4, x + 0.4, 0.01, 0.81, SPRING, fine)
  }
  const ceil: V3[] = [
    [0, 0, CEIL],
    [0, D, CEIL],
    [S1[0], D, CEIL],
    [L, 0, CEIL],
  ]
  m.face(ceil, INNER)
  out.hit.face(ceil)
  if (fine) {
    arches.forEach((a, i) => archStones(m, F, a, LOW, 0.31, `arch${i}`))
    const inner: V2[] = [[0, SPRING], ...arches.flatMap(a => lineOf(a, 16)), [L, SPRING], [L, CEIL], [0, CEIL]]
    m.face(
      [...inner].reverse().map(q => F.at(q[0], q[1], -LOW)),
      INNER,
    )
    // two hidden skins, as only such faces throw a shadow: the sun would shine through the edge between ceiling and shops
    for (const e of [0.12, 0.32])
      m.face(
        ceil.map(([x, y]): V3 => [x, y ? D + 0.4 : 0.05, CEIL + e]),
        INNER,
      )
    const lantern = lanternOf()
    for (const i of [0, 2, 5, 7]) out.put(lantern, [arches[i].c, (LOW + D) / 2, CEIL])
  }
  const bays = arches.map((a, i): Bay => {
    const door = i === 2 || i === 5
    return { u0: a.c - (door ? 0.95 : 1.2), u1: a.c + (door ? 0.95 : 1.2), kind: door ? 'door' : 'glass' }
  })
  shop(out, { L: S1[0], D, top: CEIL, bays, wall: { mat: 'stone', tint: '#bfae8d' }, frame: '#8a6b3a' }, fine)

  // ---- pipes, lamps, spotlights, names
  const pipe = pipeOf(fine),
    lamp = lampOf(fine),
    spot = spotOf(fine)
  for (const u of [0.2, axis(3), axis(6), L - 0.2]) out.on(F, pipe, u, 0)
  for (const i of [0, 4, 8]) out.on(F, lamp, i ? (i === 8 ? L - 0.3 : columns[i]) : 0.3, 3.45)
  for (const i of [1, 3, 5, 7]) out.on(F, spot, columns[i], 2.87)
  const letters = (f: Face, u: number, v: number, w: number, h: number, bearing: number) =>
    out.signs.push({ text: 'FADENLAUF', at: f.at(u, v, 0.03), bearing, w, h, kind: 'letters', fg: '#a5813a' })
  letters(F, 5.4, 4.26, 3.5, 0.42, 180)
  letters(F, L - 5.55, 4.26, 3.5, 0.42, 180)
  letters(SOUTH, 1.62, 4.18, 2.25, 0.32, (Math.atan2(SOUTH.n[0], SOUTH.n[1]) * 180) / Math.PI)
  out.signs.push({ text: '5', at: F.at(columns[5], 3.35, 0.02), bearing: 180, w: 0.24, h: 0.2, kind: 'number' })

  // ---- roofs: the short pieces behind the gables, then the houses the kit builds
  const eaves: [V2, V2][] = [
    [
      [0.3, DIP + 0.3 * 1.45],
      [VALLEY[0], DIP],
    ],
    [
      [VALLEY[0], DIP],
      [VALLEY[1], DIP],
    ],
    [
      [VALLEY[1], DIP],
      [L - 0.55, DIP + 0.4],
    ],
  ]
  GABLES.forEach((g, i) => roof(m, eaves[i][0], [g.c, g.ridge], eaves[i][1], T, D + 0.1, fine))
  for (const x of VALLEY) box(m, [x, (T + D) / 2, DIP], 0.3, D - T, 0.16, 0, LEAD)
  for (const h of houses) raise(out, h, near, fine)
  return out
}

// ---- behind the front --------------------------------------------------------------------------------------
const LOOK: BuildingEdit = {
    style: 'gable-arcade',
    wall: WALL,
    roof: { mat: 'roof-tile', tint: '#94503a' },
    gable: 'none',
    arcade: null,
    ground: 4.9,
    storey: 4,
    bay: 2.3,
    edge: 1,
    win: { w: 1.05, h: 2.2, bars: [2, 4], transom: 0.5, sill: 0.95 },
    surround: 'none',
    course: 'ground',
    dormers: 'none',
    shop: [],
  },
  Y0 = D,
  /** Line of the back wall, from the corner at the lane to the corner at No 6, both as surveyed. */ back = (x: number) =>
    12.42 + x * 0.0837,
  EAST = (y: number) => 24.05 - (y - Y0) * 0.1033, // the wall towards No 6
  PITCH = 1.17,
  RIDGES = [19.72, 18.26, 18.85],
  SPAN: [number, number][] = [
    [0, VALLEY[0]],
    [VALLEY[0], VALLEY[1]],
    [VALLEY[1], 0],
  ],
  slope = (i: number, x: number) => RIDGES[i] - PITCH * Math.abs(x - GABLES[i].c),
  backEast = 14.34,
  xe = EAST(backEast)
/** Three saddle roofs side by side; where two of them meet, both have a corner at the same place. */
const saddles: V3[][] = GABLES.flatMap((g, i): V3[][] => {
    const [a, b] = SPAN[i],
      left = (y: number): V3 => [a, y, slope(i, a)],
      right = (y: number): V3 => (i === 2 ? [EAST(y), y, slope(2, EAST(y))] : [b, y, slope(i, b)]),
      ridge = (y: number): V3 => [g.c, y, RIDGES[i]]
    return [
      [left(Y0), ridge(Y0), ridge(back(g.c)), left(back(a))],
      [ridge(Y0), right(Y0), right(i === 2 ? backEast : back(b)), ridge(back(g.c))],
    ]
  }),
  main: V3[] = [
    [9.55, back(9.55), 20.38],
    [9.29, 44.5, 20.38],
  ],
  houses = [
    {
      id: 'prinzipalmarkt-5-vorn',
      foot: [
        [0, Y0],
        [EAST(Y0), Y0],
        [xe, backEast],
        [0, back(0)],
      ] as V2[],
      roofs: saddles,
      low: 9,
      edit: LOOK,
    },
    {
      id: 'prinzipalmarkt-5-hinten',
      foot: [
        [2.68, back(2.68)],
        [19.06, back(19.06)],
        [18.82, 32.12],
        [18.6, 49.18],
        [2.54, 47.79],
      ] as V2[],
      roofs: [
        [[2.68, back(2.68), 15.42], main[0], main[1], [2.54, 47.79, 15.54]],
        [main[0], [19.06, back(19.06), 13.5], [18.82, 32.12, 13.56], [18.6, 49.18, 13.62], main[1]],
        [[18.6, 49.18, 13.62], [2.54, 47.79, 15.54], main[1]],
      ] as V3[][],
      edit: { ...LOOK, storey: 3.1, win: { w: 0.95, h: 1.95, bars: [2, 3], transom: 0 } } as BuildingEdit,
    },
  ],
  /** No windows look into the neighbours, nor into the two halves of the house itself. */ near: Near[] = [
    {
      top: 16,
      ring: [
        [24.07, 3.3],
        [35.7, 5.1],
        [32.8, 28.5],
        [21.36, 26],
        [22.9, 14.34],
      ],
    },
    {
      top: 21.7,
      ring: [
        [18.82, 32.12],
        [21.7, 32.6],
        [31.3, 50.3],
        [18.6, 49.18],
      ],
    },
    {
      top: 12.4,
      ring: [
        [1.31, 13.4],
        [2.7, 13.4],
        [2.54, 47.8],
        [1.31, 47.7],
      ],
    },
    {
      top: 15,
      ring: [
        [2.68, 12.7],
        [19.06, 14.1],
        [18.6, 49.18],
        [2.54, 47.79],
      ],
    },
    {
      top: 15,
      ring: [
        [0, 0],
        [24.6, 0],
        [22.93, 14.3],
        [0, 12.4],
      ],
    },
  ]

const A: V2 = [3.63, 219.61],
  B: V2 = [-6.42, 197.13]
export default landmark({
  title: 'Prinzipalmarkt 5',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_-_Prinzipalmarkt.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_3318-24.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2016_--_2449.jpg',
    'https://commons.wikimedia.org/wiki/File:Prinzipalmarkt_(M%C3%BCnster)_msu-7919-.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt,_Stadtweinhaus_und_Rathaus_--_2023_--_7969-73.jpg',
    'Outline, eaves and ridges behind the front: building survey LoD2, Geobasis NRW',
  ],
  at: [A[0], A[1]],
  bearing: ((Math.atan2(B[1] - A[1], A[0] - B[0]) * 180) / Math.PI + 360) % 360,
  z: 60.75,
  build: ({ fine }) => build(fine),
})
