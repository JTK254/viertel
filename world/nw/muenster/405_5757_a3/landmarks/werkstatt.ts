import type { Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { windows, type Span } from './fassade.ts'

const PINK: Paint = { mat: 'plaster', tint: '#cbaa92' },
  /** The lowest strip was painted over once more, a shade redder. */ FOOT: Paint = { mat: 'plaster', tint: '#c49c87' },
  /** Cement on cracks and holes. */ PATCH: Paint = { mat: 'plaster', tint: '#a89f90' },
  ROOFING: Paint = { mat: 'roof-flat', tint: '#4a4c4a' },
  SEAM: Paint = { mat: 'roof-flat', tint: '#3d3f3e' },
  ZINC: Paint = { mat: 'metal', tint: '#6b6b66' },
  BOARD: Paint = { mat: 'metal', tint: '#9fa19e' },
  IRON: Paint = { mat: 'paint', tint: '#2c2a29' },
  /** The gap behind the boards. */ GAP: Paint = { mat: 'paint', tint: '#3a241c' },
  OAK: Paint = { mat: 'wood', tint: '#41301f' },
  STEP: Paint = { mat: 'concrete', tint: '#a8a597' },
  ALU: Paint = { mat: 'metal', tint: '#b4b6b2' },
  PAPER: Paint = { mat: 'paint', tint: '#d3d6cd' }

/** Hidden behind the shady sides, but its colour tints the light in the openings. */
const STONE: Paint = { mat: 'plaster', tint: '#c9b8a4' },
  /** Unlit panes of the door. */ GLASS: Paint = { mat: 'lacquer', tint: '#25292a' }

/** Length and depth of the house (LoD2). */
const L = 36.3,
  D = 7.53,
  /** Up to here it is higher. */ STEPS = 12.17,
  /** How far the eaves stand out. */ OVER = 0.42,
  /** Top of the redder strip. */ STRIP = 0.64
/** Heights read from the photo: where wall and eaves meet, edge of the roof, ridge. */
const LOW = { wall: 2.68, edge: 3.02, ridge: 3.38 },
  HIGH = { wall: 3.36, edge: 3.7, ridge: 3.9 }

const front = new Face([-L / 2, 0, 0], [0, -1, 0]),
  back = new Face([L / 2, D, 0], [0, 1, 0]),
  west = new Face([-L / 2, D, 0], [-1, 0, 0]),
  east = new Face([L / 2, 0, 0], [1, 0, 0])

/** Openings of the front: left, right, bottom, top. */
const DOOR: Span = [4.55, 6.54, 0.33, 3.3],
  WINDOWS: Span[] = [2.05, 7.35, 9.42].map((u): Span => [u, u + 1.33, 1.55, 3.32]),
  TALL: Span[] = [12.62, 16.46, 20.29].map((u): Span => [u, u + 3.16, -0.06, 2.63]),
  SMALL: Span[] = [24.96, 28.7, 32.42].map((u): Span => [u, u + 3.12, -0.06, 2.3])

/** A strip of wall. Openings that reach over its upper or lower edge become notches, so nothing is drawn twice. */
function strip(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, p: Paint, list: readonly Span[]) {
  const here = list.filter(o => o[0] > u0 && o[1] < u1 && o[2] < v1 && o[3] > v0).sort((a, b) => a[0] - b[0]),
    up = here.filter(o => o[3] >= v1 && o[2] > v0),
    down = here.filter(o => o[2] <= v0 && o[3] < v1),
    holes = here.filter(o => o[2] > v0 && o[3] < v1),
    ring: V2[] = [
      [u0, v0],
      ...down.flatMap(([a, b, , d]): V2[] => [
        [a, v0],
        [a, d],
        [b, d],
        [b, v0],
      ]),
      [u1, v0],
      [u1, v1],
      ...[...up].reverse().flatMap(([a, b, c]): V2[] => [
        [b, v1],
        [b, c],
        [a, c],
        [a, v1],
      ]),
      [u0, v1],
    ]
  m.face(
    ring.map(q => f.at(q[0], q[1])),
    p,
    holes.map(([a, b, c, d]) => [f.at(a, c), f.at(b, c), f.at(b, d), f.at(a, d)]),
  )
}
/** The four sides of an opening, seen from inside it. */
function reveal(m: Mesh, f: Face, [a, b, c, d]: Span, deep: number, p: Paint) {
  m.paint(p)
  m.face([f.at(a, c, 0), f.at(a, c, -deep), f.at(a, d, -deep), f.at(a, d, 0)])
  m.face([f.at(b, c, -deep), f.at(b, c, 0), f.at(b, d, 0), f.at(b, d, -deep)])
  m.face([f.at(a, d, -deep), f.at(b, d, -deep), f.at(b, d, 0), f.at(a, d, 0)])
  m.face([f.at(a, c, 0), f.at(b, c, 0), f.at(b, c, -deep), f.at(a, c, -deep)])
}
/** A flat round thing on a wall, slightly domed. */
function disc(m: Mesh, f: Face, u: number, v: number, r: number, d0: number, d1: number, p: Paint, n = 16) {
  const at = (k: number, i: number, d: number) => f.at(u + k * Math.cos((i / n) * Math.PI * 2), v + k * Math.sin((i / n) * Math.PI * 2), d)
  m.paint(p)
  m.face(Array.from({ length: n }, (_, i) => at(r * 0.8, i, d1)))
  for (let i = 0; i < n; i++) {
    m.face([at(r, i, d1 * 0.75 + d0 * 0.25), at(r, i + 1, d1 * 0.75 + d0 * 0.25), at(r * 0.8, i + 1, d1), at(r * 0.8, i, d1)])
    m.face([at(r, i, d0), at(r, i + 1, d0), at(r, i + 1, d1 * 0.75 + d0 * 0.25), at(r, i, d1 * 0.75 + d0 * 0.25)])
  }
}
/** Two leaves of upright boards with dark gaps, long strap hinges and a latch. The origin is the lower left corner of the opening. */
function gate(w: number, h: number, fine: boolean, seed: string): Part {
  const part = new Part(),
    m = part.m,
    f = new Face([0, 0, 0], [0, -1, 0])
  if (!fine) {
    f.panel(m, 0, 0, w, h, 0.01, { mat: 'wood', tint: '#a07d5e' })
    return part
  }
  const r = random(seed),
    N = 11,
    mid = w / 2,
    board = (mid - 0.09) / N
  f.panel(m, 0, 0, w, h, -0.12, GAP)
  // Each board is cut out of one plank of the wood picture, so that no painted joint runs across it.
  const cuts = [0.04, 0.2, 0.42, 0.72, 0.84, 1.06, 1.32, 1.6, 1.74, 1.95, 2.22, 2.5].map(x => {
    const one = new Part()
    new Face([0, 0, 0], [0, -1, 0]).block(one.m, x, 0.02, x + board - 0.022, h - 0.03, -0.12, -0.072, {
      mat: 'wood',
      tint: '#bb9671',
      k: 0.9 + r() * 0.16,
      uv: 0.66,
      turn: true,
    })
    return { x, one }
  })
  for (const s of [0, 1]) {
    const x = s ? mid + 0.02 : 0.07
    for (let i = 0; i < N; i++) {
      const c = cuts[(i * 5 + s * 4 + Math.floor(r() * 3)) % cuts.length]
      part.put(c.one, [x + i * board + 0.011 - c.x, 0, 0])
    }
    // hinges: a long flat iron that ends in a round eye, turning on a hook in the wall
    for (const v of [0.42, h - 0.33]) {
      const side = (u: number) => (s ? w - u : u),
        bar = (u0: number, u1: number, v0: number, v1: number, d0: number, d1: number) =>
          f.block(m, Math.min(side(u0), side(u1)), v0, Math.max(side(u0), side(u1)), v1, d0, d1, IRON)
      bar(0.03, mid - 0.2, v - 0.036, v + 0.036, -0.075, -0.052)
      bar(0, 0.075, v - 0.05, v + 0.05, -0.075, -0.02)
      bar(0.005, 0.045, v - 0.25, v - 0.05, -0.075, -0.03)
      disc(m, f, side(mid - 0.19), v, 0.055, -0.075, -0.05, IRON, 8)
      for (const u of [0.32, 0.66, 1]) if (u < mid - 0.3) disc(m, f, side(u), v, 0.014, -0.052, -0.044, ZINC, 5)
    }
  }
  f.block(m, mid - 0.045, 0.02, mid + 0.02, h - 0.03, -0.12, -0.06, { mat: 'wood', tint: '#5d4331', turn: true })
  f.block(m, mid + 0.05, 1.12, mid + 0.075, 1.5, -0.075, -0.06, IRON)
  f.block(m, mid + 0.045, 1.24, mid + 0.17, 1.265, -0.03, -0.012, IRON)
  f.block(m, mid + 0.045, 1.24, mid + 0.07, 1.265, -0.06, -0.03, IRON)
  return part
}

export default landmark({
  title: 'Workshop and garages in the yard of Bispinghof 3',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OJ4, and the official aerial picture',
    'https://commons.wikimedia.org/wiki/File:Bispinghof_2-3_EhemLandesversicherungsanstalt_B_IMG_0792.jpg (RoxFuchs, CC BY-SA 4.0), solved for its camera against the house behind',
  ],
  at: [206.815, 1.93],
  bearing: 149.8,
  z: 55.05,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    m.wear = 1.2
    // ---- Walls
    const openings = [DOOR, ...WINDOWS, ...TALL, ...SMALL],
      cut = fine ? openings : []
    for (const [u0, u1, top] of [
      [0, STEPS, HIGH.wall],
      [STEPS, L, LOW.wall],
    ]) {
      strip(m, front, u0, u1, -1, STRIP, FOOT, cut)
      strip(m, front, u0, u1, STRIP, top, PINK, cut)
    }
    /** Height of the roof at a depth of y behind the front. */
    const lid = (o: typeof LOW, y: number) => {
      const half = D / 2
      return o.ridge - (Math.abs(y - half) / (half + OVER)) * (o.ridge - o.edge)
    }
    const gable = (f: Face, u: (y: number) => number, o: typeof LOW, low: number, d = 0) => {
      const ring = [0, D / 2, D].map((y): V3 => f.at(u(y), lid(o, y) - 0.06, d))
      const foot = [f.at(u(0), low, d), f.at(u(D), low, d)]
      m.face(u(0) < u(D) ? [foot[0], foot[1], ring[2], ring[1], ring[0]] : [foot[1], foot[0], ring[0], ring[1], ring[2]], PINK)
    }
    gable(east, y => y, LOW, STRIP)
    east.panel(m, 0, -1, D, STRIP, 0, FOOT)
    gable(west, y => D - y, HIGH, STRIP)
    west.panel(m, 0, -1, D, STRIP, 0, FOOT)
    back.panel(m, 0, -1, L - STEPS, LOW.wall + 0.2, 0, PINK)
    back.panel(m, L - STEPS, -1, L, HIGH.wall + 0.2, 0, PINK)
    // where the roof steps down the end of the higher part shows
    const step = new Face([-L / 2 + STEPS, 0, 0], [1, 0, 0])
    gable(step, y => y, HIGH, 2.6)

    // ---- Roofs: roofing felt over battens, almost flat, with plastered eaves in front.
    for (const [a, b, o, e0, e1, behind] of [
      [0, STEPS, HIGH, 0.15, 0.32, 0.1],
      [STEPS, L, LOW, 0, 0.22, 0.05],
    ] as const) {
      const x0 = a - L / 2 - e0,
        x1 = b - L / 2 + e1,
        half = D / 2,
        rear = D + behind,
        z = (y: number) => lid(o, y)
      m.face(
        [
          [x0, -OVER, z(-OVER)],
          [x1, -OVER, z(-OVER)],
          [x1, half, o.ridge],
          [x0, half, o.ridge],
        ],
        ROOFING,
      )
      m.face(
        [
          [x0, half, o.ridge],
          [x1, half, o.ridge],
          [x1, rear, z(rear)],
          [x0, rear, z(rear)],
        ],
        ROOFING,
      )
      if (fine) {
        const n = Math.round((x1 - x0) / 1.02)
        for (let i = 1; i < n; i++) {
          const x = x0 + ((x1 - x0) * i) / n
          for (const [y0, y1] of [
            [-OVER, half],
            [half, rear],
          ])
            m.face(
              [
                [x - 0.03, y0, z(y0) + 0.025],
                [x + 0.03, y0, z(y0) + 0.025],
                [x + 0.03, y1, z(y1) + 0.025],
                [x - 0.03, y1, z(y1) + 0.025],
              ],
              SEAM,
            )
        }
      }
      // the slanting underside runs from the wall to the edge of the roof
      const u0 = x0 + L / 2,
        u1 = x1 + L / 2
      m.face(
        [
          front.at(u0, o.wall, 0),
          front.at(u1, o.wall, 0),
          front.at(u1, o.edge - 0.12, OVER - 0.04),
          front.at(u0, o.edge - 0.12, OVER - 0.04),
        ],
        PINK,
      )
      front.panel(m, u0, o.edge - 0.12, u1, o.edge, OVER - 0.04, ROOFING)
      // out of sight inside the eaves: the shadow of the underside alone begins too low and leaves a bright line at the top of the wall
      if (fine)
        m.face(
          [
            front.at(a, o.edge - 0.1, -0.5),
            front.at(b, o.edge - 0.1, -0.5),
            front.at(b, o.edge - 0.1, OVER - 0.08),
            front.at(a, o.edge - 0.1, OVER - 0.08),
          ],
          STONE,
        )
      // ends of the eaves, and a metal edge up the gable
      for (const [u, s] of [
        [u0, -1],
        [u1, 1],
      ]) {
        const show = (ring: V3[], p: Paint) => m.face(s < 0 ? ring : [...ring].reverse(), p),
          at = (y: number, drop: number, d = 0) => front.at(u + d * s, z(y) - drop, -y)
        show([front.at(u, o.wall, 0), front.at(u, o.edge - 0.12, OVER - 0.04), front.at(u, o.edge, OVER), at(0, 0)], PINK)
        show(
          [
            at(0, 0.13),
            at(-OVER, 0.05, 0.012),
            at(-OVER, 0, 0.012),
            at(half, 0, 0.012),
            at(rear, 0, 0.012),
            at(rear, 0.13, 0.012),
            at(half, 0.13, 0.012),
          ],
          BOARD,
        )
      }
      // underside of what stands out beyond the gable
      if (fine)
        for (const [p, q, flip] of [
          [u0, a, false],
          [b, u1, false],
        ] as const)
          if (q - p > 0.01) {
            // the eaves are closed towards the back as well
            m.face([front.at(q, o.wall, 0), front.at(p, o.wall, 0), front.at(p, z(0), 0), front.at(q, z(0), 0)], PINK)
            for (const [y0, y1] of [
              [0, half],
              [half, rear],
            ]) {
              const under = [
                front.at(p, z(y0) - 0.1, -y0),
                front.at(p, z(y1) - 0.1, -y1),
                front.at(q, z(y1) - 0.1, -y1),
                front.at(q, z(y0) - 0.1, -y0),
              ]
              m.face(flip ? under.reverse() : under, PINK)
              // the same once more inside the roof and further back: its shadow reaches up to the edge, that of the underside begins too low
              const [i, o] = p === u0 ? [q + 0.5, p + 0.03] : [p - 0.5, q - 0.03],
                [l, r] = [Math.min(i, o), Math.max(i, o)]
              m.face(
                [
                  front.at(l, z(y0) - 0.07, -y0),
                  front.at(l, z(y1) - 0.07, -y1),
                  front.at(r, z(y1) - 0.07, -y1),
                  front.at(r, z(y0) - 0.07, -y0),
                ],
                STONE,
              )
            }
          }
      back.panel(m, -x1 + L / 2, z(rear) - 0.3, -x0 + L / 2, z(rear), rear - D, ROOFING)
    }

    // ---- Gutters: half pipes on iron hooks. The higher one empties into the lower one, that one is cut in two where the small gates begin.
    const gutter = (u0: number, u1: number, z: number) => {
      const arc = fine ? 7 : 3,
        line: V2[] = Array.from({ length: arc + 1 }, (_, i) => {
          const t = Math.PI + (i / arc) * Math.PI
          return [OVER + 0.075 + Math.cos(t) * 0.072, Math.sin(t) * 0.072]
        })
      const inner = fine ? [...line].reverse().map((q): V2 => [OVER + 0.075 + (q[0] - OVER - 0.075) * 0.88, q[1] * 0.88 + 0.002]) : []
      sweep(
        m,
        [front.at(u0, 0), front.at(u1, 0)].map((q): V2 => [q[0], q[1]]),
        [...line, ...inner],
        z,
        ZINC,
      )
      if (!fine) return
      tube(m, [front.at(u0, z + 0.004, OVER + 0.147), front.at(u1, z + 0.004, OVER + 0.147)], 0.011, 5, ZINC)
      for (let u = u0 + 0.35; u < u1; u += 0.86)
        sweep(
          m,
          [front.at(u - 0.014, 0), front.at(u + 0.014, 0)].map((q): V2 => [q[0], q[1]]),
          line.map((q): V2 => [OVER + 0.075 + (q[0] - OVER - 0.075) * 1.1, q[1] * 1.1]),
          z,
          IRON,
        )
    }
    gutter(-0.2, STEPS + 0.36, HIGH.edge - 0.035)
    gutter(STEPS + 0.02, 24.42, LOW.edge - 0.035)
    gutter(24.5, L + 0.26, LOW.edge - 0.035)
    const pipe = (u: number, z: number) => {
      if (!fine) return
      tube(
        m,
        [
          front.at(u + 0.12, z - 0.05, OVER + 0.07),
          front.at(u + 0.12, z - 0.16, OVER + 0.07),
          front.at(u + 0.04, z - 0.34, OVER - 0.14),
          front.at(u, z - 0.52, 0.1),
          front.at(u, z - 0.66, 0.075),
          front.at(u, -0.1, 0.075),
        ],
        0.045,
        8,
        ZINC,
      )
      for (const v of [0.35, 1.3, 2.2]) tube(m, [front.at(u, v, 0.075), front.at(u, v + 0.045, 0.075)], 0.056, 8, IRON)
      out.stain('damp', front, u - 0.3, 0, u + 0.3, 1.1, 0.35)
    }
    pipe(24.12, LOW.edge)
    pipe(L - 0.14, LOW.edge)

    // ---- What is set into the front
    const win = windows(fine, {
        sashes: 2,
        bars: [1, 2],
        transom: 0.66,
        surround: 0,
        sill: 0,
        fw: 0.07,
        deep: 0.18,
        frame: '#e9e8e2',
        trim: PINK,
        room: 'office',
      }),
      hang = (o: Opening) => out.on(front, o.part, o.u, o.v)
    for (const w of WINDOWS) {
      hang(win(w))
      if (fine) {
        front.block(m, w[0] - 0.05, 1.47, w[1] + 0.05, 1.55, -0.12, 0.07, PINK)
        out.stain('sill', front, w[0] - 0.1, 0.7, w[1] + 0.1, 1.46, 0.5)
      }
    }
    const [big, small] = [gate(3.16, 2.69, fine, 'gross'), gate(3.12, 2.36, fine, 'klein')]
    for (const [list, part] of [
      [TALL, big],
      [SMALL, small],
    ] as const)
      for (const o of list) {
        out.on(front, part, o[0], o[2])
        if (fine) reveal(m, front, o, 0.12, PINK)
      }
    // Door: two leaves of dark oak, each with three panes over a panel, and a light of two panes above the beam.
    const [d0, d1, dz, dt] = DOOR,
      NICHE = 0.28
    if (!fine) front.panel(m, d0, dz, d1, dt, 0.01, OAK)
    else {
      const mid = (d0 + d1) / 2
      reveal(m, front, DOOR, NICHE, PINK)
      front.panel(m, d0, dz, d1, dt, -NICHE, OAK)
      front.block(m, d0, 2.64, d1, 2.76, -NICHE, 0.07 - NICHE, OAK)
      front.block(m, d0, dt - 0.05, d1, dt, -NICHE, 0.04 - NICHE, OAK)
      front.block(m, mid - 0.035, dz, mid + 0.035, dt, -NICHE, 0.055 - NICHE, OAK)
      for (const s of [-1, 1]) {
        const c = mid + s * 0.5,
          at = (u0: number, v0: number, u1: number, v1: number, d: number, p: Paint) =>
            front.block(m, c + u0, v0, c + u1, v1, -NICHE, d - NICHE, p)
        at(-0.31, 1.32, 0.31, 2.56, 0.012, GLASS)
        at(-0.4, 2.81, 0.4, 3.25, 0.012, GLASS)
        for (const v of [1.72, 2.13]) at(-0.31, v, 0.31, v + 0.03, 0.03, OAK)
        // beads round the glass, a raised panel with a ledge over it, a kicking plate
        for (const [u0, v0, u1, v1] of [
          [-0.36, 1.27, -0.31, 2.6],
          [0.31, 1.27, 0.36, 2.6],
          [-0.31, 1.27, 0.31, 1.32],
          [-0.31, 2.56, 0.31, 2.6],
        ])
          at(u0, v0, u1, v1, 0.035, OAK)
        at(-0.38, 1.15, 0.38, 1.2, 0.06, OAK)
        at(-0.3, 0.72, 0.3, 1.1, 0.02, OAK)
        at(-0.44, dz + 0.01, 0.44, 0.6, 0.012, { mat: 'metal', tint: '#34342f' })
      }
      front.block(m, mid - 0.11, 1.38, mid - 0.075, 1.66, 0.05 - NICHE, 0.062 - NICHE, ZINC)
      tube(
        m,
        [front.at(mid - 0.09, 1.55, 0.05 - NICHE), front.at(mid - 0.09, 1.55, 0.11 - NICHE), front.at(mid - 0.22, 1.55, 0.11 - NICHE)],
        0.011,
        6,
        ZINC,
      )
    }
    front.block(m, d0 - 0.08, -0.5, d1 + 0.16, dz, fine ? -NICHE : 0, 0.16, STEP)

    if (fine) {
      // ---- What hangs on the wall and stands before it. Boards and papers are blank.
      const bow: V2[] = [0, 1, 2, 3, 4, 5, 6].map(i => {
        const t = i / 6 - 0.5
        return [4.1 + t * 0.78, 0.02 + (0.25 - t * t) * 0.44]
      })
      m.paint(ALU)
      for (let i = 0; i < 6; i++) {
        const [a, b] = [bow[i], bow[i + 1]]
        m.face([front.at(a[0], 2.02, a[1]), front.at(b[0], 2.02, b[1]), front.at(b[0], 2.24, b[1]), front.at(a[0], 2.24, a[1])])
      }
      for (const v of [2.095, 2.165])
        for (let i = 0; i < 6; i++) {
          const [a, b] = [bow[i], bow[i + 1]]
          m.face(
            [
              front.at(a[0], v, a[1] + 0.002),
              front.at(b[0], v, b[1] + 0.002),
              front.at(b[0], v + 0.004, b[1] + 0.002),
              front.at(a[0], v + 0.004, a[1] + 0.002),
            ],
            IRON,
          )
        }
      m.face(
        [...bow].reverse().map(q => front.at(q[0], 2.02, q[1])),
        ALU,
      )
      m.face(
        bow.map(q => front.at(q[0], 2.24, q[1])),
        ALU,
      )
      // notice case
      const [c0, c1, c2, c3] = [10.9, 12.08, 1.28, 2.13]
      front.panel(m, c0 + 0.04, c2 + 0.04, c1 - 0.04, c3 - 0.04, 0.03, PAPER)
      for (const [a, b, c, d] of [
        [c0, c2, c1, c2 + 0.045],
        [c0, c3 - 0.045, c1, c3],
        [c0, c2 + 0.045, c0 + 0.045, c3 - 0.045],
        [c1 - 0.045, c2 + 0.045, c1, c3 - 0.045],
        [(c0 + c1) / 2 - 0.012, c2 + 0.045, (c0 + c1) / 2 + 0.012, c3 - 0.045],
      ])
        front.block(m, a, b, c, d, 0, 0.09, ALU)
      for (const [a, b, c, d, tint] of [
        [10.98, 1.36, 11.2, 1.67, '#8fa9b8'],
        [11.02, 1.75, 11.23, 2.02, '#dfe0da'],
        [11.6, 1.62, 11.81, 1.92, '#dcdcd4'],
        [11.83, 1.7, 11.99, 1.93, '#b9b3a4'],
      ] as const)
        front.panel(m, a, b, c, d, 0.034, { mat: 'paint', tint })
      front.panel(out.clear, c0 + 0.045, c2 + 0.045, c1 - 0.045, c3 - 0.045, 0.075, 'plain')
      // round lamps between the gates
      for (const u of [16.04, 32.12]) {
        disc(m, front, u, 2.5, 0.18, 0, 0.03, ALU, 18)
        disc(m, front, u, 2.5, 0.165, 0.03, 0.11, { mat: 'lacquer', tint: '#dcdad0' }, 18)
      }
      // flat lintel over the small gates
      for (const o of SMALL) front.block(m, o[0] - 0.05, 2.38, o[1] + 0.05, 2.405, 0, 0.02, PINK)
      // the box in which the upper gutter ends
      front.block(m, STEPS - 0.22, 3.04, STEPS + 0.2, 3.2, 0.1, OVER + 0.02, ZINC)
      // cement over cracks
      for (const poly of [
        [
          [11.72, 0.1],
          [11.97, 0.1],
          [11.94, 0.36],
          [12, 0.66],
          [11.83, 0.7],
          [11.78, 0.42],
        ],
        [
          [11.8, 2.2],
          [11.94, 2.2],
          [11.98, 2.75],
          [12.04, 3.3],
          [11.85, 3.3],
          [11.83, 2.8],
        ],
        [
          [10.78, 3.1],
          [11.02, 3.02],
          [11.2, 3.3],
          [10.8, 3.33],
        ],
        [
          [10.4, 0.34],
          [10.6, 0.31],
          [10.72, 0.42],
          [10.55, 0.48],
        ],
      ] as V2[][])
        m.face(
          poly.map(q => front.at(q[0], q[1], 0.006)),
          PATCH,
        )
      out.stain('ledge', front, 0.2, 2.5, 4.4, 3.3, 0.35)
      out.stain('ledge', front, 6.7, 3.35 - 0.7, 12, 3.33, 0.3)
      for (let u = 0; u < L; u += 6) out.stain('foot', front, u, 0, Math.min(L, u + 6), 0.4, 0.6)
      // bins, and a small dark one beside them
      bins(m, front, 7.22, 0.06)
      front.block(m, 6.68, 0.12, 7.04, 0.88, 0.1, 0.4, { mat: 'paint', tint: '#453d36' })
      front.block(m, 6.66, 0.86, 7.06, 0.92, 0.08, 0.42, { mat: 'paint', tint: '#3b342e' })
      front.block(m, 6.84, 0, 6.88, 0.12, 0.23, 0.27, IRON)
    }

    // ---- Out of sight behind the sides in the shade: a second sheet, or their shadow begins too late and light leaks round them.
    if (fine)
      for (const [f, l, h] of [
        [west, D, HIGH.edge],
        [back, L, LOW.edge - 0.1],
      ] as const) {
        const [a, b, d] = [0.7, l - 0.7, 0.6]
        f.panel(m, a, -1.2, b, h, -d, STONE)
        for (const [u, w] of [
          [0.03, a],
          [l - 0.03, b],
        ]) {
          const end = [f.at(u, -1.2, -0.03), f.at(w, -1.2, -d - 0.05), f.at(w, h, -d - 0.05), f.at(u, h, -0.03)]
          m.face(end, STONE)
          m.face([...end].reverse(), STONE)
        }
      }
    front.block(out.hit, 0, -1, L, 2.6, -D, 0)
    front.block(out.hit, d0 - 0.08, -0.5, d1 + 0.16, dz, 0, 0.16)
    return out
  },
})

/** Two metal bins with round lids, yellow and grey, side by side before a wall. */
export function bins(m: Mesh, front: Face, u: number, d: number) {
  const arc = (a: number, b: number, v: number, rise: number): V2[] =>
    Array.from({ length: 9 }, (_, i) => {
      const t = Math.PI * (i / 8)
      return [(a + b) / 2 + ((b - a) / 2) * Math.cos(t), v + rise * Math.sin(t)]
    })
  for (const [a, tint] of [
    [u, '#d9a514'],
    [u + 0.53, '#4a4f50'],
  ] as const) {
    const [b, d0, d1, z] = [a + 0.51, d, d + 0.4, 0],
      p: Paint = { mat: 'paint', tint },
      top = arc(a, b, 1.05, 0.24),
      ring: V2[] = [[a, z], [b, z], ...top]
    m.face(
      ring.map(q => front.at(q[0], q[1], d1)),
      p,
    )
    m.face([front.at(a, z, d0), front.at(a, z, d1), front.at(a, 1.05, d1), front.at(a, 1.05, d0)], p)
    m.face([front.at(b, z, d1), front.at(b, z, d0), front.at(b, 1.05, d0), front.at(b, 1.05, d1)], p)
    for (let i = 0; i + 1 < top.length; i++)
      m.face([front.at(...top[i], d1), front.at(...top[i], d0), front.at(...top[i + 1], d0), front.at(...top[i + 1], d1)], p)
    // the mouth under the lid, and the line of the door
    m.face(
      [[a + 0.04, 1.06] as V2, [b - 0.04, 1.06] as V2, ...arc(a + 0.04, b - 0.04, 1.06, 0.195)].map(q => front.at(q[0], q[1], d1 + 0.004)),
      {
        mat: 'paint',
        tint: '#2b2b29',
      },
    )
    front.panel(m, a + 0.02, 0.985, b - 0.02, 0.995, d1 + 0.004, { mat: 'paint', tint: '#33322d' })
  }
}
