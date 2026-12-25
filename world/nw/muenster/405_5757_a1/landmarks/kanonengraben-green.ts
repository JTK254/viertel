// Three things on the green of the Kanonengraben.
// The memorial of the cuirassiers: only its plain stone body, two stacked blocks with copper edges on a stepped base. The bronze
// reliefs and the trophy are by Bernhard Graf von Plettenberg (1903–1987) and stay out (spec/RULES.md), and so do the framed fields
// that held them.
// The curved walls: along the lower one the terrain grid jumps by 2.3 m within one of its 2 m cells, so it holds the bank. The upper one
// is a low wall at the edge of the lawn, 0.5 m high from its shadow. Their stone is a guess, no free photo shows them.
// The playground below: places and sizes are read from the aerial picture (19.5 px per metre), what each piece is follows from its
// shape and shadow, heights are those usual for the kind.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, sweep, tube } from '../../../../../kit/shapes.ts'

const AT: [number, number] = [170.06, 151.75],
  Z = 58.76,
  STONE: Paint = { mat: 'dressed', tint: '#c3c2b6' },
  COPPER: Paint = { mat: 'copper', tint: '#5b7a6a' },
  TIMBER: Paint = { mat: 'wood', tint: '#8b7355' },
  STEEL: Paint = { mat: 'metal', tint: '#8f9290' },
  BLUE: Paint = { mat: 'paint', tint: '#2d6b9c' },
  ROOF: Paint = { mat: 'metal', tint: '#636c6a' },
  WALL: Paint = { mat: 'ashlar', tint: '#94866f' },
  COPE: Paint = { mat: 'dressed', tint: '#a79c88' },
  GRAVEL: Paint = { mat: 'compacted', tint: '#8d8474' },
  LEAVES: Paint = { mat: 'forest', tint: '#5f4a31' },
  RUBBER: Paint = { mat: 'paint', tint: '#25282a' },
  // the memorial faces 285 degrees
  EX: V2 = [-0.2588, -0.9659],
  EY: V2 = [0.9659, -0.2588],
  TURN = Math.atan2(EX[1], EX[0]),
  /** Block metres and height above sea level to the metres of this model. */
  W = (x: number, y: number, z: number): V3 => [x - AT[0], y - AT[1], z - Z],
  bar = (m: Mesh, a: V3, b: V3, r: number, p: Paint, sides = 6) => tube(m, [a, b], r, sides, p, true)

/** Block whose walls lean in a little: half sizes below and above. */
function taper(m: Mesh, w0: number, d0: number, w1: number, d1: number, z0: number, z1: number, p: Paint) {
  const at = (x: number, y: number, z: number): V3 => [x * EX[0] + y * EY[0], x * EX[1] + y * EY[1], z],
    a: V2[] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    lo = a.map(q => at(q[0] * w0, q[1] * d0, z0)),
    hi = a.map(q => at(q[0] * w1, q[1] * d1, z1))
  for (let i = 0; i < 4; i++) m.face([lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]], p)
  m.face(hi, p)
}
const LOW: V2[] = [
    [213.5, 107],
    [216.5, 104.4],
    [219, 103],
    [222, 102.4],
    [225, 102.4],
    [228, 103],
    [231, 104.2],
    [234, 106.2],
    [236.5, 108.1],
  ],
  HIGH: V2[] = [
    [221.6, 110.9],
    [224.5, 110.1],
    [227.5, 110.2],
    [230, 111],
    [232.2, 112.6],
    [233.5, 115],
    [234.3, 118],
    [235.3, 121.5],
    [236.6, 124.5],
  ]
/** The path moved to its left, that is up the bank, by `d` metres. */
const beside = (path: V2[], d: number) =>
  path.map((q, i): V2 => {
    const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [q[0] - ((b[1] - a[1]) / l) * d, q[1] + ((b[0] - a[0]) / l) * d]
  })
/** Wall with a coping between two heights above sea level. */
function wall(p: Part, path: V2[], z0: number, z1: number, w: number) {
  const line = path.map((q): V2 => [q[0] - AT[0], q[1] - AT[1]]),
    h = w / 2,
    [a, b, c] = [z0 - Z, z1 - Z - 0.12, z1 - Z]
  sweep(
    p.m,
    line,
    [
      [h, a],
      [h, b],
      [-h, b],
      [-h, a],
    ],
    0,
    WALL,
  )
  sweep(
    p.m,
    line,
    [
      [h + 0.05, b],
      [h + 0.05, c],
      [-h - 0.05, c],
      [-h - 0.05, b],
      [h + 0.05, b],
    ],
    0,
    COPE,
  )
  sweep(
    p.hit,
    line,
    [
      [h, a],
      [h, c],
      [-h, c],
      [-h, a],
    ],
    0,
    WALL,
  )
  for (const [q, o] of [
    [line[0], line[1]],
    [line[line.length - 1], line[line.length - 2]],
  ]) {
    const turn = Math.atan2(o[1] - q[1], o[0] - q[0])
    box(p.m, [q[0], q[1], a], 0.02, w, b - a, turn, WALL)
    box(p.m, [q[0], q[1], b], 0.03, w + 0.1, 0.12, turn, COPE)
  }
}
/** Swing: a beam on two pairs of legs with two seats. `g` is the ground at either end. */
function swing(p: Part, a: V2, b: V2, top: number, g: [number, number]) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: V2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
  bar(p.m, W(...a, top), W(...b, top), 0.06, STEEL, 8)
  for (const [q, z] of [
    [a, g[0]],
    [b, g[1]],
  ] as [V2, number][])
    for (const s of [-0.75, 0.75]) {
      bar(p.m, W(...q, top), W(q[0] + n[0] * s, q[1] + n[1] * s, z - 0.1), 0.045, STEEL)
      box(p.hit, W(q[0] + n[0] * s * 0.8, q[1] + n[1] * s * 0.8, z - 0.1), 0.14, 0.14, 1.4)
    }
  for (const t of [0.32, 0.68]) {
    const c: V2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
      z = g[0] + (g[1] - g[0]) * t + 0.5
    for (const s of [-0.22, 0.22]) {
      const e: V2 = [c[0] + ((b[0] - a[0]) / l) * s, c[1] + ((b[1] - a[1]) / l) * s]
      bar(p.m, W(...e, top), W(...e, z), 0.011, STEEL, 4)
    }
    box(p.m, W(...c, z - 0.02), 0.48, 0.18, 0.04, Math.atan2(b[1] - a[1], b[0] - a[0]), RUBBER)
  }
}

export default landmark({
  title: 'Cuirassier memorial (stone body), bank walls and playground',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Münster,_Am_Kanonengraben,_Kriegerdenkmal_--_2017_--_9429.jpg (Dietmar Rabich, CC BY-SA 4.0): proportions',
    'https://commons.wikimedia.org/wiki/File:Monument_to_the_fallen_in_the_war_-_Münster_-_001.jpg (Roland Geider, public domain): stepped base',
    'aerial picture of Geobasis NRW (dl-de/zero-2-0): places, outlines and shadows of walls and playground',
    'terrain model of Geobasis NRW (dl-de/zero-2-0): height of the bank',
  ],
  at: AT,
  bearing: 180,
  z: Z,
  build({ fine }) {
    const p = new Part(),
      m = p.m
    box(m, [0, 0, -1], 5.4, 2.7, 1.15, TURN, STONE)
    box(m, [0, 0, 0.15], 5, 2.3, 0.2, TURN, STONE)
    taper(m, 2.35, 0.98, 2.28, 0.92, 0.35, 2.95, STONE)
    taper(m, 2.34, 0.98, 2.34, 0.98, 2.95, 3, COPPER)
    taper(m, 1.5, 0.72, 1.45, 0.68, 3, 4.05, STONE)
    taper(m, 1.51, 0.74, 1.51, 0.74, 4.05, 4.1, COPPER)
    box(p.hit, [0, 0, -0.4], 5.2, 2.5, 3.4, TURN)

    // ---- curved walls, and the level strip behind the lower one where the grid still slopes
    const front = beside(LOW, -0.45),
      back = beside(LOW, 2.3)
    wall(p, [back[0], ...front, back[back.length - 1]], 57.9, 61.05, 0.5)
    wall(p, HIGH, 61, 62.72, 0.4)
    // an even bank of gravel at its foot covers the peaks of the grid, which rises to the upper level in front of the wall
    const near = beside(LOW, -0.65),
      far = beside(LOW, -3.4),
      low = [58.87, 58.75, 58.69, 58.61, 58.56, 58.49, 58.46, 58.46, 58.42]
    for (let i = 0; i + 1 < near.length; i++) {
      const q = [W(...far[i], low[i]), W(...far[i + 1], low[i + 1]), W(...near[i + 1], 59.5), W(...near[i], 59.5)]
      m.face(q, GRAVEL)
      p.hit.face(q, GRAVEL)
    }
    for (let i = 0; i + 1 < front.length; i++) {
      const q = [W(...front[i], 60.9), W(...front[i + 1], 60.9), W(...back[i + 1], 60.93), W(...back[i], 60.93)]
      m.face(q, LEAVES)
      p.hit.face(q, LEAVES)
    }

    // ---- shelter with six sides
    const hub: V2 = [202.3, 90.3],
      ring = (r: number, z: number): V3[] =>
        Array.from({ length: 6 }, (_, i) => W(hub[0] + Math.cos(i * 1.0472 + 0.2) * r, hub[1] + Math.sin(i * 1.0472 + 0.2) * r, z)),
      eave = ring(3.2, 61.85),
      tip = W(...hub, 62.95)
    for (let i = 0; i < 6; i++) {
      const [a, b] = [eave[i], eave[(i + 1) % 6]]
      m.face([a, b, tip], ROOF)
      m.face([b, a, tip], TIMBER)
    }
    ring(2.7, 59.1).forEach((q, i) => {
      bar(m, q, ring(2.7, 62)[i], 0.08, TIMBER, fine ? 6 : 3)
      box(p.hit, q, 0.2, 0.2, 2.6)
    })
    if (!fine) return p

    // ---- tower with a slide, and a swing between it and the slope
    const g = 58.18
    for (const [x, y] of [
      [209.7, 82.2],
      [210.9, 82.2],
      [210.9, 83.4],
      [209.7, 83.4],
    ])
      bar(m, W(x, y, g - 0.1), W(x, y, g + 2.35), 0.06, TIMBER)
    box(m, W(210.3, 82.8, g + 1.35), 1.35, 1.35, 0.08, 0, TIMBER)
    for (const z of [g + 1.85, g + 2.2]) {
      bar(m, W(209.7, 82.2, z), W(209.7, 83.4, z), 0.03, TIMBER)
      bar(m, W(210.9, 82.2, z), W(210.9, 83.4, z), 0.03, TIMBER)
    }
    for (const x of [210.05, 210.55]) bar(m, W(x, 81.4, g - 0.05), W(x, 82.15, g + 1.6), 0.035, TIMBER)
    for (let i = 1; i < 6; i++)
      bar(m, W(210.05, 81.4 + i * 0.136, g - 0.05 + i * 0.3), W(210.55, 81.4 + i * 0.136, g - 0.05 + i * 0.3), 0.022, STEEL)
    const run: [number, number, number][] = [
      [210.4, 83.45, g + 1.43],
      [210.45, 84.1, g + 1.25],
      [210.55, 86.6, g + 0.42],
      [210.58, 87.6, g + 0.34],
    ]
    for (let i = 0; i + 1 < run.length; i++) {
      const [a, b] = [run[i], run[i + 1]],
        l = (q: [number, number, number], s: number, up: number) => W(q[0] + s, q[1], q[2] + up),
        bed = [l(a, -0.25, 0), l(a, 0.25, 0), l(b, 0.25, 0), l(b, -0.25, 0)]
      m.face(bed, BLUE)
      m.face([...bed].reverse(), BLUE)
      for (const s of [-0.25, 0.25]) {
        const side = [l(a, s, 0), l(b, s, 0), l(b, s, 0.17), l(a, s, 0.17)]
        m.face(side, BLUE)
        m.face([...side].reverse(), BLUE)
      }
    }
    bar(m, W(210.57, 87.3, g), W(210.57, 87.3, g + 0.34), 0.05, STEEL)
    box(p.hit, W(210.3, 82.6, g - 0.1), 1.4, 1.9, 2.4)
    box(p.hit, W(210.5, 85.5, g - 0.1), 0.5, 4, 0.6)
    swing(p, [206.35, 83.25], [209.35, 83.02], 61, [59.08, 58.35])
    swing(p, [219.4, 68], [217.3, 65.9], 60.35, [58.09, 58.09])

    // ---- climbing arches
    const c: V2 = [220.6, 72.7],
      [ux, uy] = [Math.cos(0.42), Math.sin(0.42)],
      hoop = (s: number, t: number, z: number) => W(c[0] + ux * s - uy * t, c[1] + uy * s + ux * t, 58.05 + z)
    for (let i = 0; i < 5; i++) {
      const s = -1.2 + i * 0.6
      tube(
        m,
        [hoop(s, -0.7, -0.1), hoop(s, -0.62, 0.8), hoop(s, -0.3, 1.32), hoop(s, 0.3, 1.32), hoop(s, 0.62, 0.8), hoop(s, 0.7, -0.1)],
        0.028,
        6,
        STEEL,
      )
    }
    for (const [t, z] of [
      [-0.66, 0.4],
      [-0.62, 0.8],
      [-0.3, 1.32],
      [0.3, 1.32],
      [0.62, 0.8],
      [0.66, 0.4],
    ])
      bar(m, hoop(-1.2, t, z), hoop(1.2, t, z), 0.024, BLUE)
    box(p.hit, hoop(0, 0, -0.1), 2.4, 1.3, 1.4, 0.42)

    // ---- rocker on a spring
    const r = [212.9, 91.2] as const
    bar(m, W(...r, 58.1), W(...r, 58.5), 0.09, RUBBER, 8)
    box(m, W(...r, 58.5), 0.95, 0.24, 0.16, 2.1, BLUE)
    bar(m, W(r[0] - 0.14, r[1] + 0.24, 58.6), W(r[0] - 0.14, r[1] + 0.24, 59), 0.025, STEEL)
    bar(m, W(r[0] - 0.34, r[1] + 0.12, 58.95), W(r[0] + 0.06, r[1] + 0.36, 58.95), 0.02, STEEL)
    box(p.hit, W(...r, 58), 0.6, 0.6, 0.8)
    return p
  },
})
