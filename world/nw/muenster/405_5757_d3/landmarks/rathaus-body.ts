// The long house behind the Gothic front: sides of ashlar and rubble, tiled roof, the brick gable to the Platz des
// Westfälischen Friedens with its big mullioned windows, and the round stair tower with the copper hat.
import { lump, mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { CORNICE, FRIEZE, pairHole, pairWindow, W } from './rathaus-front.ts'
import { DRESSED, flip, foil, INK, LEAD, LEADED, light, PLAIN, plate, reveal, RUBBLE, shaded, shift, TILE } from './rathaus-gothic.ts'

const BRICK: Paint = { mat: 'brick', tint: '#8a5838' },
  /** Window frames and bands towards the sun; the stone of the front would turn white there. */
  SUNNY: Paint = { mat: 'stone', tint: '#b9ab8d' },
  /** Stone on the sunny side: tawny, or the light bleaches it. */
  TAWNY: Paint = { mat: 'dressed', tint: '#9d8b6c' },
  COPPER: Paint = { mat: 'copper', tint: '#79b3a0' },
  IRONWORK: Paint = { mat: 'paint', tint: '#26282a' },
  GUTTER: Paint = { mat: 'metal', tint: '#565b5c' },
  /** Small flat stones in thin courses. */
  TOWER: Paint = { mat: 'rustic', tint: '#8b7f68', uv: 4.8 }
const both = [-1, 1] as const
const rect = (x0: number, z0: number, x1: number, z1: number): V2[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
]
const along = (line: readonly V2[], y: number) => {
  for (let i = 0; i + 1 < line.length; i++)
    if (y <= line[i + 1][1] || i + 2 === line.length) {
      const [a, b] = [line[i], line[i + 1]]
      return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])
    }
  return line[0][0]
}
/** Outer walls as surveyed, [x, y] from the front to the back. */
export const NORTH: V2[] = [[-8.01, 4.33], [-8.54, 10.03], [-9.21, 21.16], [-10.11, 35.76]] // prettier-ignore
const SOUTH: V2[] = [[8.01, 4.33], [8.33, 24.95], [8.18, 36.55]] // prettier-ignore
const RIDGE = 24.48,
  EAVE = 12.35,
  ridgeX = (y: number) => (-0.67 * y) / 36.13

/** Window with straight stone bars: `n` lights side by side, one stone transom at height t (0: none). Origin: middle of the sill. */
export function mullioned(
  w: number,
  h: number,
  n: number,
  t: number,
  fine: boolean,
  o: { edge?: number; frame?: string; deep?: number; room?: 'hall' | 'dark'; bars?: [number, number] } = {},
): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    e = o.edge ?? 0.14,
    deep = o.deep ?? 0.3,
    look = {
      ...LEADED,
      frame: o.frame ?? '#3f3a35',
      fw: 0.03,
      bars: o.bars ?? ([4, 9] as [number, number]),
      room: o.room ?? ('hall' as const),
    },
    q = w / n
  if (!fine) {
    f.panel(m, -w / 2, 0, w / 2, h, 0.1, { mat: 'paint', tint: '#454a54' })
    return p
  }
  reveal(m, f, rect(-w / 2, 0, w / 2, h), -deep, 0, SUNNY)
  for (let i = 1; i < n; i++) f.block(m, -w / 2 + i * q - 0.055, 0, -w / 2 + i * q + 0.055, h, -deep, -0.08, SUNNY)
  if (t) f.block(m, -w / 2, t - 0.06, w / 2, t + 0.06, -deep, 0.05, SUNNY)
  const g = new Face([-w / 2, 0, 0], [0, -1, 0])
  for (let i = 0; i < n; i++)
    for (const [z0, z1] of t
      ? [
          [0, t],
          [t, h],
        ]
      : [[0, h]])
      p.panes.add(g, i * q, z0, (i + 1) * q, z1, -deep + 0.02, look, 0.1 + i * 0.2 + z0 * 0.05)
  if (e) {
    // smooth stone frame, a finger's breadth proud of the wall
    const outer = rect(-w / 2 - e, -0.14, w / 2 + e, h + e)
    m.face(
      outer.map(k => f.at(k[0], k[1], 0.025)),
      SUNNY,
      [rect(-w / 2, 0, w / 2, h).map(k => f.at(k[0], k[1], 0.025))],
    )
    for (let i = 0; i < 4; i++) {
      const a = outer[i],
        b = outer[(i + 1) % 4]
      m.face([f.at(a[0], a[1], 0), f.at(b[0], b[1], 0), f.at(b[0], b[1], 0.025), f.at(a[0], a[1], 0.025)])
    }
    f.block(m, -w / 2 - e, -0.14, w / 2 + e, 0, -deep, 0.07, SUNNY)
  }
  return p
}

/** Three cusped lights in a rectangle, as on the ground floor beside the arcade. */
function triple(fine: boolean): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0])
  if (!fine) {
    f.panel(p.m, -1.1, 0, 1.1, 3.9, 0.1, { mat: 'paint', tint: '#454a54' })
    return p
  }
  plate(
    p.m,
    f,
    rect(-1.25, -0.15, 1.25, 4.05),
    [-0.77, 0, 0.77].map(x => light(x, 0.31, 0.02, 3.35, 4)),
    -0.3,
    -0.12,
    SUNNY,
    { cut: 0.05 },
  )
  reveal(p.m, f, rect(-1.25, -0.15, 1.25, 4.05), -0.12, 0.02, SUNNY)
  p.panes.add(new Face([-1.2, 0, 0], [0, -1, 0]), 0, 0, 2.4, 4, -0.28, { ...LEADED, bars: [15, 15], fw: 0.012 }, 0.7)
  return p
}

function sides(out: Part, fine: boolean) {
  const m = out.m
  for (const s of both) {
    const line = s < 0 ? NORTH : SOUTH,
      g = new Face([s * W, 0, 0], [s, 0, 0]),
      to = (r: readonly V2[]) => (s > 0 ? [...r] : flip(r)),
      win = pairWindow(2.95, 0.62)
    // over the side arch: ashlar, blind panels, a two-light window
    const field = rect(0.26, FRIEZE + 0.3, 2.05, 11.35),
      hole = pairHole(3.45, 8.05, 2.95, 0.62)
    if (fine) {
      m.face(
        to(rect(0, FRIEZE, 4.33, CORNICE + 0.1)).map(q => g.at(q[0], q[1])),
        DRESSED,
        [to(field), to(hole)].map(h => h.map(q => g.at(q[0], q[1]))),
      )
      reveal(m, g, to(field), -0.14, 0, PLAIN)
      m.face(
        to(field).map(q => g.at(q[0], q[1], -0.14)),
        DRESSED,
      )
      plate(
        m,
        g,
        to(rect(0.26, 10.35, 2.05, 11.35)),
        [to(light(0.71, 0.36, 10.42, 10.62)), to(light(1.6, 0.36, 10.42, 10.62))],
        -0.14,
        -0.03,
        PLAIN,
      )
      const mid = s * 1.155
      g.block(m, mid - 0.05, FRIEZE + 0.3, mid + 0.05, 10.36, -0.14, -0.03, PLAIN)
      out.on(g, win, s * 3.45, 8.05)
    } else g.panel(m, s > 0 ? 0 : -4.33, FRIEZE, s > 0 ? 4.33 : 0, CORNICE, 0, DRESSED)
    // the long wall
    for (let i = 0; i + 1 < line.length; i++) {
      const [p, q] = s > 0 ? [line[i], line[i + 1]] : [line[i + 1], line[i]],
        L = Math.hypot(q[0] - p[0], q[1] - p[1]),
        f = new Face([p[0], p[1], 0], [(q[1] - p[1]) / L, -(q[0] - p[0]) / L, 0]),
        holes: V2[][] = [],
        at = (y: number) => (Math.abs(y - p[1]) * L) / Math.abs(q[1] - p[1]),
        put = (part: Part, y: number, z: number, r: V2[]) => {
          holes.push(shift(r, at(y), z))
          out.on(f, part, at(y), z)
        }
      if (i === 0) {
        const t = triple(fine)
        put(t, 7.65, 1.5, rect(-1.25, -0.15, 1.25, 4.05))
        if (s > 0) {
          put(t, 12.4, 1.5, rect(-1.25, -0.15, 1.25, 4.05))
          put(t, 17.2, 1.5, rect(-1.25, -0.15, 1.25, 4.05))
        }
      }
      const cross = mullioned(1.1, 1.9, 2, 1.15, fine, { room: 'dark' })
      for (const y of s > 0 ? [8.5, 13, 17.5, 22, 27.5, 32] : [8, 12.2])
        if (y > Math.min(p[1], q[1]) && y < Math.max(p[1], q[1])) put(cross, y, 8.3, rect(-0.55, 0, 0.55, 1.9))
      m.face([f.at(0, -1), f.at(L, -1), f.at(L, EAVE), f.at(0, EAVE)], RUBBLE, fine ? holes.map(h => h.map(k => f.at(k[0], k[1]))) : [])
      if (fine && i === 0) {
        // dressed stones reach irregularly into the rubble next to the arcade
        const start = s > 0 ? 0 : L
        for (let k = 0; k < 26; k++) {
          const z = 0.1 + k * 0.47,
            w = 0.45 + ((k * 7) % 5) * 0.16
          f.block(
            m,
            s > 0 ? start : start - w,
            z,
            s > 0 ? start + w : start,
            z + 0.45,
            0,
            0.012,
            shaded(DRESSED, 0.94 + ((k * 3) % 4) * 0.03),
          )
        }
      }
    }
  }
}

/** Two tiled planes between the surveyed ridge and the eaves. */
function roof(out: Part, fine: boolean) {
  const m = out.m,
    ys = fine ? [0.62 + 0.48, 9, 17, 25, 35.55] : [1.1, 17, 35.55]
  for (const s of both) {
    const line = s < 0 ? [[-8.01, 0] as V2, ...NORTH] : [[8.01, 0] as V2, ...SOUTH],
      slope = (y: number) => (RIDGE - EAVE) / Math.abs(along(line, y) - ridgeX(y)),
      low = (y: number, d: number): V3 => [along(line, y) + s * d, y, EAVE - slope(y) * d],
      top = (y: number): V3 => [ridgeX(y), y, RIDGE]
    for (let i = 0; i + 1 < ys.length; i++) {
      const [a, b] = [ys[i], ys[i + 1]],
        q = [low(a, 0.38), low(b, 0.38), top(b), top(a)]
      m.face(s > 0 ? q : q.reverse(), TILE)
      const under = [low(a, 0), low(b, 0), low(b, 0.38), low(a, 0.38)]
      if (fine) m.face(s > 0 ? under : under.reverse(), IRONWORK)
    }
    if (!fine) continue
    const path = [0.75, 9, 17, 25, 35.6].map((y): V3 => [low(y, 0.42)[0], y, low(y, 0.42)[2] - 0.03])
    tube(m, path, 0.085, 7, GUTTER)
    // bars that keep the snow on the roof
    for (const d of [-0.45, -0.52])
      tube(
        m,
        [low(1.3, d), low(9, d), low(17, d), low(25, d), low(35.3, d)].map((q): V3 => [
          q[0] + s * 0.05,
          q[1],
          q[2] + 0.12 + (d < -0.5 ? 0.1 : 0),
        ]),
        0.014,
        4,
        GUTTER,
      )
    for (const y of [4.5, 34.9]) {
      const e = low(y, 0.42)
      tube(
        m,
        [
          [e[0], y, e[2] - 0.1],
          [along(line, y) + s * 0.09, y, e[2] - 0.5],
          [along(line, y) + s * 0.09, y, 0],
        ],
        0.05,
        7,
        GUTTER,
      )
    }
  }
  if (fine) {
    tube(m, [[ridgeX(1.1), 1.1, RIDGE - 0.02], [ridgeX(35.5), 35.5, RIDGE - 0.02]], 0.12, 6, shaded(TILE, 0.92)) // prettier-ignore
    // roof window and a small stone chimney near the back
    const n: V3 = [0.8, 0, 0.6],
      sky = new Face([4.2, 34, RIDGE - 1.36 * 4.85 + 0.06], n, [0, 1, 0])
    sky.block(m, 0, -0.6, 1, 0.7, 0, 0.09, LEAD)
    sky.panel(m, 0.08, -0.52, 0.92, 0.62, 0.1, { mat: 'metal', tint: '#aab6bf' })
  }
  box(m, [3.26, 30.5, 18.2], 0.85, 0.7, 2.6, 0, SUNNY)
  if (fine) {
    sweep(m, [[2.83, 30.15], [3.69, 30.15], [3.69, 30.85], [2.83, 30.85]], [[0, 0], [0.07, 0.05], [0.07, 0.12], [0, 0.16]], 20.6, SUNNY, true) // prettier-ignore
    prism(m, [[2.95, 30.25], [3.57, 30.25], [3.57, 30.75], [2.95, 30.75]], 20.7, 21.05, INK) // prettier-ignore
  }
}

/** Gable to the square: rubble foot, ashlar with four tall windows on two floors, brick above. u runs from the south corner (tower) to the north. */
function rear(out: Part, fine: boolean) {
  const m = out.m,
    A: V2 = [8.18, 36.55],
    B: V2 = [-10.11, 35.76],
    L = Math.hypot(B[0] - A[0], B[1] - A[1]),
    f = new Face([A[0], A[1], 0], [(B[1] - A[1]) / L, -(B[0] - A[0]) / L, 0]),
    axes = [6.45, 9.42, 12.42, 15.4],
    peak = 8.95,
    T = 0.45,
    holes = (z0: number, z1: number): V2[][] => open.filter(h => h[0][1] >= z0 && h[2][1] <= z1),
    open: V2[][] = []
  const big = mullioned(2.0, 4.0, 3, 2.0, fine, { edge: 0, room: 'dark' }),
    tall = mullioned(2.0, 3.1, 3, 1.62, fine, { edge: 0, room: 'dark' }),
    small = mullioned(0.66, 1.55, 1, 0.85, fine, { room: 'dark' }),
    put = (p: Part, u: number, z: number, w: number, h: number) => {
      open.push(rect(u - w / 2, z, u + w / 2, z + h))
      out.on(f, p, u, z)
    }
  for (const [i, u] of axes.entries()) {
    put(big, u, 1.95, 2, 4)
    put(tall, u, 7.32, 2, 3.1)
    put(small, u + (i - 1.5) * -0.05, 11.95, 0.66, 1.55)
  }
  put(small, axes[0] + 0.1, 15.05, 0.66, 1.55)
  put(small, axes[2], 15.05, 0.66, 1.55)
  put(small, axes[1] - 0.1, 18.4, 0.66, 1.4)
  const S = (z: number) => peak - 0.9 - (23.6 - z) * 0.735, // south and north edge of the gable at height z
    N = (z: number) => peak + 0.9 + (23.6 - z) * 0.77,
    edge: V2[] = [
      [L, -1],
      [L, 13.35],
      [N(13.35), 13.35],
      [N(23.6), 23.6],
      [S(23.6), 23.6],
      [S(12.9), 12.9],
      [0, 12.4],
      [0, -1],
    ],
    clear = (z0: number, z1: number): V2[] => {
      // the slice of the gable between two heights
      const cutAt = (z: number): [number, number] => (z <= 12.4 ? [0, L] : z < 12.9 ? [S(z), L] : z <= 13.35 ? [S(z), L] : [S(z), N(z)]),
        [a, b] = [cutAt(z0), cutAt(z1)]
      return z0 < 13.35 && z1 > 13.35
        ? [
            [a[0], z0],
            [L, z0],
            [L, 13.35],
            [N(13.35), 13.35],
            [b[1], z1],
            [b[0], z1],
            [0, 12.645],
          ]
        : [
            [a[0], z0],
            [a[1], z0],
            [b[1], z1],
            [b[0], z1],
          ]
    }
  const slab = (z0: number, z1: number, p: Paint, cut: V2[][] = []) =>
    m.face(
      clear(z0, z1).map(q => f.at(q[0], q[1])),
      p,
      fine ? cut.map(h => h.map(q => f.at(q[0], q[1]))) : [],
    )
  slab(-1, 1.95, { mat: 'rustic', tint: '#83796a', uv: 3.2 }, [])
  // a wall that is cut in two at 1.95 lets the tall windows start exactly on the joint
  m.face(
    clear(1.95, 10.7).map(q => f.at(q[0], q[1])),
    TAWNY,
    fine ? holes(1.9, 10.7).map(h => shrink(h).map(q => f.at(q[0], q[1]))) : [],
  )
  const trefoil = foil(3, axes[1] - 0.1, 21.45, 0.3, Math.PI / 2, 0.45, 4)
  slab(10.7, 23.6, BRICK, [...holes(11, 23), trefoil])
  if (fine) {
    reveal(m, f, trefoil, -0.3, 0, SUNNY)
    m.face(
      trefoil.map(q => f.at(q[0], q[1], -0.3)),
      INK,
    )
    plate(m, f, [[axes[1] - 0.6, 21.1], [axes[1] + 0.4, 21.1], [axes[1] - 0.1, 22.0]], [trefoil], -0.05, 0.03, SUNNY, { cut: 0.02 }) // prettier-ignore
    mould(m, f, [[0, 3.9], [L, 3.9]], [[0, -0.05], [0.08, 0], [0.08, 0.04], [0, 0.09]], SUNNY) // prettier-ignore
    for (const [z, a, b] of [
      [7.2, 0, L],
      [8.92, 0, L],
      [11.78, 0, L],
      [14.9, S(14.9), N(14.9)],
      [18.25, S(18.25), N(18.25)],
    ])
      mould(
        m,
        f,
        [
          [a - 0.05, z],
          [b + 0.05, z],
        ],
        [
          [0, -0.12],
          [0.06, -0.08],
          [0.12, 0],
          [0.12, 0.05],
          [0, 0.14],
        ],
        z === 7.2 || z === 8.92 ? shaded(SUNNY, 0.8) : SUNNY,
      )
    // pale panels under the upper windows, flat brick arches over them
    for (const u of axes) {
      f.block(m, u - 1.1, 6.42, u + 1.1, 6.95, 0, 0.012, { mat: 'plain', tint: '#b3a98f' })
      const n = 14
      for (let i = 0; i < n; i++) {
        const t = (k: number) => -1.15 + (2.3 * k) / n,
          z = (x: number) => 10.72 + 0.34 * (1 - (x / 1.15) ** 2)
        m.face(
          [
            f.at(u + t(i), z(t(i)), 0.012),
            f.at(u + t(i + 1), z(t(i + 1)), 0.012),
            f.at(u + t(i + 1) * 1.05, z(t(i + 1)) + 0.3, 0.012),
            f.at(u + t(i) * 1.05, z(t(i)) + 0.3, 0.012),
          ],
          { ...(BRICK as object), k: i % 2 ? 1.12 : 0.92, turn: true } as Paint,
        )
      }
      if (u > axes[0]) {
        // cellar window
        f.block(m, u - 0.48, 0.25, u + 0.48, 1.12, 0, 0.03, SUNNY)
        f.panel(m, u - 0.32, 0.36, u + 0.32, 1.0, 0.035, INK)
        for (let i = 0; i < 5; i++) f.block(m, u - 0.27 + i * 0.13, 0.36, u - 0.25 + i * 0.13, 1, 0.035, 0.055, IRONWORK)
      }
    }
    // wrought iron anchors
    for (const [u, z] of [
      [7.9, 11.35],
      [10.95, 11.35],
      [13.95, 11.35],
      [17.2, 11.4],
      [7.9, 14.4],
      [10.95, 14.4],
      [14.2, 14.5],
      [5.6, 17.2],
      [9.3, 17.6],
      [13.4, 17.6],
      [7.6, 20.1],
      [10.9, 20.1],
    ]) {
      // prettier-ignore
      f.block(m, u - 0.025, z - 0.24, u + 0.025, z + 0.24, 0, 0.05, IRONWORK)
      for (const k of both) f.block(m, u - 0.12, z + k * 0.2 - 0.03, u + 0.12, z + k * 0.2 + 0.03, 0, 0.05, IRONWORK)
    }
    // corner stones beside the brick
    for (let i = 0; i < 6; i++) f.block(m, L - (i % 2 ? 0.55 : 0.8), 10.7 + i * 0.44, L, 10.7 + i * 0.44 + 0.42, -0.2, 0.014, TAWNY)
  }
  // thickness, coping and the small temple on top
  m.face(
    [...edge].reverse().map(q => f.at(q[0], Math.max(q[1], 9), -T)),
    BRICK,
  )
  const cope: V2[] = [
    [L + 0.04, 13.35],
    [N(13.35), 13.35],
    [N(23.6), 23.6],
  ].reverse() as unknown as V2[]
  for (const line of [
    cope,
    [
      [S(12.4), 12.4],
      [S(23.6), 23.6],
    ] as V2[],
  ])
    // prettier-ignore
    mould(
      m,
      f,
      line,
      [
        [0, -0.12],
        [0.09, -0.06],
        [0.12, 0.02],
        [0.12, 0.1],
        [-T - 0.08, 0.14],
        [-T - 0.08, 0],
        [-T, 0],
      ],
      shaded(SUNNY, 0.85),
    )
  m.face([f.at(L, -1), f.at(L, -1, -T), f.at(L, 13.35, -T), f.at(L, 13.35)], TAWNY)
  const block = (w: number, z0: number, z1: number, d: number) => f.block(m, peak - w, z0, peak + w, z1, -T - d, d, SUNNY)
  block(0.98, 23.5, 23.68, 0.1)
  block(0.78, 23.68, 24.35, 0)
  block(0.9, 24.35, 24.45, 0.1)
  block(0.76, 24.45, 25.0, 0)
  block(0.95, 25.0, 25.12, 0.13)
  for (const [d, turn] of [
    [0.13, 0],
    [-T - 0.13, 1],
  ]) {
    const tri = [f.at(peak - 0.95, 25.12, d), f.at(peak + 0.95, 25.12, d), f.at(peak, 25.62, d)]
    m.face(turn ? tri.reverse() : tri, SUNNY)
  }
  for (const s of both) {
    const q = [
      f.at(peak + s * 0.95, 25.12, 0.13),
      f.at(peak + s * 0.95, 25.12, -T - 0.13),
      f.at(peak, 25.62, -T - 0.13),
      f.at(peak, 25.62, 0.13),
    ]
    m.face(s > 0 ? q : q.reverse(), shaded(SUNNY, 0.8))
  }
  if (fine) for (let i = 0; i < 4; i++) f.block(m, peak - 0.66 + i * 0.37, 24.5, peak - 0.45 + i * 0.37, 24.95, 0, 0.05, SUNNY)
}
/** A hair smaller, so that an opening never touches the edge of the face it is cut from. */
const shrink = (h: readonly V2[]): V2[] => h.map(q => [q[0], Math.max(1.951, q[1])] as V2)

/** Stair tower: round, of small stones, with a copper cone. */
function tower(out: Part, fine: boolean) {
  const m = out.m,
    [x, y] = [5.79, 37.58],
    R = 2.6,
    n = fine ? 40 : 10,
    H = 13.72
  lathe(m, [x, y, 0], [[R + 0.04, -1], [R + 0.04, 1], [R, 1.05], [R, H]], n, TOWER) // prettier-ignore
  const eave = fine ? 0.3 : 0.25
  lathe(m, [x, y, 0], [[R + eave, H - 0.08], [R * 0.5, H + 2.12], [0.05, H + 3.85], [0, H + 3.92]], n, COPPER) // prettier-ignore
  if (!fine) return
  lathe(m, [x, y, 0], [[R, 9.45], [R + 0.1, 9.52], [R + 0.13, 9.6], [R + 0.13, 9.66], [R, 9.78]], n, SUNNY) // prettier-ignore
  lathe(m, [x, y, 0], [[R, H - 0.34], [R + 0.12, H - 0.24], [R + 0.16, H - 0.12]], n, SUNNY) // prettier-ignore
  lathe(m, [x, y, 0], [[R + 0.05, H - 0.1], [R + 0.3, H - 0.1], [R + 0.36, H - 0.16], [R + 0.4, H - 0.06], [R + 0.3, H - 0.02]], n, GUTTER) // prettier-ignore
  // raised seams between the copper sheets
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * 6.28319,
      P = (r: number, z: number): V3 => [x + Math.cos(a) * r, y + Math.sin(a) * r, z]
    tube(m, [P(R + 0.28, H - 0.05), P(R * 0.5 + 0.02, H + 2.13), P(0.08, H + 3.83)], 0.018, 4, COPPER)
  }
  lump(m, [x, y, H + 3.98], 0.1, { mat: 'paint', tint: '#2f3a38' }, 1, 3, 8)
  tube(m, [[x, y, H + 3.9], [x, y, H + 5.6]], 0.018, 5, IRONWORK) // prettier-ignore
  const vane = new Face([x, y, H + 5.2], [0.6, 0.8, 0])
  vane.block(m, 0, -0.05, 0.42, 0.12, -0.01, 0.01, { mat: 'copper', tint: '#5d8f80' })
  // windows and door look out of the round wall
  const at = (deg: number, d = 0) => {
    const a = (deg * Math.PI) / 180,
      c = Math.cos(a),
      s = Math.sin(a)
    return new Face([x + s * (R + d), y + c * (R + d), 0], [s, c, 0])
  }
  for (const [deg, z] of [
    [-22, 7.2],
    [58, 3.6],
    [58, 10.4],
    [112, 7.2],
  ]) {
    // prettier-ignore
    const f = at(deg)
    plate(m, f, rect(-0.44, z - 0.16, 0.44, z + 1.62), [rect(-0.28, z, 0.28, z + 1.45)], -0.12, 0.09, SUNNY, { rim: true })
    f.block(m, -0.28, z + 0.8, 0.28, z + 0.9, 0, 0.08, SUNNY)
    out.panes.add(new Face(f.at(-0.29, z - 0.01), f.n, f.t), 0, 0, 0.58, 1.47, 0.02, { ...LEADED, bars: [4, 9], fw: 0.012 }, 0.4)
  }
  const d = at(-66)
  // the frame stands only a hand's breadth out of the round wall
  d.block(m, -0.86, 0.9, 0.86, 3.62, -0.4, -0.04, SUNNY)
  plate(m, d, rect(-0.86, 1.1, 0.86, 3.62), [[[-0.5, 1.2], [0.5, 1.2], [0.5, 2.95], [0.34, 3.17], [-0.34, 3.17], [-0.5, 2.95]]], -0.04, 0.08, SUNNY, { cut: 0.05, rim: true }) // prettier-ignore
  d.panel(m, -0.52, 1.1, 0.52, 3.2, 0.012, { mat: 'wood', tint: '#3f2f26' })
  for (const k of [-0.25, 0, 0.25]) d.block(m, k - 0.012, 1.12, k + 0.012, 3.15, 0.012, 0.026, IRONWORK)
}
/** Steps up to the tower door, in the corner between tower and gable. The lower ones run on around the tower and sink into the rising square. */
function stairs(out: Part, fine: boolean) {
  const stone: Paint = { mat: 'stone', tint: '#857b69' }
  for (let i = 0; i < 7; i++) {
    const g = i * 0.32,
      z = 1.1 - i * 0.155,
      w = (i - 3) * 0.36,
      ring: V2[] = i < 3 ? [[2.1 - g, 36.2], [5, 36.2], [5, 39.5 + g], [3.1 - g * 0.6, 39.5 + g], [2.1 - g, 38.8 + g * 0.6]] : [[2.1 - g, 36.2], [5, 36.2], [5, 37.6], [8.3, 38.4], [8.3, 40.7 + w], [2.5 - w, 40.7 + w], [2.1 - g, 39.6 + w]] // prettier-ignore
    if (fine) prism(out.m, ring, -0.6, z, shaded(stone, 1 - (i % 2) * 0.06))
    prism(out.hit, ring, -0.6, z)
  }
  if (fine)
    tube(out.m, [[1.0, 37.3, 0.3], [1.0, 37.3, 1.25], [2.3, 37.0, 2.0], [2.9, 36.9, 2.0]], 0.022, 6, IRONWORK) // prettier-ignore
}

export function rathausBody(out: Part, fine: boolean) {
  sides(out, fine)
  roof(out, fine)
  rear(out, fine)
  tower(out, fine)
  stairs(out, fine)
  prism(out.hit, rect(-8.01, 0, 8.01, 4.25), 5.2, 12.3) // the hall over the arcade
  prism(out.hit, [[-8.01, 4.25], [8.01, 4.25], ...SOUTH, ...[...NORTH].reverse()], -1, 12.3)
  prism(
    out.hit,
    Array.from({ length: 12 }, (_, i) => [5.79 + Math.cos((i * Math.PI) / 6) * 2.62, 37.58 + Math.sin((i * Math.PI) / 6) * 2.62] as V2),
    -1,
    14,
  )
}
