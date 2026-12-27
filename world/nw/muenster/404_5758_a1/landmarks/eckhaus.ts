// Hittorfstraße 57, the clinker house on the corner of Rottendorffweg: three storeys under level eaves, a part of four storeys beside the neighbour
// with a steep skirt of tiles, a bay with a balcony on top, two flat dormers. The survey's roof slopes along its eaves, so this one follows the height
// model. The street fronts were unrolled from street pictures with solved cameras; the garden side was read from an aerial photo.
//
// The house is drawn straight: zero is its north-eastern corner on the pavement, x runs east, y north. The west side lies at x = -14.5.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { core, DARK, far, PANE, plain, quad, side } from './bauteile.ts'

/** Where it stands in the block, and how far it is turned (radians). */
export const CORNER: { at: V2; z: number; turn: number } = { at: [79.62, 15.26], z: 62.29, turn: -0.1369 }

const CLINKER: Paint = { mat: 'brick', tint: '#5a4741', uv: 1.27 },
  ROLL: Paint = { mat: 'brick', tint: '#4e3d38', uv: 1.27 },
  JOINT: Paint = { mat: 'concrete', tint: '#6f655e' },
  WHITE: Paint = { mat: 'paint', tint: '#d9dad5' },
  LIME: Paint = { mat: 'plaster', tint: '#cfccc2', uv: 1.6 },
  TILE: Paint = { mat: 'roof-tile', tint: '#97543f' },
  GUTTER: Paint = { mat: 'metal', tint: '#3a3b3b' },
  LEAD: Paint = { mat: 'metal', tint: '#8b8f8e' },
  SLATE: Paint = { mat: 'roof-flat', tint: '#55534f' },
  CAST: Paint = { mat: 'concrete', tint: '#a5a29a' }
const FRAME = '#e6e7e3',
  /** Clinkers one by one. */ BURNT = ['#5a4540', '#4a3733', '#634a43', '#3f3230'],
  /** Floors of the four storeys. */ FLOOR = [1.04, 4.12, 7.21, 10.42],
  SOFFIT = 10.5,
  /** The boards under the eaves rise from the wall to the gutter in the street, by the garden path they lie level. */ [LIP, TRIM] = [
    10.13, 10.43,
  ],
  EAVE = 10.75,
  /** Behind the gutter the roof lies almost flat and only then rises, as the official surface model has it: the line where it bends is `BEND` high,
   *  over the wall of the garden path (y) and behind that of the street (x); further in it rises by so much a metre. */
  BEND = 10.93,
  FOOT = { x: -0.25, y: 0.15 },
  [NORTH, EAST] = [1.422, 1.166],
  OUT = 0.65,
  /** Height of the two slopes. */ overStreet = (x: number) => BEND + (FOOT.x - x) * EAST,
  overPath = (y: number) => BEND + (FOOT.y - y) * NORTH

/** A window in a broad white frame that stands out of the clinker a little, `w` by `h` over all. */
function framed(w: number, h: number, sashes: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    b = 0.18
  if (!fine) {
    m.face(quad(f, 0, 0, w, h, 0.02), WHITE)
    p.panes.add(f, b, b, w - b, h - b, 0.04, { ...PANE, sashes, frame: FRAME, fw: 0.09, room: 'home' }, 0.4)
    return p
  }
  for (const [u0, v0, u1, v1] of [
    [0, 0, b, h],
    [w - b, 0, w, h],
    [b, h - b, w - b, h],
    [b, 0, w - b, b * 0.8],
  ])
    f.block(m, u0, v0, u1, v1, -0.24, 0.045, WHITE)
  p.panes.add(f, b, b * 0.8, w - b, h - b, -0.22, { ...PANE, sashes, frame: FRAME, fw: 0.065, room: 'home' }, 0.4)
  p.stain('sill', f, 0, -0.75, w, -0.02, 0.45)
  return p
}

export function corner(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    kept = new Map<string, Part>(),
    keep = (k: string, make: () => Part) => kept.get(k) ?? (kept.set(k, make()), kept.get(k)!),
    big = (w: number, h: number, sashes = 2) => keep(`f${w} ${h}`, () => framed(w, h, sashes, fine)),
    bare = (w: number, h: number) =>
      keep(`p${w} ${h}`, () => {
        const p = plain(w, h, { frame: FRAME, fw: 0.07, room: 'home', deep: 0.13 }, fine, CLINKER)
        // the sill is a row of bricks on edge
        if (fine) new Face([0, 0, 0], [0, -1, 0]).block(p.m, -0.07, -0.11, w + 0.07, 0.016, -0.12, 0.056, ROLL)
        return p
      })
  /** A wall with its holes; [middle, lower edge, part, width, height, whether the wall is cut open behind it]. */
  type Hole = [u: number, v: number, p: Part, w: number, h: number]
  const front = (a: V2, b: V2, v0: number, v1: number, p: Paint, holes: Hole[] = []) => {
    const f = side(a, b),
      L = far(a, b)
    m.face(quad(f, 0, v0, L, v1), p, fine ? holes.map(([u, v, , w, h]) => quad(f, u - w / 2, v, u + w / 2, v + h)) : [])
    for (const [u, v, q, w] of holes) out.on(f, q, u - w / 2, v)
    return f
  }

  // ---- the street front, from the south: four storeys, the bay with its balcony, three storeys
  const HIGH = 13.22,
    /** Top of the parapet, under its coping. */ REST = 8,
    [S, N] = [-12.58, -8.42],
    tall = front(
      [0, S],
      [0, N],
      -0.5,
      HIGH,
      CLINKER,
      FLOOR.map((z, i): Hole => [2.05, z + 0.95, big(2.07, i < 3 ? 1.87 : 1.64), 2.07, i < 3 ? 1.87 : 1.64]),
    )
  front([0, N], [0, -4.07], 7.2, SOFFIT, CLINKER, [[2.12, 7.26, big(2.25, 2.77), 2.25, 2.77]])
  const last = front(
    [0, -4.07],
    [0, 0],
    -0.5,
    SOFFIT,
    CLINKER,
    FLOOR.slice(0, 3).map((z): Hole => [2.02, z + 0.95, big(2.07, 1.87), 2.07, 1.87]),
  )
  const B = 1.04
  // its narrow windows sit close to the house, not in the middle of their sides
  for (const [a, b, u, w, n] of [
    [[0, N], [B, N], 0.31, 0.53, 1],
    [[B, N], [B, -4.07], 2.19, 2.1, 2],
    [[B, -4.07], [0, -4.07], B - 0.31, 0.53, 1],
  ] as [V2, V2, number, number, number][])
    front(
      a,
      b,
      -0.5,
      REST,
      CLINKER,
      FLOOR.slice(0, 2).map((z): Hole => [u, z + 0.94, big(w, 1.87, n), w, 1.87]),
    )
  // the balcony on it stands behind a parapet of clinker with a white coping and a low rail
  const edge: V2[] = [
      [0, N],
      [B, N],
      [B, -4.07],
      [0, -4.07],
    ],
    inner: V2[] = [
      [0, N + 0.24],
      [B - 0.24, N + 0.24],
      [B - 0.24, -4.31],
      [0, -4.31],
    ]
  m.face(
    [...inner].map(([x, y]): V3 => [x, y, 7.2]),
    SLATE,
  )
  for (let i = 0; i < 3; i++) front(inner[i + 1], inner[i], 7.2, REST, CLINKER)
  sweep(
    m,
    edge,
    [
      [0, REST],
      [0.05, REST],
      [0.05, REST + 0.13],
      [-0.29, REST + 0.13],
      [-0.29, REST],
      [-0.24, REST],
    ],
    0,
    WHITE,
  )
  if (fine)
    for (let i = 0; i < 3; i++) {
      const k = 0.1,
        [a, b] = [edge[i], edge[i + 1]].map(([x, y]): V2 => [x === B ? B - k : x, y === N ? N + k : -4.07 - k]),
        n = Math.max(1, Math.round(far(a, b) / 1.05))
      for (const z of [REST + 0.22, REST + 0.39])
        tube(
          m,
          [
            [...a, z],
            [...b, z],
          ],
          0.014,
          5,
          WHITE,
        )
      for (let j = i ? 1 : 0; j <= n; j++) {
        const q: V2 = [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]
        tube(
          m,
          [
            [...q, REST + 0.13],
            [...q, REST + 0.39],
          ],
          0.014,
          5,
          WHITE,
        )
      }
    }

  // ---- the front to Rottendorffweg, from the corner: a blank wall, the staircase that stands out a hand, the rest
  front([0, 0], [-4.33, 0], -0.5, SOFFIT, CLINKER)
  const [e, w] = [-4.33, -9.2],
    /** Lower edges of the tall and of the small windows, storey by storey. */ STAIRS = [2.12, 5.21, 8.33],
    BATH = [2.61, 5.64, 8.8],
    /** Middle of the door along the staircase, and its threshold. */ [DOOR, SILL] = [3.79, 0.4]
  if (fine)
    for (const [a, b] of [
      [
        [e, 0],
        [e, 0.2],
      ],
      [
        [w, 0.2],
        [w, 0],
      ],
    ] as [V2, V2][])
      front(a, b, -0.5, SOFFIT, CLINKER)
  const stair = front([e, 0.2], [w, 0.2], -0.5, SOFFIT, CLINKER, [
    ...STAIRS.map((z): Hole => [1.42, z, bare(1.1, 1.66), 1.1, 1.66]),
    [DOOR, SILL, keep('door', () => door(fine)), 1.3, 2.52],
  ])
  const rest = front([w, 0], [-14.5, 0], -0.5, SOFFIT, CLINKER, [
    ...BATH.map((z): Hole => [0.76, z, bare(0.82, 1.18), 0.82, 1.18]),
    ...STAIRS.map((z): Hole => [3.73, z, bare(0.95, 1.64), 0.95, 1.64]),
  ])
  if (fine) {
    // bricks on end over the openings, 0.39 m high, a whole one and a half one by turns
    const onEnd = (f: Face, u0: number, v: number, u1: number) => {
      const n = Math.round((u1 - u0) / 0.077),
        w = (u1 - u0) / n
      m.face(quad(f, u0, v, u1, v + 0.39, 0.006), JOINT)
      for (let i = 0; i < n; i++)
        for (const [k, [a, b]] of (i % 2 ? [[0.006, 0.244], [0.256, 0.386]] : [[0.006, 0.134], [0.146, 0.386]]).entries()) m.face(quad(f, u0 + i * w + 0.005, v + a, u0 + (i + 1) * w - 0.005, v + b, 0.012), { mat: 'concrete', tint: BURNT[(i * 5 + k * 2) % 4] }) // prettier-ignore
    }
    for (let i = 0; i < 3; i++) {
      onEnd(stair, 0.87, STAIRS[i] + 1.66, 1.97)
      onEnd(rest, 0.35, BATH[i] + 1.18, 1.17)
      onEnd(rest, 3.25, STAIRS[i] + 1.64, 4.21)
    }
    out.stain('ledge', last, 0, LIP - 1, 4.07, LIP, 0.3)
    out.stain('ledge', tall, 0, HIGH - 0.96, 4.16, HIGH, 0.4)
  }
  // the roof over the door: a lid of sheet metal stands out over a white board, sheet lead turns up against the wall, and a pipe leads its rain down
  const mid0 = e - DOOR
  box(m, [mid0, 0.75, 3.36], 2.48, 1.1, 0.06, 0, LEAD, true)
  if (fine) {
    box(m, [mid0, 0.7, 3.26], 2.22, 1, 0.1, 0, WHITE, true)
    m.face(quad(stair, 2.55, 3.42, e - w, 3.62, 0.012), LEAD)
    tube(m, [[mid0 + 1.17, 0.26, 3.3], [mid0 + 1.17, 0.26, 0]], 0.036, 6, GUTTER) // prettier-ignore
    // a small white box above it, for a lamp or a sensor
    box(m, [w + 0.1, 0.23, 3.87], 0.06, 0.06, 0.1, 0, WHITE, true)
  }
  // a hedge hides the way in on every photo: the leaf ends two steps above the ground, so two there are
  for (const [z, d] of [
    [SILL, 0.5],
    [SILL - 0.13, 0.8],
  ])
    // prettier-ignore
    for (const o of fine ? [m, out.hit] : [out.hit]) box(o, [mid0, 0.2 + d / 2, -0.4], 1.7, d, z + 0.4, 0, o === m ? CAST : undefined)
  box(out.hit, [mid0, 0.02, -0.4], 1.12, 0.36, SILL + 0.4)

  // ---- the garden side, white: the gable of the wing, balconies between it and the neighbour
  const gable = side([-14.5, 0], [-14.5, -6.1])
  m.face(
    [
      gable.at(0, -0.5, 0),
      gable.at(6.1, -0.5, 0),
      gable.at(6.1, 11.54, 0),
      gable.at(4.42, 13.66, 0),
      gable.at(1.8, 13.66, 0),
      gable.at(0, 11.1, 0),
    ],
    LIME,
  )
  for (const [v, h] of [
    [2, 1.2],
    [5.2, 1.2],
    [8.4, 1.2],
    [11.5, 0.8],
  ])
    out.on(
      gable,
      keep(`w${h}`, () => plain(0.8, h, { frame: FRAME, fw: 0.07, room: 'home', deep: 0.03 }, false, LIME)),
      1.8,
      v,
      0.01,
    )
  front([-14.5, -6.1], [-11.92, -6.1], -0.5, SOFFIT, LIME)
  const court = side([-11.92, -6.1], [-11.92, -12.58])
  m.face(quad(court, 0, -0.5, 6.48, SOFFIT), LIME)
  for (const z of FLOOR.slice(0, 3))
    for (const u of [0.7, 3.7])
      out.on(
        court,
        keep('balcony', () => plain(2.1, 2.15, { frame: FRAME, fw: 0.08, sashes: 2, room: 'home', deep: 0.03 }, false, LIME)),
        u,
        z + 0.05,
        0.01,
      )
  for (const z of FLOOR.slice(1, 3)) {
    box(m, [-13.2, -9.35, z - 0.2], 2.55, 6.35, 0.2, 0, WHITE, true)
    box(m, [-14.42, -9.35, z], 0.1, 6.35, 0.98, 0, WHITE)
    box(m, [-13.2, -12.46, z], 2.55, 0.1, 0.98, 0, WHITE)
  }
  // walls are thin as paper, the sun would shine through them on the ledges of the shaded side: so something solid stands behind them, out of sight.
  // Up to the balcony it fills the bay as well, over it only the house, over the eaves the higher part
  const back: V2[] = [
    [0, 0],
    [-14.5, 0],
    [-14.5, -6.1],
    [-11.92, -6.1],
    [-11.92, S],
    [0, S],
  ]
  core(m, [[0, N], [B, N], [B, -4.07], [0, -4.07], ...back], 0.45, -0.5, 7.1) // prettier-ignore
  core(m, back, 0.45, 7.1, 10)
  core(m, [[0, S], [0, N], [-1.7, N], [-1.7, S]], 0.45, 10, HIGH - 0.4) // prettier-ignore
  box(m, [-11.35, -6.9, -0.4], 0.4, 2.4, SOFFIT + 0.4, 0, CLINKER)

  // ---- the roof
  const roof = (...ring: V3[]) => m.face(ring, TILE)
  const A: V3 = [OUT, OUT, EAVE],
    P: V3 = [-5.8, -4.4, 17.4],
    V: V3 = [-7.75, -3.03, 15.45],
    H: V3 = [-13, -3.03, 15.45],
    Q1: V3 = [-14.65, -1.798, 13.7],
    Q2: V3 = [-14.65, -4.42, 13.7],
    NW: V3 = [-14.65, OUT, EAVE],
    // where the roof bends: at the corner and at the western end
    A2: V3 = [FOOT.x, FOOT.y, BEND],
    N2: V3 = [-14.65, FOOT.y, BEND],
    C: V3 = [-14.65, -6.76, 10.755],
    D: V3 = [-12.45, -6.76, 10.75],
    S1: V3 = [-5.8, -12.58, 17.4],
    S2: V3 = [-12.45, -12.58, 10.75]
  roof(N2, Q1, H, V, P, A2)
  roof(A, NW, N2, A2)
  roof([OUT, N, EAVE], A, A2, [FOOT.x, N, BEND])
  roof(Q2, H, Q1)
  roof(Q2, C, D, V, H)
  roof(D, S2, S1, P, V)
  // the main slope to the street, cut out where the higher part goes through it
  const down = (z: number) => FOOT.x - (z - BEND) / EAST,
    mid = (S + N) / 2,
    K: V3 = [down(HIGH + 2.5), mid, HIGH + 2.5],
    T: V3 = [-2.4, mid, HIGH + 2.5]
  roof([FOOT.x, N, BEND], A2, P, S1, [down(HIGH), S, HIGH], K, [down(HIGH), N, HIGH])
  // that part: boxed eaves, a steep skirt of tiles on three sides, and a flat hipped cap that stands out over it. Hoops run from the south round the
  // front to the north and end in the main slope
  const hoop = (o: number, z: number): V3[] => [
      [down(z) - 0.1, S - o, z],
      [o, S - o, z],
      [o, N + o, z],
      [down(z) - 0.1, N + o, z],
    ],
    skin = (a: V3[], b: V3[], p: Paint) => [0, 1, 2].forEach(i => m.face([a[i], a[i + 1], b[i + 1], b[i]], p))
  // [how far out, how high over the wall, what covers the strip up to the next]
  const rise: [number, number, Paint?][] = [
    [0, 0, WHITE],
    [0.26, 0.09, GUTTER],
    [0.32, 0.14, GUTTER],
    [0.32, 0.34, TILE],
    [-0.26, 1.54, WHITE],
    [-0.1, 1.56, WHITE],
    [-0.1, 1.71],
    [-0.07, 1.71, GUTTER],
    [-0.07, 1.77],
  ]
  for (const [i, [o, z, p]] of rise.entries()) if (p) skin(hoop(o, HIGH + z), hoop(rise[i + 1][0], HIGH + rise[i + 1][1]), p)
  const cap = hoop(-0.07, HIGH + 1.77)
  roof(cap[1], cap[2], T)
  roof(cap[2], cap[3], K, T)
  roof(cap[0], cap[1], T, K)
  const cheek = side([0, N], [-3, N])
  m.face([cheek.at(0, 10.88, 0), cheek.at(-FOOT.x, BEND, 0), cheek.at(-down(HIGH), HIGH, 0), cheek.at(0, HIGH, 0)], CLINKER)
  // the wall to the neighbour, above his roof
  m.face([[-11.2, S, 12], [0, S, 12], [0, S, HIGH], [down(HIGH), S, HIGH], S1], LIME)
  // eaves: white boards rise from the wall to the gutter; to the street they run on a little before the higher part
  const [e0, e1] = [-9.23, -8.86]
  m.face(
    [
      [0, e0, LIP],
      [0, 0, LIP],
      [OUT, OUT, TRIM],
      [OUT, e1, TRIM],
    ],
    WHITE,
  )
  m.face(
    [
      [0, 0, SOFFIT],
      [-14.65, 0, SOFFIT],
      [-14.65, OUT, TRIM],
      [OUT, OUT, TRIM],
    ],
    WHITE,
  )
  // where the two meet at the corner of the house, one lies higher than the other
  for (const t of [[[0, 0, LIP], [OUT, OUT, TRIM], [0, 0, SOFFIT]], [[0, 0, SOFFIT], [OUT, OUT, TRIM], [0, 0, LIP]]] as V3[][]) m.face(t, WHITE) // prettier-ignore
  roof([OUT, e1, EAVE], [OUT, N, EAVE], [0, N, 10.88], [0, e0, 10.88])
  // the ends of the boxed eaves, to the neighbour and to the west
  for (const [ring, p] of [
    [[[0, e0, LIP], [OUT, e1, TRIM], [OUT, e1, TRIM + 0.09], [0, e0, TRIM + 0.15]], WHITE], // prettier-ignore
    [[[0, e0, TRIM + 0.15], [OUT, e1, TRIM + 0.09], [OUT, e1, EAVE], [0, e0, 10.88]], GUTTER], // prettier-ignore
    [[[-14.65, OUT, TRIM], [-14.65, 0, SOFFIT], [-14.65, 0, 11.143], N2, NW], WHITE], // prettier-ignore
  ] as [V3[], Paint][])
    m.face(ring, p)
  for (const [a, b, z0, z1, p] of [
    [[OUT, e1], [OUT, OUT], TRIM, TRIM + 0.09, WHITE],
    [[OUT, OUT], [-14.65, OUT], TRIM, TRIM + 0.09, WHITE],
    [[OUT, e1], [OUT, OUT], TRIM + 0.09, EAVE, GUTTER],
    [[OUT, OUT], [-14.65, OUT], TRIM + 0.09, EAVE, GUTTER],
    [[-14.65, -6.76], [-12.45, -6.76], SOFFIT, EAVE, WHITE],
    [[-12.45, -6.76], [-12.45, -12.58], SOFFIT, EAVE, WHITE],
  ] as [V2, V2, number, number, Paint][])
    m.face(quad(side(a, b), 0, z0, far(a, b), z1), p)
  m.face(
    [
      [-14.65, -6.1, SOFFIT],
      [-11.92, -6.1, SOFFIT],
      [-11.92, -12.58, SOFFIT],
      [-12.45, -12.58, SOFFIT],
      [-12.45, -6.76, SOFFIT],
      [-14.65, -6.76, SOFFIT],
    ],
    WHITE,
  )
  // along the gable the tiles stand out a little. A white board closes their edge, its lower side goes back to the wall; no photo shows it, so it is
  // made like the boards at the eaves
  const BOARD = 0.17,
    brink: V3[] = [[-14.65, 0, 11.143], Q1, Q2, [-14.65, -6.1, 11.586]],
    under = ([, y, z]: V3, x = -14.65): V3 => [x, y, z - BOARD]
  for (const [i, p] of brink.slice(0, 3).entries()) {
    const q = brink[i + 1]
    m.face([p, under(p), under(q), q], WHITE)
    m.face([under(p), under(p, -14.5), under(q, -14.5), under(q)], WHITE)
  }
  // the ends of both boxed eaves close the corner between that board and the wall
  m.face([[-14.65, -6.1, SOFFIT], [-14.65, -6.76, SOFFIT], C, brink[3]], WHITE) // prettier-ignore
  m.face([[-14.5, -6.1, SOFFIT], [-14.65, -6.1, SOFFIT], under(brink[3]), under(brink[3], -14.5)], WHITE)
  m.face([[-14.65, 0, SOFFIT], [-14.5, 0, SOFFIT], under(brink[0], -14.5), under(brink[0])], WHITE)
  if (fine) {
    const line = (p: V3[], r = 0.075) => tube(m, p, r, 7, GUTTER)
    line([
      [0, e0, EAVE - 0.12],
      [OUT + 0.06, e1, EAVE - 0.11],
      [OUT + 0.06, OUT + 0.06, EAVE - 0.11],
      [-14.65, OUT + 0.06, EAVE - 0.11],
    ])
    line(hoop(0.38, HIGH + 0.28), 0.06)
    // the pipes bend back under the eaves in two soft knees and run down beside the bay and the staircase
    const bend: V2[] = [[OUT + 0.05, EAVE - 0.14], [OUT + 0.05, 10.42], [OUT + 0.02, 10.34], [0.58, 10.27], [0.22, 10.02], [0.14, 9.94], [0.1, 9.82], [0.1, 0]] // prettier-ignore
    for (const p of [
      [...bend.map(([d, z]): V3 => [d, -3.86, z])],
      [...bend.map(([d, z]): V3 => [-4.18, d, z])],
      [
        [0.12, -12.4, HIGH - 0.36],
        [0.09, -12.4, HIGH - 0.66],
        [0.09, -12.4, 0],
      ],
    ] as V3[][])
      line(p, 0.05)
  }

  // ---- flat dormers: three windows side by side to either street
  const TOP = 12.86
  for (const [f, half, foot, deep, n, ww] of [
    [side([0.05, N], [0.05, -4.62]), 1.9, 10.86, 0.05 - down(TOP), 3, 0.95],
    [side([-4.5, 0.05], [-9, 0.05]), 2.25, 11.05, 0.05 - FOOT.y + (TOP - BEND) / NORTH, 3, 1.05],
  ] as [Face, number, number, number, number, number][]) {
    const top = TOP,
      low = 11.3,
      L = half * 2
    m.face(
      quad(f, 0, foot - 0.05, L, top),
      WHITE,
      fine ? Array.from({ length: n }, (_, i) => quad(f, (L * (i + 0.5)) / n - ww / 2, low, (L * (i + 0.5)) / n + ww / 2, top - 0.1)) : [],
    )
    for (let i = 0; i < n; i++) p3(f, (L * (i + 0.5)) / n - ww / 2, low, ww, top - 0.1 - low)
    m.face([f.at(L, foot, 0), f.at(L, top, -deep), f.at(L, top, 0)], LEAD)
    m.face([f.at(0, foot, 0), f.at(0, top, 0), f.at(0, top, -deep)], LEAD)
    f.block(m, -0.14, top, L + 0.14, top + 0.14, -deep - 0.1, 0.16, SLATE)
  }
  function p3(f: Face, u: number, v: number, wd: number, h: number) {
    out.on(
      f,
      keep(`d${wd} ${h.toFixed(2)}`, () => plain(wd, h, { frame: FRAME, fw: 0.075, room: 'home', deep: 0.06 }, fine, WHITE)),
      u,
      v,
    )
  }
  // chimneys and roof windows, as the aerial picture shows them
  box(m, [-7.35, -4.8, 14.5], 0.62, 0.8, 3.7, 0, ROLL)
  box(m, [-7.5, -7.3, 14.5], 1.3, 0.62, 2.7, 0, ROLL)
  if (fine)
    for (const [x, y, W] of [
      [-7.35, -4.8, 0.74],
      [-7.5, -7.3, 1.42],
    ])
      box(m, [x, y, x === -7.35 ? 18.2 : 17.2], W, W > 1 ? 0.74 : 0.92, 0.08, 0, CAST)
  for (const [x, y] of [
    [-4.1, -6.6],
    [-2.7, -1.6],
  ] as V2[]) {
    const n = y > -3,
      z = n ? overPath(y) : overStreet(x),
      k = n ? NORTH : EAST,
      l = Math.hypot(1, k),
      f = new Face([x, y, z], n ? [0, k / l, 1 / l] : [k / l, 0, 1 / l])
    m.face(quad(f, -0.4, -0.55, 0.4, 0.55, 0.05), DARK)
  }

  // ---- what one bumps into
  prism(
    out.hit,
    [
      [0, -12.58],
      [0, -8.42],
      [B, -8.42],
      [B, -4.07],
      [0, -4.07],
      [0, 0],
      [e, 0],
      [e, 0.2],
      [mid0 + 0.56, 0.2],
      [mid0 + 0.56, -0.16],
      [mid0 - 0.56, -0.16],
      [mid0 - 0.56, 0.2],
      [w, 0.2],
      [w, 0],
      [-14.5, 0],
      [-14.5, -6.1],
      [-11.92, -6.1],
      [-11.92, -12.58],
    ],
    -0.5,
    SOFFIT,
  )
  // the balconies over the court
  box(out.hit, [-13.2, -9.35, FLOOR[1] - 0.2], 2.6, 6.45, 4.35)
  return out
}

/** The way in, 1.3 m by 2.52 m: a white rim on the clinker, a deep reveal of pale plaster, and at its back a white leaf with dark glass behind a white
 *  grille, a low pane over it. Below the hedge no photo shows the leaf: the panel there is a guess. */
function door(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    glass: Paint = { mat: 'paint', tint: '#23282a' }
  if (!fine) {
    m.face(quad(f, 0, 0, 1.3, 2.52, 0.02), { mat: 'paint', tint: '#bfc0ba' })
    m.face(quad(f, 0.24, 0.86, 1.06, 1.89, 0.04), glass)
    return p
  }
  const back = -0.36,
    pale: Paint = { mat: 'plaster', tint: '#c3c3ba', uv: 1.6 }
  // reveal and rim, in two steps
  for (const [u0, v0, u1, v1] of [
    [0, 0, 0.09, 2.52],
    [1.21, 0, 1.3, 2.52],
    [0.09, 2.43, 1.21, 2.52],
  ])
    f.block(m, u0, v0, u1, v1, back, -0.03, pale)
  for (const [u0, v0, u1, v1] of [
    [0, 0, 0.065, 2.52],
    [1.235, 0, 1.3, 2.52],
    [0.065, 2.455, 1.235, 2.52],
  ])
    f.block(m, u0, v0, u1, v1, -0.03, 0.03, WHITE)
  m.face([f.at(0, 0, 0.03), f.at(1.3, 0, 0.03), f.at(1.3, 0, back), f.at(0, 0, back)], CAST)
  // the leaf, its glass and the pane over the beam
  const panes = [
    [0.22, 0.86, 1.08, 1.89],
    [0.22, 2.15, 1.08, 2.33],
  ]
  m.face(
    quad(f, 0.09, 0, 1.21, 2.43, back),
    WHITE,
    panes.map(([a, b, c, d]) => quad(f, a, b, c, d, back)),
  )
  for (const [a, b, c, d] of panes) p.panes.add(f, a, b, c, d, back - 0.02, { ...PANE, frame: FRAME, fw: 0.008, room: 'dark' }, 0.5)
  // joints round the leaf, a panel below
  for (const [a, b, c, d] of [
    [0.145, 0.01, 0.151, 2.02],
    [1.149, 0.01, 1.155, 2.02],
    [0.145, 2.02, 1.155, 2.027],
  ])
    m.face(quad(f, a, b, c, d, back + 0.005), JOINT)
  f.block(m, 0.24, 0.16, 1.06, 0.72, back, back + 0.012, WHITE)
  // the grille: bars every 77 mm and an upright in the middle
  for (let k = 0; k < 13; k++) f.block(m, 0.2, 0.9 + k * 0.077, 1.1, 0.913 + k * 0.077, back + 0.012, back + 0.024, WHITE)
  for (const u of [0.2, 0.64, 1.084]) f.block(m, u, 0.87, u + 0.016, 1.88, back + 0.004, back + 0.012, WHITE)
  f.block(m, 0.166, 0.95, 0.196, 1.13, back, back + 0.01, DARK)
  f.block(m, 0.166, 1.06, 0.27, 1.08, back + 0.03, back + 0.05, DARK)
  return p
}
