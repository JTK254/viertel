// Königsstraße 59, the ground floor of the 1920s: smooth plaster with three shop windows under pointed lunettes, tube lamps on the
// piers, and the entrance in the cut corner under two curved slabs, with a roll of plaster that carries the storeys above the lane.
// The shop itself is made up: a stationer's instead of the restaurant of the photos.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, compass, Face, lathe, random } from '../../../../../kit/shapes.ts'
import { ledge, rect, rib, WHITE } from './koenigsstrasse-59-teile.ts'
import { shine } from './markt-laden.ts'
import { F } from './markt-parts.ts'
import { sheet } from './rothenburg-plan.ts'

export const WALL: Paint = { mat: 'plaster', tint: '#b3a98f' },
  FOOT: Paint = { mat: 'plaster', tint: '#978b73' },
  LOW = -0.3 // everything begins below the pavement, which slopes by a hand's breadth
const DARK: Paint = { ...(WALL as object), k: 0.5 } as Paint,
  STEP: Paint = { mat: 'concrete', tint: '#94704c' },
  WORN: Paint = { mat: 'concrete', tint: '#a37f58' }, // edges that shoes keep clean
  TREAD: Paint = { mat: 'concrete', tint: '#8d7b5e' },
  FASCIA: Paint = { mat: 'paint', tint: '#a4a79f' },
  STEEL: Paint = { mat: 'metal', tint: '#90928f' },
  BRONZE: Paint = { mat: 'metal', tint: '#35302a' },
  BRASS: Paint = { mat: 'metal', tint: '#c09a4e' },
  FRAME: Paint = { mat: 'paint', tint: WHITE },
  PANES: V2[] = [
    [0.8, 2.62],
    [3.0, 4.82],
    [5.2, 7.12],
  ],
  LUNES: V2[] = [
    [0.82, 2.55],
    [3.03, 4.78],
    [5.25, 7.03],
  ],
  [SHOP0, SHOP1] = [0.28, 2.24],
  FLOOR = 0.28,
  NECK = 10.44, // where the hollow over the roll begins on the front
  /** The hollow that leads from the roll at the corner out to the cornice, with a small curl at its tip. [out of the neck, up] */ COVE: V2[] =
    [
      [0, 3.9],
      [-0.005, 4.06],
      [0, 4.2],
      [0.03, 4.32],
      [0.11, 4.4],
      [0.26, 4.42],
      [0.36, 4.35],
      [0.42, 4.39],
      [0.41, 4.46],
    ]

/** Edge of a flat pointed arch from right to left: two bows that meet in a blunt point. */
function lune(u0: number, u1: number, v: number, rise: number, n = 5): V2[] {
  const c = (u0 + u1) / 2,
    w = c - u0,
    k = 0.45 / Math.hypot(w, rise), // how far the bows swell
    half = (s: number) =>
      Array.from({ length: n + 1 }, (_, i): V2 => {
        const t = i / n,
          q = 2 * t * (1 - t)
        return [c + s * ((1 - t) ** 2 * w + q * (w / 2 + k * rise)), v + q * (rise / 2 + k * w) + t * t * rise]
      })
  return [...half(1), ...half(-1).reverse().slice(1)]
}
/**
 * Strip of wall with sunk joints that start at the heights `at` on its left and climb by `rise` to its right.
 * `side` is -1 or 1 for the front and the side of a stepped rib: there every block leans back a little, and its joints meet those round the corner.
 */
function rilled(m: Mesh, f: Face, u0: number, u1: number, z0: number, z1: number, at: readonly number[], rise: number, d = 0, side = 0) {
  const [g, e] = [0.034, 0.024],
    lean = side ? 0.014 : 0,
    P = (k: 0 | 1, z: number, x = 0) => f.at((k ? u1 : u0) + side * x, z + k * rise, d - x)
  let low: [V3, V3] = [f.at(u0, z0, d), f.at(u1, z0, d)]
  for (const z of at) {
    m.face([low[0], low[1], P(1, z, lean), P(0, z, lean)], WALL)
    m.face([P(0, z, lean), P(1, z, lean), P(1, z + g / 2, e), P(0, z + g / 2, e)], DARK)
    m.face([P(0, z + g / 2, e), P(1, z + g / 2, e), P(1, z + g), P(0, z + g)], DARK)
    low = [P(0, z + g), P(1, z + g)]
  }
  m.face([low[0], low[1], f.at(u1, z1, d), f.at(u0, z1, d)], WALL)
}
/** Smooth line through a few points of the plan. */
function curve(l: readonly V2[], n = 4): V2[] {
  const o: V2[] = [l[0]]
  for (let i = 0; i + 1 < l.length; i++) {
    const [a, b, c, d] = [l[Math.max(0, i - 1)], l[i], l[i + 1], l[Math.min(l.length - 1, i + 2)]]
    for (let k = 1; k <= n; k++) {
      const t = k / n
      o.push(
        [0, 1].map(
          j =>
            0.5 *
            (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3),
        ) as readonly number[] as V2,
      )
    }
  }
  return o
}
/** Upright band along a curved line, smooth in the light. */
function hoop(m: Mesh, l: readonly V2[], z0: number, z1: number, p: Paint) {
  m.paint(p)
  let u = 0
  const at = l.map((q, i) => {
    const [a, b] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]],
      k = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (i) u += Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1])
    return { q, u, n: [(b[1] - a[1]) / k, -(b[0] - a[0]) / k, 0] as V3 }
  })
  m.sheet(2, l.length, (r, c) => ({ p: [at[c].q[0], at[c].q[1], r ? z1 : z0], n: at[c].n, u: at[c].u, v: r ? z1 : z0 }))
}
const flat = (l: readonly V2[], z: number): V3[] => l.map(q => [q[0], q[1], z])

// ---- the front with its windows --------------------------------------------------------------------------
export function groundFloor(out: Part, fine: boolean) {
  const m = out.m,
    // the wall goes on over the left jamb of the entrance, and above the slabs up to the corner, which leans out over the lane
    ring: V2[] = [
      [0, LOW],
      [7.87, LOW],
      [7.87, 2.68],
      [8.34, 2.68],
      [8.34, 3.0],
      [8.61, 3.0],
      [8.61, 3.44],
      [10.3, 3.44],
      [10.3, 3.9],
      ...(fine ? COVE : [COVE[0], COVE[3], COVE[8]]).map((q): V2 => [NECK + q[0], q[1]]),
      [10.67, 4.5],
      [10.67, 4.62],
      [0, 4.62],
    ],
    lunes = LUNES.map(([a, b]): V2[] => [[a, 2.45], [b, 2.45], ...lune(a, b, 2.5, 0.88, fine ? 7 : 2)])
  m.face(flat2(ring), WALL, fine ? [...PANES.map(([a, b]) => rect(a, SHOP0, b, SHOP1)), ...lunes].map(flat2) : [])
  out.hit.face(
    flat2([
      [0, LOW],
      [7.87, LOW],
      [7.87, 4.5],
      [0, 4.5],
    ]),
  )
  m.face(
    [
      [7.87, 0.4, 2.68],
      [8.34, 0.4, 2.68],
      [8.34, 0, 2.68],
      [7.87, 0, 2.68],
    ],
    WALL,
  )
  m.face([
    [8.34, 0, 2.68],
    [8.34, 0.4, 2.68],
    [8.34, 0.4, 3.0],
    [8.34, 0, 3.0],
  ])
  if (!fine) {
    PANES.forEach(([a, b], i) => {
      out.panes.add(
        F,
        a,
        SHOP0,
        b,
        SHOP1,
        0.03,
        { w: b - a, h: 1.93, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: WHITE, fw: 0.06, deep: 0.1, arch: 0, room: 'shop' },
        0.3 * i,
      )
      m.face(
        lunes[i].map(q => F.at(q[0], q[1], 0.02)),
        { mat: 'lacquer', tint: '#30353a' },
      )
    })
    return
  }
  F.block(m, -0.02, LOW, 7.87, 0.24, -0.1, 0.03, FOOT)
  m.face([F.at(-0.02, 0.24, 0.03), F.at(7.87, 0.24, 0.03), F.at(7.87, 0.27, 0), F.at(-0.02, 0.27, 0)], FOOT)
  const lines = [0.25, 0.63, 1.02, 1.39, 1.78]
  for (const [a, b] of [
    [0, 0.66],
    [7.19, 7.87],
  ] as V2[]) {
    rilled(m, F, a, b, 0.24, 2.3, lines.slice(1), 0, 0.03)
    for (const [u, k] of [
      [a, -1],
      [b, 1],
    ] as const) {
      const q = [
        F.at(u, 0.24, k < 0 ? 0 : 0.03),
        F.at(u, 0.24, k < 0 ? 0.03 : 0),
        F.at(u, 2.3, k < 0 ? 0.03 : 0),
        F.at(u, 2.3, k < 0 ? 0 : 0.03),
      ]
      m.face(q, WALL)
    }
  }
  for (const [a, b] of [
    [0.66, 0.72],
    [7.13, 7.19],
  ])
    F.block(m, a, 0.24, b, 2.3, 0, 0.014, WALL)
  // the band that ties the piers together
  ledge(
    out,
    -0.05,
    7.95,
    2.42,
    [
      [0, -0.145],
      [0.045, -0.13],
      [0.055, -0.035],
      [0.075, -0.03],
      [0.075, -0.008],
      [0, 0],
    ],
    0,
    0.05,
    WALL,
  )
  const edge = (r: readonly V2[], deep: number, p: Paint) => {
    m.paint(p)
    r.forEach((a, i) => {
      const b = r[(i + 1) % r.length]
      m.face([F.at(...a, 0), F.at(...b, 0), F.at(...b, -deep), F.at(...a, -deep)])
    })
  }
  PANES.forEach(([a, b], i) => {
    edge(rect(a, SHOP0, b, SHOP1), 0.1, WALL)
    for (const [u0, v0, u1, v1] of [
      [a, SHOP0, b, SHOP0 + 0.06],
      [a, SHOP1 - 0.05, b, SHOP1],
      [a, SHOP0 + 0.06, a + 0.05, SHOP1 - 0.05],
      [b - 0.05, SHOP0 + 0.06, b, SHOP1 - 0.05],
    ])
      F.block(m, u0, v0, u1, v1, -0.12, -0.06, FRAME)
    out.clear.face(
      [
        F.at(a + 0.04, SHOP0 + 0.05, -0.095),
        F.at(b - 0.04, SHOP0 + 0.05, -0.095),
        F.at(b - 0.04, SHOP1 - 0.04, -0.095),
        F.at(a + 0.04, SHOP1 - 0.04, -0.095),
      ],
      'plain',
    )
    // a frosted strip along the foot of the glass
    F.panel(m, a + 0.05, SHOP0 + 0.06, b - 0.05, SHOP0 + 0.15, -0.083, { mat: 'paint', tint: '#93a89c' })
    const [c, e] = LUNES[i],
      l = lune(c, e, 2.5, 0.88, 7)
    edge(lunes[i], 0.13, WALL)
    rib(
      m,
      l.map((q): V2 => [q[0], q[1]]),
      0.09,
      -0.13,
      -0.075,
      0.085,
    )
    F.block(m, c, 2.45, e, 2.52, -0.13, -0.03, FRAME)
    const top = (u: number) => {
      const k = l.findIndex((q, j) => j + 1 < l.length && u <= q[0] && u >= l[j + 1][0])
      return l[k][1] + ((l[k + 1][1] - l[k][1]) * (u - l[k][0])) / (l[k + 1][0] - l[k][0])
    }
    for (const t of [0.25, 0.5, 0.75]) {
      const u = c + (e - c) * t
      F.block(m, u - 0.017, 2.51, u + 0.017, top(u) - 0.02, -0.12, -0.075, FRAME)
    }
    out.clear.face(
      [F.at(c + 0.02, 2.5, -0.115), F.at(e - 0.02, 2.5, -0.115), ...l.slice(1, -1).map(q => F.at(q[0], q[1] - 0.02, -0.115))],
      'plain',
    )
    if (i)
      out.signs.push({
        text: 'Papierhaus Letter',
        at: F.at((a + b) / 2, 2.05, -0.08),
        bearing: 180,
        w: 1.15,
        h: 0.12,
        kind: 'letters',
        fg: '#cfd8d2',
      })
  })
  // tube lamps on slim piers between the windows
  const lamp = lampOf()
  for (const u of [2.81, 5.01]) out.on(F, lamp, u, 0)
  // air for the cellar
  const [g0, g1] = [5.45, 6.27]
  F.panel(m, g0, -0.09, g1, 0.09, 0.042, { mat: 'paint', tint: '#2a2825' })
  for (let i = 0; i <= 9; i++)
    F.panel(m, g0 + ((g1 - g0) * i) / 9 - 0.012, -0.09, g0 + ((g1 - g0) * i) / 9 + 0.012, 0.09, 0.054, { mat: 'metal', tint: '#57544e' })
  // its number in black on white enamel
  out.signs.push({ text: '59', at: F.at(7.71, 2.6, 0.014), bearing: 180, w: 0.25, h: 0.25, kind: 'plate', fg: '#1d1c1a', bg: '#e6e4dc' })
  out.stain('ledge', F, 0.1, 3.5, 7.8, 4.42, 0.3)
  out.stain('damp', F, 0, 0, 7.8, 0.3, 0.6, 0.045)
  room(out)
}
const flat2 = (r: readonly V2[]) => r.map(q => F.at(q[0], q[1]))
function lampOf(): Part {
  const out = new Part(),
    m = out.m
  F.block(m, -0.125, LOW, 0.125, 0.3, 0, 0.1, FOOT)
  F.block(m, -0.115, 0.3, 0.115, 0.9, 0, 0.065, WALL)
  F.block(m, -0.135, 0.84, 0.135, 0.9, 0, 0.17, WALL)
  F.block(m, -0.105, 0.9, 0.105, 1.0, 0, 0.13, STEEL)
  F.block(m, -0.125, 2.27, 0.125, 2.405, 0, 0.18, STEEL)
  F.block(m, -0.1, 2.16, 0.1, 2.27, 0, 0.13, STEEL)
  // a flat box of milky glass, the tube shines through it
  F.block(m, -0.095, 1.0, 0.095, 2.16, 0, 0.12, { mat: 'glow', tint: '#e6dfd6', k: 0.42 })
  F.panel(m, -0.01, 1.02, 0.05, 2.14, 0.131, { mat: 'glow', tint: '#f3dcb8', k: 0.72 })
  for (const v of [1.36, 1.74]) for (const e of [-0.022, 0.022]) F.block(m, -0.108, v + e - 0.008, 0.108, v + e + 0.008, 0, 0.142, STEEL)
  return out
}
/** The shop behind the glass, as deep as one looks into it: a stationer's with paper, notebooks and boxes. */
function room(out: Part) {
  const inside = new Part(),
    m = inside.m,
    r = random('papier'),
    [x0, x1, y0, y1, z0, z1] = [0.5, 7.5, 0.14, 2.1, FLOOR, 3.6],
    tint = (t: string, k = 1): Paint => ({ mat: 'paint', tint: t, k }),
    shade = (q: V3) => 0.62 + 0.38 / (1 + Math.max(0, q[1] - y0) * 0.9),
    COLOURS = ['#6f3f3a', '#455a68', '#a98548', '#4f5f4c', '#2f3a48', '#8c8474', '#5d3a47'],
    PAPER = ['#d9d4c6', '#c9bfa6', '#a98f6a', '#cdd0cb', '#b9ae98']
  m.face(
    [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    tint('#6d5a46'),
    [],
    shade,
  )
  m.face(
    [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y0, z1],
      [x0, y0, z1],
    ],
    tint('#a9a294'),
    [],
    shade,
  )
  m.face(
    [
      [x0, y1, z0],
      [x1, y1, z0],
      [x1, y1, z1],
      [x0, y1, z1],
    ],
    tint('#8b7d68'),
    [],
    shade,
  )
  m.face(
    [
      [x0, y0, z0],
      [x0, y1, z0],
      [x0, y1, z1],
      [x0, y0, z1],
    ],
    undefined,
    [],
    shade,
  )
  m.face(
    [
      [x1, y1, z0],
      [x1, y0, z0],
      [x1, y0, z1],
      [x1, y1, z1],
    ],
    undefined,
    [],
    shade,
  )
  // shelves on the back wall, full of spines and boxes
  const back = new Face([x0, y1 - 0.28, 0], [0, -1, 0])
  for (const [i, v] of [0.42, 0.88, 1.34, 1.8, 2.26].entries()) {
    back.block(m, 0.15, v - 0.03, x1 - x0 - 0.15, v, -0.28, 0, tint('#9a7c56'))
    for (let u = 0.2; u < x1 - x0 - 0.45; u += r.range(0.03, 0.2)) {
      // three or four files of one colour, or a stack of paper
      const files = r.chance(0.55),
        n = files ? Math.floor(r.range(2, 4.99)) : 1,
        [w, h] = files ? [r.range(0.06, 0.08), r.range(0.26, 0.31)] : [r.range(0.2, 0.32), r.range(0.08, 0.2)],
        c = r.pick(files ? COLOURS : PAPER)
      for (let k = 0; k < n; k++) back.panel(m, u + k * (w + 0.008), v, u + k * (w + 0.008) + w, v + h, -0.05, tint(c, r.range(0.8, 1.05)))
      u += n * (w + 0.008)
    }
  }
  // the shallow stage behind each window
  for (const [a, b] of PANES) {
    const w = b - a - 0.08
    box(m, [(a + b) / 2, y0 + 0.3, z0], w, 0.52, 0.12, 0, tint('#c4cdc0'))
    const n = 6
    for (let i = 0; i < n; i++) {
      const x = a + 0.2 + ((b - a - 0.4) * i) / (n - 1),
        y = y0 + 0.24 + 0.16 * (i % 2),
        kind = Math.floor(r() * 4),
        z = z0 + 0.12
      if (kind === 0)
        for (let k = 0; k < 2; k++)
          box(m, [x, y, z + 0.09 * k], 0.24, 0.17, 0.085, r.range(-0.3, 0.3), tint(r.pick(r.chance(0.5) ? PAPER : COLOURS)))
      else if (kind === 1) box(m, [x, y, z], 0.19, 0.035, 0.26, r.range(-0.25, 0.25), tint(r.pick(r.chance(0.5) ? PAPER : COLOURS)))
      else if (kind === 2)
        lathe(
          m,
          [x, y, z],
          [
            [0.05, 0],
            [0.05, 0.13],
            [0.03, 0.13],
            [0.09, 0.27],
            [0.001, 0.25],
          ],
          7,
          tint(r.pick(r.chance(0.5) ? PAPER : COLOURS)),
        )
      else {
        box(m, [x, y, z], 0.2, 0.2, 0.15, 0.4, tint(r.pick(r.chance(0.5) ? PAPER : COLOURS)))
        box(m, [x, y, z + 0.15], 0.13, 0.13, 0.1, 0.1, tint(r.pick(r.chance(0.5) ? PAPER : COLOURS)))
      }
    }
  }
  const lamp = new Part()
  lathe(
    lamp.m,
    [0, 0, -0.5],
    [
      [0.001, 0.02],
      [0.16, 0],
      [0.13, 0.1],
      [0.03, 0.14],
    ],
    8,
    { mat: 'glow', tint: '#f0dcb0', k: 0.8 },
  )
  out.put(shine(inside, 0, 0.5), [0, 0, 0])
  for (const x of [1.7, 3.9, 6.1]) out.put(lamp, [x, 1.15, z1 - 0.25])
  // the sun would shine through the hollow house into the room: only faces turned away from it throw a shadow
  const skin = (q: V3[]) => out.m.face(q, { mat: 'plaster', tint: '#8a857b' })
  for (const e of [0.12, 0.4])
    skin([
      [x0 - e, y1 + e, z1 + e],
      [x1 + e, y1 + e, z1 + e],
      [x1 + e, y0 - 0.1, z1 + e],
      [x0 - e, y0 - 0.1, z1 + e],
    ])
  skin([
    [x1 + 0.2, y1 + 0.2, 0],
    [x0 - 0.2, y1 + 0.2, 0],
    [x0 - 0.2, y1 + 0.2, z1 + 0.4],
    [x1 + 0.2, y1 + 0.2, z1 + 0.4],
  ])
}

// ---- the entrance in the cut corner -----------------------------------------------------------------------
/**
 * The roll of plaster at the corner and the hollow above it. Both begin on the front and swing round into the lane in a few flat turns.
 * `turns`: how far the shape has moved to the right, how far behind the front it is, how much of the hollow's reach is left.
 */
function corner(m: Mesh, fine: boolean) {
  const turns: V3[] = fine
      ? [
          [0, -0.11, 1],
          [0.1, -0.03, 1],
          [0.23, 0.1, 0.75],
          [0.36, 0.32, 0.42],
          [0.138, 2.7, 0.42],
        ]
      : [
          [0.1, -0.1, 1],
          [0.36, 0.3, 0.42],
          [0.138, 2.7, 0.42],
        ],
    n = fine ? 9 : 3,
    hollow = fine ? COVE : [COVE[0], COVE[3], COVE[8]],
    arc = (from: number, to: number, k: number) =>
      Array.from({ length: k + 1 }, (_, i): V2 => {
        const a = ((from + ((to - from) * i) / k) * Math.PI) / 180
        return [0.225 * Math.cos(a), 3.615 + 0.305 * Math.sin(a)]
      }),
    roll = arc(-150, 76, n),
    // a strip between two turns, round in the light across and an edge at each turn
    strip = (l: readonly V2[], a: V3, b: V3, x: number, reach = false) => {
      const P = (q: V2, t: V3): V3 => [x + t[0] + (reach && q[0] > 0.02 ? q[0] * t[2] : q[0]), t[1], q[1]]
      m.sheet(l.length, 2, (r, c) => {
        const [p, q] = [P(l[Math.max(0, r - 1)], a), P(l[Math.min(l.length - 1, r + 1)], a)],
          [s, t] = [P(l[r], a), P(l[r], b)],
          [u, v] = [
            [t[0] - s[0], t[1] - s[1], t[2] - s[2]],
            [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
          ],
          w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
          k = Math.hypot(...w) || 1
        return { p: c ? t : s, n: [w[0] / k, w[1] / k, w[2] / k], u: c ? t[1] : s[1], v: r * 0.09 }
      })
    },
    lid = (l: V3[]) => m.face(l, WALL)
  m.paint(WALL)
  for (let i = 0; i + 1 < turns.length; i++) {
    strip(roll, turns[i], turns[i + 1], 10.235)
    if (i || !fine) strip(hollow, fine && i === 1 ? [0.15, 0, 1] : turns[i], turns[i + 1], NECK - 0.15, true)
  }
  const [a, z] = [turns[0], turns[turns.length - 1]]
  lid([
    [10.235 + a[0], a[1], 3.92],
    [10.235 + a[0], a[1], 3.45],
    ...arc(-150, 90, fine ? 11 : 5)
      .slice(0, -1)
      .map((q): V3 => [10.235 + a[0] + q[0], a[1], q[1]]),
  ])
  lid([
    ...[...hollow].reverse().map((q): V3 => [NECK - 0.15 + z[0] + Math.max(0, q[0]) * z[2], z[1], q[1]]),
    ...[...roll].reverse().map((q): V3 => [10.235 + z[0] + q[0], z[1], q[1]]),
    [10.05, z[1], 3.44],
    [10.05, z[1], 4.46],
  ])
}
const DOOR: [V2, V2] = [
    [8.55, 0.4],
    [9.65, 1.12],
  ],
  /** Fronts of the jambs left and right of the porch: from x, to x, how far behind the front, how high. */ RIBS: [
    number,
    number,
    number,
    number,
  ][] = [
    [7.87, 8.07, 0.06, 3],
    [8.07, 8.28, 0.16, 3],
    [8.28, 8.48, 0.27, 3],
    [8.48, 8.55, 0.33, 3],
    [9.65, 9.78, 0.2, 3],
    [9.78, 9.95, 0.36, 3],
    [9.95, 10.11, 0.56, 2.58],
    [10.11, 10.27, 0.8, 2.29],
  ],
  JOINTS = [0.55, 0.95, 1.33, 1.72],
  CLIMB = 0.16 // the joints of a rib climb this much to its right
/** The same from far away: a few flat walls, the door, one slab. */
function entranceFar(out: Part) {
  const m = out.m,
    plan: V2[] = [[7.87, 0], ...DOOR, [9.65, 0.2], [10.27, 0.8], [10.42, 2.68]],
    edge: V2[] = [
      [8.15, 0],
      [8.2, -0.1],
      [9.12, -0.17],
      [9.98, 0.4],
      [10.36, 1.4],
      [10.46, 2.68],
    ]
  plan.slice(1).forEach((q, i) =>
    m.face(
      [
        [...plan[i], LOW],
        [...q, LOW],
        [...q, 3],
        [...plan[i], 3],
      ],
      i === 1 ? { mat: 'lacquer', tint: '#2f2e2b' } : WALL,
    ),
  )
  edge.slice(1).forEach((q, i) =>
    m.face(
      [
        [...edge[i], 2.99],
        [...q, 2.99],
        [...q, 3.48],
        [...edge[i], 3.48],
      ],
      WALL,
    ),
  )
  m.face(flat([...edge, [8.15, 1.2]], 2.99).reverse(), WALL)
  m.face(
    flat(
      [
        [8.3, 0.1],
        [9.1, -0.4],
        [10.1, 0.6],
        [10.2, 1.3],
        [8.5, 0.6],
      ],
      FLOOR,
    ),
    STEP,
  )
  corner(m, false)
}
export function entrance(out: Part, fine: boolean) {
  if (!fine) return entranceFar(out)
  const m = out.m,
    top = 3.0,
    { f, L } = sheet(...DOOR, 0),
    lower = curve(
      [
        [8.15, -0.09],
        [8.62, -0.1],
        [9.12, -0.17],
        [9.64, 0.11],
        [10.0, 0.48],
        [10.24, 0.9],
        [10.4, 1.55],
        [10.46, 2.68],
      ],
      3,
    ),
    upper = curve(
      [
        [8.38, -0.12],
        [8.8, -0.13],
        [9.18, -0.1],
        [9.62, 0.06],
        [9.98, 0.3],
        [10.2, 0.75],
        [10.34, 1.4],
        [10.46, 2.68],
      ],
      3,
    ),
    slab = (l: V2[], z0: number, z1: number, p: Paint) => {
      const ring: V2[] = [...l, [10.3, 2.7], [8.3, 1.6], [l[0][0], 0.02]]
      hoop(m, [[l[0][0], 0.02], l[0]], z0, z1, p)
      hoop(m, l, z0, z1, p)
      hoop(m, ring.slice(l.length - 1, l.length + 1), z0, z1, p)
      m.face(flat(ring, z1), p)
      m.face(flat(ring, z0).reverse(), p)
    }
  // the ribs of the jambs, each a hand's breadth behind the one before. Their joints climb to the right and run back down round the corner
  RIBS.forEach(([a, b, y, z], i) => {
    const g = new Face([a, y, 0], [0, -1, 0]),
      w = b - a,
      climb = w > 0.15 ? CLIMB : 0
    rilled(m, g, 0, w, LOW, z, JOINTS, climb, 0, -1)
    // the side that looks to the lane
    const next = i === 3 ? 0.5 : i === 6 ? 0.9 : i === 7 ? 0.8 : RIBS[i + 1][2]
    if (next - y < 0.01) return
    const e = new Face([b, y, 0], [1, 0, 0])
    rilled(
      m,
      e,
      0,
      next - y,
      LOW,
      z,
      JOINTS.map(q => q + climb),
      climb && RIBS[i + 1][1] - RIBS[i + 1][0] > 0.15 ? -climb : 0,
      0,
      1,
    )
  })
  // left of the first rib the pier shows its side; on the right the last rib ends at the wall of the lane
  m.face(
    [
      [7.87, 0, LOW],
      [7.87, 0.09, LOW],
      [7.87, 0.09, 2.68],
      [7.87, 0, 2.68],
    ],
    WALL,
  )
  m.face([
    [10.27, 0.8, LOW],
    [10.42, 2.68, LOW],
    [10.42, 2.68, 2.29],
    [10.27, 0.8, 2.29],
  ])
  // above the ledges the wall lies further back
  m.face([
    [9.95, 0.72, 2.25],
    [10.2, 0.95, 2.25],
    [10.2, 0.95, top],
    [9.95, 0.72, top],
  ])
  m.face([
    [10.2, 0.95, 2.3],
    [10.36, 2.68, 2.3],
    [10.36, 2.68, top],
    [10.2, 0.95, top],
  ])
  m.face([
    [10.36, 2.68, 2.25],
    [10.42, 2.68, 2.25],
    [10.42, 2.68, 3.5],
    [10.36, 2.68, 3.5],
  ])
  m.face([
    [9.95, 0.36, 2.5],
    [9.95, 0.72, 2.5],
    [9.95, 0.72, top],
    [9.95, 0.36, top],
  ])
  for (const [a, b] of [
    [
      [7.87, 0],
      [8.55, 0.36],
    ],
    [[8.55, 0.36], DOOR[1]],
    [DOOR[1], [9.65, 0.2]],
    [
      [9.65, 0.2],
      [10.27, 0.8],
    ],
    [
      [10.27, 0.8],
      [10.42, 2.67],
    ],
  ] as [V2, V2][])
    out.hit.face([
      [a[0], a[1], LOW],
      [b[0], b[1], LOW],
      [b[0], b[1], top],
      [a[0], a[1], top],
    ])
  // the storeys above lean out over the slabs
  m.face(
    flat(
      [
        [8.5, 0],
        [8.5, 2.7],
        [10.42, 2.7],
        [10.42, 0],
      ],
      3.44,
    ),
    WALL,
  )
  slab(lower, 2.99, 3.1, WALL)
  slab(upper, 3.37, 3.48, WALL)
  const inner = upper
    .map((q, i): V2 => {
      const [a, b] = [upper[Math.max(0, i - 1)], upper[Math.min(upper.length - 1, i + 1)]],
        k = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [q[0] - ((b[1] - a[1]) / k) * 0.07, q[1] + ((b[0] - a[0]) / k) * 0.07]
    })
    .filter(q => q[0] > 8.64)
  hoop(m, [[8.62, 0.05], [8.62, inner[0][1]], ...inner], 3.08, 3.39, FASCIA)
  corner(m, true)
  // louvres in a swelling of the wall that comes forward towards the roll
  const swell: V2[] = [
      [9.44, 0],
      [9.75, -0.055],
      [10.05, -0.095],
      [10.235, -0.11],
    ],
    P = (i: number, z: number, d = 0): V3 => [swell[i][0], swell[i][1] - d, z]
  for (let i = 0; i < 3; i++) {
    m.face([P(i, 3.45), P(i + 1, 3.45), P(i + 1, 3.86), P(i, 3.86)], WALL)
    m.face([P(i, 3.86), P(i + 1, 3.86), [swell[i + 1][0], 0, 3.86], [swell[i][0], 0, 3.86]])
    m.face([[swell[i][0], 0, 3.45], [swell[i + 1][0], 0, 3.45], P(i + 1, 3.45), P(i, 3.45)])
    for (const v of [3.53, 3.63, 3.735]) {
      const e = i === 2 ? 0.095 : 0,
        q = (l: V3): V3 => [l[0] + e, l[1], l[2]]
      m.face([P(i, v, 0.012), q(P(i + 1, v, 0.012)), q(P(i + 1, v + 0.036, 0.012)), P(i, v + 0.036, 0.012)], {
        mat: 'paint',
        tint: '#2d2b27',
      })
    }
  }
  // ledges on the jambs
  F.block(m, 7.93, 2.62, 8.42, 2.72, -0.3, 0.05, WALL)
  for (const [x, y, z] of [
    [9.95, 0.52, 2.58],
    [10.11, 0.76, 2.28],
  ])
  // two short ledges cap the outer ribs and reach round into the lane
  {
    const ring: V2[] = [
      [x, y],
      [10.36, y],
      [10.44, y + 0.1],
      [10.5, 2.68],
      [10.3, 2.68],
      [x, y + 0.4],
    ]
    for (let i = 0; i < 4; i++) hoop(m, [ring[i], ring[i + 1]], z, z + 0.085, WALL)
    m.face(flat(ring, z + 0.085), WALL)
    m.face(flat(ring, z).reverse(), WALL)
  }
  // a long oval lamp in the ceiling, parallel to the door
  const oval = Array.from({ length: 14 }, (_, i): V3 => {
    const a = (-i * Math.PI) / 7,
      [p, q] = [0.52 * Math.cos(a), 0.15 * Math.sin(a)]
    return [9.2 + p * 0.84 - q * 0.55, 0.36 + p * 0.55 + q * 0.84, 2.978]
  })
  m.face(oval, { mat: 'glow', tint: '#d8cdb2', k: 0.34 })
  // the right side of the porch is lined with slabs of lit alabaster, over a dark base
  const side = new Face([9.65, DOOR[1][1], 0], [-1, 0, 0]),
    r = random('alabaster')
  side.panel(m, 0, LOW, 0.9, top, 0, { mat: 'metal', tint: '#2b2723' })
  for (let i = 0; i < 9; i++)
    for (let k = 0; k < 2; k++)
      side.panel(m, 0.08 + k * 0.37, 1.84 + i * 0.118, 0.435 + k * 0.37, 1.945 + i * 0.118, 0.012, {
        mat: 'glow',
        tint: r.pick(['#d99a45', '#cf8c3a', '#dfae62']),
        k: r.range(0.3, 0.52),
      })
  // two steps that go round to the lane
  const steps: [V2[], number, number][] = [
    [
      curve(
        [
          [7.92, -0.03],
          [8.2, -0.3],
          [8.7, -0.49],
          [9.14, -0.54],
          [9.58, -0.4],
          [9.95, 0.0],
          [10.2, 0.6],
          [10.31, 1.3],
          [10.36, 2.2],
        ],
        3,
      ),
      LOW,
      0.07,
    ],
    [
      curve(
        [
          [8.33, 0.24],
          [8.5, 0.0],
          [8.8, -0.18],
          [9.14, -0.22],
          [9.48, -0.11],
          [9.8, 0.17],
          [10.02, 0.5],
          [10.14, 0.85],
        ],
        3,
      ),
      0.05,
      FLOOR,
    ],
  ]
  for (const [l, z0, z1] of steps) {
    hoop(m, l, z0, z1 - 0.03, STEP)
    hoop(m, l, z1 - 0.03, z1, WORN)
    const ring = [...l, [9.7, 1.3], [8.4, 0.6]] as V2[]
    m.face(flat(ring, z1), TREAD)
    out.hit.face(
      flat(
        ring.filter((_, i) => i % 3 === 0 || i > l.length - 2),
        z1,
      ),
    )
  }
  door(out, f, L)
}
/** Two leaves of dark bronze and glass under a frosted light box, and the small hall behind them. The door in the photos is a plain one, so it stays shut. */
function door(out: Part, f: Face, L: number) {
  const m = out.m,
    bar = (u0: number, v0: number, u1: number, v1: number, d0: number, d1: number, p = BRONZE) => f.block(m, u0, v0, u1, v1, d0, d1, p)
  bar(0, FLOOR, 0.05, 3.0, -0.06, 0.04)
  bar(L - 0.05, FLOOR, L, 3.0, -0.06, 0.04)
  bar(0.05, 2.43, L - 0.05, 2.5, -0.06, 0.04)
  bar(0.05, 2.92, L - 0.05, 3.0, -0.06, 0.04)
  f.panel(m, 0.05, 2.5, L - 0.05, 2.92, 0, { mat: 'paint', tint: '#7b7c70' })
  f.panel(m, 0.07, 2.505, L * 0.62, 2.54, 0.012, { mat: 'glow', tint: '#e2c98e', k: 0.4 }) // light seeps out below the glass
  out.signs.push({
    text: 'Papierhaus Letter',
    at: f.at(L / 2, 2.71, 0.014),
    bearing: compass(f.n),
    w: L - 0.24,
    h: 0.17,
    kind: 'letters',
    fg: '#d8dfda',
  })
  const c = L / 2
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [0.055, c - 0.005] : [c + 0.005, L - 0.055],
      k = s < 0 ? b - 0.05 : a + 0.05
    bar(a, FLOOR + 0.01, a + 0.075, 2.425, -0.03, 0.01)
    bar(b - 0.075, FLOOR + 0.01, b, 2.425, -0.03, 0.01)
    bar(a + 0.075, 2.33, b - 0.075, 2.425, -0.03, 0.01)
    bar(a + 0.075, FLOOR + 0.01, b - 0.075, 0.68, -0.03, 0.01)
    f.panel(m, a + 0.02, 0.3, b - 0.02, 0.49, 0.021, { mat: 'metal', tint: '#5f5238' })
    out.clear.face(
      [f.at(a + 0.07, 0.67, -0.01), f.at(b - 0.07, 0.67, -0.01), f.at(b - 0.07, 2.34, -0.01), f.at(a + 0.07, 2.34, -0.01)],
      'plain',
    )
    bar(k - 0.028, 1.18, k + 0.028, 1.4, 0.01, 0.018, BRASS)
    lathe(
      m,
      f.at(k, 1.3, 0.06),
      [
        [0.012, -0.034],
        [0.036, -0.012],
        [0.036, 0.012],
        [0.012, 0.034],
      ],
      7,
      BRASS,
    )
  }
  // the dim hall behind them
  const hall = new Part(),
    h = hall.m,
    D = -1.25,
    q = (u: number, v: number, d: number) => f.at(u, v, d),
    shade: Paint = { mat: 'paint', tint: '#75654f' }
  h.face([q(0, FLOOR, 0), q(L, FLOOR, 0), q(L, FLOOR, D), q(0, FLOOR, D)], { mat: 'paint', tint: '#7a6650' })
  h.face([q(0, FLOOR, D), q(L, FLOOR, D), q(L, 2.5, D), q(0, 2.5, D)], shade)
  h.face([q(0, FLOOR, 0), q(0, FLOOR, D), q(0, 2.5, D), q(0, 2.5, 0)])
  h.face([q(L, FLOOR, D), q(L, FLOOR, 0), q(L, 2.5, 0), q(L, 2.5, D)])
  h.face([q(0, 2.5, D), q(L, 2.5, D), q(L, 2.5, 0), q(0, 2.5, 0)])
  out.put(shine(hall, 0, 0.3), [0, 0, 0])
  // a sheet of paper behind the glass, where the photos show notices
  f.panel(m, 0.2, 1.42, 0.41, 1.72, -0.02, { mat: 'paint', tint: '#d5d1c5' })
  // nothing of the sun may come in from behind
  m.face([q(L, 0, D - 0.12), q(0, 0, D - 0.12), q(0, 2.9, D - 0.12), q(L, 2.9, D - 0.12)], { mat: 'plaster', tint: '#8a857b' })
  m.face([q(0, 2.62, D), q(L, 2.62, D), q(L, 2.62, -0.05), q(0, 2.62, -0.05)])
}
