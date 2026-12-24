// What people leave in their cars. Every kind of car has two mixes of it, one for each trim, so that a row of parked cars looks lived in.
// Nothing here carries writing, and nothing lies where the driver sits or looks.
import { ONLY, type CarKind } from './cars.ts'
import { loft } from './loft.ts'
import { unit, type Mesh, type Paint, type V2, type V3 } from './mesh.ts'
import { Face } from './shapes.ts'

const matt = (tint: string): Paint => ({ mat: 'plain', tint }),
  PAPER = matt('#e4e3dd'),
  INK = matt('#3a3d42'),
  BLUE = matt('#1f56a8'),
  GREEN = matt('#2f8f3e'),
  STRAW = matt('#d3bd8f')

/** Planes that things lie on: u runs to the car's left and v to its rear. */
export type Places = {
  /** Inside of the windscreen, low on the passenger's side. */ pane: Face | null
  /** Top of the dashboard on the passenger's side, as near to the windscreen as things slide. */ dash: Face
  /** Cover over the boot or shelf under the rear window: middle of its front edge, and how deep it is. Things on it know how far they lie
   *  from the glass (`back`). */ shelf: Face | null
  depth: number
}
type Thing = (m: Mesh, P: Places, fine: boolean) => void

/** The same plane from another origin, turned counter-clockwise as seen from its front, and then leaning towards its `v`. */
const moved = (F: Face, u: number, v: number, turn = 0, lean = 0) => {
    const to = (a: V3, b: V3, t: number) => [0, 1, 2].map(k => a[k] * Math.cos(t) + b[k] * Math.sin(t)) as unknown as V3
    return new Face(F.at(u, v), to(F.n, F.b, lean), lean ? F.t : to(F.t, F.b, turn))
  },
  disc = (F: Face, r: number, n: number, d: number) =>
    Array.from({ length: n }, (_, i) => F.at(r * Math.cos((i / n) * Math.PI * 2), r * Math.sin((i / n) * Math.PI * 2), d))

/** Every car in the middle of a German town has the green badge for the low emission zone, with a field for its number. */
const badge: Thing = (m, { pane: F }, fine) => {
  if (!F) return
  m.face(disc(F, 0.04, fine ? 12 : 6, 0), GREEN)
  if (!fine) return
  F.panel(m, -0.027, -0.022, 0.027, -0.007, 0.0008, PAPER)
  m.face(disc(F, 0.04, 8, -0.0008).reverse(), PAPER)
}
/** Parking disc: a blue card with a window that shows the hours. */
const dial =
  (u: number, turn: number): Thing =>
  (m, { dash }, fine) => {
    const F = moved(dash, u, 0.085, turn)
    F.panel(m, -0.055, -0.075, 0.055, 0.075, 0.003, BLUE)
    if (!fine) return F.panel(m, -0.036, -0.03, 0.036, 0.012, 0.005, PAPER)
    const at = (r: number, a: number, k = 0): V3 =>
      F.at(r * Math.cos(a) - k * Math.sin(a), r * Math.sin(a) + k * Math.cos(a) - 0.034, 0.0036)
    m.face(
      Array.from({ length: 7 }, (_, i) => at(0.045, (i / 6) * Math.PI)),
      PAPER,
    )
    m.paint(INK)
    for (const a of [0.45, 1, 1.57, 2.14, 2.7])
      m.face([at(0.03, a, -0.0016), at(0.039, a, -0.0016), at(0.039, a, 0.0016), at(0.03, a, 0.0016)].map(p => [p[0], p[1], p[2] + 6e-4]))
    m.face([F.at(-0.009, 0.026, 0.0036), F.at(0.009, 0.026, 0.0036), F.at(0, 0.052, 0.0036)], PAPER)
  }
/** Ticket from a parking meter. */
const ticket =
  (u: number, turn: number): Thing =>
  (m, { dash }, fine) => {
    const F = moved(dash, u, 0.07, turn)
    F.panel(m, -0.037, -0.055, 0.037, 0.055, 0.003, PAPER)
    if (fine)
      for (const [v, h, w] of [
        [0.034, 0.006, 0.026],
        [0.014, 0.0025, 0.026],
        [0.004, 0.0025, 0.018],
      ])
        F.panel(m, -0.026, v, -0.026 + 2 * w, v + h, 0.0038, INK)
  }
/** A box of tissues, the next one already half out. */
const tissues =
  (u: number, back: number, tint: string): Thing =>
  (m, { shelf, depth }, fine) => {
    if (!shelf) return
    const F = moved(shelf, u, depth - back, 0.12)
    F.block(m, -0.115, -0.058, 0.115, 0.058, 0, 0.072, matt(tint))
    if (!fine) return
    F.panel(m, -0.07, -0.02, 0.07, 0.02, 0.0726, PAPER)
    const puff = [
      F.at(-0.042, -0.006, 0.072),
      F.at(0.044, 0.006, 0.072),
      F.at(0.03, 0.016, 0.118),
      F.at(-0.008, -0.012, 0.132),
      F.at(-0.034, 0.01, 0.112),
    ]
    m.face(puff, PAPER)
    m.face([...puff].reverse(), PAPER)
  }
/** Straw hat with a dark band. It leans against the head restraints and shows its top to whoever stands behind the car. */
const hat: Thing = (m, { shelf }, fine) => {
  if (!shelf) return
  const F = moved(shelf, 0.14, 0.125, 0, 1.2),
    n = fine ? 12 : 7,
    // [radius, height]: brim, band, crown and the hollow in its top
    rows: V2[] = fine
      ? [
          [0.146, 0],
          [0.094, 0.012],
          [0.09, 0.034],
          [0.082, 0.07],
          [0.056, 0.09],
          [0, 0.076],
        ]
      : [
          [0.146, 0],
          [0.092, 0.012],
          [0.08, 0.08],
          [0, 0.08],
        ],
    ring = rows.map(([r, h]) =>
      Array.from({ length: n }, (_, i) =>
        F.at(r * 0.94 * Math.cos((i / n) * Math.PI * 2), r * 1.06 * Math.sin((i / n) * Math.PI * 2) - 0.155, h),
      ),
    )
  loft(m, ring, r => (fine && r === 1 ? INK : STRAW), { ring: true, out: F.n, edge: 0.5 })
  m.face([...ring[0]].reverse(), STRAW)
}
/** First-aid box with its white cross, leaning like the hat. */
const aid: Thing = (m, { shelf }) => {
  if (!shelf) return
  const F = moved(shelf, -0.27, 0.15, 0, 0.95)
  F.block(m, -0.13, -0.17, 0.13, 0, 0, 0.065, matt('#2b6b48'))
  for (const [u, v] of [
    [0.058, 0.019],
    [0.019, 0.058],
  ])
    F.panel(m, -u, -0.085 - v, u, -0.085 + v, 0.067, PAPER)
}
/** A folded blanket with stripes. */
const blanket =
  (u: number, back: number, a: string, b: string): Thing =>
  (m, { shelf, depth }, fine) => {
    if (!shelf) return
    const F = moved(shelf, u, depth - back, -0.2),
      [A, B] = [matt(a), matt(b)],
      us = fine ? [-0.2, -0.13, -0.105, 0.0, 0.025, 0.13, 0.155, 0.2] : [-0.2, 0.2],
      side: V2[] = [
        [-0.14, 0],
        [-0.142, 0.05],
        [-0.12, 0.066],
        [0.12, 0.068],
        [0.142, 0.05],
        [0.14, 0],
      ]
    loft(
      m,
      us.map(u => (fine ? side : [side[0], side[2], side[3], side[5]]).map(([v, d]) => F.at(u, v, d))),
      r => (r % 2 ? B : A),
      { out: F.n, edge: 0.3 },
    )
    for (const s of [0, us.length - 1]) {
      const end = side.map(([v, d]) => F.at(us[s], v, d))
      m.face(s ? end.reverse() : end, A)
    }
  }
/** Something for the head: a round crown and a peak in front. `rows`: [radius, height] from below. */
function headgear(m: Mesh, F: Face, rows: readonly V2[], n: number, peak: number, tint: string) {
  const at = (r: number, a: number, h: number) => F.at(r * 1.12 * Math.cos(a), r * 0.95 * Math.sin(a), h),
    [[r, h]] = rows,
    k = n > 8 ? 4 : 2
  loft(
    m,
    rows.map(([r, h]) => Array.from({ length: n }, (_, i) => at(r, (i / n) * Math.PI * 2, h))),
    matt(tint),
    { ring: true, out: F.n, edge: 0.3 },
  )
  loft(
    m,
    [0, 1].map(j =>
      Array.from({ length: k + 1 }, (_, i) => {
        const a = (i / k - 0.5) * 2.2
        return at(r - 0.004 + j * peak * Math.cos(a) ** 0.6, a, h + 0.014 - j * 0.01)
      }),
    ),
    { mat: 'plain', tint, k: 0.75 },
    { out: F.n },
  )
}
/** A newspaper, folded: headline, picture and columns are no more than grey fields. */
const news =
  (u: number, turn: number): Thing =>
  (m, { dash }, fine) => {
    const F = moved(dash, u, 0.14, turn)
    F.block(m, -0.15, -0.105, 0.15, 0.105, 0, 0.014, matt('#cfcdc4'))
    if (!fine) return F.panel(m, -0.13, -0.03, 0.02, 0.085, 0.0175, matt('#75848b'))
    F.panel(m, -0.135, -0.09, 0.1, -0.066, 0.0165, INK)
    F.panel(m, -0.135, -0.052, 0.025, 0.06, 0.0165, matt('#6d7f88'))
    for (const [a, b, c, d] of [
      [0.04, -0.052, 0.135, -0.004],
      [0.04, 0.008, 0.135, 0.09],
      [-0.135, 0.07, 0.025, 0.09],
    ])
      F.panel(m, a, b, c, d, 0.0165, matt('#a8a7a0'))
  }
/** A road atlas in its yellow cover. */
const atlas =
  (u: number, turn: number): Thing =>
  (m, { dash }, fine) => {
    const F = moved(dash, u, 0.15, turn)
    F.block(m, -0.105, -0.14, 0.105, 0.14, 0, 0.011, matt('#c79a35'))
    F.panel(m, -0.105, 0.02, 0.105, 0.115, 0.0135, matt('#5f7f63'))
    if (!fine) return
    // a road across the picture, and a field for the title
    m.face([F.at(-0.105, 0.036, 0.016), F.at(0.105, 0.078, 0.016), F.at(0.105, 0.09, 0.016), F.at(-0.105, 0.046, 0.016)], PAPER)
    F.panel(m, -0.085, -0.09, 0.05, -0.055, 0.0135, PAPER)
  }
/** Papers of a craftsman and his helmet, behind the windscreen of a van. */
const work: Thing = (m, { dash }, fine) => {
  for (const [u, v, turn, w, h] of fine
    ? [
        [0.14, 0.13, 0.25, 0.105, 0.148],
        [0.18, 0.12, -0.12, 0.105, 0.148],
        [-0.26, 0.14, 0.5, 0.074, 0.105],
      ]
    : [[0.16, 0.13, 0.1, 0.13, 0.15]])
    moved(dash, u, v, turn).panel(m, -w, -h, w, h, 0.003 + 0.002 * u, PAPER)
  const F = moved(dash, -0.08, 0.21, -2),
    yellow = '#d9a520'
  headgear(
    m,
    F,
    fine
      ? [
          [0.142, 0.002],
          [0.121, 0.016],
          [0.114, 0.068],
          [0.074, 0.112],
          [0, 0.126],
        ]
      : [
          [0.142, 0.006],
          [0.11, 0.07],
          [0, 0.126],
        ],
    fine ? 12 : 6,
    0.05,
    yellow,
  )
  if (!fine) return
  // the ridge that makes it stiff
  const line: V2[] = [
    [-0.132, 0.03],
    [-0.12, 0.084],
    [-0.06, 0.128],
    [0.06, 0.128],
    [0.12, 0.084],
    [0.132, 0.03],
  ]
  loft(
    m,
    line.map(([u, d]) => [-1, 1].map(s => F.at(u, s * 0.014, d))),
    matt(yellow),
    { out: F.n, edge: 0.3 },
  )
}
/** Screen against the sun, rolled up at the foot of the windscreen, whose bow it follows. */
const screen: Thing = (m, { dash }, fine) => {
  const F = moved(dash, 0.02, 0.085, -0.27),
    [silver, back] = [matt('#b4b9bc'), matt('#26344c')],
    us = fine ? [-0.29, -0.16, -0.135, 0.135, 0.16, 0.29] : [-0.29, 0.29],
    n = fine ? 9 : 5,
    round = (u: number, r: number, d: number) =>
      Array.from({ length: n }, (_, i) => F.at(u, r * Math.cos((i / n) * Math.PI * 2), d + r * Math.sin((i / n) * Math.PI * 2)))
  loft(
    m,
    us.map(u => round(u, 0.036, 0.036)),
    r => (r % 2 ? back : silver),
    { ring: true, edge: 0.5 },
  )
  for (const u of [us[0], us[us.length - 1]]) m.face(u < 0 ? round(u, 0.036, 0.036).reverse() : round(u, 0.036, 0.036), back)
}
/** Cushion that leans against the head restraints and shows its checks to whoever stands behind the car. */
const cushion: Thing = (m, { shelf }, fine) => {
  if (!shelf) return
  const F = moved(shelf, 0.3, 0.125, 0, 1.05),
    n = fine ? 4 : 1,
    [a, b] = [matt('#a8483a'), matt('#d8c9a6')],
    at = (i: number, j: number): V3 => {
      const [x, y] = [(i / n) * 2 - 1, (j / n) * 2 - 1],
        // its corners are drawn out, its middle is thick
        k = 1 - 0.1 * (1 - x * x) * Math.abs(y) - 0.1 * (1 - y * y) * Math.abs(x)
      return F.at(0.155 * x * k, -0.135 * (1 + y * k), 0.012 + 0.065 * (1 - x ** 4) * (1 - y ** 4))
    },
    rows = Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => at(i, j)))
  loft(m, rows, (r, c) => ((r + c) % 2 ? b : a), { out: F.n, edge: 0.2 })
  m.face(
    [
      ...rows[0],
      ...rows.slice(1, -1).map(r => r[n]),
      ...[...rows[n]].reverse(),
      ...rows
        .slice(1, -1)
        .map(r => r[0])
        .reverse(),
    ],
    a,
  )
}

const MIX: Record<CarKind, [Thing[], Thing[]]> = {
  hatch: [
    [dial(0.05, 0.1), tissues(0.26, 0.16, '#7fb0c4')],
    [ticket(0.02, 0.16), blanket(0.2, 0.24, '#8f2f2c', '#d9cdb2')],
  ],
  small: [
    [ticket(0.08, -0.14), hat],
    [dial(0, -0.08), tissues(0.2, 0.14, '#c98f9c')],
  ],
  estate: [
    [ticket(-0.12, 0.2), news(0.14, -0.35)],
    [dial(0.24, 0.1), screen],
  ],
  saloon: [
    [dial(-0.02, 0.12), aid],
    [ticket(0.1, 0.1), cushion],
  ],
  suv: [[dial(0.06, -0.1)], [ticket(0.24, 0.12), atlas(-0.02, 0.35)]],
  van: [[work], [dial(0.1, 0.1), ticket(-0.12, -0.2)]],
}
/** Puts both mixes of a kind into its cabin; a car shows the one of its trim. */
export function things(m: Mesh, kind: CarKind, P: Places, fine: boolean) {
  badge(m, P, fine)
  MIX[kind].forEach((l, i) => {
    m.wear = ONLY.trim[i]
    for (const add of l) add(m, P, fine)
  })
  m.wear = ONLY.all
}
/** The place for the badge, looked up on the glass: `z` is its height, `f` a first guess of how far forward the glass is there. */
export function onPane(above: (x: number, f: number) => number, x: number, z: number, f: number): Face | null {
  for (let i = 0; i < 5; i++) {
    const [a, b] = [above(x, f), above(x, f - 0.02)]
    if (!isFinite(a) || !isFinite(b) || Math.abs(b - a) < 1e-4) return null
    f -= Math.max(-0.1, Math.min(0.1, ((z - a) / (b - a)) * 0.02))
  }
  const h = above(x, f),
    n = unit([(above(x - 0.03, f) - above(x + 0.03, f)) / 0.06, (above(x, f + 0.02) - above(x, f - 0.02)) / 0.04, 1]),
    t = unit([1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]])
  return isFinite(h) && n.every(isFinite) ? new Face([x - n[0] * 0.006, -f - n[1] * 0.006, h - n[2] * 0.006], n, t) : null
}
