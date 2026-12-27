// Am Kanonengraben 9: a club house of the 1950s in dark clinker, with a stone portal under a thin balcony.
// Seen from the street: x runs to the right (west) from the corner at the lane, y into the house. z = 0 is 57.80 m a.s.l.
// Outline, ridge and roof slopes come from the official survey, except on the lane side: the survey has a gabled wing there,
// street photos and the aerial picture show a low annex with a terrace on top. The street front was measured in four street
// photos whose cameras were solved together (0.7 pixels of error between them). West and south side: windows are guessed.
import { front, holeOf, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const CLINKER: Paint = { mat: 'brick', tint: '#6b4540' },
  ANNEX: Paint = { mat: 'brick', tint: '#7b5148' },
  BELT: Paint = { mat: 'stone', tint: '#8b827b' },
  PORTAL: Paint = { mat: 'stone', tint: '#6f675e' },
  STEP: Paint = { mat: 'stone', tint: '#8f8b84' },
  PLINTH: Paint = { mat: 'plaster', tint: '#8d8983' },
  SOFFIT: Paint = { mat: 'plaster', tint: '#cfc9ba' },
  WHITE: Paint = { mat: 'paint', tint: '#eef0f0' },
  TILE: Paint = { mat: 'roof-tile', tint: '#64443a' },
  RED: Paint = { mat: 'roof-tile', tint: '#7a4334' },
  DARK: Paint = { mat: 'metal', tint: '#35363a' },
  ZINC: Paint = { mat: 'metal', tint: '#a3a7a8' },
  SLAB: Paint = { mat: 'plaster', tint: '#b9b4a8' }
const LOOK: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 2,
  transom: 0,
  bars: [1, 1],
  frame: '#eef0f0',
  fw: 0.07,
  deep: 0,
  arch: 0,
  room: 'office',
}
/** Wall top under the eaves, outer edge of the eaves, how far they stand out, ridge. */
const TOP = 9.57,
  EAVE = 9.86,
  OUT = 0.7,
  RIDGE = 14.33,
  RY = 6.3,
  RX: V2 = [5.63, 26.74],
  HOUSE: V2[] = [
    [0, 0],
    [32, 0],
    [32.27, 13.15],
    [9.77, 13.2],
    [-0.35, 12.65],
  ],
  LAND = 1.22

/** Window in a white reveal with a white sill. */
function win(w: number, h: number, fine: boolean, seed: number, look: Partial<WindowLook> = {}): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    a = w / 2,
    k = -0.17,
    g = new Face([-a, 0, 0], [0, -1, 0]),
    s = (seed * 0.137 + 0.1) % 1
  if (!fine) {
    p.panes.add(g, 0, 0, w, h, 0.03, { ...LOOK, ...look }, s)
    return p
  }
  m.paint(WHITE)
  m.face([f.at(-a, 0, 0), f.at(-a, 0, k), f.at(-a, h, k), f.at(-a, h, 0)])
  m.face([f.at(a, 0, 0), f.at(a, h, 0), f.at(a, h, k), f.at(a, 0, k)])
  m.face([f.at(-a, h, 0), f.at(-a, h, k), f.at(a, h, k), f.at(a, h, 0)])
  f.block(m, -a, -0.05, a, 0.03, k, 0.05, WHITE)
  p.panes.add(g, 0, 0.03, w, h, k, { ...LOOK, ...look }, s)
  return p
}
const set = (u: number, v: number, w: number, h: number, fine: boolean, seed = u, look?: Partial<WindowLook>): Opening => ({
  u,
  v,
  part: win(w, h, fine, seed, look),
  ring: holeOf(w, h),
})

/** Flat-roofed dormer on a slope: the slope rises along +y from z = 0 at y = 0 with `tan`; the front stands at y = 0. */
function flat(w: number, h: number, tan: number, n: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    a = w / 2,
    back = h / tan,
    f = new Face([-a, 0, 0], [0, -1, 0])
  m.face([f.at(0, -0.3), f.at(w, -0.3), f.at(w, h), f.at(0, h)], DARK)
  p.panes.add(f, 0.16, 0.22, w - 0.16, h - 0.14, 0.03, { ...LOOK, sashes: n, bars: [1, 2], fw: 0.08 }, 0.3)
  m.face(
    [
      [a, 0, 0],
      [a, back, h],
      [a, 0, h],
    ],
    DARK,
  )
  m.face(
    [
      [-a, 0, 0],
      [-a, 0, h],
      [-a, back, h],
    ],
    DARK,
  )
  const e = 0.14,
    t = 0.12
  m.face(
    [
      [-a - e, -e, h + t],
      [a + e, -e, h + t],
      [a + e, back + 0.2, h + t],
      [-a - e, back + 0.2, h + t],
    ],
    ZINC,
  )
  m.face(
    [
      [-a - e, -e, h],
      [a + e, -e, h],
      [a + e, -e, h + t],
      [-a - e, -e, h + t],
    ],
    ZINC,
  )
  if (fine) {
    m.face(
      [
        [a + e, -e, h],
        [a + e, back, h],
        [a + e, back, h + t],
        [a + e, -e, h + t],
      ],
      ZINC,
    )
    m.face(
      [
        [-a - e, back, h],
        [-a - e, -e, h],
        [-a - e, -e, h + t],
        [-a - e, back, h + t],
      ],
      ZINC,
    )
    m.face(
      [
        [-a - e, back, h],
        [a + e, back, h],
        [a + e, -e, h],
        [-a - e, -e, h],
      ],
      DARK,
    )
  }
  return p
}
/** Dormer under a barrel roof, on the same kind of slope. */
function barrel(w: number, h: number, tan: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    a = w / 2,
    n = fine ? 12 : 5,
    f = new Face([-a, 0, 0], [0, -1, 0]),
    rise = a * 0.8,
    arc = (r: number, lift: number): V2[] =>
      Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * Math.PI) * r, h + lift + (Math.sin((i / n) * Math.PI) * rise * r) / a])
  m.face([[-a, 0, -0.3], [a, 0, -0.3], ...arc(a, 0).map(([x, z]) => [x, 0, z] as V3)], DARK)
  p.panes.add(f, 0.16, 0.2, w - 0.16, h + 0.1, 0.03, { ...LOOK, sashes: 2, bars: [1, 2], fw: 0.08 }, 0.6)
  m.face(
    [
      [a, 0, 0],
      [a, h / tan, h],
      [a, 0, h],
    ],
    DARK,
  )
  m.face(
    [
      [-a, 0, 0],
      [-a, 0, h],
      [-a, h / tan, h],
    ],
    DARK,
  )
  const q = arc(a + 0.1, 0.05)
  for (let i = 0; i < n; i++) {
    const [b, c] = [q[i], q[i + 1]]
    m.face(
      [
        [b[0], -0.12, b[1]],
        [b[0], b[1] / tan + 0.15, b[1]],
        [c[0], c[1] / tan + 0.15, c[1]],
        [c[0], -0.12, c[1]],
      ],
      ZINC,
    )
  }
  return p
}

function roof(out: Part, fine: boolean) {
  const m = out.m,
    o = OUT,
    e: V3[] = [
      [-o, -o, EAVE],
      [32 + o, -o, EAVE],
      [32.27 + o, 13.15 + o, EAVE],
      [9.77, 13.2 + o, EAVE],
      [-0.35 - o, 12.65 + o, EAVE],
    ],
    r0: V3 = [RX[0], RY, RIDGE],
    r1: V3 = [RX[1], RY, RIDGE]
  m.face([e[0], e[1], r1, r0], TILE)
  m.face([e[1], e[2], r1], TILE)
  m.face([e[2], e[3], r1], TILE)
  m.face([e[3], r0, r1], TILE)
  m.face([e[3], e[4], r0], TILE)
  m.face([e[4], e[0], r0], TILE)
  if (fine) {
    for (const [a, b] of [
      [r0, r1],
      [e[0], r0],
      [e[4], r0],
      [e[1], r1],
      [e[2], r1],
    ] as const)
      tube(m, [a, b], 0.09, 6, TILE)
  }
  // wide pale eaves: flat soffit, a thin white edge and the gutter
  sweep(
    m,
    HOUSE,
    fine
      ? [
          [0, 0],
          [o - 0.05, 0.03],
          [o - 0.05, 0.2],
          [o + 0.02, 0.2],
          [o + 0.06, 0.32],
          [o - 0.02, 0.32],
        ]
      : [
          [0, 0],
          [o, 0.05],
          [o, 0.3],
        ],
    TOP,
    SOFFIT,
    true,
  )

  // flat dormers to the street and on both hips, one flat and two under barrel roofs to the yard
  const north = (EAVE - RIDGE) / -(RY + o),
    y = (z: number) => (z - EAVE) / north - o
  out.put(flat(1.7, 1.75, north, 2, fine), [8.03, y(10.45), 10.45])
  const east = (RIDGE - EAVE) / (RX[0] + o)
  out.put(flat(2.6, 1.75, east, 3, fine), [(10.45 - EAVE) / east - o, 6.3, 10.45], -Math.PI / 2)
  const west = (RIDGE - EAVE) / (32.27 + o - RX[1])
  out.put(flat(1.9, 1.7, west, 2, fine), [32.27 + o - (11.9 - EAVE) / west, 6.7, 11.9], Math.PI / 2)
  const south = (RIDGE - EAVE) / (13.2 + o - RY),
    Y = (z: number) => 13.2 + o - (z - EAVE) / south
  out.put(flat(1.9, 1.3, south, 2, fine), [20.2, Y(12.4), 12.4], Math.PI)
  for (const x of [12.33, 5.18]) out.put(barrel(1.9, 0.95, south, fine), [x, Y(10.6) - (x < 9 ? 0.25 : 0), 10.6], Math.PI)
  if (!fine) return
  // skylights and the flue on the ridge
  for (const [x, py, w, h, s] of [
    [10.97, 1.63, 1, 1.1, 0],
    [12.88, 2.22, 0.55, 0.9, 0],
    [4.49, 1.94, 0.9, 1, 0],
    [9.9, 11.36, 1, 1, 1],
  ] as const) {
    const t = s ? south : north,
      z = s ? RIDGE - (py - RY) * south : EAVE + (py + o) * north,
      dy = h / 2 / Math.hypot(1, t),
      g = s ? -1 : 1,
      q = (dx: number, k: number, l: number): V3 => [x + g * dx, py + g * k * dy, z + k * dy * t + l]
    m.face([q(-w / 2, -1, 0.1), q(w / 2, -1, 0.1), q(w / 2, 1, 0.1), q(-w / 2, 1, 0.1)], { mat: 'metal', tint: '#6f7f8b' })
    m.face([q(-w / 2, -1, -0.05), q(w / 2, -1, -0.05), q(w / 2, -1, 0.1), q(-w / 2, -1, 0.1)], DARK)
    m.face([q(w / 2, -1, -0.05), q(w / 2, 1, -0.05), q(w / 2, 1, 0.1), q(w / 2, -1, 0.1)], DARK)
    m.face([q(-w / 2, 1, -0.05), q(-w / 2, -1, -0.05), q(-w / 2, -1, 0.1), q(-w / 2, 1, 0.1)], DARK)
  }
  box(m, [7.41, 6.5, 13.6], 1.5, 0.65, 1.5, 0, CLINKER)
  box(m, [7.41, 6.5, 15.1], 1.62, 0.77, 0.1, 0, BELT, true)
}

/** Balcony on two slender posts, portal, lamps, stairs and handrails. */
function entrance(out: Part, fine: boolean) {
  const m = out.m,
    [x0, x1] = [3.3, 11.05]
  box(m, [(x0 + x1) / 2, -0.8, 5.12], x1 - x0, 1.6, 0.14, 0, SLAB, true)
  sweep(
    m,
    [
      [x0, 0],
      [x0, -1.6],
      [x1, -1.6],
      [x1, 0],
    ],
    [
      [0, 0],
      [0.05, 0],
      [0.05, 0.12],
      [0, 0.12],
    ],
    5.2,
    DARK,
  )
  m.face(
    [
      [x0, -1.6, 5.3],
      [x1, -1.6, 5.3],
      [x1, 0, 5.3],
      [x0, 0, 5.3],
    ],
    STEP,
  )
  if (fine) {
    // diamond lattice of thin bars under one round rail
    const rail = new Part(),
      IRON: Paint = { mat: 'paint', tint: '#8f9292' },
      span = (a: V2, b: V2) => {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = Math.round(L / 0.235),
          at = (t: number, z: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]
        for (let i = 0; i < n; i++) {
          tube(rail.m, [at(i / n, 5.3), at((i + 1) / n, 6.15)], 0.009, 3, IRON)
          tube(rail.m, [at((i + 1) / n, 5.3), at(i / n, 6.15)], 0.009, 3, IRON)
        }
        tube(rail.m, [at(0, 6.17), at(1, 6.17)], 0.022, 6, DARK)
      }
    span([x0 + 0.06, 0], [x0 + 0.06, -1.54])
    span([x0 + 0.06, -1.54], [x1 - 0.06, -1.54])
    span([x1 - 0.06, -1.54], [x1 - 0.06, 0])
    out.put(rail, [0, 0, 0])
  }
  box(out.hit, [(x0 + x1) / 2, -0.8, 5.12], x1 - x0, 1.6, 1.05, 0, undefined, true)
  for (const x of [3.65, 9.75]) {
    lathe(
      m,
      [x, -1.3, LAND],
      [
        [0.06, 0],
        [0.06, 3.9],
      ],
      fine ? 10 : 4,
      WHITE,
    )
    box(out.hit, [x, -1.3, LAND], 0.14, 0.14, 3.9)
  }

  // portal: a stone slab standing 0.6 m out of the wall, with a deep opening
  const [p0, p1, d0, d1, dt] = [6.15, 10.15, 6.85, 9.5, 4.42],
    f = new Face([0, -0.6, 0], [0, -1, 0]),
    back = -0.42
  m.face([f.at(p0, 0.2), f.at(p1, 0.2), f.at(p1, 5.12), f.at(p0, 5.12)], PORTAL, [
    [f.at(d0, LAND), f.at(d1, LAND), f.at(d1, dt), f.at(d0, dt)],
  ])
  m.face(
    [
      [p0, 0, 0.2],
      [p0, -0.6, 0.2],
      [p0, -0.6, 5.12],
      [p0, 0, 5.12],
    ],
    PORTAL,
  )
  m.face(
    [
      [p1, -0.6, 0.2],
      [p1, 0, 0.2],
      [p1, 0, 5.12],
      [p1, -0.6, 5.12],
    ],
    PORTAL,
  )
  m.face([f.at(d0, LAND), f.at(d0, LAND, back), f.at(d0, dt, back), f.at(d0, dt)], PORTAL)
  m.face([f.at(d1, LAND), f.at(d1, dt), f.at(d1, dt, back), f.at(d1, LAND, back)], PORTAL)
  m.face([f.at(d0, dt), f.at(d0, dt, back), f.at(d1, dt, back), f.at(d1, dt)], PORTAL)
  // white panelled door leaves with a narrow light beside them
  const dl = d1 - 0.5
  m.face([f.at(d0, LAND, back), f.at(dl, LAND, back), f.at(dl, dt, back), f.at(d0, dt, back)], WHITE)
  out.panes.add(new Face([dl, -0.6, 0], [0, -1, 0]), 0, LAND, d1 - dl, dt, back, { ...LOOK, sashes: 1, fw: 0.05, room: 'dark' }, 0.4)
  if (fine) {
    const joint: Paint = { mat: 'paint', tint: '#9aa1a8' }
    for (let i = 1; i < 6; i++)
      f.block(m, d0, LAND + (i * (dt - LAND)) / 6 - 0.012, dl, LAND + (i * (dt - LAND)) / 6 + 0.012, back, back + 0.012, joint)
    for (let i = 1; i < 4; i++)
      f.block(m, d0 + (i * (dl - d0)) / 4 - 0.01, LAND, d0 + (i * (dl - d0)) / 4 + 0.01, dt, back, back + 0.01, joint)
    f.block(m, d1 - 0.09, LAND, d1, dt, back, back + 0.08, WHITE)
    for (const x of [6.5, 9.83]) {
      tube(
        m,
        [
          [x, -0.6, 3.35],
          [x, -0.86, 3.35],
        ],
        0.03,
        6,
        DARK,
      )
      lathe(
        m,
        [x, -0.88, 3.25],
        [
          [0, 0],
          [0.1, 0.02],
          [0.12, 0.1],
        ],
        12,
        DARK,
      )
      lathe(
        m,
        [x, -0.88, 3.35],
        [
          [0.12, 0],
          [0.12, 0.58],
        ],
        12,
        { mat: 'paint', tint: '#d9d4c4' },
      )
      lathe(
        m,
        [x, -0.88, 3.93],
        [
          [0.12, 0],
          [0.16, 0.02],
          [0.16, 0.06],
          [0, 0.09],
        ],
        12,
        DARK,
      )
    }
  }

  // landing and seven risers; the handrails stand beside the door
  const [s0, s1, n, deep, foot] = [2.4, 11.6, 7, 0.33, 0.06],
    rise = (LAND - foot) / n
  for (let i = 0; i < n; i++) {
    const yf = -1.35 - i * deep,
      z = LAND - i * rise
    m.face(
      [
        [s0, yf, i === n - 1 ? -0.4 : z - rise],
        [s1, yf, i === n - 1 ? -0.4 : z - rise],
        [s1, yf, z],
        [s0, yf, z],
      ],
      STEP,
    )
    const yb = i ? yf + deep : 0
    m.face(
      [
        [s0, yf, z],
        [s1, yf, z],
        [s1, yb, z],
        [s0, yb, z],
      ],
      STEP,
    )
    m.face(
      [
        [s1, yf, -0.4],
        [s1, yb, -0.4],
        [s1, yb, z],
        [s1, yf, z],
      ],
      STEP,
    )
    m.face(
      [
        [s0, yb, -0.4],
        [s0, yf, -0.4],
        [s0, yf, z],
        [s0, yb, z],
      ],
      STEP,
    )
  }
  if (fine)
    for (const x of [5.85, 10.35]) {
      const top: V3[] = [
        [x, 0, LAND + 0.9],
        [x, -1.3, LAND + 0.9],
        [x, -2.35, LAND + 0.38],
      ]
      tube(m, top, 0.022, 6, WHITE, true)
      for (const [py, z0, z1] of [
        [-0.55, LAND, LAND + 0.9],
        [-1.3, LAND, LAND + 0.9],
        [-2.33, LAND - 3 * rise, LAND + 0.39],
      ] as const)
        tube(
          m,
          [
            [x, py, z0],
            [x, py, z1],
          ],
          0.016,
          5,
          WHITE,
        )
      box(out.hit, [x, -1.15, LAND - 0.5], 0.06, 2.3, 1.4)
    }
  const end = -1.35 - n * deep,
    h = out.hit
  h.face([
    [s0, -1.35, LAND],
    [s1, -1.35, LAND],
    [s1, 0, LAND],
    [s0, 0, LAND],
  ])
  h.face([
    [s0, end, foot - 0.02],
    [s1, end, foot - 0.02],
    [s1, -1.35, LAND],
    [s0, -1.35, LAND],
  ])
  h.face([
    [s1, end, -0.4],
    [s1, 0, -0.4],
    [s1, 0, LAND],
    [s1, -1.35, LAND],
    [s1, end, foot - 0.02],
  ])
  h.face([
    [s0, 0, -0.4],
    [s0, end, -0.4],
    [s0, end, foot - 0.02],
    [s0, -1.35, LAND],
    [s0, 0, LAND],
  ])
  box(h, [(p0 + p1) / 2, -0.3, 0], p1 - p0, 0.6, 5.1)
}

/** Low annex along the lane with a terrace behind a brick parapet, where the survey has a gabled wing. */
function annex(out: Part, fine: boolean) {
  const m = out.m,
    ring: V2[] = [
      [-3.26, 0.33],
      [0, 0.33],
      [-0.35, 12.65],
      [-3.6, 12.56],
    ],
    [A, B, C, D] = ring,
    small = set(1.05, 2.95, 0.9, 1.08, fine, 3, { sashes: 1 })
  wall(out, D, A, -0.6, 6.42, ANNEX, [], fine)
  wall(out, A, B, -0.6, 6.42, ANNEX, [small], fine)
  wall(out, C, D, -0.6, 6.42, ANNEX, [], fine)
  sweep(
    m,
    [C, D, A, B],
    [
      [0, 0],
      [0.04, 0],
      [0.04, 0.27],
      [0, 0.27],
    ],
    5.2,
    BELT,
  )
  sweep(
    m,
    [C, D, A, B],
    [
      [-0.3, 0],
      [0.03, 0],
      [0.03, 0.08],
      [-0.3, 0.08],
    ],
    6.42,
    BELT,
  )
  const i: V2[] = [
    [-2.96, 0.63],
    [0, 0.63],
    [-0.35, 12.35],
    [-3.29, 12.27],
  ]
  for (const [a, b] of [
    [i[0], i[3]],
    [i[1], i[0]],
    [i[3], i[2]],
  ] as const)
    wall(out, a, b, 5.4, 6.42, ANNEX, [], false)
  m.face(
    i.map(([x, y]) => [x, y, 5.42] as V3),
    { mat: 'concrete', tint: '#b8b4aa' },
  )
  prism(out.hit, ring, -0.6, 6.5, 'plain')
}

/** One-storey wing to the south with its narrow flat dormers, and the flat-roofed shed between it and the lane. */
function yard(out: Part, fine: boolean) {
  const m = out.m,
    W: V2[] = [
      [1.35, 12.7],
      [9.77, 13.2],
      [9.58, 24.08],
      [1.25, 23.95],
    ],
    eave = 5.29,
    top = 7.98,
    look = { sashes: 2 }
  const row = (L: number, n: number, fine: boolean): Opening[] =>
    Array.from({ length: n }, (_, i) => set(((i + 0.5) * L) / n, 1.75, 1.2, 1.6, fine, i + 11, look))
  wall(out, W[1], W[2], -0.2, eave, CLINKER, row(10.88, 4, fine), fine)
  wall(out, W[3], W[0], -0.2, eave, CLINKER, row(11.25, 4, fine), fine)
  const a: V3 = [5.55, 12.4, top],
    b: V3 = [5.42, 24.05, top],
    o = 0.3,
    dz = o * 0.64
  m.face([[W[0][0] - o, 12.4, eave - dz], a, b, [W[3][0] - o, 24.05, eave - dz]], RED)
  m.face([[W[2][0] + o, 24.05, eave - dz], b, a, [W[1][0] + o, 12.9, eave - dz]], RED)
  // the next house to the south is two metres narrower, so the end of this one shows
  wall(out, W[2], W[3], -0.2, eave, CLINKER, [], fine)
  m.face(
    [
      [W[2][0], W[2][1], eave],
      [W[3][0], W[3][1], eave],
      [b[0], (W[2][1] + W[3][1]) / 2, top],
    ],
    CLINKER,
  )
  if (fine) {
    tube(m, [a, b], 0.09, 6, RED)
    sweep(
      m,
      [
        [1.25 - o, 24.05],
        [1.35 - o, 12.8],
      ],
      [
        [0, -0.06],
        [0.1, 0],
        [0.1, 0.05],
      ],
      eave - dz,
      DARK,
    )
    sweep(
      m,
      [
        [9.77 + o, 13.3],
        [9.58 + o, 24.05],
      ],
      [
        [0, -0.06],
        [0.1, 0],
        [0.1, 0.05],
      ],
      eave - dz,
      DARK,
    )
  }
  const s = flat(0.95, 0.95, 0.64, 1, fine)
  for (const y of [16.28, 19.3, 22.3]) out.put(s, [2.0, y, eave + 0.72 * 0.64], -Math.PI / 2)
  for (const y of [16.68, 20]) out.put(s, [9.0, y, eave + 0.7 * 0.64], Math.PI / 2)
  prism(out.hit, W, -0.6, 6.5, 'plain')
  const S: V2[] = [
    [-3.1, 15.5],
    [-0.75, 14.85],
    [-0.55, 26.1],
    [-2.85, 26.65],
  ]
  prism(m, S, -0.8, 2.5, ANNEX, { mat: 'concrete', tint: '#c3c0b6' })
  sweep(
    m,
    S,
    [
      [0, 0],
      [0.06, 0],
      [0.06, 0.14],
      [-0.12, 0.14],
    ],
    2.42,
    ZINC,
    true,
  )
  prism(out.hit, S, -0.8, 2.56, 'plain')
}

function build({ fine }: Context): Part {
  const out = new Part(),
    m = out.m,
    [A, B, C, E, D] = HOUSE,
    tall = { transom: 0.52 },
    lower = (u: number) => set(u, 2.32, 1.55, 2.17, fine, u),
    upper = (u: number) => set(u, 5.79, 1.75, 2.83, fine, u + 3, tall)
  // street front: three French windows on the balcony, four tall windows, six lower ones
  wall(
    out,
    A,
    B,
    -0.6,
    TOP,
    CLINKER,
    [
      ...[4.85, 6.78, 8.72].map(u => set(u, 5.36, 1.45, 3.27, fine, u, { transom: 0.7 })),
      ...[15.1, 18.95, 22.9, 27.05].map(upper),
      ...[14.26, 16.75, 19.28, 21.84, 24.5, 27.35].map(lower),
      set(2.56, 3.2, 0.96, 1.1, fine, 5, { sashes: 1 }),
    ],
    fine,
  )
  const low = (L: number, n: number): Opening[] =>
    Array.from({ length: n }, (_, i) => ((i + 0.5) * L) / n).flatMap(u => [lower(u), upper(u)])
  wall(out, B, C, -0.6, TOP, CLINKER, low(13.15, 3), fine)
  wall(out, C, E, -0.6, TOP, CLINKER, low(22.5, 6), fine)
  wall(out, E, D, -0.6, TOP, CLINKER, [], fine)
  // lane side: low wide windows above the terrace (the wall runs towards the street here)
  wall(
    out,
    D,
    A,
    -0.6,
    TOP,
    CLINKER,
    [2.7, 5.3, 7.9, 10.4].map(u => set(12.65 - u, 7.13, 1.55, 1.42, fine, u, { sashes: 3 })),
    fine,
  )
  // grey stone belt between the floors and a rendered plinth
  sweep(
    m,
    HOUSE,
    [
      [0, 0],
      [0.035, 0],
      [0.035, 0.29],
      [0, 0.29],
    ],
    5.08,
    BELT,
    true,
  )
  sweep(
    m,
    [A, B, C, E],
    [
      [0.05, -0.6],
      [0.05, 1.62],
      [0, 1.7],
    ],
    0,
    PLINTH,
  )
  roof(out, fine)
  entrance(out, fine)
  annex(out, fine)
  yard(out, fine)
  if (fine) {
    for (const p of [
      [
        [-0.09, 0.45, 9.6],
        [-0.09, 0.45, 6.5],
      ],
      [
        [31.6, -0.09, 9.6],
        [31.6, -0.09, 0],
      ],
    ] as [V3, V3][])
      tube(m, p, 0.055, 8, DARK)
  }
  prism(out.hit, HOUSE, -0.6, 12, 'plain')
  return out
}

export default landmark({
  title: 'Am Kanonengraben 9',
  sources: [
    'https://www.mapillary.com/app/?pKey=1198349475829328',
    'https://www.mapillary.com/app/?pKey=1695666098511210',
    'https://www.mapillary.com/app/?pKey=1546103119811954',
    'Official 3D building model and aerial picture, Geobasis NRW',
  ],
  at: [87.77, 91.34],
  bearing: 340.23,
  // photos A and C of the villa next door, whose cameras are known best, put windows, belt and parapet 0.2 to 0.4 m lower than the street photos do
  z: 57.8,
  build,
})
