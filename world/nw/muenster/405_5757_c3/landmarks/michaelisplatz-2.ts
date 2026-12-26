// Michaelisplatz 2: long brick house of the years after the war. A ground floor of old Baumberger sandstone with four shop
// windows and a deep door, two storeys of dark brick with white windows in flat stone frames, a stone oriel with leaded
// lights on five brackets, a steep roof with seven dormers, and at the west end a stepped gable that is a wall of its own,
// 60 cm thick, with a block of sandstone at the eaves.
// Places and heights from two photos with solved cameras (they agree within 5 to 10 cm), dormers and skylights also from the
// aerial picture. The survey cuts the outer half of the gable off and gives it to the library.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { floor, rail, skin } from './domplatz-41-teile.ts'
import { F, houseNo, lampOf, pipe, reveal, row, site, type Win } from './markt-parts.ts'
import { SITE } from './michaelisplatz-2-plan.ts'
import { display } from './michaelisplatz-6-laden.ts'
import { moulding, slab, wall } from './michaelisplatz-6-teile.ts'
import { sheet } from './rothenburg-plan.ts'

const ASHLAR: Paint = { mat: 'dressed', tint: '#aca384' },
  STONE: Paint = { mat: 'plaster', tint: '#b3a78a' },
  COPING: Paint = { mat: 'plaster', tint: '#b9ad98' },
  BRICK: Paint = { mat: 'brick', tint: '#7a675f' },
  SOLDIER: Paint = { mat: 'brick', tint: '#736159', turn: true },
  TILE: Paint = { mat: 'roof-tile', tint: '#8c5b48' },
  SLATE: Paint = { mat: 'metal', tint: '#5f616a' },
  WOOD = { mat: 'paint', tint: '#d8d1c1' } satisfies Paint,
  CHEEK: Paint = { mat: 'paint', tint: '#6b4f46' },
  SHEET: Paint = { mat: 'metal', tint: '#4a4b4b' },
  BRASS: Paint = { mat: 'metal', tint: '#8a7650' },
  WHITE = '#e4e2da',
  DARK = '#3a3a3a'
const DOWN = -0.7,
  /** Top of the shop windows, of the door, of the sandstone; foot of the cornice; gutter. */ [SHOP, DOOR, MID, TOP, GUTTER] = [
    2.45, 2.52, 3.94, 11.05, 11.42,
  ],
  END = 16.95,
  SHOPS = [[0.4, 3.05], [3.7, 6.4], [7.0, 9.75], [10.3, 13.2]], // prettier-ignore
  BAY = [14.05, 16.4],
  FIRST = [0.75, 7.65, 9.55, 11.42, 13.28, 15.12],
  SECOND = [0.77, 2.82, 4.87, 6.92, 8.97, 11.02, 13.07, 15.12],
  /** Roof: ridge, and height of the front slope at y. */ RIDGE = 18.57,
  RY = 3.33,
  front = (y: number) => 11.41 + ((RIDGE - 11.41) / RY) * y,
  rear = (y: number) => RIDGE - 1.2468 * (y - RY),
  /** Outer face of the gable wall. It does not stand quite square to the front. */ gx = (y: number) => 17.58 - 0.0733 * y,
  THICK = 0.62
const HOME: WindowLook = { w: 1, h: 2, sill: 0, sashes: 2, transom: 0, bars: [2, 3], frame: WHITE, fw: 0.075, deep: 0.13, arch: 0, room: 'home' },
  rect = (a: number, b: number, c: number, d: number): V2[] => [[a, b], [c, b], [c, d], [a, d]] // prettier-ignore

/** White window in a flat stone frame. In the first floor a bar of wood parts it into two halves of three rows. */
function casement(h: number, halves: boolean, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    [w, R, c] = [1.0, 0.15, h / 2 + 0.02],
    ring = rect(-w / 2, 0, w / 2, h),
    d = fine ? -0.13 : 0.03
  if (halves) {
    part.panes.add(F, -w / 2, 0, w / 2, c - 0.03, d, { ...HOME, h: c - 0.03 }, 0.3)
    part.panes.add(F, -w / 2, c + 0.03, w / 2, h, d, { ...HOME, h: h - c - 0.03 }, 0.3)
  } else part.panes.add(F, -w / 2, 0, w / 2, h, d, { ...HOME, h, bars: [2, 5] }, 0.5)
  if (!fine) {
    F.panel(m, -w / 2 - R, -R, w / 2 + R, h + R, 0.012, STONE)
    return { part, ring }
  }
  reveal(m, ring, 0.13, STONE)
  for (const s of [-1, 1]) slab(m, F, s < 0 ? -w / 2 - R : w / 2, -R, s < 0 ? -w / 2 : w / 2 + R, h + R, 0.018, STONE)
  slab(m, F, -w / 2, h, w / 2, h + R, 0.018, STONE, false, true)
  slab(m, F, -w / 2, -R, w / 2, 0, 0.018, STONE)
  m.paint(SHEET)
  rail(m, -w / 2, 0.002, w / 2, 0.02, -0.12, 0.045, true, true)
  if (halves) {
    m.paint({ mat: 'paint', tint: WHITE })
    rail(m, -w / 2, c - 0.05, w / 2, c + 0.05, -0.13, -0.085, true, true)
  }
  F.panel(m, -w / 2 - R, h + R, w / 2 + R, h + R + 0.23, 0.004, SOLDIER)
  return { part, ring }
}

/** The stone oriel. Origin on the wall below its left edge; it is 2.75 wide and stands 46 cm out. */
function oriel(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    [W, D] = [2.75, 0.46],
    [LEDGE, SILL, HEAD, CAP] = [3.95, 4.92, 7.34, 7.68],
    sides = [sheet([0, -D], [W, -D], 0), sheet([W, -D], [W, 0], 0), sheet([0, 0], [0, -D], 0)],
    tray = (o: number, z0: number, z1: number, q: Paint, top: Paint | false = q) => {
      const r: V2[] = [[-o, 0], [-o, -D - o], [W + o, -D - o], [W + o, 0]] // prettier-ignore
      m.paint(q)
      for (let i = 0; i < 3; i++) m.face([[...r[i], z0], [...r[i + 1], z0], [...r[i + 1], z1], [...r[i], z1]] as V3[])
      m.face(r.map(([x, y]): V3 => [x, y, z0]).reverse())
      if (top) m.face(r.map(([x, y]): V3 => [x, y, z1]), top)
    },
    zone = [[SILL, 6.02], [6.16, HEAD]] // prettier-ignore
  if (!fine) {
    tray(0, LEDGE, CAP + 0.3, STONE)
    p.panes.add(sides[0].f, 0.16, SILL, W - 0.16, HEAD, 0.03, { ...HOME, sashes: 3, bars: [1, 2], h: 2.4, w: 2.4 }, 0.3)
    return p
  }
  sides.forEach(({ f, L }, k) => {
    const cells = k ? [[0.1, L - 0.1]] : [0, 1, 2].map(i => [0.17 + i * 0.827, 0.17 + i * 0.827 + 0.756]),
      holes = cells.flatMap(([a, b]) => zone.map(([z0, z1]) => rect(a, z0, b, z1)))
    f.panel(m, 0, LEDGE + 0.14, L, SILL - 0.07, 0, STONE)
    if (!k) for (const [a, b, c, d] of [[0.14, 4.2, L - 0.14, 4.215], [0.14, 4.735, L - 0.14, 4.75], [0.14, 4.215, 0.155, 4.735], [L - 0.155, 4.215, L - 0.14, 4.735]]) f.panel(m, a, b, c, d, 0.003, { mat: 'plaster', tint: '#8f7f66' }) // prettier-ignore
    m.face(
      rect(0, SILL - 0.07, L, CAP).map(([u, v]) => f.at(u, v)),
      STONE,
      holes.map(h => h.map(([u, v]) => f.at(u, v))),
    )
    for (const h of holes) {
      const [[a, z0], , [b, z1]] = h
      m.paint(STONE)
      h.forEach((q, i) => {
        const n = h[(i + 1) % 4]
        m.face([f.at(q[0], q[1], -0.07), f.at(n[0], n[1], -0.07), f.at(n[0], n[1], 0), f.at(q[0], q[1], 0)].reverse())
      })
      p.panes.add(f, a, z0, b, z1, -0.07, { ...HOME, w: b - a, h: z1 - z0, sashes: 1, bars: [1, 1], fw: k ? 0.05 : 0.07 }, a % 1, 2)
      // lead between the panes
      m.paint({ mat: 'metal', tint: '#4a4d50' })
      const [cols, rows, e] = [k ? 1 : 3, 4, k ? 0.05 : 0.075]
      for (let i = 1; i < cols; i++)
        f.panel(m, a + e + ((b - a - 2 * e) * i) / cols - 0.005, z0 + e, a + e + ((b - a - 2 * e) * i) / cols + 0.005, z1 - e, -0.056)
      for (let i = 1; i < rows; i++)
        f.panel(m, a + e, z0 + e + ((z1 - z0 - 2 * e) * i) / rows - 0.005, b - e, z0 + e + ((z1 - z0 - 2 * e) * i) / rows + 0.005, -0.055)
    }
  })
  tray(0.09, LEDGE, LEDGE + 0.11, STONE)
  tray(0.1, LEDGE + 0.11, LEDGE + 0.135, SHEET)
  tray(0.045, SILL - 0.08, SILL - 0.01, STONE)
  tray(0.05, CAP, CAP + 0.08, STONE, false)
  tray(0.11, CAP + 0.08, CAP + 0.17, STONE, false)
  // low hipped roof of sheet
  const [z, o] = [CAP + 0.17, 0.14],
    a: [number, number, number][] = [[-o, 0, z], [-o, -D - o, z], [W + o, -D - o, z], [W + o, 0, z]], // prettier-ignore
    [b, c]: [number, number, number][] = [[0.3, 0, z + 0.26], [W - 0.3, 0, z + 0.26]] // prettier-ignore
  tray(o, z, z + 0.03, SHEET, false)
  for (const q of [...a, b, c]) q[2] += 0.03
  m.face([a[1], a[2], c, b], SHEET)
  m.face([a[0], a[1], b], SHEET)
  m.face([a[2], a[3], c], SHEET)
  // five brackets, quarter round
  const curve: V2[] = [[0.5, LEDGE], [0.49, 3.74], [0.42, 3.48], [0.29, 3.27], [0.13, 3.15], [0, 3.12]] // prettier-ignore
  for (let i = 0; i < 5; i++) {
    const x = 0.13 + i * 0.6225,
      [l, r] = [x - 0.13, x + 0.13],
      at = (u: number, q: V2): V3 => [u, -q[0], q[1]]
    m.paint(STONE)
    for (let k = 0; k + 1 < curve.length; k++) m.face([at(l, curve[k + 1]), at(r, curve[k + 1]), at(r, curve[k]), at(l, curve[k])])
    const cheek: V3[] = [...curve.map(q => at(r, q)), [r, 0, LEDGE]]
    m.face([...cheek].reverse())
    m.face(cheek.map(([, y, h]): V3 => [l, y, h]))
  }
  return p
}

/** Dormer with a small gable. Origin: its middle, y and z as in the house. */
function dormer(w: number, eave: number, top: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    [y0, e] = [0.55, w / 2],
    back = (z: number) => (z - 11.41) / ((RIDGE - 11.41) / RY),
    k = (top - eave) / e,
    [o, z] = [e + 0.1, eave - 0.1 * k]
  F.panel(m, -e, front(y0) - 0.1, e, eave, -y0, WOOD)
  m.face([F.at(-e, eave, -y0), F.at(e, eave, -y0), F.at(0, top, -y0)], WOOD)
  m.face(
    [
      [e, y0, front(y0) - 0.05],
      [e, back(eave), eave],
      [e, y0, eave],
    ],
    CHEEK,
  )
  m.face(
    [
      [-e, y0, front(y0) - 0.05],
      [-e, y0, eave],
      [-e, back(eave), eave],
    ],
    CHEEK,
  )
  m.face(
    [
      [o, y0 - 0.12, z + 0.05],
      [o, back(z), z + 0.05],
      [0, back(top) + 0.05, top + 0.05],
      [0, y0 - 0.12, top + 0.05],
    ],
    SLATE,
  )
  m.face(
    [
      [0, y0 - 0.12, top + 0.05],
      [0, back(top) + 0.05, top + 0.05],
      [-o, back(z), z + 0.05],
      [-o, y0 - 0.12, z + 0.05],
    ],
    SLATE,
  )
  if (fine)
    for (const s of [-1, 1]) {
      const r = [
        F.at(0, top - 0.05, 0.12 - y0),
        F.at(s * o, z - 0.05, 0.12 - y0),
        F.at(s * o, z + 0.05, 0.12 - y0),
        F.at(0, top + 0.05, 0.12 - y0),
      ]
      m.face(s > 0 ? r : r.reverse(), WOOD)
      const u = [F.at(0, top - 0.05, 0.12 - y0), F.at(s * o, z - 0.05, 0.12 - y0), F.at(s * o, z - 0.05, -y0), F.at(0, top - 0.05, -y0)]
      m.face(s > 0 ? u.reverse() : u, { ...WOOD, k: 0.7 } as Paint)
    }
  p.panes.add(
    F,
    -e + 0.17,
    front(y0) + 0.18,
    e - 0.17,
    eave - 0.04,
    -y0 + 0.015,
    { ...HOME, w: w - 0.34, h: eave - front(y0) - 0.22, sashes: w > 1.4 ? 2 : 1, bars: [2, 4], fw: 0.065 },
    0.3,
    3,
  )
  return p
}

/** The gable wall at the west end, its steps and its stone. */
function gable(out: Part, fine: boolean) {
  const m = out.m,
    Y0 = -0.02,
    steps = [[Y0, 1.22, 14.77], [1.22, 2.36, 16.72], [2.36, 4.3, 18.75], [4.3, 5.9, 17.5], [5.9, 7.5, 15.5], [7.5, 9.6, 13.5]], // prettier-ignore
    o = (y: number, z: number): V3 => [gx(y), y, z],
    i = (y: number, z: number): V3 => [gx(y) - THICK, y, z]
  m.face([o(Y0, DOWN), o(9.6, DOWN), ...[...steps].reverse().flatMap(([a, b, t]) => [o(b, t), o(a, t)])], BRICK)
  steps.forEach(([a, b, t], k) => {
    const before = k ? steps[k - 1][2] : DOWN
    if (before < t) m.face([i(a, before), o(a, before), o(a, t), i(a, t)], BRICK)
    else m.face([o(a, t), i(a, t), i(a, before), o(a, before)], BRICK)
    const low = (y: number) => (y < RY ? front(y) : rear(y)) - 0.3
    m.face([i(b, low(b)), ...(a < RY && b > RY ? [i(RY, RIDGE - 0.3)] : []), i(a, low(a)), i(a, t), i(b, t)], BRICK)
    // flat stones on every step, a hand wider than the wall
    const ring = (h: number): V2[] => [[gx(a) - THICK - h, a - (before < t ? h : 0)], [gx(a) + h, a - (before < t ? h : 0)], [gx(b) + h, b + (k > 1 ? h : 0)], [gx(b) - THICK - h, b + (k > 1 ? h : 0)]] // prettier-ignore
    prism(m, ring(fine ? 0.06 : 0.02), t, t + 0.2, COPING)
    if (fine)
      m.face(
        ring(0.06)
          .map(([x, y]): V3 => [x, y, t])
          .reverse(),
        COPING,
      )
  })
  m.face([o(9.6, DOWN), [16.05, 13.75, DOWN], [16.05, 13.75, 5.6], o(9.6, 10.7)], BRICK)
  m.face([i(9.6, rear(9.6) - 0.3), i(9.6, 13.5), o(9.6, 13.5), o(9.6, 10)].reverse(), BRICK)
  // block of sandstone at the eaves, running back along the wall
  const stone: V2[] = [[16.73, -0.46], [gx(0) + 0.07, -0.46], [gx(1.75) + 0.05, 1.75], [16.73, 1.75]] // prettier-ignore
  prism(m, stone, 11.05, 11.88, COPING)
  m.face(stone.map(([x, y]): V3 => [x, y, 11.05]).reverse(), COPING)
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    bays = [...SHOPS.map(([a, b]) => [a, b, SHOP]), [...BAY, DOOR]],
    low: V2[] = [[0, DOWN], ...bays.flatMap(([a, b, t]): V2[] => [[a, DOWN], [a, t], [b, t], [b, DOWN]]), [END, DOWN], [END, MID], [0, MID]] // prettier-ignore
  // ---- front
  if (fine)
    m.face(
      low.map(q => F.at(...q)),
      ASHLAR,
    )
  else F.panel(m, 0, DOWN, END, MID, 0, ASHLAR)
  wall(
    out,
    F,
    rect(0, MID, END, 11.5),
    BRICK,
    [...row(casement(2.14, true, fine), 5.28, FIRST), ...row(casement(1.66, false, fine), 8.86, SECOND)],
    fine,
  )
  out.put(oriel(fine), [3.5, 0, 0])
  // ---- roof: the slope runs out flatter over the gutter
  const e = END + 0.02
  m.face(
    [
      [0, -0.42, GUTTER + 0.09],
      [e, -0.42, GUTTER + 0.09],
      [e, 0.35, front(0.35)],
      [0, 0.35, front(0.35)],
    ],
    TILE,
  )
  m.face(
    [
      [0, 0.35, front(0.35)],
      [e, 0.35, front(0.35)],
      [e, RY, RIDGE],
      [0.1, RY, RIDGE],
    ],
    TILE,
  )
  m.face([[4.96, 10.4, rear(10.4)], [5.13, 8.05, rear(8.05)], [4.06, 7.97, rear(7.97)], [0.23, 7.71, rear(7.71)], [0.1, RY, RIDGE], [e, RY, RIDGE], [16.9, 9.57, rear(9.57)], [16.05, 13.75, 5.58], [12.48, 12.7, rear(12.7)], [12.04, 12.58, rear(12.58)], [8.83, 10.69, rear(10.69)]], TILE) // prettier-ignore
  const far: V2[] = [[16.05, 13.75], [12.48, 12.7], [12.04, 12.58], [8.83, 10.69], [4.96, 10.4], [5.13, 8.05], [4.06, 7.97], [0.23, 7.71]] // prettier-ignore
  for (let k = 0; k + 1 < far.length; k++)
    m.face(
      [
        [...far[k], DOWN],
        [...far[k + 1], DOWN],
        [...far[k + 1], rear(far[k + 1][1])],
        [...far[k], rear(far[k][1])],
      ] as V3[],
      BRICK,
    )
  m.face(
    [
      [0.23, 7.71, DOWN],
      [0, 0, DOWN],
      [0, 0, 11.4],
      [0.1, RY, RIDGE],
      [0.23, 7.71, rear(7.71)],
    ],
    BRICK,
  )
  gable(out, fine)
  const small = dormer(1.24, 13.98, 14.64, fine),
    large = dormer(1.6, 14.45, 15.27, fine)
  ;[14.13, 12.1, 10.05, 8.0, 6.05, 4.15, 2.2].forEach((x, k) => out.put(k === 2 ? large : small, [x, 0, 0]))
  for (const [x, y, w, d, h] of [
    [1.3, 3.95, 1.0, 0.62, 19.75],
    [0.25, 4.2, 0.62, 0.9, 19.5],
  ]) {
    // prettier-ignore
    box(m, [x, y, 16.8], w, d, h - 16.8, 0, BRICK)
    if (fine) box(m, [x, y, h], w + 0.1, d + 0.1, 0.1, 0, COPING, true)
  }
  for (const [x, y, k] of [
    [15.1, 5.9, 1],
    [15.3, 7.9, 0],
    [12.4, 5.9, 0],
    [10.7, 5.7, 0],
    [12.6, 8.0, 1],
    [8.5, 8.2, 0],
    [4.8, 5.4, 1],
    [3.2, 5.3, 0],
  ]) {
    // prettier-ignore
    const at = (u: number, v: number): V3 => [x + u, y + v, rear(y + v) + 0.06]
    m.face([at(0.45, -0.4), at(0.45, 0.4), at(-0.45, 0.4), at(-0.45, -0.4)], { mat: 'metal', tint: k ? '#c9ccce' : '#8f979b' })
  }
  F.panel(out.hit, 0, DOWN, 17.58, 11, 0)
  out.hit.face([
    [gx(0), 0, DOWN],
    [gx(9.6), 9.6, DOWN],
    [gx(9.6), 9.6, 11],
    [gx(0), 0, 11],
  ])
  // ---- cornice and gutter
  m.paint(STONE)
  moulding(m, F, [[0, TOP], [16.76, TOP]], fine ? [[0, 0], [0.04, 0], [0.05, 0.05], [0.11, 0.12], [0.21, 0.19], [0.23, 0.2], [0.23, 0.26], [0.33, 0.29], [0.35, 0.37]] : [[0, 0], [0.35, 0.37]], STONE) // prettier-ignore
  m.paint(SHEET)
  rail(m, 0, GUTTER, 16.76, GUTTER + 0.13, 0.3, 0.45, true, true)
  if (!fine) {
    for (const [a, b] of SHOPS)
      out.panes.add(F, a, 0.1, b, SHOP, 0.03, { ...HOME, w: b - a, h: 2.3, sashes: 1, bars: [1, 1], frame: DARK, room: 'shop' }, a % 1)
    F.panel(m, BAY[0], DOWN, BAY[1], DOOR, 0.02, { mat: 'paint', tint: '#4b4640' })
    return out
  }
  // ---- sandstone string with its sheet, stopping at the oriel
  for (const [a, b] of [
    [0, 3.42],
    [6.33, 16.86],
  ]) {
    moulding(m, F, [[a, MID - 0.02], [b, MID - 0.02]], [[0, 0], [0.05, 0], [0.06, 0.04], [0.1, 0.05], [0.1, 0.13]], STONE) // prettier-ignore
    m.paint(SHEET)
    rail(m, a, MID + 0.11, b, MID + 0.135, 0, 0.115, true, true)
  }
  // ---- shop windows: thin frames of bronze, a coloured band with the name, the goods behind real glass
  SHOPS.forEach(([a, b], k) => {
    const [w, z0] = [b - a, 0.17],
      G = -0.11
    m.paint(STONE)
    for (const [r, x] of [
      [1, a],
      [-1, b],
    ]) {
      // prettier-ignore
      const q = [F.at(x, DOWN, 0), F.at(x, DOWN, -0.16), F.at(x, SHOP, -0.16), F.at(x, SHOP, 0)]
      m.face(r > 0 ? q : q.reverse())
    }
    m.face([F.at(a, SHOP, -0.16), F.at(b, SHOP, -0.16), F.at(b, SHOP, 0), F.at(a, SHOP, 0)])
    F.panel(m, a, DOWN, b, z0, -0.07, { mat: 'metal', tint: '#3c3a37' })
    for (const [u0, v0, u1, v1] of [[a, z0, a + 0.05, SHOP], [b - 0.05, z0, b, SHOP], [a + 0.05, SHOP - 0.05, b - 0.05, SHOP], [a + 0.05, z0, b - 0.05, z0 + 0.05]]) F.block(m, u0, v0, u1, v1, -0.14, -0.065, BRASS) // prettier-ignore
    out.on(F, display(w, SHOP - z0 - 0.05, 0.66, 'photo', k + 1), (a + b) / 2, z0 + 0.05, -0.15)
    out.clear.face([F.at(a, z0, G), F.at(b, z0, G), F.at(b, SHOP, G), F.at(a, SHOP, G)], 'plain')
    F.panel(m, a + 0.05, SHOP - 0.36, b - 0.05, SHOP - 0.05, G + 0.015, { mat: 'lacquer', tint: '#28505a' })
    if (k !== 1)
      out.signs.push({
        text: 'Fotohaus Blende',
        at: F.at((a + b) / 2, SHOP - 0.205, G + 0.03),
        bearing: 180,
        w: 1.75,
        h: 0.17,
        kind: 'letters',
        fg: '#ece6d6',
      })
  })
  // ---- the door stands half a metre back
  const [a, b] = BAY,
    D = 0.55,
    step = 0.14
  m.paint(STONE)
  m.face([F.at(a, DOWN, 0), F.at(a, DOWN, -D), F.at(a, DOOR, -D), F.at(a, DOOR, 0)], ASHLAR)
  m.face([F.at(b, DOWN, -D), F.at(b, DOWN, 0), F.at(b, DOOR, 0), F.at(b, DOOR, -D)], ASHLAR)
  m.face([F.at(a, DOOR, -D), F.at(b, DOOR, -D), F.at(b, DOOR, 0), F.at(a, DOOR, 0)], STONE)
  m.face([F.at(a, step, 0), F.at(b, step, 0), F.at(b, step, -D), F.at(a, step, -D)], { mat: 'stone', tint: '#8f8a80' })
  m.face([F.at(a, DOWN, 0), F.at(b, DOWN, 0), F.at(b, step, 0), F.at(a, step, 0)], { mat: 'stone', tint: '#8f8a80' })
  F.panel(m, a, step, b, DOOR, -D, { mat: 'paint', tint: '#4b4640' })
  for (const [z0, z1] of [[0.32, 0.95], [1.05, 1.75], [1.85, 2.36]]) F.block(m, a + 0.12, z0, a + 0.72, z1, -D, -D + 0.02, { mat: 'paint', tint: '#6a5444' }) // prettier-ignore
  out.panes.add(
    F,
    a + 0.9,
    step + 0.03,
    b - 0.04,
    DOOR - 0.05,
    -D + 0.015,
    { ...HOME, w: 1.4, h: 2.3, sashes: 2, bars: [1, 1], frame: '#5a5b58', fw: 0.055, room: 'hall' },
    0.6,
  )
  for (const x of [a + 0.78, a + 1.52]) box(m, [x, D - 0.07, 0.95], 0.025, 0.025, 0.55, 0, BRASS, true)
  slab(m, F, 16.5, 1.45, 16.82, 1.93, 0.02, BRASS, true)
  houseNo(out, '2', 13.62, 1.95)
  out.on(F, lampOf(true), 16.62, 3.2)
  pipe(out, 16.89, 0, 11.0, { p: { mat: 'metal', tint: '#3f3c39' }, hopper: false, d: 0.09 }, true)
  out.stain('ledge', F, 0, 2.6, END, MID, 0.6)
  out.stain('ledge', F, 0, 10.2, END, TOP, 0.5)
  // hidden: what keeps the sun out of the rooms and off the glass
  skin(m, F, 0.2, END - 0.2, 0, 11.2, 0.95)
  for (const h of [3.7, 7.9, 11.2]) floor(m, [[0.3, 0.95], [16.7, 0.95], [16.2, 9], [0.4, 7.4]], h) // prettier-ignore
  return out
}

export default landmark({
  title: 'Michaelisplatz 2',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Michaelisplatz,_1,_Mitte,_M%C3%BCnster.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Stadtmodell_am_Michaelisplatz_--_2022_--_1386.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
