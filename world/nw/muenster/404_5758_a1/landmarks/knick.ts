// The bend of Rottendorffweg: the gable of no. 43 with its door, and the garden before it. A white wall under tiles laid like waves runs along the street
// and steps down once. A low one with a gate, a pier and a letter box leads from its corner to the house. Beside it three steps with a rail and a potted
// olive tree, and a wall of old bricks with a row on edge on top; the hedge behind it comes from the recipe. Measured in three street pictures of
// Mapillary, two of them with solved cameras: heights are good to a hand, places to two. What the hedge hides is a guess: the steps before the door and
// the slabs between. The low border of the stairs to the cellar was seen from the air.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { far, PANE, quad, side } from './bauteile.ts'
import { bush } from './wiese.ts'

const WHITE: Paint = { mat: 'paint', tint: '#d8d8d4' },
  LIME: Paint = { mat: 'plaster', tint: '#cdccc7', uv: 1.4 },
  FOOT: Paint = { mat: 'plaster', tint: '#7f8489', uv: 1.4 },
  TILES: Paint = { mat: 'paint', tint: '#c4c3bd' },
  SHEET: Paint = { mat: 'roof-flat', tint: '#3b3c3e' },
  GATE: Paint = { mat: 'paint', tint: '#6f7b85' },
  GAPS: Paint = { mat: 'paint', tint: '#454e56' },
  STEEL: Paint = { mat: 'metal', tint: '#a4a9aa' },
  BLACK: Paint = { mat: 'paint', tint: '#26282a' },
  SAGE: Paint = { mat: 'paint', tint: '#8b9489' },
  TREAD: Paint = { mat: 'concrete', tint: '#87837a' },
  RISER: Paint = { mat: 'concrete', tint: '#4d4a43' },
  SLAB: Paint = { mat: 'concrete', tint: '#7d7b6d' },
  MORTAR: Paint = { mat: 'concrete', tint: '#8d877b' },
  CLAY: Paint = { mat: 'paint', tint: '#5d3a32' }
const LOOK = { ...PANE, frame: '#d8d8d4', fw: 0.03, room: 'dark' as const }

type At = (x: number, y: number) => V2
type On = (x: number, y: number, up?: number) => V3

/** The gable: `u` counts from its southern corner, heights are metres above the sea. */
export function gable(out: Part, at: At, base: number, fine: boolean) {
  const m = out.m,
    [a, b] = [at(31.66, 11.21), at(30.93, 19.89)],
    g = side(a, b, -base),
    L = far(a, b),
    [floor, head] = [63.88, 65.98]
  // white boards under the verge
  for (const [u0, z0, u1, z1] of [
    [-0.1, 69.37, L / 2, 72.45],
    [L / 2, 72.45, L + 0.1, 69.37],
  ])
    m.face([g.at(u0, z0 - 0.3, 0.05), g.at(u1, z1 - 0.3, 0.05), g.at(u1, z1 - 0.08, 0.05), g.at(u0, z0 - 0.08, 0.05)], WHITE)
  // a thin canopy straight over the frame of the door, dark felt on top
  g.block(m, 3.74, 66.05, 5.44, 66.17, 0, 0.62, WHITE)
  g.block(m, 3.71, 66.17, 5.47, 66.205, 0, 0.66, SHEET)
  // the door: a white frame, dark glass behind upright bars; beside it a narrow field of grey-green with the number
  if (!fine) {
    m.face(quad(g, 4.02, floor, 4.98, head, 0.03), WHITE)
    m.face(quad(g, 4.25, 64.4, 4.87, 65.84, 0.04), BLACK)
  } else {
    g.block(m, 4.02, floor, 4.12, head, 0, 0.05, WHITE)
    g.block(m, 4.88, floor, 4.98, head, 0, 0.05, WHITE)
    g.block(m, 4.12, 65.88, 4.88, head, 0, 0.05, WHITE)
    m.face(quad(g, 4.12, floor, 4.88, 64.42, 0.028), WHITE)
    m.face(quad(g, 4.12, 64.42, 4.23, 65.88, 0.028), WHITE)
    out.panes.add(g, 4.23, 64.42, 4.88, 65.88, 0.012, LOOK, 0)
    for (let i = 0; i < 8; i++) g.block(m, 4.262 + i * 0.077, 64.44, 4.296 + i * 0.077, 65.86, 0.014, 0.04, WHITE)
    g.block(m, 4.15, 64.86, 4.19, 65.02, 0.028, 0.075, STEEL)
    g.block(m, 3.73, floor, 4.02, 66.05, 0, 0.02, SAGE)
    const [x, y, z] = g.at(3.875, 65.72, 0.026)
    out.signs.push({
      text: '43',
      at: [x, y, z],
      bearing: (Math.atan2(g.n[0], g.n[1]) * 180) / Math.PI,
      w: 0.2,
      h: 0.15,
      kind: 'letters',
      fg: '#23262a',
    })
    // a lamp, the plate of a vent
    g.block(m, 5.24, 65.65, 5.36, 65.89, 0, 0.1, BLACK)
    g.block(m, 5.26, 65.6, 5.34, 65.65, 0.02, 0.09, WHITE)
    g.block(m, 1.98, 66.15, 2.16, 66.37, 0, 0.02, { mat: 'paint', tint: '#b9bcbd' })
    for (let i = 0; i < 4; i++) g.block(m, 2.005, 66.185 + i * 0.045, 2.135, 66.21 + i * 0.045, 0.02, 0.026, BLACK)
  }
  // five steps down to the slabs
  for (const [d, z] of [
    [0.95, floor],
    [1.23, floor - 0.155],
    [1.51, floor - 0.31],
    [1.79, floor - 0.465],
    [2.07, floor - 0.62],
  ]) {
    g.block(m, 3.72, 62.8, 5.24, z - 0.045, 0, d - 0.02, RISER)
    g.block(m, 3.7, z - 0.045, 5.26, z, 0, d, TREAD)
    g.block(out.hit, 3.7, 62.8, 5.26, z, 0, d)
  }
}

/** The upper side of one tile, from the left to the right. */
const WAVE = [0.012, 0.022, 0.04, 0.058, 0.066, 0.05],
  PITCH = 0.18
/** Tiles laid across the top of a wall from `a` to `b`, reaching `w` to both sides. */
function waves(m: Mesh, a: V3, b: V3, w: number, fine: boolean) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = fine ? Math.round(L / PITCH) * WAVE.length : 1,
    p = (i: number, d: number, up: number): V3 => {
      const s = (L * i) / n
      return [a[0] + t[0] * s + t[1] * d, a[1] + t[1] * s - t[0] * d, a[2] + ((b[2] - a[2]) * i) / n + up]
    },
    top = (i: number) => (fine ? WAVE[i % WAVE.length] : 0.045),
    low = -0.03
  m.paint(TILES)
  for (let i = 0; i < n; i++) {
    const [h, k] = [top(i), top(i + 1)]
    m.face([p(i, w, h), p(i + 1, w, k), p(i + 1, -w, k), p(i, -w, h)])
    m.face([p(i, w, low), p(i + 1, w, low), p(i + 1, w, k), p(i, w, h)])
    m.face([p(i + 1, -w, low), p(i, -w, low), p(i, -w, h), p(i + 1, -w, k)])
  }
  m.face([p(0, -w, low), p(0, w, low), p(0, w, top(0)), p(0, -w, top(0))])
  m.face([p(n, w, low), p(n, -w, low), p(n, -w, top(n)), p(n, w, top(n))])
  for (const s of [-1, 1]) {
    const q = [p(0, s * w, low), p(n, s * w, low), p(n, s * (w - 0.08), low), p(0, s * (w - 0.08), low)]
    m.face(s > 0 ? q.reverse() : q)
  }
}
/** A line, a little longer at both ends. */
function longer(path: V3[], by: number): V3[] {
  const on = (p: V3, q: V3): V3 => {
    const k = by / Math.hypot(p[0] - q[0], p[1] - q[1])
    return [p[0] + (p[0] - q[0]) * k, p[1] + (p[1] - q[1]) * k, p[2]]
  }
  return [on(path[0], path[1]), ...path.slice(1, -1), on(path.at(-1)!, path.at(-2)!)]
}
/** A white wall 24 cm thick along a line, its top `h` over the line, on a grey foot. Its first piece may rise by `more`. */
function white(out: Part, path: V3[], h: number, ground: V3[], fine: boolean, more = 0) {
  const m = out.m
  sweep(
    m,
    path,
    [
      [0.12, -1.1],
      [0.12, h],
      [-0.12, h],
      [-0.12, -1.1],
    ],
    0,
    LIME,
  )
  sweep(
    m,
    longer(ground, 0.015),
    [
      [0.135, -0.4],
      [0.135, 0.32],
      [-0.135, 0.32],
      [-0.135, -0.4],
    ],
    0,
    FOOT,
  )
  if (more)
    sweep(
      m,
      path.slice(0, 2),
      [
        [0.12, h - 0.02],
        [0.12, h + more],
        [-0.12, h + more],
        [-0.12, h - 0.02],
      ],
      0,
      LIME,
    )
  const low = h
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      h = i ? low : low + more
    waves(m, [a[0], a[1], a[2] + h], [b[0], b[1], b[2] + h], 0.165, fine)
    box(
      out.hit,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2]) - 1.1],
      l,
      0.26,
      h + 1.14,
      Math.atan2(b[1] - a[1], b[0] - a[0]),
    )
    if (!fine) continue
    const z = Math.min(a[2], b[2]),
      v = Math.min(ground[i][2], ground[i + 1][2]) - z
    for (const f of [side([b[0], b[1]], [a[0], a[1]], z), side([a[0], a[1]], [b[0], b[1]], z)]) {
      out.stain('ledge', f, 0.05, h - 0.55, l - 0.05, h - 0.04, 0.35, 0.128)
      out.stain('damp', f, 0.05, v + 0.32, l - 0.05, v + 0.75, 0.3, 0.128)
    }
  }
}
/** A low wall of old bricks along a line on the ground, with a row on edge on top. */
function bricks(out: Part, path: V3[], h: number, seed: string, fine: boolean) {
  const m = out.m,
    r = random(seed),
    top = h - 0.12
  sweep(
    m,
    path,
    [
      [0.12, -0.35],
      [0.12, top],
      [-0.12, top],
      [-0.12, -0.35],
    ],
    0,
    { mat: 'brick', tint: '#5a433d' },
  )
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
      p = (s: number, up: number): V3 => [
        a[0] + ((b[0] - a[0]) * s) / l,
        a[1] + ((b[1] - a[1]) * s) / l,
        a[2] + ((b[2] - a[2]) * s) / l + up,
      ]
    box(out.hit, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2]) - 0.3], l, 0.26, h + 0.3 + Math.abs(a[2] - b[2]) / 2, turn)
    if (!fine) {
      box(m, p(l / 2, top), l, 0.24, 0.12, turn, { mat: 'brick', tint: '#523d38' })
      continue
    }
    // the bed of mortar, then brick by brick; some are white with lime, some green with moss
    const n = Math.round(l / 0.077)
    sweep(
      m,
      [p(0, top), p(l, top)],
      [
        [0.112, -0.01],
        [0.112, 0.105],
        [-0.112, 0.105],
        [-0.112, -0.01],
      ],
      0,
      MORTAR,
    )
    for (let k = 0; k < n; k++)
      box(m, p((l * (k + 0.5)) / n, top), l / n - 0.012, 0.242, r.range(0.112, 0.122), turn, {
        mat: 'concrete',
        tint: r.pick(['#58403a', '#624840', '#513b38', '#6a4b41', '#4b3936', '#58403a', '#624840', '#7a6f66', '#5c5344']),
        k: r.range(0.85, 1.1),
      })
    const f = side([a[0], a[1]], [b[0], b[1]], Math.min(a[2], b[2]))
    out.stain('damp', f, 0.05, 0, l - 0.05, 0.4, 0.6, 0.124)
  }
}

/** Everything between the pavement and the gable. */
export function bend(out: Part, on: On, base: number, fine: boolean) {
  const m = out.m,
    TOP = 64.62 - base,
    along = (list: V2[]) => list.map(q => on(...q))
  // the wall on the street: 1.8 m up to where it turns a little, then a hand lower
  const line = along([
    [36.256, 13.72],
    [35.75, 10],
    [35.12, 6],
    [34.75, 2.6],
  ])
  white(out, line, 1.6, line, fine, 0.2)
  // the low wall to the house, with the gate in it
  for (const [x0, x1] of [
    [36.1, 34.42],
    [33.38, 31.5],
  ]) {
    const [a, b] = along([
      [x0, 13.6],
      [x1, 13.6],
    ])
    white(
      out,
      [
        [a[0], a[1], TOP - 1],
        [b[0], b[1], TOP - 1],
      ],
      1,
      [a, b],
      fine,
    )
  }
  {
    const [a, b] = along([
        [34.42, 13.6],
        [33.38, 13.6],
      ]),
      z = b[2] + 0.05,
      w = a[0] - b[0]
    box(m, [(a[0] + b[0]) / 2, a[1], z], w, 0.024, TOP - 0.06 - z, 0, GAPS, true)
    box(out.hit, [(a[0] + b[0]) / 2, a[1], z - 0.3], w, 0.1, TOP - z + 0.3)
    if (fine) {
      for (let i = 0; i < 10; i++) {
        const x = b[0] + (w * (i + 0.5)) / 10
        box(m, [x, a[1], z - 0.02], w / 10 - 0.008, 0.05, TOP - 0.05 - z, 0, GATE, true)
      }
      // two hinges at the pier, a latch at the other end
      for (const [x, v] of [
        [0.06, 0.24],
        [0.06, 1.1],
        [w - 0.08, 0.75],
      ])
        box(m, [b[0] + x, a[1], z + v], 0.09, 0.075, x > 0.5 ? 0.16 : 0.06, 0, BLACK, true)
      // the letter box on the pier: a silver case, its flap in shadow
      const [px, py] = on(32.82, 13.6)
      box(m, [px, py + 0.12 + 0.065, TOP - 0.44], 0.36, 0.13, 0.37, 0, STEEL, true)
      box(m, [px, py + 0.12 + 0.08, TOP - 0.42], 0.3, 0.13, 0.07, 0, BLACK, true)
      box(m, [px, py + 0.12 + 0.07, TOP - 0.07], 0.39, 0.15, 0.02, 0, STEEL, true)
    }
  }
  // the low border round the stairs to the cellar
  {
    const p = along([
      [32.83, 13.45],
      [32.83, 9.9],
      [31.78, 9.86],
    ])
    sweep(
      m,
      p,
      [
        [0.08, -0.3],
        [0.08, 0.42],
        [-0.08, 0.42],
        [-0.08, -0.3],
      ],
      0,
      LIME,
    )
    for (let i = 0; i < 2; i++)
      box(
        out.hit,
        [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2, p[i][2] - 0.3],
        far([p[i][0], p[i][1]], [p[i + 1][0], p[i + 1][1]]),
        0.18,
        0.72,
        Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]),
      )
  }
  // the old bricks along the pavement, and the short piece between the steps and the white wall
  bricks(
    out,
    along([
      [36.15, 16.06],
      [36.05, 19.3],
      [34.3, 22],
      [31.4, 22.6],
    ]),
    0.55,
    'bricks',
    fine,
  )
  bricks(
    out,
    along([
      [36.17, 13.76],
      [36.16, 14.84],
    ]),
    0.55,
    'short',
    fine,
  )
  // three steps from the pavement, then slabs that run level with the lawn after a metre
  const foot = on(36.3, 15.45)[2],
    rise = 0.117,
    X = (x: number) => on(x, 0)[0],
    [y0, y1] = [on(36, 14.9)[1], on(36, 16)[1]]
  for (let i = 0; i < 3; i++) {
    const [x0, x1, z] = [X(36 - i * 0.3), X(36.3 - i * 0.3), foot + rise * (i + 1)],
      c: V3 = [(x0 + x1) / 2, (y0 + y1) / 2, foot - 0.4]
    if (i < 2) {
      box(m, c, x1 - x0, y1 - y0, z - 0.05 - foot + 0.4, 0, RISER)
      box(m, [c[0] + 0.01, c[1], z - 0.05], x1 - x0 + 0.02, y1 - y0, 0.05, 0, TREAD)
      box(out.hit, c, x1 - x0, y1 - y0, z - foot + 0.4)
    }
  }
  const edge = X(35.7),
    n = 5
  for (let i = 0; i < n; i++) {
    const x1 = edge - i * 0.5,
      x0 = x1 - (fine ? 0.488 : 0.5),
      z = (x: number) => foot + rise * 3 + Math.min(0, (on(33.4, 15.45)[2] + 0.012 - foot - rise * 3) * Math.min(1, (edge - x) / 1.6)),
      q = (x: number, y: number, up = 0): V3 => [x, y, z(x) + up]
    const lid = [q(x0, y0), q(x1, y0), q(x1, y1), q(x0, y1)]
    m.face(lid, i ? SLAB : TREAD)
    out.hit.face(lid)
    m.paint(RISER)
    m.face([q(x0, y0, -0.35), q(x1, y0, -0.35), q(x1, y0), q(x0, y0)])
    m.face([q(x1, y1, -0.35), q(x0, y1, -0.35), q(x0, y1), q(x1, y1)])
    if (!i) for (const o of [m, out.hit]) o.face([q(x1, y0, -0.45), q(x1, y1, -0.45), q(x1, y1), q(x1, y0)])
  }
  if (!fine) return
  // the rail: up from the pavement, round, and back along the steps
  {
    const y = y1 - 0.03,
      top = foot + 0.98,
      up = rise * 3
    tube(
      m,
      [
        [X(36.4), y, foot - 0.1],
        [X(36.4), y, top - 0.12],
        [X(36.35), y, top - 0.03],
        [X(36.26), y, top + 0.01],
        [X(35.5), y, top + up - 0.04],
        [X(35.42), y, top + up - 0.08],
        [X(35.38), y, top + up - 0.17],
        [X(35.38), y, foot + up - 0.1],
      ],
      0.017,
      8,
      { mat: 'paint', tint: '#a7abab' },
    )
    box(out.hit, [X(35.89), y, foot - 0.2], 1.04, 0.06, 1.4)
  }
  // the pot with the olive tree
  {
    const p = on(35.13, 14.6),
      z = foot + rise * 3 - 0.14
    box(m, [p[0], p[1], z - 0.09], 0.36, 0.36, 0.43, 0.06, CLAY)
    box(m, [p[0], p[1], z + 0.3], 0.31, 0.31, 0.045, 0.06, { mat: 'soil', tint: '#4a3d30' })
    tube(
      m,
      [
        [p[0], p[1], z + 0.3],
        [p[0] + 0.02, p[1] - 0.03, z + 0.62],
        [p[0] - 0.02, p[1] + 0.01, z + 1.0],
      ],
      i => 0.021 - i * 0.004,
      6,
      { mat: 'bark', tint: '#6d6559' },
    )
    out.put(bush('olive', 0.25, 0.46), [p[0] - 0.02, p[1] + 0.01, z + 0.86])
    box(out.hit, [p[0], p[1], z - 0.2], 0.36, 0.36, 0.545, 0.06)
  }
}

/** The windows in the slope to the north, from the air: [x, y, z, width, length]. */
const LIGHTS = [
  [1.9, 15.5, 71.05, 0.45, 1.05],
  [5.3, 16.25, 70.67, 0.7, 1.15],
  [7.25, 16.35, 70.7, 0.6, 1.25],
  [8.9, 16.5, 70.68, 0.65, 1.15],
  [12.2, 16.6, 70.88, 1, 1.15],
  [14.5, 18.4, 69.84, 0.4, 0.45],
  [14.9, 16.5, 71.07, 0.45, 0.8],
  [17.8, 17, 71.09, 0.5, 0.7],
  [20, 17.15, 71.09, 1.3, 0.8],
  [22.65, 17.55, 70.95, 1.1, 0.95],
  [26.2, 17.9, 70.49, 0.5, 0.7],
  [28.7, 17.9, 70.64, 0.5, 0.7],
]
/** Its chimneys: middle, the roof there, their tops (surface model), width and depth, and whether sheet-metal hoods lie on them. */
const STACKS: [number, number, number, number, number, number, boolean][] = [
  [0.4, 14.45, 71.7, 72.8, 0.8, 0.6, false],
  [6.4, 14.85, 71.7, 72.75, 0.95, 0.95, false],
  [14.2, 15.45, 71.7, 73.2, 1.3, 0.85, true],
  [20, 15.95, 71.9, 73.2, 1.3, 0.85, true],
  [24.2, 15.85, 71.8, 73, 0.75, 1.3, false],
  [28.55, 14.95, 72.2, 73, 0.6, 0.6, false],
]
function stacks(out: Part, at: At, base: number, fine: boolean) {
  const TURN = 0.075,
    BODY: Paint = { mat: 'plaster', tint: '#98938a' }
  for (const [x, y, roof, top, w, d, hoods] of STACKS) {
    const up = (z: number, dy = 0) => [...at(x - dy * TURN, y + dy), z - base] as V3
    box(out.m, up(roof - 0.5), w, d, top - roof + (hoods ? 0.22 : 0.44), TURN, BODY)
    if (hoods) {
      // two hoods side by side over a dark gap
      if (fine) box(out.m, up(top - 0.28), w - 0.12, d - 0.12, 0.16, TURN, BLACK)
      for (const s of [-1, 1]) box(out.m, up(top - 0.12, s * 0.27), w + 0.2, 0.46, 0.1, TURN, { mat: 'metal', tint: '#c9cac7' }, true)
      continue
    }
    if (!fine) continue
    box(out.m, up(top - 0.06), w + 0.1, d + 0.1, 0.06, TURN, { mat: 'concrete', tint: '#8d8981' }, true)
    const n = d > 1 ? [-0.32, 0.32] : [0]
    for (const s of n) box(out.m, up(top, s), 0.34, 0.34, 0.012, TURN, BLACK)
  }
  // the board the sweep walks on
  box(out.m, [...at(5.2, 14.4), 72.06 - base] as V3, 1.65, 0.25, 0.04, TURN, { mat: 'metal', tint: '#8b8e8e' }, true)
}
export function lights(out: Part, at: At, base: number, fine: boolean) {
  for (const [x, y, z, w, l] of LIGHTS) {
    const f = new Face([...at(x, y), z - base] as V3, [-0.04, 0.56, 0.827])
    // the tiles of the kit lie some fingers over the surveyed slope
    f.block(out.m, -w / 2, -l / 2, w / 2, l / 2, -0.1, 0.19, { mat: 'metal', tint: '#6f7476' })
    if (fine) out.panes.add(f, -w / 2 + 0.05, -l / 2 + 0.05, w / 2 - 0.05, l / 2 - 0.05, 0.198, { ...LOOK, frame: '#5d6163', fw: 0.03 }, 0)
    else out.m.face(quad(f, -w / 2 + 0.07, -l / 2 + 0.07, w / 2 - 0.07, l / 2 - 0.07, 0.21), BLACK)
  }
  stacks(out, at, base, fine)
}
