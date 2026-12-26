// Domplatz 6, the long brick house on the south side of the square, about 1950: three storeys of white windows in a grid of
// concrete strips, seven to a storey and three to a bay, over a ground floor of cafés. Both ends are plain brick with rows
// of upright bricks at the height of every floor.
//
// Outline from the cadastre, roof from the survey and the surface model. The front was measured on a straightened photo
// (camera solved with 25 points of the town hall, the Stadthaus tower, the museum and the house itself) and checked with a
// second photo from the square and with the courses of the bricks (6.25 cm); the two differ by less than 15 cm in height.
// Front coordinates as in markt-parts.ts: x from the north-east corner to the right, y into
// the house, z = 0 at 61 m above sea.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { type Bay, BEAM, glazing, room } from './domplatz-6-laden.ts'
import { F, name, site } from './markt-parts.ts'

/** A material with its colour, never the bare name: only this can be spread. */
type Coat = Exclude<Paint, string>
const NE: V2 = [96.59, 199.26],
  NW: V2 = [43.8, 206.92],
  L = 53.34,
  D = 13.51,
  // where the wing on Geisbergweg joins the back, and the tip of its roof on ours
  J0 = 13.99,
  J1 = 0.6,
  TIP: V2 = [7.29, 8.76]
// ---- colours: photos of the front in the shade, compared in linear light -------------------------------
const BRICK: Coat = { mat: 'brick', tint: '#8c573f' },
  UPRIGHT: Coat = { ...BRICK, turn: true },
  DARK: Coat = { ...BRICK, k: 0.42 }, // brick in the narrow shadows below bands and eaves
  LATER: Coat = { mat: 'brick', tint: '#92705c' }, // the bricked-up opening in the east field
  CONCRETE: Coat = { mat: 'plaster', tint: '#c3a486' },
  PIER: Coat = { mat: 'plaster', tint: '#a48b73' },
  CAP: Coat = { mat: 'plaster', tint: '#c4b9a8' },
  PLINTH: Coat = { mat: 'stone', tint: '#7d786c' },
  TILE: Coat = { mat: 'roof-tile', tint: '#3b3331' },
  MOSS: Coat = { mat: 'roof-tile', tint: '#46443a' },
  RIDGE: Coat = { mat: 'roof-tile', tint: '#6a5b54' },
  COPPER: Coat = { mat: 'copper', tint: '#6d7d75' },
  GUTTER: Coat = { mat: 'metal', tint: '#7a938e' },
  METAL: Coat = { mat: 'metal', tint: '#474c4b' },
  ZINC: Coat = { mat: 'metal', tint: '#b9bfc2' },
  BRONZE: Coat = { mat: 'metal', tint: '#6b6555' },
  WHITE = '#e8e8e6'
// ---- measures --------------------------------------------------------------------------------------------
const S = (i: number) => 8.19 + 5.849 * i, // axes of the wide strips
  WIDE = 0.18,
  END = 0.195, // half widths: wide strips, the two at the ends and the piers
  SLIM = 0.0775,
  FIELD = 1.727, // brick between two strips
  WIN = 1.28,
  ROWS = [
    [5.19, 7.15],
    [8.54, 10.5],
    [11.74, 13.91],
  ] as const, // windows, sill to head
  BANDS = [
    [7.4, 7.73],
    [10.74, 11.07],
  ] as const,
  FASCIA = [BEAM, 4.24] as const,
  FRIEZE = [14.12, 14.46] as const,
  EAVES = 14.75,
  SOLDIERS = [
    [4.18, 4.54],
    [7.39, 7.75],
    [10.72, 11.08],
  ] as const, // rows of upright bricks
  FOOT = -0.45,
  TILES = 15.34, // tiles above the line of the walls: the surveyed plane and 13 cm, as the kit does
  PITCH = 5.74 / 6.755,
  TOP = TILES + 5.74
/** The pavement along the front falls half a metre to the west. */
const ground = (u: number) => 0.4 - (0.46 * u) / L
type Hole = [u0: number, v0: number, u1: number, v1: number]
const rect = (f: Face, u0: number, v0: number, u1: number, v1: number, d = 0): V3[] => [
  f.at(u0, v0, d),
  f.at(u1, v0, d),
  f.at(u1, v1, d),
  f.at(u0, v1, d),
]
const wall = (m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, p: Paint, holes: Hole[] = []) =>
  m.face(
    rect(f, u0, v0, u1, v1),
    p,
    holes.map(h => rect(f, ...h)),
  )
/** Brick from the ground to the eaves, course by course: plain, upright, plain, and dark behind the brackets. */
function brickwork(m: Mesh, f: Face, u0: number, u1: number, holes: Hole[] = [], from = FOOT) {
  let v = from
  for (const [a, b] of [...SOLDIERS, FRIEZE]) {
    if (a > v)
      wall(
        m,
        f,
        u0,
        v,
        u1,
        a,
        BRICK,
        holes.filter(h => h[1] > v - 0.1 && h[3] < a + 0.1),
      )
    if (a !== FRIEZE[0]) wall(m, f, u0, a, u1, b, UPRIGHT)
    v = b
  }
  wall(m, f, u0, FRIEZE[1], u1, EAVES, { ...DARK, k: 0.75 })
}
/** Flat member standing `d` before the wall, with its two long edges only. */
function lath(m: Mesh, u0: number, v0: number, u1: number, v1: number, d: number, p: Paint, upright: boolean) {
  F.panel(m, u0, v0, u1, v1, d, p)
  const a = (u: number, v: number, e: number) => F.at(u, v, e)
  if (upright) {
    m.face([a(u0, v0, 0), a(u0, v0, d), a(u0, v1, d), a(u0, v1, 0)])
    m.face([a(u1, v0, d), a(u1, v0, 0), a(u1, v1, 0), a(u1, v1, d)])
  } else {
    m.face([a(u0, v1, d), a(u1, v1, d), a(u1, v1, 0), a(u0, v1, 0)])
    m.face([a(u0, v0, 0), a(u1, v0, 0), a(u1, v0, d), a(u0, v0, d)])
  }
}
/** One white window, nearly flush with the brick. Frame and sash together are a hand and a half wide. `transom` is the share below the bar. Origin in the middle of its lower edge. */
const windows = new Map<string, Part>()
function windowOf(h: number, transom: number, kind: number): Part {
  const key = `${h.toFixed(2)} ${transom} ${kind}`,
    old = windows.get(key)
  if (old) return old
  const out = new Part(),
    m = out.m,
    w = WIN / 2,
    d = -0.035,
    look = {
      w: WIN,
      h,
      sill: 0,
      sashes: 1,
      transom,
      bars: [1, 1] as [number, number],
      frame: WHITE,
      fw: 0.185,
      deep: 0.05,
      arch: 0,
      room: 'office' as const,
    }
  m.paint(BRICK)
  for (const [a, b] of [
    [
      [w, 0],
      [w, h],
    ],
    [
      [w, h],
      [-w, h],
    ],
    [
      [-w, h],
      [-w, 0],
    ],
  ] as [V2, V2][])
    m.face([F.at(...a, 0), F.at(...b, 0), F.at(...b, d), F.at(...a, d)])
  out.panes.add(new Face([-w, 0, 0], [0, -1, 0]), 0, 0, WIN, h, d, look, (kind * 0.37 + 0.11) % 1)
  F.block(m, -w - 0.03, -0.03, w + 0.03, 0.035, d, 0.04, { mat: 'metal', tint: '#d3d5d4' })
  windows.set(key, out)
  return out
}
const hole = (u: number, [v0, v1]: readonly [number, number]): Hole => [u - WIN / 2, v0, u + WIN / 2, v1]
const flat = (out: Part, f: Face, u: number, [v0, v1]: readonly [number, number], transom = 0) =>
  out.panes.add(
    f,
    u - WIN / 2,
    v0,
    u + WIN / 2,
    v1,
    0.045,
    { w: WIN, h: v1 - v0, sill: 0, sashes: 1, transom, bars: [1, 1], frame: WHITE, fw: 0.185, deep: 0.05, arch: 0, room: 'office' },
    (u * 0.37) % 1,
  )

// ---- the front on the square -------------------------------------------------------------------------------
const AXES = [0, 1, 2, 3, 4, 5, 6].flatMap(i => [0, 1, 2].map(k => S(i) + WIDE + FIELD * (k + 0.5) + 2 * SLIM * k))
/** The bays of the ground floor, from the east. The first has no awning and stays shut. */
const BAYS: Bay[] = [0, 1, 2, 3, 4, 5, 6].map(i => ({ a: S(i) + END, b: S(i + 1) - END, floor: ground(S(i) + END) + 0.03, door: ([undefined, 'left', undefined, 'left', undefined, 'left', 'left'] as const)[i], shut: i === 0 })) // prettier-ignore
const DOOR = [49.55, 50.93, 2.1] as const // the door in the west field
function north(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    [a, b] = [S(0) - END, S(7) + END]
  out.hit.face(rect(F, 0, FOOT, L, EAVES))
  const signs: [string, number, number, string][] = [['Bistro Sieben Linden', S(2), 3.6, '#7c2f2b'], ['Eisdiele Lindenblatt', S(3) + 2.92, 3.3, '#4a3420'], ['Wirtshaus am Dom', S(5), 3.2, '#4a3420'], ['Café Kreuzgang', S(6) + 2.92, 2.8, '#4a3420']] // prettier-ignore
  for (const [text, u, w, fg] of signs) name(out, text, u, FASCIA[1] - 0.15, w * 0.74, 0.22, fg, 0.046)
  if (!fine) {
    F.panel(m, 0, FOOT, L, EAVES, 0, BRICK)
    F.panel(m, a, FOOT, b, FASCIA[1], 0.03, PIER)
    for (const [v0, v1] of [FASCIA, ...BANDS]) F.panel(m, a, v0, b, v1, 0.04, CONCRETE)
    for (let i = 0; i < 8; i++) F.panel(m, S(i) - WIDE, FASCIA[1], S(i) + WIDE, FRIEZE[0], 0.035, CONCRETE)
    AXES.forEach((u, i) =>
      ROWS.forEach(
        (r, k) => (
          flat(out, F, u, r, k === 2 ? 0.31 : 0),
          i % 3 || k || F.panel(m, u + 1.86, FASCIA[1], u + 2.02, FRIEZE[0], 0.035, CONCRETE)
        ),
      ),
    )
    for (const q of BAYS) glazing(out, q, false)
    return out
  }
  // the ends: east with a bricked-up opening, west with a door
  brickwork(m, F, 0, a, [], SOLDIERS[0][0])
  brickwork(m, F, b, L, [], SOLDIERS[0][0])
  wall(m, F, 0, FOOT, 1.6, SOLDIERS[0][0], BRICK)
  wall(m, F, 1.6, FOOT, 3.68, 3.1, LATER)
  wall(m, F, 1.6, 3.1, 3.68, SOLDIERS[0][0], BRICK)
  wall(m, F, 3.68, FOOT, a, SOLDIERS[0][0], BRICK)
  F.block(m, 0, FOOT, a, 0.74, 0, 0.018, PLINTH)
  westDoor(out, b)
  // brick between the strips
  for (const [v0, v1, row] of [
    [FASCIA[1], BANDS[0][0], 0],
    [BANDS[0][1], BANDS[1][0], 1],
    [BANDS[1][1], FRIEZE[0], 2],
  ] as const) {
    wall(
      m,
      F,
      a,
      v0,
      b,
      v1 - 0.03,
      BRICK,
      AXES.map(u => hole(u, ROWS[row])),
    )
    wall(m, F, a, v1 - 0.03, b, v1, DARK)
  }
  wall(m, F, a, FRIEZE[1], b, EAVES, { ...DARK, k: 0.75 })
  AXES.forEach((u, i) => ROWS.forEach(([v0, v1], k) => out.on(F, windowOf(v1 - v0, k === 2 ? 0.31 : 0, (i * 5 + k * 3) % 7), u, v0)))
  // the grid: strips from the beam to the frieze, bands between them
  const r = random('dom6 concrete'),
    tone = (p: Paint): Paint => ({ ...(p as object), k: r.range(0.94, 1.04) }) as Paint
  for (let i = 0; i < 8; i++) {
    const half = i % 7 ? WIDE : END
    lath(m, S(i) - half, FASCIA[1], S(i) + half, FRIEZE[0], 0.028, tone(CONCRETE), true)
    if (i === 7) break
    const at = [S(i) + (i ? WIDE : END), S(i) + 1.9845, S(i) + 3.8665, S(i + 1) - (i < 6 ? WIDE : END)]
    for (const u of [at[1], at[2]]) lath(m, u - SLIM, FASCIA[1], u + SLIM, FRIEZE[0], 0.028, tone(CONCRETE), true)
    for (const [v0, v1] of BANDS)
      for (let k = 0; k < 3; k++) lath(m, at[k] + (k ? SLIM : 0), v0, at[k + 1] - (k < 2 ? SLIM : 0), v1, 0.028, tone(CONCRETE), false)
    out.stain('ledge', F, at[0], BANDS[0][0] - 0.7, at[3], BANDS[0][0], 0.25)
    // the beam over the shops: its face, its underside back to the glass, a ledge on top
    const p = tone(CONCRETE)
    F.panel(m, S(i) - (i ? 0 : END), FASCIA[0], S(i + 1) + (i < 6 ? 0 : END), FASCIA[1], 0.03, p)
    m.face([F.at(S(i), FASCIA[0], -0.33), F.at(S(i + 1), FASCIA[0], -0.33), F.at(S(i + 1), FASCIA[0], 0.03), F.at(S(i), FASCIA[0], 0.03)])
    for (const u of i ? [S(i), at[1], at[2]] : [at[1], at[2]])
      F.panel(m, u - 0.004, FASCIA[0], u + 0.004, FASCIA[1], 0.034, { ...CONCRETE, k: 0.45 })
  }
  for (const [u, e] of [
    [a, -1],
    [b, 1],
  ] as const)
    m.face(
      e < 0
        ? [F.at(u, FASCIA[0], 0), F.at(u, FASCIA[0], 0.03), F.at(u, FASCIA[1], 0.03), F.at(u, FASCIA[1], 0)]
        : [F.at(u, FASCIA[0], 0.03), F.at(u, FASCIA[0], 0), F.at(u, FASCIA[1], 0), F.at(u, FASCIA[1], 0.03)],
      CONCRETE,
    )
  m.face([F.at(a, FASCIA[1], 0.03), F.at(b, FASCIA[1], 0.03), F.at(b, FASCIA[1], 0), F.at(a, FASCIA[1], 0)], CONCRETE)
  // small air vents below some of the windows, counted from the west
  for (const [k, list] of [
    [1, [1, 7, 9]],
    [2, [4, 9, 14]],
  ] as const)
    for (const i of list)
      F.block(m, AXES[21 - i] - 0.38, BANDS[k - 1][1] + 0.03, AXES[21 - i] + 0.38, BANDS[k - 1][1] + 0.27, 0, 0.014, {
        mat: 'metal',
        tint: '#3c4046',
      })
  // the ground floor: piers with a pale cap and an oval lamp, glass between them
  for (let i = 0; i < 8; i++) {
    const u = S(i),
      g = ground(u)
    F.block(m, u - END, FOOT, u + END, FASCIA[0] - 0.1, -0.36, 0.03, tone(PIER))
    F.block(m, u - END - 0.045, FASCIA[0] - 0.1, u + END + 0.045, FASCIA[0], -0.2, 0.07, CAP)
    if (!(i % 7)) continue
    F.block(m, u - 0.09, 4.68, u + 0.09, 4.78, 0.028, 0.25, { mat: 'metal', tint: '#cfcfca' })
    if (i > 1)
      lathe(
        m,
        F.at(u, g + 1.9, 0.06),
        [
          [0.001, 0],
          [0.075, 0.05],
          [0.075, 0.23],
          [0.001, 0.28],
        ],
        8,
        { mat: 'paint', tint: '#dcd8cd' },
      )
  }
  for (const q of BAYS) glazing(out, q, true)
  // the awning of the first bay, rolled up
  F.block(m, BAYS[0].a + 0.12, 3.4, BAYS[0].b - 0.12, 3.56, -0.2, 0.09, { mat: 'metal', tint: '#c9c7c0' })
  F.block(m, BAYS[0].a + 0.12, 3.24, BAYS[0].b - 0.12, 3.4, -0.02, 0.06, { mat: 'paint', tint: '#6f3230' })
  return out
}
/** A glazed door in the west field. The memorial tablet above it is a relief whose maker was not found: a plain bronze shield of the same outline stands for it, without its inscription. */
function westDoor(out: Part, b: number) {
  const m = out.m,
    [d0, d1, h] = DOOR,
    c = (d0 + d1) / 2,
    lintel = h + 0.37,
    deep = -0.13
  wall(m, F, b, FOOT, d0, lintel, BRICK)
  wall(m, F, d1, FOOT, L, lintel, BRICK)
  wall(m, F, d0, h, d1, lintel, UPRIGHT)
  wall(m, F, b, lintel, L, SOLDIERS[0][0], BRICK)
  F.block(m, d1 + 0.04, FOOT, L, 0.3, 0, 0.018, PLINTH)
  m.paint(BRICK)
  for (const [p, q] of [
    [
      [d1, FOOT],
      [d1, h],
    ],
    [
      [d1, h],
      [d0, h],
    ],
    [
      [d0, h],
      [d0, FOOT],
    ],
  ] as [V2, V2][])
    m.face([F.at(...p, 0), F.at(...q, 0), F.at(...q, deep), F.at(...p, deep)])
  F.block(m, d0, FOOT, d1, -0.02, deep, 0.03, PLINTH)
  const white: Paint = { mat: 'lacquer', tint: WHITE }
  for (const [u0, v0, u1, v1, e] of [
    [d0, -0.02, d0 + 0.09, h, 0.03],
    [d1 - 0.09, -0.02, d1, h, 0.03],
    [d0 + 0.09, h - 0.09, d1 - 0.09, h, 0.03],
    [d0 + 0.09, -0.02, d1 - 0.09, 0.2, 0.012],
    [d0 + 0.09, 0.2, d0 + 0.21, h - 0.09, 0.012],
    [d1 - 0.21, 0.2, d1 - 0.09, h - 0.09, 0.012],
    [d0 + 0.21, h - 0.2, d1 - 0.21, h - 0.09, 0.012],
  ] as const)
    // prettier-ignore
    F.block(m, u0, v0, u1, v1, deep, deep + e + 0.01, white)
  out.panes.add(
    F,
    d0 + 0.21,
    0.2,
    d1 - 0.21,
    h - 0.2,
    deep + 0.004,
    { w: 1, h: 1.7, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: WHITE, fw: 0.01, deep: 0.05, arch: 0, room: 'hall' },
    0.3,
  )
  F.block(m, d0 + 0.13, 0.98, d0 + 0.17, 1.12, deep + 0.02, deep + 0.075, { mat: 'metal', tint: '#b9b6ae' })
  // the shield: wider above, with round corners
  const v0 = 2.5,
    v1 = 3.93,
    half = (v: number) => 0.4 + (0.085 * (v - v0)) / (v1 - v0),
    ring: V2[] = [
      [-1, v0],
      [1, v0],
      [1, v1],
      [-1, v1],
    ].flatMap(([s, v], i) => {
      const e = v === v0 ? 1 : -1,
        q: V2[] = [
          [c + s * (half(v) - 0.1), v],
          [c + s * (half(v) - 0.03), v + e * 0.03],
          [c + s * half(v + e * 0.1), v + e * 0.1],
        ]
      return i % 2 ? q : q.reverse()
    }),
    front = ring.map(q => F.at(q[0], q[1], 0.06))
  m.face(front, BRONZE)
  ring.forEach((q, i) => {
    const n = ring[(i + 1) % ring.length]
    m.face([F.at(...q, 0), F.at(...n, 0), F.at(...n, 0.06), F.at(...q, 0.06)])
  })
  for (const e of [-0.13, 0, 0.13]) F.block(m, c + e - 0.035, 4.23, c + e + 0.035, 4.35, 0, 0.12, { mat: 'metal', tint: '#c4c4bf' })
}

// ---- the two ends ----------------------------------------------------------------------------------------
/** Five windows in four rows, the same at both ends: the plain part lies towards the square. */
function gable(east: boolean, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    at = [2.35, 4.13, 5.91, 7.69, 9.47].map(u => (east ? u : D - u)),
    low: readonly [number, number] = east ? [1.0, 3.46] : [1.66, 4.1],
    rows = [low, ...ROWS]
  out.hit.face(rect(F, 0, FOOT, D, EAVES))
  if (!fine) {
    F.panel(m, 0, FOOT, D, EAVES, 0, BRICK)
    for (const u of at) rows.forEach((r, k) => flat(out, F, u, r, k % 3 ? 0 : 0.32))
    return out
  }
  brickwork(
    m,
    F,
    0,
    D,
    at.flatMap(u => rows.map(r => hole(u, r))),
  )
  at.forEach((u, i) =>
    rows.forEach(([v0, v1], k) => out.on(F, windowOf(v1 - v0, k % 3 ? 0 : k ? 0.31 : 0.33, (i * 3 + k * 2 + (east ? 1 : 0)) % 7), u, v0)),
  )
  F.block(m, 0, FOOT, D, east ? 0.74 : 0.3, 0, 0.018, PLINTH)
  if (east) F.block(m, D - 0.42, 3.5, D - 0.2, 3.72, 0, 0.12, { mat: 'paint', tint: '#dcdad2' })
  else {
    F.block(m, D - 0.6, 3.0, D - 0.48, 3.18, 0, 0.03, { mat: 'paint', tint: '#d5d2c9' })
    drain(m, new Face([0, 0, 0], [0, -1, 0]), 1.65, 0, EAVES)
  }
  return out
}
/** Rain pipe before a wall, bent back to it below the gutter. */
function drain(m: Mesh, f: Face, u: number, v0: number, v1: number, du = 0, p = METAL) {
  tube(
    m,
    [f.at(u, v0 - 0.3, 0.09), f.at(u, v1 - 1.1, 0.09), f.at(u + du, v1 - 0.35, du ? 0.12 : 0.2), f.at(u + du, v1 + 0.02, 0.48)],
    0.05,
    7,
    p,
  )
  for (let v = v0 + 1.6; v < v1 - 1.4; v += 2.6) f.block(m, u - 0.065, v, u + 0.065, v + 0.03, 0, 0.15, p)
}

// ---- yard, eaves and roof -----------------------------------------------------------------------------------
function yard(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    e = L - J0
  out.hit.face(rect(F, 0, FOOT, e, EAVES))
  for (const [u0, u1] of [[0, e], [L - J1, L]]) if (fine) brickwork(m, F, u0, u1)
    else F.panel(m, u0, FOOT, u1, EAVES, 0, BRICK) // prettier-ignore
  for (let i = 0; i < 20; i++) for (const r of [[1.3, 3.2] as const, ...ROWS]) if (fine || i % 2) flat(out, F, 1.6 + i * 1.9, r)
  return out
}
function crown(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    over = 0.42,
    ze = TILES - over * PITCH,
    ox = (over * PITCH * 5.85) / 5.74,
    rim: V2[] = [
      [J1, D],
      [0, D],
      [0, 0],
      [L, 0],
      [L, D],
      [J0, D],
    ],
    [A, B, C, E]: V3[] = [
      [-ox, -over, ze],
      [L + ox, -over, ze],
      [L + ox, D + over, ze],
      [-ox, D + over, ze],
    ],
    RE: V3 = [5.85, 6.755, TOP],
    RW: V3 = [L - 5.85, 6.755, TOP]
  sweep(
    m,
    rim,
    [
      [0, 0],
      [0.04, 0],
      [0.04, FRIEZE[1] - FRIEZE[0]],
      [0, FRIEZE[1] - FRIEZE[0]],
    ],
    FRIEZE[0],
    CONCRETE,
  )
  // the lowest tiles before the snow guard are mossy
  const y1 = 0.15,
    zs = TILES + y1 * PITCH,
    xs = (y1 * 5.85) / 6.755
  m.face([A, B, [L - xs, y1, zs], [xs, y1, zs]], MOSS)
  m.face([[xs, y1, zs], [L - xs, y1, zs], RW, RE], TILE)
  m.face([B, C, RW], TILE)
  m.face([E, A, RE], TILE)
  m.face(
    [C, [J0, D + over, ze], [J0, D, TILES], [...TIP, TILES + (D - TIP[1]) * PITCH] as V3, [J1, D, TILES], [J1, D + over, ze], E, RE, RW],
    TILE,
  )
  sweep(
    m,
    rim,
    [
      [0, 0],
      [0.46, 0],
    ],
    EAVES,
    { mat: 'plaster', tint: '#6f655a' },
  ) // boards under the eaves
  sweep(
    m,
    rim,
    [
      [0.4, 0.02],
      [0.4, -0.02],
      [0.44, -0.075],
      [0.5, -0.09],
      [0.56, -0.06],
      [0.58, 0],
      [0.58, 0.05],
    ],
    ze - 0.09,
    GUTTER,
  )
  sweep(
    m,
    rim,
    [
      [0.58, 0.05],
      [0.36, 0.02],
    ],
    ze - 0.09,
    { ...GUTTER, k: 0.5 },
  )
  // dormers on the yard side, clad in copper
  for (const u of [16.87, 22.85, 28.71, 34.58, 40.53]) out.put(dormer(fine), [u, 12.8, TILES + (D - 12.8) * PITCH], Math.PI)
  out.put(mast(fine), [37.55, 6.75, TOP])
  if (!fine) return out
  const down = (q: V3): V3 => [q[0], q[1], q[2] - 0.09]
  for (const [p, q] of [
    [A, B],
    [B, C],
    [E, A],
  ])
    m.face([down(p), down(q), q, p], { ...(TILE as object), k: 0.6 } as Paint)
  for (const [p, q] of [
    [RE, RW],
    [A, RE],
    [B, RW],
    [E, RE],
    [C, RW],
  ])
    tube(m, [p, q], 0.11, 6, RIDGE)
  // concrete brackets under the eaves on the three sides one sees
  const bracket = (f: Face, u: number) => {
    const a = (x: number, v: number, d: number) => f.at(u + x, v, d),
      [w, v, o] = [0.075, FRIEZE[1], 0.36]
    m.face([a(-w, v, o), a(w, v, o), a(w, EAVES, o), a(-w, EAVES, o)])
    m.face([a(-w, v, 0), a(-w, v, o), a(-w, EAVES, o), a(-w, EAVES, 0)])
    m.face([a(w, v, o), a(w, v, 0), a(w, EAVES, 0), a(w, EAVES, o)])
    m.face([a(-w, v, 0), a(w, v, 0), a(w, v, o), a(-w, v, o)])
  }
  m.paint(CONCRETE)
  for (const [f, l] of [
    [F, L],
    [WEST, D],
    [EAST, D],
  ] as const) {
    const n = Math.round(l / 0.44)
    for (let i = 0; i <= n; i++) bracket(f, 0.075 + ((l - 0.15) * i) / n)
  }
  // snow guard, roof windows
  tube(
    m,
    [
      [0.9, y1, zs + 0.12],
      [L - 0.9, y1, zs + 0.12],
    ],
    0.018,
    4,
    ZINC,
  )
  for (let x = 1.6; x < L - 1; x += 2.5) box(m, [x, y1, zs - 0.05], 0.03, 0.03, 0.17, 0, METAL)
  const k = Math.hypot(1, PITCH),
    kh = 5.74 / 5.85,
    slopes: Record<string, Face> = {
      n: new Face([0, 0, TILES], [0, -PITCH / k, 1 / k], [1, 0, 0]),
      s: new Face([L, D, TILES], [0, PITCH / k, 1 / k], [-1, 0, 0]),
      w: new Face([L, 0, TILES], [kh / Math.hypot(1, kh), 0, 1 / Math.hypot(1, kh)], [0, 1, 0]),
      e: new Face([0, D, TILES], [-kh / Math.hypot(1, kh), 0, 1 / Math.hypot(1, kh)], [0, -1, 0]),
    }
  for (const [s, u, y, w, h] of [
    ['n', 41.9, 1.35, 0.7, 1],
    ['n', 32.39, 1.39, 0.7, 1],
    ['n', 21.29, 1.29, 0.7, 1],
    ['n', 11.26, 1.46, 0.7, 1],
    ['n', 4.22, 2.65, 0.6, 0.8],
    ['s', L - 14.8, 4.84, 0.8, 1.1],
    ['w', 5.48, 1.4, 1, 1.3],
    ['w', 7.38, 2.9, 0.5, 0.7],
    ['e', 6.77, 1.44, 0.6, 0.8],
  ] as const) {
    // prettier-ignore
    const f = slopes[s],
      v = y * (s === 'n' || s === 's' ? k : Math.hypot(1, kh))
    f.block(m, u - w / 2, v - h / 2, u + w / 2, v + h / 2, -0.05, 0.09, ZINC)
    out.panes.add(
      f,
      u - w / 2 + 0.05,
      v - h / 2 + 0.05,
      u + w / 2 - 0.05,
      v + h / 2 - 0.05,
      0.105,
      { w, h, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#b9bfc2', fw: 0.04, deep: 0.03, arch: 0, room: 'dark' },
      0.2,
    )
  }
  drain(m, F, S(0) - 0.29, ground(8), EAVES, -1.6)
  drain(m, new Face([L, D, 0], [0, 1, 0]), L - J1 + 0.1, 0.4, EAVES)
  return out
}
const WEST = new Face([L, 0, 0], [1, 0, 0]),
  EAST = new Face([0, D, 0], [-1, 0, 0]),
  SOUTH = new Face([L, D, 0], [0, 1, 0])
/** The radio mast on the ridge, in the photo beside the tower of the Stadthaus and in the aerial picture as a white ring: three panels around a pole with its cables. */
function mast(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    [z0, z1] = [2.82, 4.77]
  if (fine) {
    tube(
      m,
      [
        [0, 0, -0.15],
        [0, 0, 5.48],
      ],
      0.065,
      8,
      METAL,
      true,
    )
    tube(
      m,
      [
        [0.05, 0.03, -0.1],
        [0.05, 0.03, z0 + 0.3],
      ],
      0.05,
      6,
      { mat: 'paint', tint: '#3b3b3f' },
    ) // the bundle of cables
  } else box(m, [0, 0, 0], 0.22, 0.22, 5.4, 0, METAL)
  for (const f of [0, 1, 2].map(i => (i * Math.PI * 2) / 3 - 0.37)) {
    const at = (r: number, z: number): V3 => [r * Math.cos(f), r * Math.sin(f), z]
    box(m, at(0.36, z0), 0.15, 0.4, z1 - z0, f, { mat: 'paint', tint: '#cdd3cf' }, true)
    if (!fine) continue
    for (const z of [z0 + 0.3, z1 - 0.35]) box(m, at(0.18, z), 0.24, 0.07, 0.07, f, METAL, true)
    tube(m, [at(0.36, z0 + 0.02), at(0.37, z0 - 0.25), at(0.12, z0 - 0.62)], 0.022, 5, { mat: 'paint', tint: '#3b3b3f' })
  }
  return out
}
/** Dormer with its front in y = 0, standing on the slope behind it. */
function dormer(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    [w, h, back] = [1.15, 1.9, 2.3]
  F.panel(m, -w, -0.1, w, h, 0, COPPER)
  m.face([
    [-w, 0, h],
    [w, 0, h],
    [w, back, h + 0.12],
    [-w, back, h + 0.12],
  ])
  m.face([
    [-w, back, h + 0.12],
    [-w, 0, -0.1],
    [-w, 0, h],
  ])
  m.face([
    [w, 0, -0.1],
    [w, back, h + 0.12],
    [w, 0, h],
  ])
  out.panes.add(
    F,
    -w + 0.25,
    0.45,
    w - 0.25,
    h - 0.2,
    0.03,
    { w: 1.8, h: 1.25, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: WHITE, fw: 0.08, deep: 0.04, arch: 0, room: 'home' },
    0.6,
  )
  if (fine) F.block(m, -w - 0.06, h, w + 0.06, h + 0.07, -0.1, 0.09, COPPER)
  return out
}

export function build(fine: boolean): Part {
  const out = new Part()
  out.put(north(fine), [0, 0, 0])
  out.on(WEST, gable(false, fine), 0, 0)
  out.on(EAST, gable(true, fine), 0, 0)
  out.on(SOUTH, yard(fine), 0, 0)
  out.put(crown(fine), [0, 0, 0])
  if (!fine) return out
  // hidden sheets that look away from the sun: without them it would shine through roof and yard wall into the cafés
  const skin: Paint = { mat: 'plaster', tint: '#8a857b' }
  for (const [z, y] of [
    [3.3, 0.36],
    [4.4, 0.1],
  ])
    out.m.face(
      [
        [0.1, D - 0.1, z],
        [L - 0.1, D - 0.1, z],
        [L - 0.1, y, z],
        [0.1, y, z],
      ],
      skin,
    )
  out.m.face(
    [
      [0.1, 4.1, FOOT],
      [L - 0.1, 4.1, FOOT],
      [L - 0.1, 4.1, 4.4],
      [0.1, 4.1, 4.4],
    ],
    skin,
  )
  const at = (i: number) => BAYS[i]
  room(out, {
    x0: at(1).a - 0.1,
    x1: at(2).b + 0.1,
    floor: at(1).floor,
    wall: '#a8564a',
    wood: '#5d4030',
    boards: '#6f553d',
    seat: '#4b3a30',
    tables: [16.6, 18.6, 21.2, 23.4],
    bar: [15.2, 18.2],
    goods: 'cake',
    seed: 1,
  })
  room(out, {
    x0: at(3).a - 0.1,
    x1: at(3).b + 0.1,
    floor: at(3).floor,
    wall: '#c9d6c6',
    wood: '#8f8068',
    boards: '#a4927a',
    seat: '#c7b89a',
    tables: [28.4, 30.3],
    bar: [27.4, 30.4],
    goods: 'ice',
    seed: 2,
  })
  room(out, {
    x0: at(4).a - 0.1,
    x1: at(5).b + 0.1,
    floor: at(4).floor,
    wall: '#c4ab7f',
    wood: '#4e3626',
    boards: '#5f4632',
    seat: '#6b4a30',
    tables: [32.9, 34.9, 36.4, 40.2, 42.1],
    bar: [35, 38.6],
    goods: 'beer',
    seed: 3,
  })
  room(out, {
    x0: at(6).a - 0.1,
    x1: at(6).b + 0.1,
    floor: at(6).floor,
    wall: '#d6c7a8',
    wood: '#7a5b3e',
    boards: '#7d6247',
    seat: '#8a3f35',
    tables: [45.9, 47.8],
    bar: [45.2, 48],
    goods: 'cake',
    seed: 4,
  })
  return out
}
export default landmark({
  title: 'Domplatz 6',
  sources: [
    'Geobasis NRW: cadastre, building models, terrain, aerial picture and surface model 2024 (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Muenster_Domplatz_36.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Domplatz,_Friedensrose_--_2022_--_0195.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Geisbergweg_--_2016_--_4191.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster2018_(70).JPG',
    'https://commons.wikimedia.org/wiki/File:Münster_Beschriftung_Post.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster_Markt_04.JPG',
    'https://commons.wikimedia.org/wiki/File:Münster,_Domplatz,_Gedenktafel_"Erinnern_nach_1945"_--_2021_--_9883.jpg',
  ],
  ...site(NE, NW, 61),
  build: ({ fine }) => build(fine),
})
