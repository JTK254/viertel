import { band, holeOf, mould, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { dot, normalOf, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face, box, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { lining } from './bispinghof-9.ts'

// Measured on photo 8354, whose camera was worked out from the survey (0.4 px of error). z runs up from 56.14 m above sea level:
// the forecourt lies at 56.3 to 56.6 m, and only with this height do the cellar windows sit as far above it as in the photo.
// The front is symmetric about a line 0.22 m left of the middle of the surveyed wall.
const AXIS = -0.22,
  BAY = 5.02,
  /** How far the middle bay stands out. The photo looks straight at it, so this is a guess. */ OUT = 0.32,
  X = 13.69,
  DEEP = 14.24,
  PLINTH = 2.42,
  EAVES = 11.78,
  RIDGE = 19.64,
  LANDING = 2.42,
  PLATFORM = 1.39,
  /** Front of the block under the landing. */ BLOCK = 2.02
const WALL: Paint = { mat: 'plaster', tint: '#ece1d3', uv: 0.6 },
  BASE: Paint = { mat: 'plaster', tint: '#a9888a', uv: 0.6 },
  /** The wall under the landing was painted later and is a little lighter. */ BASE_NEW: Paint = {
    mat: 'plaster',
    tint: '#bb9896',
    uv: 0.6,
  },
  RIM: Paint = { mat: 'plain', tint: '#e2e2de' },
  WINE: Paint = { mat: 'plaster', tint: '#8a5f5e', uv: 0.6 },
  PALE: Paint = { mat: 'plaster', tint: '#e4e1d8', uv: 0.6 },
  SAND: Paint = { mat: 'stone', tint: '#b8a07c', uv: 0.8 },
  ROOF: Paint = { mat: 'roof-tile', tint: '#b05a38' },
  COPPER: Paint = { mat: 'copper', tint: '#6fa08e' },
  GUTTER: Paint = { mat: 'paint', tint: '#38342f' },
  IRON: Paint = { mat: 'paint', tint: '#4b4d50' },
  BLACK: Paint = { mat: 'paint', tint: '#26272a' },
  SILL: Paint = { mat: 'paint', tint: '#4d4a46' },
  OAK: Paint = { mat: 'wood', tint: '#5e382b' },
  WINDOW: Paint = { mat: 'paint', tint: '#e8e7e1' },
  HOLE: Paint = { mat: 'plaster', tint: '#6f5f43' }
const PANE: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#5e382b',
  fw: 0.03,
  deep: 0.02,
  arch: 0,
  room: 'hall',
}
const F0 = new Face([0, 0, 0], [0, -1, 0]),
  /** The wall of the middle bay. */ FB = new Face([0, -OUT, 0], [0, -1, 0]),
  /** The surveyed plane is steep; the last two metres above the gutter are laid flatter, as on most old roofs here. */ KICK = 1.8,
  steep = (y: number) => RIDGE - (7.12 - y) * 1.184,
  roofAt = (y: number) => (y > KICK ? steep(y) : EAVES + ((y + 0.32) / (KICK + 0.32)) * (steep(KICK) - EAVES))
const seen = (m: Mesh, ring: V3[], dir: V3, p?: Paint) => m.face(dot(normalOf(ring), dir) >= 0 ? ring : [...ring].reverse(), p)

/** A casement window with a flat white band of even width painted round it, and a thin dark sill. */
function casement(h: number, fine: boolean, look: Partial<WindowLook>, v: number): Part {
  const p = new Part(),
    m = p.m,
    x = 0.5,
    deep = 0.13,
    full: WindowLook = {
      w: 1,
      h,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [1, 2],
      frame: '#efeee8',
      fw: 0.06,
      deep,
      arch: 0,
      room: 'office',
      ...look,
    }
  if (!fine) {
    F0.panel(m, -x - 0.21, -0.21, x + 0.21, h + 0.21, 0.02, RIM)
    p.panes.add(F0, -x, 0, x, h, 0.04, full, v)
    return p
  }
  const d = 0.012
  m.paint(RIM)
  for (const [a, b, c, e] of [
    [-x - 0.21, -0.21, x + 0.21, 0],
    [-x - 0.21, h, x + 0.21, h + 0.21],
    [-x - 0.21, 0, -x, h],
    [x, 0, x + 0.21, h],
  ])
    F0.panel(m, a, b, c, e, d)
  for (const g of [-1, 1]) {
    seen(m, [F0.at(g * x, 0, d), F0.at(g * x, 0, -deep), F0.at(g * x, h, -deep), F0.at(g * x, h, d)], [-g, 0, 0])
    seen(
      m,
      [
        F0.at(g * (x + 0.21), -0.21, 0),
        F0.at(g * (x + 0.21), -0.21, d),
        F0.at(g * (x + 0.21), h + 0.21, d),
        F0.at(g * (x + 0.21), h + 0.21, 0),
      ],
      [g, 0, 0],
    )
  }
  seen(m, [F0.at(-x, h, d), F0.at(x, h, d), F0.at(x, h, -deep), F0.at(-x, h, -deep)], [0, 0, -1])
  // the sill falls outwards and ends in a small drip
  m.face([F0.at(-x, 0.012, 0.03), F0.at(x, 0.012, 0.03), F0.at(x, 0.035, -deep), F0.at(-x, 0.035, -deep)], SILL)
  F0.panel(m, -x, -0.012, x, 0.012, 0.03)
  p.panes.add(F0, -x + 0.02, 0.035, x - 0.02, h - 0.02, -deep + 0.004, full, v)
  p.stain('sill', F0, -x - 0.05, -0.75, x + 0.05, -0.21, 0.35, 0.016)
  return p
}

/** One of the two wrought-iron lanterns beside the door. The front of the wall is y = 0, the foot of the bracket z = 0. */
function lantern(): Part {
  const p = new Part(),
    m = p.m,
    y = -0.3,
    ring = (r: number, z: number): V3[] =>
      Array.from({ length: 6 }, (_, i) => [Math.cos((Math.PI * i) / 3) * r, y + Math.sin((Math.PI * i) / 3) * r, z]),
    [lo, hi, top] = [ring(0.17, 0.36), ring(0.245, 0.93), ring(0.03, 1.08)]
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6,
      mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
      q = (s: number, t: number) => mix(mix(lo[i], lo[j], s), mix(hi[i], hi[j], s), t)
    m.face([lo[i], lo[j], hi[j], hi[i]], { mat: 'paint', tint: '#b9bfbe' })
    m.face([ring(0.29, 0.92)[i], ring(0.29, 0.92)[j], top[j], top[i]], BLACK)
    tube(m, [lo[i], hi[i]], 0.012, 4, BLACK)
    for (const [a, b] of [
      [q(0, 0), q(1, 0)],
      [q(0, 1), q(1, 1)],
    ])
      tube(m, [a, b], 0.016, 4)
    // glass held in a diamond lattice
    for (const [a, b, c, d] of [
      [0, 0.33, 1, 1],
      [0, 0, 1, 0.67],
      [1, 0.33, 0, 1],
      [1, 0, 0, 0.67],
    ])
      tube(m, [q(a, b), q(c, d)], 0.005, 3)
  }
  m.face([...lo].reverse())
  m.face([...ring(0.29, 0.92)].reverse())
  tube(
    m,
    [
      [0, y, 1.05],
      [0, y, 1.16],
    ],
    0.022,
    5,
    BLACK,
    true,
  )
  // the bracket curls from the wall up to the lantern
  const curl = Array.from({ length: 9 }, (_, i): V3 => {
    const a = (Math.PI * i) / 8
    return [0, y / 2 + (y / 2) * -Math.cos(a), 0.3 - Math.sin(a) * 0.2]
  })
  tube(m, curl, 0.016, 5, BLACK)
  tube(
    m,
    [
      [0, 0, 0.3],
      [0, y, 0.33],
      [0, y, 0.37],
    ],
    0.018,
    5,
  )
  tube(
    m,
    [
      [0, y + 0.02, 0.34],
      [0, y * 0.6, 0.12],
      [0, -0.02, 0.02],
    ],
    0.014,
    5,
  )
  F0.block(m, -0.05, 0, 0.05, 0.42, 0, 0.02, BLACK)
  return p
}

export default landmark({
  title: 'Bistumsarchiv, Georgskommende 19',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OPq, and aerial picture',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Bistumsarchiv_--_2020_--_8354.jpg',
  ],
  at: [70.68, 55.04],
  bearing: 239.35,
  z: 56.14,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('bistumsarchiv'),
      [b0, b1] = [AXIS - BAY, AXIS + BAY]
    const plan: V2[] = [
      [-X, 0],
      [b0, 0],
      [b0, -OUT],
      [b1, -OUT],
      [b1, 0],
      [X, 0],
      [X, DEEP],
      [-X, DEEP],
    ]
    prism(out.hit, plan, -1.3, 11.6)
    // ---- walls and windows
    m.wear = 0.35
    const low = [0, 1].map(i => casement(1.02, fine, { bars: [1, 2], room: i ? 'dark' : 'office' }, 0.2 + i * 0.5)),
      tall = [0.15, 0.45, 0.8].map(v => casement(2.18, fine, { bars: [1, 3], transom: 0.7 }, v))
    let nth = 0
    for (let i = 0; i < plan.length; i++) {
      const a = plan[i],
        b = plan[(i + 1) % plan.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        inBay = i === 2,
        lower: Opening[] = [],
        upper: Opening[] = [],
        count = Math.round(l / 3),
        // The front is measured: three axes in the bay, three on either side of it. For the other sides there is no photo.
        at =
          i === 0
            ? [-11.51, -8.9, -6.27].map(x => x + AXIS - a[0])
            : i === 4
              ? [6.27, 8.9, 11.51].map(x => x + AXIS - a[0])
              : inBay
                ? [-3.02, 0, 3.02].map(x => x + BAY)
                : Array.from({ length: count }, (_, j) => ((j + 0.5) * l) / count)
      at.forEach((u, j) => {
        if (!inBay) lower.push({ u, v: 0.83, part: low[nth % 2], ring: holeOf(1, 1.02) })
        if (!(inBay && j === 1)) upper.push({ u, v: 3.28, part: tall[nth % 3], ring: holeOf(1, 2.18) })
        upper.push({ u, v: 7.92, part: tall[(nth + 1) % 3], ring: holeOf(1, 2.18) })
        nth++
      })
      const f = wall(out, a, b, -1.3, PLINTH, BASE, lower, fine)
      wall(out, a, b, PLINTH, inBay ? 11.84 : 11.6, WALL, upper, fine)
      if (fine && l > 4)
        for (let u = 0.2; u < l - 1.2; u += r.range(1.5, 4.5))
          out.stain('damp', f, u, -0.3, Math.min(l, u + r.range(1, 2.6)), r.range(0.35, 0.8), r.range(0.25, 0.6), 0.006)
    }
    // the sides of the bay between the wing's eaves and its own
    for (const [x, g] of [
      [b0, -1],
      [b1, 1],
    ])
      seen(
        m,
        [
          [x, 0.4, 11.5],
          [x, -OUT, 11.5],
          [x, -OUT, 11.84],
          [x, 0.4, 11.84],
        ],
        [g, 0, 0],
        WALL,
      )
    // A second skin inside keeps the sun out of the fronts in the shade.
    if (fine) lining(m, plan, -1.2, 11.9)
    // ---- string course and eaves, painted the colour of wine
    m.wear = 0.6
    sweep(
      m,
      plan,
      fine
        ? [
            [0, 0],
            [0.05, 0.01],
            [0.06, 0.06],
            [0.1, 0.12],
            [0.1, 0.16],
            [0.135, 0.17],
            [0.135, 0.215],
            [0, 0.24],
          ]
        : [
            [0, 0],
            [0.13, 0.12],
            [0.13, 0.22],
            [0, 0.24],
          ],
      6.72,
      WINE,
      true,
    )
    const eaves: V2[] = fine
        ? [
            [0, 0],
            [0.05, 0],
            [0.06, 0.04],
            [0.13, 0.08],
            [0.16, 0.14],
            [0.21, 0.155],
            [0.21, 0.21],
            [0.19, 0.22],
            [0.19, 0.42],
          ]
        : [
            [0, 0],
            [0.21, 0.14],
            [0.21, 0.42],
          ],
      pipe: V2[] = fine
        ? [
            [0.2, 0.05],
            ...Array.from({ length: 6 }, (_, i): V2 => [0.3 - 0.085 * Math.cos((Math.PI * i) / 5), -0.085 * Math.sin((Math.PI * i) / 5)]),
            [0.375, 0.01],
            [0.3, 0.01],
          ]
        : [
            [0.2, -0.06],
            [0.38, -0.06],
            [0.38, 0.02],
          ]
    // they stop where the bay begins, which has a cornice of its own
    const line: V2[] = [
      [b1, 0],
      [X, 0],
      [X, DEEP],
      [-X, DEEP],
      [-X, 0],
      [b0, 0],
    ]
    sweep(m, line, eaves, 11.42, WINE)
    sweep(m, line, pipe, 11.76, GUTTER)
    // ---- roof: a hip on all four sides
    const e = 0.32,
      c: V3[] = [
        [-X - e, -e, EAVES],
        [X + e, -e, EAVES],
        [X + e, DEEP + e, EAVES],
        [-X - e, DEEP + e, EAVES],
      ],
      left: V3 = [-8.98, 7.12, RIDGE],
      right: V3 = [8.71, 7.12, RIDGE]
    m.wear = 0.7
    const kz = steep(KICK),
      k: V3[] = [
        [-X + 1.2, KICK, kz],
        [X - 1.27, KICK, kz],
        [X - 1.27, DEEP - KICK, kz],
        [-X + 1.2, DEEP - KICK, kz],
      ]
    m.paint(ROOF)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      m.face([c[i], c[j], k[j], k[i]])
      m.face(i % 2 ? [k[i], k[j], i === 1 ? right : left] : i ? [k[i], k[j], left, right] : [k[i], k[j], right, left])
    }
    // ---- the pediment: white mouldings over a wine-coloured band, with a roof of its own that runs back into the main one
    const half = 5.36,
      [foot, tip] = [12.0, 13.92],
      g0 = -OUT - 0.42,
      back = (z: number) => (z > steep(KICK) ? 7.12 - (RIDGE - z) / 1.184 : ((z - EAVES) / (steep(KICK) - EAVES)) * (KICK + 0.32) - 0.32),
      apex: V3 = [AXIS, g0, tip + 0.1]
    m.wear = 0.4
    m.face(
      [
        FB.at(b0, 11.84, 0.001),
        FB.at(b1, 11.84, 0.001),
        FB.at(b1, foot + 0.1, 0.001),
        FB.at(AXIS, tip - 0.1, 0.001),
        FB.at(b0, foot + 0.1, 0.001),
      ],
      WALL,
    )
    const cornice = [
      [b0, 0.35],
      [b0, -OUT],
      [b1, -OUT],
      [b1, 0.35],
    ] as V2[]
    m.wear = 0.6
    sweep(
      m,
      cornice,
      fine
        ? [
            [0, 0],
            [0.05, 0],
            [0.06, 0.05],
            [0.13, 0.1],
            [0.15, 0.15],
            [0.2, 0.16],
            [0.2, 0.2],
          ]
        : [
            [0, 0],
            [0.2, 0.15],
            [0.2, 0.2],
          ],
      11.8,
      WINE,
    )
    sweep(
      m,
      cornice,
      fine
        ? [
            [0.2, 0],
            [0.3, 0.005],
            [0.31, 0.06],
            [0.36, 0.08],
            [0.37, 0.13],
            [0.42, 0.15],
            [0.42, 0.2],
            [0, 0.23],
          ]
        : [
            [0.2, 0],
            [0.42, 0.14],
            [0.42, 0.2],
            [0, 0.23],
          ],
      foot,
      PALE,
    )
    const rake: V2[] = [
      [AXIS - half, foot + 0.2],
      [AXIS, tip],
      [AXIS + half, foot + 0.2],
    ]
    mould(
      m,
      FB,
      rake,
      fine
        ? [
            [0, -0.5],
            [0.06, -0.5],
            [0.07, -0.44],
            [0.14, -0.38],
            [0.16, -0.33],
            [0.2, -0.31],
          ]
        : [
            [0, -0.5],
            [0.18, -0.36],
          ],
      WINE,
    )
    mould(
      m,
      FB,
      rake,
      fine
        ? [
            [0.2, -0.31],
            [0.28, -0.3],
            [0.29, -0.22],
            [0.35, -0.18],
            [0.37, -0.08],
            [0.42, -0.06],
            [0.42, 0.03],
          ]
        : [
            [0.2, -0.31],
            [0.42, -0.1],
            [0.42, 0.03],
          ],
      PALE,
    )
    // copper along the upper edge, tiles behind it
    mould(
      m,
      FB,
      rake,
      [
        [0.42, 0.03],
        [0.445, 0.03],
        [0.445, 0.075],
        [0.3, 0.09],
      ],
      COPPER,
    )
    for (const g of [-1, 1]) {
      const low3: V3 = [AXIS + g * (half + 0.06), g0, foot + 0.265]
      seen(m, [low3, apex, [AXIS, back(tip + 0.1) + 0.05, tip + 0.1], [low3[0], back(low3[2]) + 0.05, low3[2]]], [g, 0, 2], ROOF)
      // the ends of the mouldings
      seen(
        m,
        [
          FB.at(low3[0], foot + 0.02, 0.4),
          FB.at(low3[0], foot + 0.265, 0.42),
          FB.at(low3[0], foot + 0.265, -0.7),
          FB.at(low3[0], foot + 0.02, -0.7),
        ],
        [g, 0, 0],
        PALE,
      )
    }
    // ---- the half-round windows in the roof
    const hood = new Part()
    {
      const h = hood.m,
        n = fine ? 12 : 6,
        ring = (q: number, y: number): V3[] =>
          Array.from({ length: n + 1 }, (_, i) => [q * Math.cos((Math.PI * i) / n), y, q * Math.sin((Math.PI * i) / n)])
      const strip = (a: V3[], b: V3[], p: Paint, up: boolean) => {
        for (let i = 0; i < n; i++)
          seen(h, [a[i], a[i + 1], b[i + 1], b[i]], up ? [a[i][0] + a[i + 1][0], 0, a[i][2] + a[i + 1][2]] : [0, -1, 0], p)
      }
      strip(ring(0.62, 0), ring(0.5, 0), COPPER, false)
      strip(ring(0.62, 0), ring(0.62, 0.9), COPPER, true)
      strip(ring(0.5, 0.03), ring(0.39, 0.03), WINDOW, false)
      h.face(ring(0.39, 0.05), { mat: 'paint', tint: '#39434a' })
      if (fine) {
        for (const a of [60, 90, 120]) {
          const [x, z] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]
          tube(
            h,
            [
              [x * 0.14, 0.035, z * 0.14],
              [x * 0.4, 0.035, z * 0.4],
            ],
            0.012,
            4,
            WINDOW,
          )
        }
        tube(h, ring(0.14, 0.035), 0.012, 4)
      }
      box(h, [0, 0.0, -0.06], 1.36, 0.16, 0.075, 0, COPPER, true)
    }
    for (const x of [-6.35, 0, 6.2]) out.put(hood, [x, 3.75, roofAt(3.75) + 0.05])
    // ---- the eight roof windows that the aerial picture shows above the eaves
    if (fine) {
      const tilt = Math.atan2(steep(KICK) - EAVES, KICK + 0.32),
        slope = new Face([0, 0, 0], [0, -Math.sin(tilt), Math.cos(tilt)]),
        light = new Part()
      slope.block(light.m, -0.5, 0, 0.5, 1.15, -0.04, 0.1, { mat: 'paint', tint: '#5b6264' })
      slope.block(light.m, -0.66, -0.22, 0.66, 0, -0.04, 0.05, { mat: 'concrete', tint: '#6f7678' })
      light.panes.add(slope, -0.43, 0.07, 0.43, 1.08, 0.105, { ...PANE, frame: '#565c5e', fw: 0.05, room: 'office' }, 0.4)
      for (let i = 0; i < 8; i++) out.put(light, [-9.04 + i * 2.48, 0.72, roofAt(0.72)])
      // ridge and hips
      const tiles = (a: V3, b: V3) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
          n = Math.round(l / 0.4)
        tube(
          m,
          Array.from({ length: n * 2 }, (_, i): V3 => {
            const t = Math.min(1, (Math.floor(i / 2) + (i % 2 ? 0.97 : 0)) / n)
            return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
          }),
          i => (i % 2 ? 0.095 : 0.125),
          6,
          { mat: 'plaster', tint: '#a55736' },
        )
      }
      tiles(left, right)
      for (let i = 0; i < 4; i++) {
        tiles(c[i], k[i])
        tiles(k[i], i === 1 || i === 2 ? right : left)
      }
    }

    // ---- the door with its frame of sandstone
    m.wear = 0.9
    const D = 0.77,
      door = new Face([AXIS, -OUT, 0], [0, -1, 0])
    if (fine) {
      const top = 5.42
      for (const g of [-1, 1]) {
        let v = LANDING
        for (const h of [0.62, 0.44, 0.7, 0.52, 0.72]) {
          door.block(m, Math.min(g * D, g * 1.05), v, Math.max(g * D, g * 1.05), v + h - 0.004, 0, 0.09, {
            mat: 'stone',
            tint: r.pick(['#b8a07c', '#b29a76', '#bea885']),
            uv: 0.8,
          })
          v += h
        }
      }
      door.block(m, -1.05, top, 1.05, 5.9, 0, 0.09, SAND)
      door.block(m, -1.09, 5.72, 1.09, 5.76, 0.09, 0.105)
      sweep(
        m,
        [
          [AXIS - 1.05, -OUT],
          [AXIS - 1.05, -OUT - 0.09],
          [AXIS + 1.05, -OUT - 0.09],
          [AXIS + 1.05, -OUT],
        ],
        [
          [0, 0],
          [0.03, 0.02],
          [0.05, 0.08],
          [0.11, 0.11],
          [0.13, 0.13],
          [0.13, 0.2],
          [0, 0.24],
        ],
        5.9,
        SAND,
      )
      // leaves with tall panes behind iron bars; above the transom a fanlight with a diamond grille
      door.block(m, -D, LANDING, D, top, 0, 0.012, { mat: 'wood', tint: '#4a2c22' })
      for (const g of [-1, 1]) {
        const [a, b] = [Math.min(g * 0.02, g * (D - 0.03)), Math.max(g * 0.02, g * (D - 0.03))]
        for (const [u0, v0, u1, v1] of [
          [a, LANDING + 0.02, b, 2.84],
          [a, 4.34, b, 4.44],
          [a, 2.84, a + 0.11, 4.34],
          [b - 0.11, 2.84, b, 4.34],
        ])
          door.block(m, u0, v0, u1, v1, 0.012, 0.055, OAK)
        door.block(m, a + 0.12, LANDING + 0.1, b - 0.12, 2.76, 0.055, 0.068, OAK)
        out.panes.add(door, a + 0.11, 2.84, b - 0.11, 4.34, 0.016, PANE, 0.5)
        for (let i = 0; i < 6; i++) {
          const u = a + 0.15 + (i * (b - a - 0.3)) / 5
          door.block(m, u - 0.008, 2.84, u + 0.008, 4.34, 0.03, 0.046, BLACK)
        }
        door.block(m, g * 0.09 - 0.02, 3.35, g * 0.09 + 0.02, 3.6, 0.055, 0.1, { mat: 'metal', tint: '#7d6a4a' })
      }
      door.block(m, -D, 4.46, D, 4.6, 0.012, 0.075, OAK)
      out.panes.add(door, -D + 0.04, 4.6, D - 0.04, top - 0.03, 0.016, PANE, 0.7)
      const [x0, x1, z0, z1] = [-D + 0.06, D - 0.06, 4.62, top - 0.05],
        h = z1 - z0
      for (let s = x0 - h * 0.6; s < x1; s += 0.17)
        for (const g of [0, 1]) {
          const at = (t: number): [number, number] => [s + t * h * 0.6, z0 + (g ? 1 - t : t) * h],
            from = Math.max(0, (x0 - s) / (h * 0.6)),
            to = Math.min(1, (x1 - s) / (h * 0.6))
          if (to - from > 0.05) tube(m, [door.at(...at(from), 0.035), door.at(...at(to), 0.035)], 0.007, 3, BLACK)
        }
      // the house number stands on the wall itself; the two plates left of the door stay empty
      out.signs.push({ text: '19', at: [1.07, -OUT - 0.02, 4.21], bearing: 180, w: 0.3, h: 0.24, kind: 'letters' })
      FB.block(m, -2.14, 3.95, -1.79, 4.27, 0, 0.02, BLACK)
      FB.block(m, -2.14, 3.6, -1.79, 3.71, 0, 0.02, BLACK)
      const lamp = lantern()
      for (const x of [-1.66, 1.68]) out.put(lamp, [AXIS + x, -OUT, 4.44])
      // small openings for air under the pediment and in the right wing
      for (const x of [-3.02, 0, 3.02])
        for (const g of [-0.26, 0.26]) {
          FB.panel(m, AXIS + x + g - 0.115, 11.52, AXIS + x + g + 0.115, 11.8, 0.004, HOLE)
          FB.panel(m, AXIS + x + g - 0.115, 11.74, AXIS + x + g + 0.115, 11.8, 0.006, { mat: 'plaster', tint: '#3d3424' })
        }
      for (const z of [10.72, 7.72, 7.06])
        for (const u of [-0.07, 0.07])
          for (const v of [-0.07, 0.07])
            F0.panel(m, 7.42 + u - 0.05, z + v - 0.05, 7.42 + u + 0.05, z + v + 0.05, 0.004, { mat: 'plaster', tint: '#cdb98f' })
      // conductor in the corners of the bay, rain pipes at the ends
      for (const x of [b0 - 0.03, b1 + 0.03])
        tube(
          m,
          [
            [x, -0.03, -0.3],
            [x, -0.03, 11.4],
          ],
          0.007,
          4,
          IRON,
        )
      for (const g of [-1, 1])
        tube(
          m,
          [
            [g * (X - 0.25), -0.3, 11.7],
            [g * (X - 0.25), -0.26, 11.45],
            [g * (X - 0.25), -0.09, 11.1],
            [g * (X - 0.25), -0.09, -0.4],
          ],
          0.05,
          8,
          GUTTER,
        )
    } else {
      door.panel(m, -1.05, LANDING, 1.05, 5.9, 0.04, SAND)
      door.block(m, -1.18, 5.9, 1.18, 6.12, 0, 0.2, SAND)
      door.panel(m, -D, LANDING, D, 5.42, 0.07, OAK)
    }

    // ---- the landing and the twin stairs: down along the wall first, then towards the forecourt
    const l0 = 1.42,
      treads = 6,
      run = 0.307,
      rise = (LANDING - PLATFORM) / (treads + 1),
      x1 = l0 + treads * run,
      wide = 1.76,
      frontTreads = 8,
      frontRun = 0.3,
      ground = -1
    const step = (p: () => Paint, a: number, b: number, y0: number, y1: number, z: number) => {
      // each step is a slab that stands out a little over the one below
      box(m, [(a + b) / 2, (y0 + y1) / 2, z - 0.085], b - a, y1 - y0, 0.085, 0, p(), true)
      box(out.hit, [(a + b) / 2, (y0 + y1) / 2, ground], b - a, y1 - y0, z - ground)
    }
    const worn = (): Paint => ({ mat: 'concrete', tint: r.pick(['#8a7a60', '#7d6f58', '#94846a', '#6f6350']), k: r.range(0.9, 1.08) })
    m.wear = 1.5
    if (fine) {
      box(m, [AXIS, -(OUT + BLOCK) / 2, ground], l0 * 2, BLOCK - OUT, LANDING - 0.09 - ground, 0, BASE_NEW)
      for (const [a, b] of [
        [-l0 - 0.03, 0],
        [0, l0 + 0.03],
      ])
        step(worn, AXIS + a, AXIS + b, -BLOCK - 0.05, -OUT, LANDING)
      for (const g of [-1, 1]) {
        const X0 = (x: number) => AXIS + g * x,
          pair = (a: number, b: number): [number, number] => [Math.min(X0(a), X0(b)), Math.max(X0(a), X0(b))]
        for (let i = 0; i < treads; i++) {
          const z = LANDING - rise * (i + 1),
            [a, b] = pair(l0 + i * run, l0 + (i + 1) * run)
          m.wear = 0.6
          box(m, [(a + b) / 2, -(OUT + BLOCK) / 2, ground], run, BLOCK - OUT, z - 0.08 - ground, 0, BASE_NEW)
          m.wear = 1.5
          const [c0, c1] = pair(l0 + i * run - 0.01, l0 + (i + 1) * run + 0.04)
          step(worn, c0, c1, -BLOCK - 0.05, -OUT, z)
        }
        const [p0, p1] = pair(x1, x1 + wide),
          mid = (p0 + p1) / 2
        m.wear = 0.6
        box(m, [mid, -BLOCK / 2, ground], wide - 0.06, BLOCK, PLATFORM - 0.08 - ground, 0, BASE)
        m.wear = 1.5
        step(worn, p0, p1, -BLOCK - 0.04, 0, PLATFORM)
        for (let i = 0; i < frontTreads; i++) {
          const z = PLATFORM - rise * (i + 1),
            y = -BLOCK - i * frontRun
          box(m, [mid, y - frontRun / 2, ground], wide - 0.05, frontRun, z - 0.08 - ground, 0, { mat: 'concrete', tint: '#4f4636' })
          step(worn, p0 + r.range(-0.015, 0.015), p1 + r.range(-0.015, 0.015), y - frontRun - 0.04, y, z)
        }
      }
      // ---- slender rails: a flat bar on top, thin uprights that hang from the edge of the steps
      m.wear = 0.5
      const post = (p: V3, h: number, w = 0.007) => box(m, [p[0], p[1], p[2]], w * 2, w * 2, h, 0, IRON)
      const rail = (path: V3[], feet: (i: number, t: number) => number, ends = true) => {
        tube(m, path, 0.017, 6, IRON, true)
        for (let i = 0; i + 1 < path.length; i++) {
          const [a, b] = [path[i], path[i + 1]],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            n = Math.max(1, Math.round(l / 0.145))
          for (let j = i ? 1 : 0; j <= n; j++) {
            const t = j / n,
              z = a[2] + (b[2] - a[2]) * t,
              strong = j === 0 || j === n,
              f = feet(i, t)
            if (ends || !strong) post([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, f], z - f, strong ? 0.013 : 0.007)
          }
        }
      }
      const H = 0.9,
        y0 = -BLOCK - 0.07,
        yEnd = -BLOCK - frontTreads * frontRun,
        zEnd = PLATFORM - rise * frontTreads
      const outer = (g: number): V3[] => [
        [AXIS + g * (l0 + 0.02), y0, LANDING + H],
        [AXIS + g * (x1 + 0.02), y0, PLATFORM + H],
        [AXIS + g * (x1 + 0.02), yEnd, zEnd + H],
      ]
      const L = outer(-1),
        Rr = outer(1)
      rail(
        [L[2], L[1], L[0], Rr[0], Rr[1], Rr[2]],
        (i, t) =>
          (i === 0
            ? zEnd + (PLATFORM - zEnd) * t
            : i === 1
              ? PLATFORM + (LANDING - PLATFORM) * t
              : i === 2
                ? LANDING
                : i === 3
                  ? LANDING + (PLATFORM - LANDING) * t
                  : PLATFORM + (zEnd - PLATFORM) * t) - 0.1,
      )
      for (const g of [-1, 1]) {
        const x = AXIS + g * (x1 + wide - 0.03)
        rail(
          [
            [x, -0.1, PLATFORM + H],
            [x, y0, PLATFORM + H],
            [x, yEnd, zEnd + H],
          ],
          (i, t) => (i ? PLATFORM + (zEnd - PLATFORM) * t : PLATFORM) - 0.06,
        )
        // hand rail on the wall beside the upper flight
        tube(
          m,
          [
            [AXIS + g * (l0 + 0.1), -OUT - 0.07, LANDING + H],
            [AXIS + g * (x1 - 0.05), -OUT - 0.07, PLATFORM + H + 0.05],
            [AXIS + g * (x1 + 0.35), -OUT - 0.07, PLATFORM + H],
          ],
          0.016,
          5,
          IRON,
          true,
        )
      }
      // ---- the cellar door under the landing
      const cellar = new Face([AXIS + 0.05, -BLOCK, 0], [0, -1, 0])
      m.wear = 0.6
      const door2 = new Part()
      band(door2.m, F0, 1.56, 2.44, 0.15, 0.26, 0.014, RIM, 0)
      door2.m.face(
        holeOf(1.56, 2.44, 0.15)(F0, 0, 0).map((p): V3 => [p[0], p[1] - 0.005, p[2]]),
        OAK,
      )
      door2.panes.add(F0, -0.68, 1.32, -0.06, 2.17, 0.008, { ...PANE, bars: [2, 3] }, 0.3)
      door2.panes.add(F0, 0.06, 1.32, 0.68, 2.17, 0.008, { ...PANE, bars: [2, 3] }, 0.6)
      door2.panes.add(F0, -0.68, 0.72, -0.06, 1.25, 0.008, { ...PANE, bars: [2, 2] }, 0.3)
      door2.panes.add(F0, 0.06, 0.72, 0.68, 1.25, 0.008, { ...PANE, bars: [2, 2] }, 0.6)
      F0.block(door2.m, -0.015, 0, 0.015, 2.2, 0.005, 0.02, { mat: 'wood', tint: '#3f261d' })
      out.on(cellar, door2, 0, -0.69)
      // intercom, letter box, and the red lamp of the alarm
      cellar.block(m, -1.03, 0.98, -0.97, 1.12, 0, 0.02, { mat: 'metal', tint: '#8d9092' })
      cellar.block(m, -1.14, 0.62, -0.86, 0.82, 0, 0.012, { mat: 'metal', tint: '#77797a' })
      cellar.block(m, -1.03, 2.12, -0.95, 2.24, 0, 0.07, { mat: 'lacquer', tint: '#b5342a' })
      out.stain('damp', cellar, -1.4, -0.45, -0.85, 0.35, 0.5, 0.006)
      out.stain('damp', cellar, 0.9, -0.45, 1.3, 0.25, 0.5, 0.006)
      for (const g of [-1, 1]) out.stain('ledge', cellar, g > 0 ? 0.1 : -1.42, 1.98, g > 0 ? 1.35 : -0.1, 2.33, 0.4, 0.007)
    } else {
      box(m, [AXIS, -(OUT + BLOCK) / 2, ground], l0 * 2, BLOCK - OUT, LANDING - ground, 0, BASE_NEW)
      for (const g of [-1, 1]) {
        const y = -(OUT + BLOCK) / 2
        for (const i of [1, 3, 5])
          box(m, [AXIS + g * (l0 + i * run), y, ground], run * 2, BLOCK - OUT, LANDING - rise * (i + 1) - ground, 0, BASE_NEW)
        box(m, [AXIS + g * (x1 + wide / 2), -BLOCK / 2, ground], wide, BLOCK, PLATFORM - ground, 0, BASE)
        for (let i = 0; i < frontTreads; i += 2)
          box(
            m,
            [AXIS + g * (x1 + wide / 2), -BLOCK - (i + 1) * frontRun, ground],
            wide,
            frontRun * 2,
            PLATFORM - rise * (i + 1.5) - ground,
            0,
            { mat: 'concrete', tint: '#7d6f58' },
          )
      }
      new Face([AXIS + 0.05, -BLOCK, 0], [0, -1, 0]).panel(m, -1.04, -0.5, 1.04, 2, 0.03, RIM)
      new Face([AXIS + 0.05, -BLOCK, 0], [0, -1, 0]).panel(m, -0.78, -0.5, 0.78, 1.75, 0.06, OAK)
    }
    return out
  },
})
