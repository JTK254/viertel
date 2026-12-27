// St. Aegidii, built 1724 to 1729 as the Capuchins' church. Origin: middle of the brick nave's west end, on the axis.
// x runs to the right of someone who faces the portal (south-west), y along the nave to the choir, z over 60.19 m.
//
// Outline: survey. Its heights do not fit: the official surface model (DOM NRW) has the ridge at 25.5 m and the eaves at
// 16.5 m, four metres above the survey, and the range on the square about three metres below it. The photo from the square,
// with its camera solved from nine corners, agrees with the surface model, so everything here follows those two.
// Left out on purpose: the figure in the niche and the one on the square, whose makers are not known.
import { opening } from '../../../../../kit/building.ts'
import { band, front, GOLD, holeOf, IRON, mould, stoneWindow, wall, type Opening, hole } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { facing } from './teile.ts'

const BRICK: Paint = { mat: 'brick', tint: '#57423b' },
  DARK_BRICK: Paint = { mat: 'brick', tint: '#46362f' },
  STONE: Paint = { mat: 'dressed', tint: '#b9ad92' },
  TRIM: Paint = { mat: 'stone', tint: '#b2a68b' },
  FOOT: Paint = { mat: 'rustic', tint: '#a4916d' },
  PLINTH: Paint = { mat: 'dressed', tint: '#59544d' },
  TILE: Paint = { mat: 'roof-tile', tint: '#7f4330' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#50545a' },
  COPPER: Paint = { mat: 'copper', tint: '#4a6a62' },
  WOOD: Paint = { mat: 'wood', tint: '#5a2f20' },
  LOUVRE: Paint = { mat: 'wood', tint: '#2d2b29' },
  STEP: Paint = { mat: 'stone', tint: '#8d8f87' }

const NAVE = 7.95,
  CHOIR = 5.35,
  STEP_AT = 30.85,
  END = 49.5,
  RIDGE = 25.55,
  PITCH = 1.083,
  /** Height of the main roof x metres from the axis. */
  roof = (x: number) => RIDGE - PITCH * Math.abs(x)
const arc = (cx: number, cz: number, rx: number, rz: number, from: number, to: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n
    return [cx + rx * Math.cos(a), cz + rz * Math.sin(a)]
  })

/** Leaded glass deep in the wall, with a thin edge. */
const leaded = (
  w: number,
  h: number,
  arch: number,
  fine: boolean,
  o: { trim?: Paint; surround?: number; deep?: number; bars?: [number, number] } = {},
) =>
  stoneWindow(
    {
      w,
      h,
      arch,
      sashes: 1,
      bars: o.bars ?? [4, Math.round(h / 0.55)],
      transom: 0,
      frame: '#383d40',
      fw: 0.05,
      room: 'dark',
      deep: o.deep ?? 0.42,
      surround: o.surround ?? 0,
      proud: 0.05,
      sill: 0,
      trim: o.trim ?? BRICK,
    },
    fine,
  )
const open =
  (part: Part, w: number, h: number, arch: number) =>
  (u: number, v: number): Opening => ({ u, v, part, ring: holeOf(w, h, arch) })

/** Upright slab with an outline in x and z, from y0 (front) to y1 (back). */
function slab(out: Part, ring: V2[], y0: number, y1: number, p: Paint, holes: V2[][] = []) {
  const m = out.m,
    at = (q: V2, y: number): V3 => [q[0], y, q[1]]
  m.face(
    ring.map(q => at(q, y0)),
    p,
    holes.map(h => h.map(q => at(q, y0))),
  )
  m.face(
    [...ring].reverse().map(q => at(q, y1)),
    p,
  )
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([at(a, y0), at(a, y1), at(b, y1), at(b, y0)], p)
  })
}

/** The lily on a ball at both ends of the main cornice. */
function finial(fine: boolean) {
  const p = new Part(),
    m = p.m
  box(m, [0, 0, 0], 0.95, 0.8, 0.22, 0, TRIM, true)
  lathe(
    m,
    [0, 0, 0.22],
    [
      [0.3, 0],
      [0.2, 0.12],
      [0.24, 0.2],
      [0.46, 0.36],
      [0.5, 0.56],
      [0.36, 0.76],
      [0.18, 0.84],
      [0.2, 0.92],
      [0.1, 1],
      [0, 1],
    ],
    fine ? 14 : 6,
    TRIM,
  )
  slab(
    p,
    [
      [-0.1, 1.1],
      [0.1, 1.1],
      [0.2, 1.6],
      [0.12, 2],
      [0, 2.45],
      [-0.12, 2],
      [-0.2, 1.6],
    ],
    -0.13,
    0.13,
    TRIM,
  )
  if (fine)
    for (const s of [-1, 1]) {
      const leaf: V2[] = [
        [0.1, 1.15],
        [0.34, 1.35],
        [0.5, 1.72],
        [0.44, 1.9],
        [0.32, 1.78],
        [0.26, 1.6],
        [0.12, 1.45],
      ]
      slab(p, s > 0 ? leaf : leaf.map(([x, z]) => [-x, z] as V2).reverse(), -0.1, 0.1, TRIM)
    }
  return p
}

/** Two leaves with fluted panels under a transom with two plain ones. */
function door(fine: boolean) {
  const p = new Part(),
    m = p.m,
    f = front()
  f.block(m, -1.12, 0, 1.12, 4.2, -0.55, -0.42, WOOD)
  if (!fine) return p
  const edge = { mat: 'wood', tint: '#3f2016' } as const
  for (const s of [-1, 1]) {
    const u0 = s < 0 ? -1.08 : 0.04,
      u1 = u0 + 1.04
    f.block(m, u0 + 0.12, 3.52, u1 - 0.12, 4.08, -0.42, -0.385, edge)
    for (const [a, b] of [
      [2.05, 3.0],
      [0.55, 1.5],
    ] as const) {
      f.block(m, u0 + 0.12, a - 0.12, u1 - 0.12, b + 0.12, -0.42, -0.39, edge)
      for (let i = 0; i < 6; i++) f.block(m, u0 + 0.2 + i * 0.11, a, u0 + 0.27 + i * 0.11, b, -0.39, -0.355, WOOD)
    }
    for (const v of [0.16, 1.72, 3.18]) f.block(m, u0 + 0.16, v, u1 - 0.16, v + 0.1, -0.42, -0.385, edge)
  }
  f.block(m, -1.12, 3.36, 1.12, 3.48, -0.42, -0.35, edge)
  f.block(m, -0.03, 0, 0.03, 3.36, -0.42, -0.36, edge)
  return p
}

/** Portal: pilasters with carved consoles, inscription, a curved cornice that breaks open for the crowned coat of arms. */
function portal(fine: boolean) {
  const p = new Part(),
    m = p.m,
    f = front()
  p.put(door(fine), [0, 0, 0.75])
  for (const s of [-1, 1]) {
    const c = s * 1.72
    f.block(m, c - 0.36, 0.75, c + 0.36, 5.3, 0, 0.3, TRIM)
    f.block(m, c - 0.46, -0.25, c + 0.46, 1.62, 0, 0.42, TRIM)
    if (!fine) continue
    f.block(m, c - 0.42, 1.62, c + 0.42, 1.76, 0, 0.38, TRIM)
    // console: a bell of leaves under two small scrolls
    lathe(
      m,
      [c, -0.3, 4.1],
      [
        [0, 0],
        [0.1, 0.03],
        [0.16, 0.2],
        [0.13, 0.32],
        [0.22, 0.62],
        [0.26, 0.9],
        [0.3, 1.02],
        [0, 1.02],
      ],
      10,
      TRIM,
    )
    for (const t of [-0.22, 0.22])
      lathe(
        m,
        [c + t, -0.36, 4.86],
        [
          [0, 0],
          [0.1, 0.04],
          [0.13, 0.12],
          [0.1, 0.2],
          [0, 0.24],
        ],
        8,
        TRIM,
      )
    f.block(m, c - 0.42, 5.2, c + 0.42, 5.36, 0, 0.46, TRIM)
    f.block(m, c - 0.5, 5.36, c + 0.5, 5.52, 0, 0.56, TRIM)
  }
  // jamb and lintel round the door, then the tablet with the inscription
  f.block(m, -1.36, 0.75, -1.12, 4.95, -0.42, 0.16, TRIM)
  f.block(m, 1.12, 0.75, 1.36, 4.95, -0.42, 0.16, TRIM)
  f.block(m, -1.36, 4.95, 1.36, 5.95, -0.42, 0.12, TRIM)
  if (fine) {
    f.block(m, -1.42, 4.93, 1.42, 5.07, 0.12, 0.24, TRIM)
    p.signs.push(
      { text: 'IPSI GLORIA', at: [0, -0.15, 5.42], bearing: 180, w: 1.2, h: 0.18, kind: 'letters', fg: '#5b5240' },
      { text: 'ET IMPERIUM', at: [0, -0.15, 5.19], bearing: 180, w: 1.25, h: 0.18, kind: 'letters', fg: '#5b5240' },
    )
  }
  const lie: V2[] = [
    [0, 0],
    [0.12, 0.06],
    [0.16, 0.16],
    [0.36, 0.24],
    [0.4, 0.4],
    [0.5, 0.46],
    [0.5, 0.56],
    [0, 0.62],
  ]
  // plan of the entablature: straight over the pilasters, swinging back between them
  const plan: V2[] = [
    [-2.32, 0.1],
    [-2.32, -0.5],
    [-1.35, -0.42],
    [-0.75, -0.26],
    [0, -0.2],
    [0.75, -0.26],
    [1.35, -0.42],
    [2.32, -0.5],
    [2.32, 0.1],
  ]
  prism(m, plan, 5.52, 6.12, TRIM)
  sweep(
    m,
    plan,
    fine
      ? lie
      : [
          [0, 0],
          [0.5, 0.5],
          [0, 0.62],
        ],
    5.95,
    TRIM,
  )
  prism(m, plan, 6.12, 6.57, TRIM)
  // the two swept pieces of the pediment
  for (const s of [-1, 1]) {
    const top: V2[] = [
      [2.7, 6.55],
      [2.72, 6.72],
      [2.1, 7.08],
      [1.35, 7.3],
      [0.85, 7.3],
      [0.85, 7.02],
      [1.3, 7.02],
      [1.95, 6.8],
      [2.2, 6.55],
    ]
    slab(p, s > 0 ? top : top.map(([x, z]) => [-x, z] as V2).reverse(), -0.72, 0, TRIM)
  }
  // coat of arms in its scrolls, and the crown
  const oval = arc(0, 6.72, 0.62, 0.74, 0, Math.PI * 2, fine ? 22 : 8).slice(0, -1)
  slab(p, oval, -0.62, -0.2, TRIM)
  if (fine) {
    const shield = arc(0, 6.72, 0.36, 0.46, 0, Math.PI * 2, 18).slice(0, -1)
    slab(p, shield, -0.74, -0.6, { mat: 'stone', tint: '#a89a7c' })
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      box(m, [0.52 * Math.cos(a), -0.66, 6.66 + 0.62 * Math.sin(a)], 0.13, 0.14, 0.13, 0, TRIM, true)
    }
    for (const s of [-1, 1])
      lathe(
        m,
        [s * 0.66, -0.5, 6.9],
        [
          [0, 0],
          [0.16, 0.08],
          [0.2, 0.24],
          [0.14, 0.42],
          [0, 0.48],
        ],
        10,
        TRIM,
      )
  }
  lathe(
    m,
    [0, -0.46, 7.42],
    [
      [0.3, 0],
      [0.42, 0.06],
      [0.42, 0.16],
      [0.36, 0.2],
      [0.44, 0.5],
      [0.3, 0.52],
      [0.2, 0.36],
      [0, 0.4],
    ],
    fine ? 14 : 6,
    TRIM,
  )
  if (fine)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2
      lathe(
        m,
        [0.4 * Math.cos(a), -0.46 + 0.4 * Math.sin(a), 7.88],
        [
          [0.05, 0],
          [0.09, 0.08],
          [0.07, 0.2],
          [0, 0.26],
        ],
        6,
        TRIM,
      )
    }
  return p
}

/** Slate turret on the ridge with a copper lantern, a hollow spire, ball, cross and cock. z = 0 is the main datum. */
function turret(fine: boolean) {
  const p = new Part(),
    m = p.m,
    n = 8,
    ring = (r: number): V2[] =>
      Array.from({ length: n }, (_, i) => [r * Math.cos(((i + 0.5) * Math.PI) / 4), r * Math.sin(((i + 0.5) * Math.PI) / 4)])
  lathe(
    m,
    [0, 0, 0],
    [
      [1.24, 23.6],
      [1.24, 26.4],
      [1.32, 26.45],
      [1.32, 26.6],
      [1.16, 26.65],
      [1.16, 28.75],
    ],
    n,
    SLATE,
    Math.PI / 8,
    Math.PI * 2 + Math.PI / 8,
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [1.16, 28.7],
      [1.3, 28.8],
      [1.5, 29.05],
      [1.52, 29.2],
      [1.2, 29.35],
      [0.95, 29.7],
      [0.72, 29.8],
    ],
    n,
    { mat: 'metal', tint: '#33383a' },
    Math.PI / 8,
    Math.PI * 2 + Math.PI / 8,
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.74, 29.75],
      [0.74, 30],
      [0.98, 30.08],
      [0.98, 30.2],
      [0.66, 30.32],
      [0.66, 31],
      [1, 31.12],
      [1.02, 31.28],
      [0.7, 31.5],
      [0.44, 31.9],
      [0.27, 32.5],
      [0.15, 33.3],
      [0.07, 34],
      [0, 34],
    ],
    n,
    COPPER,
    Math.PI / 8,
    Math.PI * 2 + Math.PI / 8,
  )
  lathe(
    m,
    [0, 0, 33.95],
    [
      [0, 0],
      [0.2, 0.08],
      [0.26, 0.25],
      [0.2, 0.42],
      [0, 0.5],
    ],
    fine ? 12 : 6,
    COPPER,
  )
  tube(
    m,
    [
      [0, 0, 34.3],
      [0, 0, 37.6],
    ],
    0.035,
    5,
    IRON,
  )
  box(m, [0, 0, 36.15], 1, 0.06, 0.06, Math.PI / 2, IRON, true)
  if (fine) {
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI) / 4,
        f = new Face([1.075 * Math.cos(a), 1.075 * Math.sin(a), 0], [Math.cos(a), Math.sin(a), 0])
      if (i % 2) continue
      f.block(m, -0.3, 26.8, 0.3, 28.5, 0, 0.03, LOUVRE)
      for (let k = 0; k < 8; k++) f.block(m, -0.27, 26.9 + k * 0.2, 0.27, 26.96 + k * 0.2, 0.03, 0.08, SLATE)
    }
    prism(m, ring(0.5), 30.3, 31.05, LOUVRE)
    for (const s of [-1, 1]) box(m, [0, s * 0.5, 36.08], 0.05, 0.12, 0.2, 0, GOLD, true)
    slabCock(p)
  }
  return p
}
function slabCock(p: Part) {
  const body: V2[] = [
    [-0.36, 37.75],
    [-0.1, 37.6],
    [0.12, 37.62],
    [0.28, 37.86],
    [0.36, 38.02],
    [0.22, 38.06],
    [0.1, 37.86],
    [-0.12, 37.86],
    [-0.34, 38.14],
    [-0.46, 38.02],
  ]
  const q = new Part()
  slab(q, body, -0.025, 0.025, GOLD)
  p.put(q, [0, 0, 0], Math.PI / 2)
}

export default landmark({
  title: 'St. Aegidii',
  sources: [
    'Geobasis NRW: LoD2 (outline), surface and terrain model DOM/DGM (heights), DOP (roofs), dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:Münster,_Aegidiikirche_--_2016_--_2387.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Aegidiikirche_--_2016_--_2390.jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterAgidii276.jpg',
    'https://commons.wikimedia.org/wiki/File:St._Ägidii_Münster_Portal.jpg',
  ],
  at: [202, 182.85],
  bearing: 307.17,
  z: 60.19,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    const LOW = -0.9

    // ---- nave -------------------------------------------------------------------------------------------------------
    const tall = open(leaded(2.1, 6.3, 1.05, fine), 2.1, 6.3, 1.05),
      bays = [4.5, 12, 19.1, 26.3]
    for (const s of [-1, 1]) {
      const x = s * NAVE,
        // outside on the right: the right-hand wall runs away from the front, the left-hand one comes back
        f =
          s > 0
            ? wall(
                out,
                [x, 0],
                [x, STEP_AT],
                LOW,
                16.2,
                BRICK,
                bays.map(y => tall(y, 6.9)),
                fine,
              )
            : wall(
                out,
                [x, STEP_AT],
                [x, 0],
                LOW,
                16.2,
                BRICK,
                bays.map(y => tall(STEP_AT - y, 6.9)),
                fine,
              ),
        U = (y: number) => (s > 0 ? y : STEP_AT - y)
      sweep(
        m,
        s > 0
          ? [
              [x, -0.2],
              [x, STEP_AT],
            ]
          : [
              [x, STEP_AT],
              [x, -0.2],
            ],
        [
          [0, 0],
          [0.1, 0.06],
          [0.14, 0.28],
          [0.3, 0.42],
          [0.36, 0.6],
          [0, 0.6],
        ],
        15.72,
        TRIM,
      )
      if (!fine) continue
      f.block(m, 0, LOW, STEP_AT, 1.72, 0, 0.13, PLINTH)
      f.block(m, 0, 6.5, STEP_AT, 6.76, 0, 0.09, TRIM)
      for (const y of bays) {
        // brick arch over the window and the shallow blind arch below the string course
        band(m, new Face(f.at(U(y), 6.9), f.n), 2.1, 6.3, 1.05, 0.3, 0.03, DARK_BRICK, 0, 0.02)
        for (const d of [-0.85, 0.85]) {
          const a = new Face(f.at(U(y) + d, 1.72), f.n)
          band(m, a, 1.35, 4.2, 0.67, 0.14, 0.05, DARK_BRICK)
          m.face([...holeRing(a, 1.35, 4.2, 0.67, 0.012)], DARK_BRICK)
        }
      }
      if (s < 0) {
        const niche = new Face(f.at(U(8.6), 3.5), f.n)
        band(m, niche, 0.8, 2, 0.4, 0.14, 0.07, TRIM)
        m.face(holeRing(niche, 0.8, 2, 0.4, 0.015), { mat: 'stone', tint: '#6d6455' })
        niche.block(m, -0.5, -0.2, 0.5, 0, 0, 0.3, TRIM)
      }
      // copper rain pipes with their hoppers
      for (const y of [0.45, STEP_AT - 0.5]) {
        const pipe: V3[] = [f.at(U(y), 16.1, 0.3), f.at(U(y), 15.2, 0.16), f.at(U(y), 1.6, 0.16), f.at(U(y), 0.05, 0.24)]
        tube(m, pipe, 0.07, 7, y < 1 ? { mat: 'metal', tint: '#31403c' } : COPPER)
        const h = f.at(U(y), 15.2, 0.2)
        box(m, h, 0.32, 0.32, 0.42, 0, COPPER, true)
      }
    }
    // shoulders where the nave steps back to the choir
    for (const s of [-1, 1]) {
      const a = s * CHOIR,
        b = s * NAVE,
        ring: V3[] = [
          [a, STEP_AT, LOW],
          [b, STEP_AT, LOW],
          [b, STEP_AT, roof(b) - 0.05],
          [a, STEP_AT, roof(a) - 0.05],
        ]
      m.face(s > 0 ? ring.reverse() : ring, BRICK)
      const e: V3 = [s * (NAVE + 0.3), STEP_AT + 0.12, roof(NAVE + 0.3) - 0.02],
        g: V3 = [s * (CHOIR + 0.2), STEP_AT + 0.12, roof(CHOIR + 0.2) - 0.02]
      if (fine) tube(m, [e, g], 0.05, 5, TRIM)
      box(m, [s * 7.72, STEP_AT + 0.02, 15.72], 1.1, 0.5, 0.6, 0, TRIM, true)
    }
    box(out.hit, [0, 15.4, LOW], NAVE * 2, 30.9, 17)

    // ---- choir ------------------------------------------------------------------------------------------------------
    const vent = open(
        stoneWindow(
          {
            w: 0.95,
            h: 1.1,
            arch: 0,
            sashes: 1,
            bars: [1, 6],
            transom: 0,
            frame: '#3a3632',
            fw: 0.05,
            room: 'dark',
            deep: 0.16,
            surround: 0.17,
            proud: 0.05,
            sill: 0,
            trim: TRIM,
          },
          fine,
        ),
        0.95,
        1.1,
        0,
      ),
      east = open(leaded(1.5, 4.2, 0.62, fine, { trim: TRIM, surround: 0.2, deep: 0.3, bars: [4, 8] }), 1.5, 4.2, 0.62),
      depth = END - STEP_AT,
      vents = [35.1, 40.7, 46.4]
    for (const s of [-1, 1]) {
      const x = s * CHOIR,
        U = (y: number) => (s > 0 ? y - STEP_AT : END - y),
        list = vents.map(y => vent(U(y), 15.55)),
        f =
          s > 0
            ? wall(out, [x, STEP_AT], [x, END], LOW, 18.9, BRICK, list, fine)
            : wall(out, [x, END], [x, STEP_AT], LOW, 18.9, BRICK, list, fine)
      if (!fine) continue
      // three sunken panels: what stands forward is the brick around them
      for (const [a, b] of [
        [STEP_AT, 33.2],
        [37, 38.8],
        [42.6, 44.5],
        [48.3, END],
      ])
        f.block(m, Math.min(U(a), U(b)), 9.6, Math.max(U(a), U(b)), 17.4, 0, 0.1, BRICK)
      f.block(m, 0, 17.4, depth, 18.5, 0, 0.1, BRICK)
      f.block(m, 0, 9.3, depth, 9.6, 0, 0.1, BRICK)
      for (const y of [40.7, 46.2]) {
        const a = new Face(f.at(U(y), 9.6), f.n)
        band(m, a, 2.7, 2.9, 1.2, 0.28, 0.03, DARK_BRICK)
      }
      tube(m, [f.at(U(END - 0.4), 18.8, 0.25), f.at(U(END - 0.4), 18.1, 0.16), f.at(U(END - 0.4), 0.1, 0.16)], 0.07, 7, {
        mat: 'metal',
        tint: '#31403c',
      })
      box(m, f.at(U(END - 0.4), 18.1, 0.2), 0.32, 0.32, 0.42, 0, COPPER, true)
    }
    const head = wall(
      out,
      [CHOIR, END],
      [-CHOIR, END],
      LOW,
      18.9,
      BRICK,
      [east(CHOIR - 1.9, 11.1), east(CHOIR + 1.9, 11.1), vent(CHOIR - 1.9, 16.85), vent(CHOIR + 1.9, 16.85)],
      fine,
    )
    if (fine) head.block(m, 0, 10.4, CHOIR * 2, 10.6, 0, 0.06, DARK_BRICK)
    sweep(
      m,
      [
        [CHOIR, STEP_AT + 0.1],
        [CHOIR, END],
        [-CHOIR, END],
        [-CHOIR, STEP_AT + 0.1],
      ],
      [
        [0, 0],
        [0.12, 0.08],
        [0.16, 0.36],
        [0.3, 0.5],
        [0.36, 0.72],
        [0, 0.72],
      ],
      18.45,
      TRIM,
    )
    box(out.hit, [0, 40.2, LOW], CHOIR * 2, 18.7, 19.8)

    // ---- roofs ------------------------------------------------------------------------------------------------------
    const e1 = NAVE + 0.45,
      e2 = CHOIR + 0.42,
      hip = 46.1,
      back = END + 0.42
    for (const s of [-1, 1]) {
      const nave: V3[] = [
          [s * e1, -0.5, roof(e1)],
          [s * e1, STEP_AT + 0.12, roof(e1)],
          [0, STEP_AT + 0.12, RIDGE],
          [0, -0.5, RIDGE],
        ],
        choir: V3[] = [
          [s * e2, STEP_AT + 0.12, roof(e2)],
          [s * e2, back, roof(e2)],
          [0, hip, RIDGE],
          [0, STEP_AT + 0.12, RIDGE],
        ]
      m.face(s > 0 ? nave : nave.reverse(), TILE)
      m.face(s > 0 ? choir : choir.reverse(), TILE)
      // underside of the eaves, from the cornice out to the gutter
      facing(
        m,
        [
          [s * (NAVE + 0.25), 0, 16.3],
          [s * (NAVE + 0.25), STEP_AT, 16.3],
          [s * e1, STEP_AT, roof(e1) - 0.02],
          [s * e1, 0, roof(e1) - 0.02],
        ],
        [0, 0, -1],
        TRIM,
      )
      facing(
        m,
        [
          [s * (CHOIR + 0.25), STEP_AT, 19.15],
          [s * (CHOIR + 0.25), back, 19.15],
          [s * e2, back, roof(e2) - 0.02],
          [s * e2, STEP_AT, roof(e2) - 0.02],
        ],
        [0, 0, -1],
        TRIM,
      )
      // and its end where the nave steps back, or the sky shows between cornice and tiles
      facing(
        m,
        [
          [s * (NAVE - 0.05), STEP_AT + 0.1, 16.2],
          [s * e1, STEP_AT + 0.1, 16.2],
          [s * e1, STEP_AT + 0.1, roof(e1) - 0.02],
          [s * (NAVE - 0.05), STEP_AT + 0.1, roof(NAVE - 0.05) - 0.02],
        ],
        [0, 1, 0],
        TRIM,
      )
      if (!fine) continue
      tube(
        m,
        [
          [s * (e1 + 0.05), 0, roof(e1) - 0.03],
          [s * (e1 + 0.05), STEP_AT + 0.1, roof(e1) - 0.03],
        ],
        0.09,
        7,
        { mat: 'metal', tint: '#3b4745' },
      )
      tube(
        m,
        [
          [s * (e2 + 0.05), STEP_AT + 0.2, roof(e2) - 0.03],
          [s * (e2 + 0.05), back, roof(e2) - 0.03],
        ],
        0.09,
        7,
        { mat: 'metal', tint: '#3b4745' },
      )
      tube(
        m,
        [
          [s * e2, back, roof(e2) + 0.04],
          [0, hip, RIDGE + 0.04],
        ],
        0.12,
        6,
        TILE,
      )
      // small dormer vents, two on each slope
      for (const y of [9.5, 21.5, 43.5]) box(m, [s * 5.2, y, roof(5.2) - 0.1], 0.5, 0.42, 0.42, 0, { mat: 'metal', tint: '#4c4a46' })
    }
    m.face(
      [
        [e2, back, roof(e2)],
        [-e2, back, roof(e2)],
        [0, hip, RIDGE],
      ],
      TILE,
    )
    if (fine)
      tube(
        m,
        [
          [0, -0.5, RIDGE + 0.04],
          [0, hip, RIDGE + 0.04],
        ],
        0.13,
        7,
        TILE,
      )
    out.put(turret(fine), [0, 40.1, 0])

    // ---- front ------------------------------------------------------------------------------------------------------
    const F = -1.35,
      W = 8.1,
      R = 3.25,
      panel = 0.13
    // side pieces and middle; what is not a sunken panel is laid on top
    for (const s of [-1, 1]) {
      const a: V2 = [s < 0 ? -W : R, F + panel],
        b: V2 = [s < 0 ? -R : W, F + panel],
        f = wall(out, a, b, LOW, 15.6, STONE, [], fine),
        L = W - R,
        o = (d: number) => (s < 0 ? d : L - d) // from the outer corner
      const strip = (d0: number, d1: number, z0: number, z1: number) =>
        f.block(m, Math.min(o(d0), o(d1)), z0, Math.max(o(d0), o(d1)), z1, 0, panel, STONE)
      strip(0, 1.3, 1.15, 15.6)
      strip(1.3, L, 14.85, 15.6)
      strip(1.3, L, 1.15, 2.36)
      f.block(m, 0, LOW, L, 1.15, 0, panel + 0.12, FOOT)
      // the stone returns round the corner as far as the brick
      const c = s < 0 ? wall(out, [-W, 0], [-W, F], LOW, 15.6, STONE, [], fine) : wall(out, [W, F], [W, 0], LOW, 15.6, STONE, [], fine)
      c.block(m, 0, LOW, -F, 1.15, 0, 0.12, FOOT)
      m.face(
        s < 0
          ? [
              [-W, 0, LOW],
              [-W, 0, 15.6],
              [-NAVE, 0, 15.6],
              [-NAVE, 0, LOW],
            ]
          : [
              [W, 0, LOW],
              [NAVE, 0, LOW],
              [NAVE, 0, 15.6],
              [W, 0, 15.6],
            ],
        STONE,
      )
    }
    const M = F - 0.2,
      west = open(leaded(1.95, 6.6, 0.97, fine, { trim: STONE, surround: 0.24, deep: 0.5, bars: [5, 11] }), 1.95, 6.6, 0.97),
      gate: Opening = { u: 0, v: 0, part: new Part(), ring: holeOf(2.24, 4.2, 0) },
      mid = wall(out, [-R, M], [R, M], LOW, 15.6, STONE, [west(R, 7), { ...gate, u: R, v: 0.75 }], fine)
    for (const u of [0, R * 2]) mid.block(m, u ? u - 1.25 : 0, 1.15, u || 1.25, 15.6, 0, panel, STONE)
    mid.block(m, 1.25, 14.85, R * 2 - 1.25, 15.6, 0, panel, STONE)
    for (const s of [-1, 1]) {
      const ring: V3[] = [
        [s * R, M - panel, LOW],
        [s * R, F + panel, LOW],
        [s * R, F + panel, 15.6],
        [s * R, M - panel, 15.6],
      ]
      m.face(s > 0 ? ring : ring.reverse(), STONE)
      mid.block(m, s < 0 ? 0 : R * 2 - 1.05, LOW, s < 0 ? 1.05 : R * 2, 1.15, 0, panel + 0.12, FOOT)
    }
    out.put(portal(fine), [0, M, 0])
    // three round steps up to the portal; the ground lies at 0.33 here
    for (const [r, z] of [
      [3.4, 0.45],
      [2.45, 0.6],
      [1.7, 0.75],
    ] as const) {
      const ring = arc(0, 0, r, r * 0.72, Math.PI, Math.PI * 2, fine ? 20 : 8).map(([x, y]) => [x, y + M] as V2)
      prism(m, ring, LOW, z, STEP)
      prism(
        out.hit,
        arc(0, 0, r, r * 0.72, Math.PI, Math.PI * 2, 6).map(([x, y]) => [x, y + M] as V2),
        LOW,
        z,
      )
    }
    // main cornice, breaking forward with the middle
    const path: V2[] = [
        [-W, 0.15],
        [-W, F],
        [-R, F],
        [-R, M - panel],
        [R, M - panel],
        [R, F],
        [W, F],
        [W, 0.15],
      ],
      rich: V2[] = [
        [0, 0],
        [0.1, 0.05],
        [0.12, 0.22],
        [0.26, 0.34],
        [0.3, 0.5],
        [0.52, 0.62],
        [0.58, 0.84],
        [0.74, 0.98],
        [0.82, 1.22],
        [0.82, 1.34],
        [0, 1.52],
      ]
    sweep(
      m,
      path,
      fine
        ? rich
        : [
            [0, 0],
            [0.82, 1.2],
            [0.82, 1.34],
            [0, 1.52],
          ],
      15.6,
      TRIM,
    )
    prism(
      m,
      [
        [-W, F],
        [-R, F],
        [-R, M - panel],
        [R, M - panel],
        [R, F],
        [W, F],
        [W, 0.1],
        [-W, 0.1],
      ],
      15.55,
      17.08,
      STONE,
    )
    // gable: pedestals, hollow flanks, a low pediment
    const n = fine ? 14 : 4,
      half: V2[] = [
        [W - 0.02, 17.05],
        [W - 0.02, 19.5],
        [6.75, 19.5],
        [6.75, 19.25],
        ...arc(6.75, 24.3, 2.5, 5.12, -Math.PI / 2, -Math.PI, n).slice(1),
        [4.25, 24.75],
        [3.1, 24.95],
        [0, 26.25],
      ],
      ring: V2[] = [
        ...half,
        ...half
          .slice(0, -1)
          .reverse()
          .map(([x, z]) => [-x, z] as V2),
      ],
      eye = arc(0, 21.6, 0.74, 1.05, 0, Math.PI * 2, fine ? 28 : 10).slice(0, -1)
    slab(out, ring, F + 0.02, -0.45, STONE, fine ? [eye] : [])
    if (fine) {
      // glass, frame, and the arched panel around it
      const at = (q: V2, y: number): V3 => [q[0], y, q[1]]
      m.face(
        eye.map(q => at(q, F + 0.35)),
        { mat: 'metal', tint: '#2a3338' },
      )
      eye.forEach((a, i) => {
        const b = eye[(i + 1) % eye.length],
          k = (q: V2, e: number): V2 => [q[0] * (1 + e / 0.74), 21.6 + (q[1] - 21.6) * (1 + e / 1.05)]
        m.face([at(b, F + 0.02), at(b, F + 0.35), at(a, F + 0.35), at(a, F + 0.02)], TRIM)
        const rim = [k(a, 0.02), k(a, 0.28), k(b, 0.28), k(b, 0.02)]
        m.face(
          rim.map(q => at(q, F - 0.08)),
          TRIM,
        )
        m.face([at(rim[1], F - 0.08), at(rim[1], F + 0.02), at(rim[2], F + 0.02), at(rim[2], F - 0.08)], TRIM)
      })
      for (const x of [-0.25, 0.25]) box(m, [x, F + 0.32, 20.62], 0.04, 0.04, 1.96, 0, IRON)
      for (const z of [21.05, 21.6, 22.15]) box(m, [0, F + 0.32, z], 1.44, 0.04, 0.04, 0, IRON)
      const p = new Face([0, F + 0.02, 0], [0, -1, 0])
      for (const s of [-1, 1]) {
        p.block(m, s < 0 ? -R : 2.25, 17.1, s < 0 ? -2.25 : R, 23.1, 0, 0.12, STONE)
        p.block(m, s < 0 ? -4.2 : R, 23.1, s < 0 ? -R : 4.2, 24.3, 0, 0.06, STONE)
      }
      const inner = arc(0, 22.7, 2.25, 1.55, 0, Math.PI, 16),
        lid: V2[] = [
          [R, 23.1],
          [R, 24.7],
          [0, 25.9],
          [-R, 24.7],
          [-R, 23.1],
        ]
      m.face(
        [...lid, ...[[-2.25, 23.1] as V2], ...inner.slice(2, -2).reverse(), [2.25, 23.1] as V2].map(q => p.at(q[0], q[1], 0.12)),
        STONE,
      )
      band(m, new Face([0, F + 0.02, 17.9], [0, -1, 0]), 4.5, 6.35, 1.55, 0.22, 0.17, TRIM)
      const line: V2[] = [
          [-4.3, 24.45],
          [-3.1, 24.65],
          [0, 25.95],
          [3.1, 24.65],
          [4.3, 24.45],
        ],
        crown: V2[] = [
          [0, -0.1],
          [0.12, 0],
          [0.16, 0.14],
          [0.34, 0.24],
          [0.42, 0.38],
          [0.42, 0.5],
          [-0.9, 0.56],
        ]
      mould(m, p, line, crown, TRIM)
      for (const s of [-1, 1]) {
        const c: V2[] = [
          [4.25, 24.42],
          [4.7, 24.72],
          [4.7, 24.92],
          [4.25, 24.98],
        ]
        slab(out, s > 0 ? c : c.map(([x, z]) => [-x, z] as V2).reverse(), F - 0.36, -0.45, TRIM)
        // coping along the hollow flank
        const curve = arc(6.75, 24.3, 2.5, 5.12, -Math.PI / 2, -Math.PI, 12)
        tube(
          m,
          curve.map(([x, z]) => [s * x, F + 0.42, z + 0.03] as V3),
          0.13,
          6,
          TRIM,
        )
        box(m, [s * 7.42, F + 0.45, 19.45], 1.5, 1.1, 0.18, 0, TRIM, true)
      }
    }
    for (const s of [-1, 1]) out.put(finial(fine), [s * 7.4, F + 0.45, 19.6])
    // iron cross with its two stays
    tube(
      m,
      [
        [0, -0.9, 26.1],
        [0, -0.9, 29.5],
      ],
      0.05,
      5,
      IRON,
    )
    box(m, [0, -0.9, 28.35], 1.7, 0.07, 0.09, 0, IRON, true)
    if (fine) {
      for (const s of [-1, 1]) {
        tube(
          m,
          [
            [s * 0.75, -0.9, 28.35],
            [s * 0.2, -0.9, 26.3],
          ],
          0.022,
          4,
          IRON,
        )
        for (const d of [-0.12, 0.12]) box(m, [s * 0.86, -0.9 + d * 0, 28.4 + d], 0.22, 0.05, 0.05, 0, IRON, true)
      }
      for (const d of [-0.12, 0.12]) box(m, [d, -0.9, 29.42], 0.05, 0.05, 0.22, 0, IRON, true)
    }
    box(out.hit, [0, F / 2, LOW], W * 2, -F, 20)

    // ---- range on the square, beside the choir ----------------------------------------------------------------------
    range(out, fine, LOW)
    return out
  },
})

const holeRing = (f: Face, w: number, h: number, arch: number, d: number): V3[] =>
  holeOf(w, h, arch)(f, 0, 0).map(p => [p[0] + f.n[0] * d, p[1] + f.n[1] * d, p[2] + f.n[2] * d] as V3)

function range(out: Part, fine: boolean, LOW: number) {
  const m = out.m,
    X = -9.45,
    A = STEP_AT,
    B = 48.9,
    U = (y: number) => B - y, // along the wall as seen from the square
    lean = (x: number) => 9.1 - 0.46 * (-x - CHOIR)
  const arched = (w: number, h: number) => open(leaded(w, h, w / 2, fine, { deep: 0.24, bars: [3, Math.round(h / 0.45)] }), w, h, w / 2)
  const leaf = (w: number, h: number) => {
    const p = new Part(),
      f = front()
    f.block(p.m, -w / 2, 0, w / 2, h, -0.3, -0.2, WOOD)
    if (fine) {
      for (const s of [-1, 1])
        for (const [a, b] of [
          [0.2, 1.2],
          [1.4, h - 0.2],
        ])
          f.block(p.m, s < 0 ? -w / 2 + 0.1 : 0.06, a, s < 0 ? -0.06 : w / 2 - 0.1, b, -0.2, -0.17, { mat: 'wood', tint: '#432417' })
      f.block(p.m, -w / 2 - 0.16, 0, -w / 2, h + 0.18, -0.2, 0.05, TRIM)
      f.block(p.m, w / 2, 0, w / 2 + 0.16, h + 0.18, -0.2, 0.05, TRIM)
      f.block(p.m, -w / 2 - 0.16, h, w / 2 + 0.16, h + 0.18, -0.2, 0.05, TRIM)
    }
    return { u: 0, v: 0, part: p, ring: holeOf(w, h, 0) } as Opening
  }
  const d1 = leaf(1.35, 2.85),
    d2 = leaf(1.6, 3),
    fan = open(leaded(1.35, 1.45, 0.67, fine, { deep: 0.24, bars: [3, 3] }), 1.35, 1.45, 0.67),
    list: Opening[] = [
      { ...d1, u: U(46.4), v: 0.9 },
      fan(U(46.4), 4.0),
      arched(1.35, 2.9)(U(43.45), 2.7),
      { ...d2, u: U(39.3), v: 0.85 },
      fan(U(39.3), 4.12),
      arched(1.35, 2.9)(U(35.1), 2.7),
      arched(1.35, 2.9)(U(32.4), 2.7),
    ]
  const f = wall(out, [X, B], [X, A], LOW, 6.6, BRICK, list, fine)
  wall(out, [-CHOIR, B], [X, B], LOW, 6.6, BRICK, [arched(1.2, 2.6)(2, 2.7)], fine)
  wall(out, [X, A], [-NAVE, A], LOW, 6.6, BRICK, [], fine)
  // lean-to roof, hipped at its free end
  const e = X - 0.38,
    zt = lean(-CHOIR),
    ze = lean(e)
  m.face(
    [
      [e, B + 0.38, ze],
      [e, A - 0.05, ze],
      [-CHOIR, A - 0.05, zt],
      [-CHOIR, 46.3, zt],
    ],
    TILE,
  )
  m.face(
    [
      [-CHOIR, B + 0.38, ze],
      [e, B + 0.38, ze],
      [-CHOIR, 46.3, zt],
    ],
    TILE,
  )
  m.face(
    [
      [e, A - 0.05, ze],
      [e, A - 0.05, ze - 0.3],
      [-NAVE, A - 0.05, ze - 0.3],
      [-NAVE, A - 0.05, lean(-NAVE)],
    ],
    BRICK,
  )
  sweep(
    m,
    [
      [-CHOIR, B],
      [X, B],
      [X, A],
    ],
    [
      [0, 0],
      [0.1, 0.06],
      [0.16, 0.22],
      [0.3, 0.32],
      [0, 0.4],
    ],
    6.35,
    DARK_BRICK,
  )
  // cross gable
  const c = 39.3,
    w = 2.75,
    g = 9.7,
    top = 12.4,
    P = X - 0.16
  const gw = wall(out, [P, c + w], [P, c - w], 6.3, g, BRICK, [arched(1.25, 1.7)(w, 8)], fine)
  // the opening reaches into the triangle above, so the window itself stays below the line of the eaves
  m.face([gw.at(0, g), gw.at(w * 2, g), gw.at(w, top)], BRICK)
  for (const [y, s] of [
    [c + w, 1],
    [c - w, -1],
  ] as const) {
    const side: V3[] = [
      [-CHOIR, y, 6.3],
      [P, y, 6.3],
      [P, y, g],
      [-CHOIR, y, g],
    ]
    m.face(s > 0 ? side : side.reverse(), BRICK)
    const slope: V3[] = [
      [P - 0.25, y + s * 0.3, g - 0.25],
      [P - 0.25, c, top + 0.05],
      [-CHOIR, c, top + 0.05],
      [-CHOIR, y + s * 0.3, g - 0.25],
    ]
    m.face(s > 0 ? slope : slope.reverse(), TILE)
    // projecting piers beside the door below the gable
    f.block(m, U(y) - 0.3, LOW, U(y) + 0.3, 6.6, 0, 0.16, BRICK)
  }
  if (fine) {
    mould(
      m,
      gw,
      [
        [-0.1, g - 0.1],
        [w, top - 0.02],
        [w * 2 + 0.1, g - 0.1],
      ],
      [
        [0, -0.34],
        [0.09, -0.3],
        [0.12, -0.16],
        [0.24, -0.06],
        [0.24, 0.06],
        [0, 0.06],
      ],
      TRIM,
    )
    for (const u of [0, w * 2 - 0.5]) gw.block(m, u, g - 0.35, u + 0.5, g - 0.12, 0, 0.14, TRIM)
    const cross = gw.at(w, top, 0.1)
    box(m, cross, 0.16, 0.16, 0.9, 0, IRON)
    box(m, [cross[0], cross[1], cross[2] + 0.5], 0.14, 0.62, 0.12, 0, IRON, true)
    f.block(m, 0, LOW, U(A), 0.86, 0, 0.09, PLINTH)
    f.block(m, 0, 4.62, U(A), 4.76, 0, 0.07, DARK_BRICK)
    for (const y of [48.65, 44.9, 37.3, 33.7, 31.1]) f.block(m, U(y) - 0.22, 0.86, U(y) + 0.22, 6.5, 0, 0.1, BRICK)
    for (const y of [46.4, 43.45, 39.3, 35.1, 32.4]) {
      const z = y === 46.4 || y === 39.3 ? 4 : 2.7
      band(m, new Face(f.at(U(y), z), f.n), 1.35, z === 4 ? 1.45 : 2.9, 0.67, 0.24, 0.05, DARK_BRICK, 0, 0.02)
    }
    // underside of the eaves between the cornice and the gutter
    for (const [y0, y1] of [
      [A, c - w],
      [c + w, B + 0.36],
    ]) {
      facing(
        m,
        [
          [X - 0.25, y0, 6.74],
          [X - 0.25, y1, 6.74],
          [e, y1, ze - 0.03],
          [e, y0, ze - 0.03],
        ],
        [-1, 0, -1],
        DARK_BRICK,
      )
      facing(
        m,
        [
          [X - 0.25, y0, 6.74],
          [X - 0.25, y1, 6.74],
          [X + 0.02, y1, ze + 0.1],
          [X + 0.02, y0, ze + 0.1],
        ],
        [-1, 0, 0],
        DARK_BRICK,
      )
    }
    tube(
      m,
      [
        [e - 0.04, B + 0.3, ze - 0.02],
        [e - 0.04, c + w + 0.3, ze - 0.02],
      ],
      0.07,
      6,
      { mat: 'metal', tint: '#3b4745' },
    )
    tube(
      m,
      [
        [e - 0.04, c - w - 0.3, ze - 0.02],
        [e - 0.04, A, ze - 0.02],
      ],
      0.07,
      6,
      { mat: 'metal', tint: '#3b4745' },
    )
    // two steps at each door
    for (const y of [46.4, 39.3])
      for (const [r, z] of [
        [0.8, 0.62],
        [0.4, 0.82],
      ] as const) {
        box(m, [X - r / 2, y, LOW], r, 2.4, z - LOW, 0, STEP)
        box(out.hit, [X - r / 2, y, LOW], r, 2.4, z - LOW)
      }
  }
  box(out.hit, [(X - CHOIR) / 2, (A + B) / 2, LOW], -X - CHOIR, B - A, 8)

  // low aisle beside the nave with its gabled porch. Its three small windows sit in arched recesses; places and sizes from photo c02,
  // measured against the porch, good to about 0.3 m
  const recess = new Part()
  {
    const f = front(),
      b = new Face([0, 0.16, 0], [0, -1, 0]),
      ring = opening(-0.68, 0, 0.68, 2.9, 0.68)
    recess.m.face(
      ring.map(q => b.at(q[0], q[1])),
      BRICK,
      fine ? [hole(b, 0, 0.95, 0.6, 1.5, 0.3)] : [],
    )
    ring.forEach((q, i) => {
      const c = ring[(i + 1) % ring.length]
      recess.m.face([f.at(q[0], q[1], 0), f.at(c[0], c[1], 0), f.at(c[0], c[1], -0.16), f.at(q[0], q[1], -0.16)], BRICK)
    })
    recess.on(b, leaded(0.6, 1.5, 0.3, fine, { deep: 0.2, bars: [3, 4] }), 0, 0.95)
  }
  const niche = (u: number, v: number): Opening => ({
    u,
    v,
    part: fine ? recess : leaded(0.6, 1.5, 0.3, false),
    ring: holeOf(1.36, 2.9, 0.68),
  })
  const Y0 = 16.2,
    Y1 = 20.6,
    Q = -9.5,
    pc = (Y0 + Y1) / 2
  wall(
    out,
    [Q, A],
    [Q, Y1],
    LOW,
    5.1,
    BRICK,
    [1.25, 3.3, 5.4].map(k => niche(A - Y1 - k, 0.55)),
    fine,
  )
  m.face(
    [
      [Q - 0.3, A, 5.15],
      [Q - 0.3, Y1, 5.15],
      [-NAVE, Y1, 6.4],
      [-NAVE, A, 6.4],
    ],
    TILE,
  )
  box(out.hit, [(Q - NAVE) / 2, (A + Y0) / 2, LOW], -Q - NAVE, A - Y0, 6.4)
  const pd = leaf(1.8, 2.75),
    pw = wall(
      out,
      [Q - 0.12, Y1],
      [Q - 0.12, Y0],
      LOW,
      5.6,
      BRICK,
      [{ ...pd, u: pc - Y0, v: 0.35 }, open(leaded(1.8, 1.65, 0.9, fine, { deep: 0.2, bars: [5, 4] }), 1.8, 1.65, 0.9)(pc - Y0, 3.3)],
      fine,
    ),
    pt = 7.7
  m.face([pw.at(0, 5.6), pw.at(Y1 - Y0, 5.6), pw.at((Y1 - Y0) / 2, pt)], BRICK)
  for (const [y, s] of [
    [Y1, 1],
    [Y0, -1],
  ] as const) {
    const side: V3[] = [
      [-NAVE, y, LOW],
      [Q - 0.12, y, LOW],
      [Q - 0.12, y, 5.6],
      [-NAVE, y, 5.6],
    ]
    m.face(s > 0 ? side : side.reverse(), BRICK)
    const slope: V3[] = [
      [Q - 0.4, y + s * 0.25, 5.4],
      [Q - 0.4, pc, pt + 0.05],
      [-NAVE, pc, pt + 0.05],
      [-NAVE, y + s * 0.25, 5.4],
    ]
    m.face(s > 0 ? slope : slope.reverse(), TILE)
  }
  if (fine) {
    mould(
      m,
      pw,
      [
        [-0.1, 5.5],
        [(Y1 - Y0) / 2, pt - 0.02],
        [Y1 - Y0 + 0.1, 5.5],
      ],
      [
        [0, -0.24],
        [0.1, -0.14],
        [0.22, -0.04],
        [0.22, 0.05],
        [0, 0.05],
      ],
      TRIM,
    )
    // the plinth stops at the door, which has a step before it
    pw.block(m, 0, LOW, pc - Y0 - 1.16, 0.9, 0, 0.08, PLINTH)
    pw.block(m, pc - Y0 + 1.16, LOW, Y1 - Y0, 0.9, 0, 0.08, PLINTH)
    pw.block(m, pc - Y0 - 1.2, LOW, pc - Y0 + 1.2, 0.33, 0, 0.42, PLINTH)
    band(m, new Face(pw.at(pc - Y0, 0.35), pw.n), 1.8, 4.6, 0.9, 0.2, 0.06, TRIM)
  }

  // sacristy under the roof on the garden side, seen only from above
  const S = 8.5,
    sr = (x: number) => 9.4 - 0.75 * (x - CHOIR)
  wall(out, [S, A + 0.2], [S, 49.2], LOW, sr(S) - 0.1, BRICK, [], fine)
  m.face(
    [
      [S, 49.2, LOW],
      [CHOIR, 49.2, LOW],
      [CHOIR, 49.2, 9.4],
      [S, 49.2, sr(S)],
    ],
    BRICK,
  )
  m.face(
    [
      [CHOIR, A + 0.2, LOW],
      [S, A + 0.2, LOW],
      [S, A + 0.2, sr(S)],
      [CHOIR, A + 0.2, 9.4],
    ],
    BRICK,
  )
  m.face(
    [
      [S + 0.3, A + 0.1, sr(S + 0.3)],
      [S + 0.3, 49.4, sr(S + 0.3)],
      [CHOIR, 49.4, 9.4],
      [CHOIR, A + 0.1, 9.4],
    ],
    TILE,
  )
  box(out.hit, [(S + CHOIR) / 2, (A + 49.2) / 2, LOW], S - CHOIR, 49.2 - A, 9)
}
