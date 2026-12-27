// Street fronts of the brick houses on Himmelreichallee: the long flat dormers and the low bays with balconies on them. The survey has the
// bays two storeys high, so five houses go through the kit's own building() with a plan that lacks them, and the true bays stand here.
import { ironBalcony } from '../../../../../kit/classical.ts'
import { building, outOf, type Site } from '../../../../../kit/building.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { HOUSES, NEXT } from './fronten-list.ts'

const SLATE: Paint = { mat: 'roof-slate', tint: '#35373a' },
  ZINC: Paint = { mat: 'metal', tint: '#7d8285' },
  PALE: Paint = { mat: 'paint', tint: '#77756e' },
  TILE: Paint = { mat: 'roof-tile', tint: '#4b3a33' },
  STONE: Paint = { mat: 'concrete', tint: '#7a756a' },
  LEAF: Paint = { mat: 'foliage', tint: '#3c4a26' }

const inside = (x: number, y: number, r: number[]) => {
  let c = false
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
    if (r[i + 1] > y !== r[j + 1] > y && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c
  return c
}
/** Middle of the carriageway, to find the side with the front door. */
const ROAD: [V2, V2] = [
  [150, 219.6],
  [248, 57.6],
]
const site: Site = {
  ground: () => 58.95,
  dense: true,
  taken: (x, y, z, self) =>
    HOUSES.some(h => h.plan.id !== self && z < (h.plan.z + h.plan.h) / 100 - 0.25 && inside(x * 100, y * 100, h.plan.foot[0])) ||
    NEXT.some(([top, r]) => z < top / 100 - 0.25 && inside(x * 100, y * 100, r)),
  street: (x, y) => {
    const [a, b] = ROAD,
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return { d: Math.abs((x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0])) / l, name: 'Himmelreichallee' }
  },
}

/** A wall seen from outside, a on the left: `z` is where the roof meets it and `tan` how steep it rises behind. */
type Slope = { a: V2; b: V2; z: number; tan: number }
type Dormer = {
  /** From here to there along the wall. */ from: number
  to: number
  /** How far the front stands behind the wall. */ back: number
  /** Top above `z`. */ h: number
  front: Paint
  side: Paint
  /** Middle, width and sashes of each window, measured from `from`. */ win: [number, number, number][]
  /** A hipped tile roof instead of a flat one. */ hip?: boolean
}
const wallOf = ({ a, b }: Slope) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
const glass = (w: number, h: number, sashes: number): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes,
  transom: 0,
  bars: [1, 1],
  frame: '#dedcd4',
  fw: 0.06,
  deep: 0,
  arch: 0,
  room: 'home',
})
function dormer(out: Part, s: Slope, o: Dormer, fine: boolean) {
  const f = wallOf(s),
    m = out.m,
    foot = s.z + o.back * s.tan - 0.08,
    top = s.z + o.h,
    deep = o.h / s.tan,
    { from: u0, to: u1, back } = o
  f.panel(m, u0, foot, u1, top, -back, o.front)
  for (const u of [u0, u1]) {
    const t = [f.at(u, foot, -back), f.at(u, top, -deep), f.at(u, top, -back)]
    m.face(u === u1 ? t : t.reverse(), o.side)
  }
  if (o.hip) {
    const [z, r] = [top + 0.1, top + 0.85],
      [l0, r0] = [f.at(u0 - 0.2, z, 0.25 - back), f.at(u1 + 0.2, z, 0.25 - back)],
      end = -(r - s.z) / s.tan,
      c = (u0 + u1) / 2,
      [l1, r1] = [f.at(u0 - 0.2, z, -(z - s.z) / s.tan), f.at(u1 + 0.2, z, -(z - s.z) / s.tan)],
      [A, B] = [f.at(c, r, -back - 0.75), f.at(c, r, end)]
    f.block(m, u0 - 0.18, top - 0.04, u1 + 0.18, z, -deep, 0.23 - back, PALE)
    m.face([l0, r0, A], TILE)
    m.face([r0, r1, B, A], TILE)
    m.face([l1, l0, A, B], TILE)
  } else f.block(m, u0 - 0.14, top - 0.04, u1 + 0.14, top + 0.17, -deep - 0.1, 0.2 - back, o.side)
  const [v0, v1] = [foot + 0.22, top - 0.12]
  for (const [c, w, n] of o.win) {
    const [a, b] = [u0 + c - w / 2, u0 + c + w / 2]
    out.panes.add(f, a, v0, b, v1, 0.03 - back, glass(w, v1 - v0, n), (((c * 5.3 + u0) % 1) + 1) % 1)
    if (fine) f.block(m, a - 0.04, v0 - 0.06, b + 0.04, v0, -back, 0.09 - back, o.side)
  }
  // seams of the metal skin
  if (fine && o.front === ZINC)
    for (let u = u0 + 0.05; u < u1; u += 0.43)
      if (!o.win.some(([c, w]) => Math.abs(u - u0 - c) < w / 2 + 0.05))
        f.block(m, u - 0.012, foot, u + 0.012, top, -back, 0.03 - back, ZINC)
}

// Lines of the fronts from the survey. Seen from the street the left end is the southern one.
const SHOP: Slope = { a: [150.13, 186.03], b: [137.85, 205.53], z: 66.7, tan: 0.925 },
  ROW1: Slope = { a: [168.8, 153.91], b: [154.13, 178.24], z: 67.1, tan: 1.03 },
  ROW2: Slope = { a: [183.29, 130.3], b: [174.19, 145.23], z: 67.09, tan: 1.03 },
  ROW3: Slope = { a: [197.84, 106.55], b: [188.4, 121.96], z: 66.85, tan: 1.05 },
  // backs, seen from the garden
  BACK1: Slope = { a: [147.76, 168.43], b: [154.98, 156.51], z: 67.2, tan: 1.03 },
  BACK0: Slope = { a: [128.96, 199.88], b: [141.2, 180.46], z: 66.7, tan: 0.925 }
const two = (w: number): Dormer['win'] => [[w / 2, w - 0.5, 2]]
const slate = (from: number, to: number, win = two(to - from)): Dormer => ({
  from,
  to,
  back: 0.35,
  h: 1.75,
  front: SLATE,
  side: SLATE,
  win,
})
const DORMERS: [Slope, Dormer][] = [
  [
    SHOP,
    {
      from: 3.3,
      to: 10.9,
      back: 0.1,
      h: 1.38,
      front: SLATE,
      side: SLATE,
      win: [
        [1, 0.95, 1],
        [3.7, 2.3, 3],
        [6.6, 0.95, 1],
      ],
    },
  ],
  [
    SHOP,
    {
      from: 13.3,
      to: 21.9,
      back: 0,
      h: 1.5,
      front: ZINC,
      side: ZINC,
      win: [
        [1.4, 1.7, 2],
        [4.2, 1.1, 1],
        [7.1, 1.8, 2],
      ],
    },
  ],
  [ROW1, slate(0.7, 2.7)],
  [ROW1, { ...slate(4.7, 8.1), front: PALE, win: [[1.7, 2.3, 2]] }],
  [ROW1, slate(9.9, 13, [[1.55, 2.2, 2]])],
  [ROW1, slate(14.7, 17.6, [[1.45, 2.1, 2]])],
  [ROW1, slate(20.3, 23.2, [[1.45, 2.1, 2]])],
  [ROW2, { from: 5.7, to: 8.1, back: 0.3, h: 1.65, front: PALE, side: SLATE, win: two(2.4), hip: true }],
  [ROW2, { from: 10.5, to: 12.9, back: 0.3, h: 1.65, front: PALE, side: ZINC, win: two(2.4), hip: true }],
  [ROW3, { from: 2.2, to: 4.6, back: 0.3, h: 1.65, front: PALE, side: SLATE, win: [[1.2, 2, 3]], hip: true }],
  [ROW3, { from: 5.6, to: 8, back: 0.3, h: 1.65, front: PALE, side: SLATE, win: [[1.2, 2, 3]], hip: true }],
  [ROW3, { from: 10.4, to: 12.8, back: 0.3, h: 1.65, front: PALE, side: SLATE, win: two(2.4), hip: true }],
  // sizes at the back come from the aerial picture, their windows are guessed
  [BACK1, slate(0.1, 2.6)],
  [BACK1, slate(4.3, 6.9)],
  [BACK1, slate(10.8, 13.1)],
  [
    BACK0,
    {
      from: 0.9,
      to: 8.9,
      back: 0.1,
      h: 1.38,
      front: SLATE,
      side: SLATE,
      win: [
        [1.6, 1.7, 2],
        [4, 1.7, 2],
        [6.4, 1.7, 2],
      ],
    },
  ],
  [
    BACK0,
    {
      from: 12.7,
      to: 21.1,
      back: 0.1,
      h: 1.38,
      front: SLATE,
      side: SLATE,
      win: [
        [1.6, 1.7, 2],
        [4.2, 1.7, 2],
        [6.8, 1.7, 2],
      ],
    },
  ],
]

type Bay = {
  /** Place on the wall. */ on: Slope
  from: number
  to: number
  brick: Paint
  /** Ground there. */ z: number
  /** What closes the balcony. */ rail: 'slate' | 'brick' | 'iron'
  green?: boolean
}
const D = 0.76,
  LOW = 4.3
function bay(out: Part, b: Bay, fine: boolean) {
  const f = wallOf(b.on),
    m = out.m,
    [u0, u1, z] = [b.from, b.to, b.z],
    c = (u0 + u1) / 2,
    w = u1 - u0
  f.block(m, u0, z - 0.6, u1, z + LOW, 0, D, b.brick)
  f.block(m, u0 - 0.04, z - 0.6, u1 + 0.04, z + 0.95, 0, D + 0.04, { mat: 'concrete', tint: '#6f6a62' })
  f.block(m, u0 - 0.1, z + LOW, u1 + 0.1, z + LOW + 0.18, 0, D + 0.1, STONE)
  out.panes.add(f, c - 0.9, z + 1.7, c + 0.9, z + 3.6, D + 0.02, glass(1.8, 1.9, 3), (u0 * 0.71) % 1)
  // the narrow window on the side that looks south-east
  const o = f.at(u0, 0, 0),
    side = new Face([o[0], o[1], 0], [-f.t[0], -f.t[1], 0])
  out.panes.add(side, -0.58, z + 1.7, -0.18, z + 3.6, 0.02, glass(0.4, 1.9, 1), (u1 * 0.71) % 1)
  box(out.hit, f.at(c, z - 0.6, D / 2), w, D, LOW + 0.6, Math.atan2(f.t[1], f.t[0]))
  const v = z + LOW + 0.18
  if (b.rail === 'iron') out.on(f, ironBalcony(w, D, 0.95, fine, STONE), c, v)
  else {
    const p = b.rail === 'slate' ? SLATE : b.brick
    f.block(m, u0 - 0.06, v - 0.1, u1 + 0.06, v + 0.95, D - 0.1, D + 0.07, p)
    for (const u of [u0 - 0.06, u1 - 0.1]) f.block(m, u, v - 0.1, u + 0.16, v + 0.95, 0, D, p)
    f.block(m, u0 - 0.09, v + 0.95, u1 + 0.09, v + 1.01, D - 0.13, D + 0.1, b.rail === 'slate' ? PALE : STONE)
    if (b.rail === 'brick') f.panel(m, c - 0.7, v + 0.1, c + 0.7, v + 0.85, D + 0.08, PALE)
  }
  if (!fine) return
  // brick quoins beside the window and a sill
  f.block(m, c - 1.05, z + 1.58, c + 1.05, z + 1.7, D, D + 0.1, STONE)
  if (b.rail !== 'iron')
    for (let i = 0; i < 6; i++)
      for (const q of [-1, 1])
        f.block(m, c + q * 1.12 - 0.13, z + 1.75 + i * 0.32, c + q * 1.12 + 0.13, z + 1.93 + i * 0.32, D, D + 0.06, b.brick)
  if (b.green) {
    // plants in boxes along the rail
    leaves(out, f, u0 + 0.05, c - 0.1, v + 0.35, v + 1.15, D + 0.04, 0.3)
    leaves(out, f, c + 0.1, u1 - 0.05, v + 0.45, v + 1.2, D + 0.04, 0.3)
  }
}
/** A rough mat of leaves on a wall: thickest in the middle, ragged and close to the wall at its edges. */
function leaves(out: Part, f: Face, u0: number, u1: number, z0: number, z1: number, d: number, thick = 0.2) {
  const r = random(`leaves ${u0} ${z0}`),
    rows = Math.max(3, Math.round((z1 - z0) / 0.16)),
    cols = Math.max(4, Math.round((u1 - u0) / 0.14)),
    shift = Array.from({ length: rows + 1 }, () => [r.range(-0.12, 0.12), r.range(-0.12, 0.12)]),
    grid = Array.from({ length: rows + 1 }, (_, i) =>
      Array.from({ length: cols + 1 }, (_, j) => {
        const edge = i === rows || j === 0 || j === cols,
          t = j / cols,
          u = u0 + shift[i][0] * (1 - t) + shift[i][1] * t + (u1 - u0) * t,
          z = z0 + ((z1 - z0) * i) / rows + (i ? r.range(-0.07, 0.07) : 0)
        return { u, z, d: edge ? 0 : thick * r.range(0.35, 1) }
      }),
    )
  out.m.paint(LEAF)
  out.m.sheet(rows + 1, cols + 1, (i, j) => {
    const g = grid[i][j],
      // the slope to the neighbours, so that light and surface agree
      w = grid[i][Math.max(0, j - 1)],
      e = grid[i][Math.min(cols, j + 1)],
      b = grid[Math.max(0, i - 1)][j],
      a = grid[Math.min(rows, i + 1)][j],
      su = (w.d - e.d) / (e.u - w.u),
      sz = (b.d - a.d) / (a.z - b.z),
      n = [f.n[0] + f.t[0] * su, f.n[1] + f.t[1] * su, sz],
      l = Math.hypot(n[0], n[1], n[2])
    return { p: f.at(g.u, g.z, d + g.d), n: [n[0] / l, n[1] / l, n[2] / l], u: g.u, v: g.z }
  })
}
const brick = (tint: string): Paint => ({ mat: 'brick', tint })
const BAYS: Bay[] = [
  { on: ROW1, from: 24.6, to: 27.85, brick: brick('#603c32'), z: 59.05, rail: 'slate' },
  { on: ROW2, from: 13.43, to: 16.7, brick: brick('#633b31'), z: 59, rail: 'brick' },
  { on: ROW2, from: 0.85, to: 4.06, brick: brick('#6a4136'), z: 58.95, rail: 'iron', green: true },
  { on: ROW3, from: 0.68, to: 3.93, brick: brick('#6b4438'), z: 58.35, rail: 'iron' },
  { on: ROW3, from: 14.1, to: 17.38, brick: brick('#6b4438'), z: 58.6, rail: 'iron' },
]

export default landmark({
  title: 'Dormers, bays and balconies on Himmelreichallee',
  sources: [
    'Mapillary, sequence by "ramap", 11 April 2020 (from 312705337085945 to 1825444734294150, 341325214003455): dormers, bays, balconies, ivy',
    'Geobasis NRW: aerial picture (place and length of every dormer), surface heights nDOM50 of 2024 (their tops), LoD2 (walls, roofs)',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part()
    for (const { plan, edit } of HOUSES) {
      const house = new Part()
      building(plan, edit, site, outOf(house, fine))
      house.m.solid = false
      house.hit.solid = true
      out.put(house, [0, 0, 0])
    }
    for (const [s, d] of DORMERS) dormer(out, s, d, fine)
    for (const b of BAYS) bay(out, b, fine)
    if (fine) {
      // the house with the green balcony: ivy beside the bay and two columns between the windows
      const f = wallOf(ROW2)
      leaves(out, f, 3.35, 4, 58.9, 63.2, D)
      leaves(out, f, 4.3, 4.95, 58.9, 63.9, 0)
      leaves(out, f, 6.45, 7.1, 58.9, 64.2, 0)
    }
    return out
  },
})
