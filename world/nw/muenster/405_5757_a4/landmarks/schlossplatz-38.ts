// Schlossplatz 38, flats of the fifties between the Vom-Stein-Haus and the corner of Frauenstraße: two glazed bays with aprons of
// corrugated sheet, French windows behind zigzag railings, a sunken entrance and a row of small dormers right on the eaves.
//
// MEASURED: outline from the survey. The front from three street photos whose cameras were solved with the survey's house corners and
// which were then flattened on its plane (KartaView, December 2021), about 0.1 m. Eaves, both pitches and the ridge from the surface
// model: the survey's own roof is a plain one with equal sides. Dormers and chimneys from the aerial picture and the photos.
// ASSUMED: the yard side and everything behind the glass.
import type { Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  bond,
  bump,
  chimney,
  clinker,
  dormerBox,
  foot,
  gap,
  grid,
  gridAt,
  house,
  line,
  number,
  pipe,
  railing,
  recess,
  rect,
  skin,
  windows,
} from './fronts.ts'
import { PLANS } from './plans.ts'

const Z = 57.85,
  NW: V2 = [53.27, 169.07],
  SW: V2 = [54.12, 149.06],
  SE: V2 = [66.08, 149.57],
  NE: V2 = [65.34, 169.58],
  // the roof: tiles meet the wall at EAVE, reach out over it and climb steeper from the street than from the yard
  EAVE = 10.8,
  TAN = 0.943,
  REACH = 0.42,
  RIDGE = 16.33,
  DEEP = 5.87,
  SOFFIT = 10.08,
  BRICK: Paint = clinker('#9e634a'),
  UPRIGHT: Paint = clinker('#8f553e', true),
  CREAM: Paint = { mat: 'paint', tint: '#e4cfb0' },
  WHITE: Paint = { mat: 'paint', tint: '#e6e0d2' },
  LEDGE: Paint = { mat: 'concrete', tint: '#6a5a50' },
  BLACK: Paint = { mat: 'paint', tint: '#2a2624' },
  GUTTER: Paint = { mat: 'paint', tint: '#3b3e40' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#8b8274' },
  TILE: Paint = { mat: 'roof-tile', tint: '#6d6660' },
  DOOR: Paint = { mat: 'paint', tint: '#8f9185' }

/** An opening that is filled by hand. */
const hollow = (u0: number, v0: number, u1: number, v1: number): Opening => ({ ...gap(u0, v0, u1, v1), part: new Part() })
/** Survey polygon from places in front of the house, heights above its foot. */
const ring = (f: Face, ...q: [number, number, number][]) =>
  q.flatMap(([u, v, d]) => {
    const [x, y, z] = f.at(u, v, d)
    return [Math.round(x * 100), Math.round(y * 100), Math.round(z * 100)]
  })

/** Corrugated sheet from u0 to u1, standing: ribs with a round back, drawn as a flat one and two slopes. */
function ribs(out: Part, f: Face, u0: number, v0: number, u1: number, v1: number, fine: boolean, d = 0) {
  const m = out.m
  if (!fine) return f.panel(m, u0, v0, u1, v1, d + 0.01, CREAM)
  const n = Math.round((u1 - u0) / 0.112),
    w = (u1 - u0) / n
  m.paint(CREAM)
  for (let i = 0; i < n; i++) {
    const a = u0 + i * w
    let last: [number, number] = [a, d]
    for (const q of [
      [a + w * 0.3, d + 0.022],
      [a + w * 0.55, d + 0.022],
      [a + w * 0.85, d],
      [a + w, d],
    ] as [number, number][]) {
      m.face([f.at(last[0], v0, last[1]), f.at(q[0], v0, q[1]), f.at(q[0], v1, q[1]), f.at(last[0], v1, last[1])])
      last = q
    }
  }
}

/** The two storeys of a glazed bay, hung on the wall between u0 and u1. The glass keeps a little away from the northern edge. */
function bay(out: Part, wall: Face, u0: number, u1: number, fine: boolean, seed: number) {
  const D = 0.5,
    m = out.m,
    W = u1 - u0,
    front = new Face(wall.at(u0, 0, D), wall.n, wall.t),
    south = new Face(wall.at(u1, 0, D), wall.t, [-wall.n[0], -wall.n[1], 0]),
    north = new Face(wall.at(u0, 0, 0), [-wall.t[0], -wall.t[1], 0], [wall.n[0], wall.n[1], 0]),
    storeys = [
      { foot: 3.96, rail: 4.75, head: 6.52 },
      { foot: 6.56, rail: 7.62, head: 9.32 },
    ],
    IN = 0.2 // the glass stands so far back from the northern corner
  storeys.forEach(({ foot, rail, head }, k) => {
    const h = head - rail - 0.05
    ribs(out, front, 0, foot, W, rail, fine)
    ribs(out, south, 0, foot, D, rail, fine)
    ribs(out, north, 0, foot, D, rail, fine)
    // what one sees from below, and the dark rim on top of the sheet
    m.face([wall.at(u0, foot, 0), wall.at(u1, foot, 0), wall.at(u1, foot, D), wall.at(u0, foot, D)], k ? BLACK : LEDGE)
    wall.block(m, u0 - 0.02, rail, u1 + 0.02, rail + 0.045, 0, D + 0.045, BLACK)
    const glass = {
      h,
      frame: WHITE,
      e: 0.05,
      deep: 0,
      side: WHITE,
      room: 'home' as const,
    }
    out.on(
      front,
      grid(
        {
          ...glass,
          w: W - IN,
          cols: [
            [0.42, [[0, 'glass']]],
            [0, [[0, 'glass']]],
            [0.44, [[0, 'glass']]],
          ],
          e: 0.085,
          seed,
        },
        fine,
      ),
      IN,
      rail + 0.045,
      0.0,
    )
    for (const side of [south, north])
      out.on(
        side,
        grid({ ...glass, w: side === south ? D : D, cols: [[0, [[0, 'glass']]]], e: 0.07, seed: seed + 1 }, fine),
        0,
        rail + 0.045,
        side === north ? -IN : 0,
      )
    if (!fine) return
    // a handrail behind the panes shows as a dark line
    front.block(m, IN + 0.06, rail + 0.36, W - 0.06, rail + 0.385, -0.04, 0.012, BLACK)
    south.block(m, 0.05, rail + 0.36, D - 0.04, rail + 0.38, -0.04, 0.012, CREAM)
  })
  // closed on top: a pale board with a dark rim
  wall.block(m, u0 + IN - 0.1, 9.32, u1 + 0.03, 9.45, -0.1, D + 0.05, CREAM)
  wall.block(m, u0 + IN - 0.13, 9.45, u1 + 0.05, 9.49, -0.1, D + 0.08, BLACK)
  const box = out.hit
  front.panel(box, 0, 3.96, W, 9.45, 0)
  if (fine) out.stain('ledge', wall, u0 - 0.1, 3.2, u1 + 0.1, 3.93, 0.8)
}

function no38(fine: boolean) {
  const { f, L } = line(NW, SW, Z),
    yard = line(SE, NE, Z),
    back = -DEEP,
    low = EAVE - TAN * REACH,
    // the yard side: its wall is higher than the one on the street
    far = 12.03,
    TOP = 11.8,
    fall = (RIDGE - TOP) / (far - DEEP),
    out = house(
      {
        ...PLANS.n38,
        walls: [
          ring(f, [L, TOP, -far], [L, -0.6, -far], [0, -0.6, -far], [0, TOP, -far]),
          ring(f, [0, -0.6, 0], [0, EAVE, 0], [0, RIDGE, back], [0, TOP, -far], [0, -0.6, -far]),
          ring(f, [L, -0.6, 0], [L, -0.6, -far], [L, TOP, -far], [L, RIDGE, back], [L, EAVE, 0]),
        ],
        roofs: [
          [ring(f, [0, low, REACH], [L, low, REACH], [L, RIDGE, back], [0, RIDGE, back])],
          [ring(f, [L, TOP - fall * 0.35, -far - 0.35], [0, TOP - fall * 0.35, -far - 0.35], [0, RIDGE, back], [L, RIDGE, back])],
        ],
      },
      {
        style: 'altbau-brick',
        wall: BRICK,
        roof: TILE,
        floors: 3,
        bay: 3.7,
        surround: 'none',
        trim: LEDGE,
        base: null,
        course: 'none',
        cornice: 'none',
        quoins: false,
        win: { w: 1.6, h: 1.6, frame: '#e4dfd2', arch: 0, sashes: 2, bars: [1, 1], transom: 0, deep: 0.14 },
        dormers: 'none',
        chimneys: 0,
        skylights: 0,
        balconies: 0,
        gutter: null,
        eave: 0,
        wear: 0.9,
      },
      [[NW, SW]],
      fine,
    ),
    m = out.m,
    // axes of the three pairs of windows, and half the width of their openings
    axes = [6.56, 10.19, 13.86],
    H = 1.14,
    P = 0.08,
    halls = [
      [4.12, 6.55],
      [6.95, 9.4],
    ],
    vents: V2[] = [
      [1.45, 2],
      [3.4, 3.97],
      [6.32, 6.9],
      [13.62, 14.2],
      [16.42, 17],
      [18.56, 19.17],
    ],
    big: V2[] = [
      [1.28, 3.97],
      [16.42, 19.12],
    ],
    look = { deep: 0.15, side: WHITE, frame: '#e9e3d6', e: 0.06, room: 'home' as const }

  // ---- the wall in one piece, with dark single bricks among the red ones
  const holes: Opening[] = [
    ...vents.map(([a, b]) =>
      gridAt(
        {
          w: b - a,
          h: 0.47,
          cols: [[0, [[0, 'solid']]]],
          frame: { mat: 'paint', tint: '#4c3d33' },
          fill: { mat: 'paint', tint: '#5a493c' },
          e: 0.02,
          deep: 0.05,
          side: BRICK,
        },
        fine,
      )(a, 0.54),
    ),
    ...big.map(([a, b], i) =>
      windows(
        { ...look, w: b - a, h: 1.7, sashes: [0.5, 0.5], e: 0.1, side: BRICK, sill: LEDGE, ledge: [0.03, 0.05, 0.05], seed: i },
        fine,
      )((a + b) / 2, 1.93),
    ),
    ...[axes[0], axes[2]].map(c => hollow(c - H, 1.9, c + H, 3.62)),
    ...axes.flatMap(c => halls.map(([a, b]) => hollow(c - H, a, c + H, b))),
    gap(8.87, -0.5, 11.35, 2.95),
  ]
  skin(out, f, rect(0.55, -0.5, L, SOFFIT), BRICK, holes, fine, 0, 0.3)
  bump(out, f, 0, -0.5, 8.87, SOFFIT)
  bump(out, f, 11.35, -0.5, L, SOFFIT)
  bump(out, f, 8.87, 2.95, 11.35, SOFFIT)
  const lintel = (a: number, b: number, v: number) => f.panel(m, a, v, b, v + 0.235, 0.008, UPRIGHT)
  if (fine) {
    for (const [a, b] of vents) lintel(a - 0.22, b, 1.01)
    for (const [a, b] of big) lintel(a - 0.1, b, 3.63)
  }

  // ---- pairs of windows with a thick post between them
  const half = H - P,
    sash = (h: number, seed: number) => windows({ ...look, w: half, h, deep: 0.01, sashes: [1], e: 0.075, sill: null, seed }, fine),
    short = [sash(1.7, 1), sash(1.7, 2)],
    upper = [sash(1.53, 3), sash(1.53, 4)],
    tall = [sash(2.38, 5), sash(2.38, 6)],
    fence = railing(half + 0.02, 0.79, 'zigzag', WHITE, fine, -0.03, 0.205),
    BACK = -0.15,
    pair = (c: number, v0: number, v1: number, kind: 'low' | 'panel' | 'door') => {
      const [a, b] = [c - H, c + H]
      if (!fine) f.panel(m, a, v0, b, v1, 0.01, WHITE)
      else {
        m.paint(BRICK)
        m.face([f.at(a, v0, 0), f.at(a, v0, BACK), f.at(a, v1, BACK), f.at(a, v1, 0)])
        m.face([f.at(b, v0, BACK), f.at(b, v0, 0), f.at(b, v1, 0), f.at(b, v1, BACK)])
        m.face([f.at(a, v1, BACK), f.at(b, v1, BACK), f.at(b, v1, 0), f.at(a, v1, 0)], UPRIGHT)
        // the ledge the bars stand on, or the sill
        f.block(m, a - 0.05, v0 - 0.045, b + 0.05, v0 + 0.012, BACK - 0.05, 0.03, LEDGE)
        lintel(a - 0.09, b, v1)
      }
      f.block(m, c - P, v0, c + P, v1, BACK - 0.02, fine ? -0.002 : 0.03, CREAM)
      const parts = kind === 'low' ? short : kind === 'door' ? tall : upper
      for (const s of [-1, 1]) {
        const mid = c + s * (P + half / 2),
          foot = kind === 'panel' ? v0 + 0.86 : v0 + 0.02,
          o = parts[s < 0 ? 0 : 1](mid, foot)
        out.on(f, o.part, mid, foot, fine ? BACK : 0.02)
        if (!fine) continue
        if (kind === 'panel') {
          f.panel(m, mid - half / 2, v0, mid + half / 2, v0 + 0.8, BACK + 0.01, { mat: 'paint', tint: '#5b5a55' })
          f.block(m, mid - half / 2, v0 + 0.78, mid + half / 2, v0 + 0.86, BACK - 0.02, BACK + 0.05, WHITE)
        }
        if (kind !== 'low') out.on(f, fence, mid, v0 + 0.02)
      }
    }
  for (const c of [axes[0], axes[2]]) pair(c, 1.9, 3.62, 'low')
  axes.forEach((c, i) => {
    for (const [a, b] of halls) pair(c, a, b, i === 1 ? 'door' : 'panel')
  })
  bay(out, f, 1.1, 3.98, fine, 3)
  bay(out, f, 16.38, 19.2, fine, 8)

  // ---- the way in: a step, brick on both sides, boards that slope down to the door
  const g = recess(out, f, 8.87, -0.5, 11.35, 2.95, 0.82, BRICK, LEDGE, BLACK)
  g.block(m, 0, 0, 2.48, 0.64, 0, 0.8, { mat: 'concrete', tint: '#a39a8c' })
  // walls are thin sheets: a dark core keeps the morning sun from shining through them into the doorway
  const core = [f.at(0.4, 0, -0.95), f.at(L - 0.4, 0, -0.95), f.at(L - 0.4, 0, -11.4), f.at(0.4, 0, -11.4)].map((q): V2 => [q[0], q[1]])
  prism(m, core, Z - 0.6, Z + SOFFIT - 0.4, BLACK, BLACK)
  if (fine) {
    const n = 11
    for (let i = 0; i < n; i++) {
      const at = (t: number, drop: number) => [2.95 - 0.53 * t - drop, -0.82 * t] as const,
        [a, b] = [at((i + 0.08) / n, 0.0), at((i + 0.92) / n, 0.0)]
      m.face([f.at(8.87, b[0], b[1]), f.at(11.35, b[0], b[1]), f.at(11.35, a[0], a[1]), f.at(8.87, a[0], a[1])], {
        mat: 'paint',
        tint: i % 2 ? '#5d5348' : '#665b4f',
      })
    }
    out.on(
      g,
      grid(
        {
          w: 2.48,
          h: 2.28,
          cols: [
            [0.12, [[0, 'solid']]],
            [0.98, [[0, 'leaf']]],
            [0.55, [[0, 'glass']]],
            [0, [[0, 'solid']]],
          ],
          frame: DOOR,
          fill: DOOR,
          deep: 0,
          side: DOOR,
          room: 'hall',
          seed: 38,
        },
        fine,
      ),
      0,
      0.64,
      0.05,
    )
    // letter boxes
    for (let i = 0; i < 4; i++) g.block(m, 1.8, 1.55 + i * 0.2, 2.3, 1.72 + i * 0.2, 0.05, 0.075, { mat: 'metal', tint: '#a9aba6' })
    number(out, f, 11.17, 2.2, '38', -0.2)
  } else g.panel(m, 0, 0.64, 2.48, 2.95, 0.02, DOOR)
  bump(out, g, 0, 0, 2.48, 3.4)

  // ---- eaves: dark boards and a gutter that ends before the neighbour's wall
  const path: V2[] = [NW, SW]
  sweep(
    m,
    path,
    [
      [-0.1, 0],
      [REACH - 0.06, 0],
    ],
    Z + SOFFIT,
    BLACK,
    false,
    false,
  )
  sweep(
    m,
    path,
    [
      [REACH - 0.06, 0],
      [REACH - 0.06, 0.34],
    ],
    Z + SOFFIT,
    { mat: 'paint', tint: '#3a3330' },
    false,
    false,
  )
  // where the gutter has ended one sees the board behind it
  f.panel(m, 19.45, SOFFIT, L, SOFFIT + 0.33, REACH - 0.045, CREAM)
  if (fine) {
    const run = (k: number, r: number) =>
      [f.at(0.05, 10.36, REACH + 0.03 + k), f.at(19.45, 10.36, REACH + 0.03 + k)].map(q => [q[0], q[1], q[2] + r])
    tube(m, run(0, 0) as never, 0.075, 8, GUTTER, true)
    for (let u = 0.5; u < 19.3; u += 0.82)
      f.block(m, u - 0.012, 10.27, u + 0.012, 10.45, REACH - 0.05, REACH + 0.115, { mat: 'paint', tint: '#8b8175' })
    // the pipe swings from the gutter's end into the corner
    const lead: Paint = { mat: 'paint', tint: '#83898b' }
    tube(
      m,
      [
        f.at(19.32, 10.32, REACH),
        f.at(19.32, 10.12, REACH),
        f.at(19.45, 9.92, REACH - 0.08),
        f.at(19.78, 9.5, 0.12),
        f.at(19.86, 9.32, 0.1),
        f.at(19.86, 1.1, 0.1),
      ],
      0.05,
      8,
      lead,
    )
    tube(m, [f.at(19.86, 1.2, 0.1), f.at(19.86, -0.4, 0.1)], 0.06, 8, { mat: 'paint', tint: '#5d6163' }, true)
    for (const v of [8.4, 5.9, 3.4]) f.block(m, 19.8, v, 19.92, v + 0.035, 0, 0.16, lead)
    // two old cables that hang loose from the roof
    for (const [a, b, c] of [
      [4.25, 5.35, 4.97],
      [11.28, 12.5, 4.17],
    ])
      tube(
        m,
        [0, 0.25, 0.5, 0.72, 0.86, 0.95, 1].map((t, i) =>
          f.at(a + (b - a) * [0, 0.05, 0.13, 0.27, 0.45, 0.75, 1][i], 10.3 + (c - 10.3) * t, i ? 0.03 : 0.4),
        ),
        0.011,
        4,
        { mat: 'paint', tint: '#b8a390' },
      )
  } else
    m.face(
      [f.at(0, 10.29, REACH + 0.1), f.at(19.45, 10.29, REACH + 0.1), f.at(19.45, 10.44, REACH + 0.1), f.at(0, 10.44, REACH + 0.1)],
      GUTTER,
    )

  // ---- dormers: slate on their cheeks, a flat lid that stands out, a white pipe at the southern corner
  for (const [a, b] of [
    [1.25, 3.55],
    [5.3, 7.65],
    [9.5, 10.88],
    [12.85, 15],
    [16.8, 18.95],
  ] as V2[]) {
    const small = b - a < 1.6
    dormerBox(
      out,
      f,
      {
        u0: a,
        u1: b,
        v0: 10.98,
        v1: 12.02,
        eave: EAVE,
        tan: TAN,
        skin: SLATE,
        lid: { mat: 'paint', tint: '#4a4846' },
        list: [
          windows(
            {
              w: b - a - 0.24,
              h: 0.94,
              sashes: small ? [1] : [0.5, 0.5],
              deep: 0.02,
              side: WHITE,
              frame: '#ebe6da',
              e: 0.085,
              sill: WHITE,
              ledge: [0.03, 0.03, 0.1],
              room: 'home',
            },
            fine,
          )((a + b) / 2, 11.03),
        ],
        over: 0.17,
      },
      fine,
    )
    if (!fine) continue
    const D = -(10.98 - EAVE) / TAN
    for (const u of [a, b - 0.12]) f.block(m, u, 10.98, u + 0.12, 12.02, D - 0.02, D + 0.025, WHITE)
    tube(m, [f.at(b - 0.09, 11.98, D + 0.13), f.at(b - 0.05, 11.82, D + 0.07), f.at(b - 0.05, 11.05, D + 0.07)], 0.032, 6, WHITE, true)
  }

  // ---- on the roof
  const turn = Math.atan2(SW[1] - NW[1], SW[0] - NW[0]) + Math.PI / 2
  chimney(out, 59.65, 169.02, Z + 14.5, Z + 18.25, 2.75, 0.62, turn, clinker('#8d5c49'), 0)
  chimney(out, 60.55, 149.42, Z + 14.5, Z + 17.6, 2.9, 0.62, turn, clinker('#8d5c49'), 0)
  if (fine) {
    tube(
      m,
      [
        [60.6, 169.02, Z + 18.2],
        [60.6, 169.02, Z + 18.75],
      ],
      0.12,
      8,
      { mat: 'paint', tint: '#4a4644' },
      true,
    )
    for (const [x, y] of [
      [59.58, 160.6],
      [59.72, 157.8],
    ])
      chimney(out, x, y, Z + 15.9, Z + 17, 0.75, 0.42, turn, clinker('#8d5c49'), 0)
    // lead steps where the tiles meet the gable next door
    for (let i = 0; i < 11; i++) {
      const s = 0.1 + i * 0.32
      f.block(m, 0.0, EAVE + s * TAN - 0.05, 0.03, EAVE + s * TAN + 0.3, -s - 0.32, -s, { mat: 'metal', tint: '#a9adac' })
    }
  }
  bump(out, yard.f, 0, -0.6, yard.L, TOP)
  if (!fine) return out
  // the plate of those who work here, without their names
  f.block(m, 11.6, 1.4, 12.42, 2.6, 0, 0.02, { mat: 'paint', tint: '#cfd6cf' })
  f.panel(m, 11.6, 2.4, 12.42, 2.5, 0.028, { mat: 'paint', tint: '#6e2f33' })
  foot(out, f, 8.8, 0.45)
  return out
}

export default landmark({
  title: 'Schlossplatz 38',
  sources: [
    'Geobasis NRW: building model, aerial picture and normalised surface model (dl-de/zero-2-0)',
    'https://kartaview.org/details/4007709/194',
    'https://kartaview.org/details/4007709/195',
    'https://kartaview.org/details/4007709/196',
  ],
  at: [60, 159],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    return bond(new Part().put(no38(fine), [-60, -159, -Z]))
  },
})
