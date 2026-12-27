// The three street fronts of the Arkaden. Each is modelled in its own plane: x along the front, y into the house,
// z = 0 at the pavement of Rothenburg. Rows and axes were measured in four photos with solved cameras (about 3 cm).
import { Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import { leaves, shopRow, skins, type Tenant } from './arkaden-laden.ts'
import {
  BLACK,
  board,
  ceilingField,
  facade,
  LOOK,
  LOW,
  RAIL,
  SHEET,
  shopOpening,
  SLAB,
  PIER,
  slabs,
  solids,
  STONE,
  type Spot,
  type Win,
  windowPart,
} from './arkaden-teile.ts'
import { goods } from './arkaden-waren.ts'
import { shine } from './markt-laden.ts'
import { F } from './markt-parts.ts'
import { sheet } from './rothenburg-plan.ts'

/** Lintel of the ground floor, lower edges of the two rows of windows, top of the wall. */
export const LINTEL = 3.893, ROW1 = 5.417, ROW2 = 10.265, TOP = 15.65 // prettier-ignore
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const kitOf = (fine: boolean) => ({
  low: windowPart({ w: 1.874, h: 3.908, seed: 0.31 }, fine),
  high: windowPart({ w: 1.874, h: 3.915, panel: 0.61, seed: 0.62 }, fine),
  attic: windowPart({ w: 1.874, h: 2.4, ears: false, seed: 0.13 }, fine),
  lowK: windowPart({ w: 1.69, h: 3.908, box: 1.14, seed: 0.47 }, fine),
  highK: windowPart({ w: 1.69, h: 3.915, box: 1.14, panel: 0.61, seed: 0.83 }, fine),
  atticK: windowPart({ w: 1.69, h: 2.4, box: 1.14, ears: false, seed: 0.21 }, fine),
  // Ludgeristraße: north of the bend narrow boxes between broad strips of stone, south of it glass as wide as the bay
  lowL: windowPart({ w: 2.73, h: 4.2, box: 1.22, seed: 0.55 }, fine),
  highL: windowPart({ w: 2.73, h: 4.15, box: 1.22, panel: 0.62, seed: 0.93 }, fine),
  lowS: windowPart({ w: 2.73, h: 4.2, box: 2.67, seed: 0.35 }, fine),
  highS: windowPart({ w: 2.73, h: 4.15, box: 2.67, seed: 0.71 }, fine),
  lowE: windowPart({ w: 1.55, h: 4.2, box: 1.5, seed: 0.15 }, fine),
  highE: windowPart({ w: 1.55, h: 4.15, box: 1.5, seed: 0.91 }, fine),
})
export type Windows = ReturnType<typeof kitOf>
const spots = (at: number[], v: number, win: Win): Spot[] => at.map(u => ({ u, v, win }))

type Gap = [from: number, to: number, top: number]

// ---- Rothenburg ----------------------------------------------------------------------------------------
/** Window axes from the portal to the left, 2.53 m apart; the passage has two windows over every three piers. */
export const AXES = range(21).map(j => 55.186 - 2.53 * j),
  OVER = [57.716, 60.246, 62.776],
  RIGHT = [65.304, 67.822, 70.34],
  /** Openings of the passage between its piers, from left to right; the last one on the left ends at the neighbour. */ WALK: Gap[] = range(
    15,
  )
    .map((k): Gap => [Math.max(0, 52.99 - 3.795 * k), 56.16 - 3.795 * k, LINTEL])
    .reverse(),
  PORTAL: Gap = [56.8, 63.71, 9.338],
  SHOPS: Gap[] = [
    [64.375, 67.525, 3.893],
    [68.146, 71.295, 3.893],
  ]
export function frontR(k: Windows, fine: boolean): Part {
  const out = new Part()
  // the wall over the lintels, and the piers under them
  facade(out, F, [[0, LINTEL], [PORTAL[0], LINTEL], [PORTAL[0], PORTAL[2]], [PORTAL[1], PORTAL[2]], [PORTAL[1], LINTEL], [71.9, LINTEL], [71.9, TOP], [0, TOP]], [...spots([...AXES, ...RIGHT], ROW1, k.low), ...spots([...AXES, ...OVER, ...RIGHT], ROW2, k.high)], STONE, fine) // prettier-ignore
  for (const [a, b] of solids(71.9, [...WALK, PORTAL, ...SHOPS])) slabs(out.m, F, a, b, LOW, LINTEL, 3, fine)
  SHOPS.forEach(([a, b, h], i) =>
    out.put(shopOpening(b - a, h, { clear: true, seed: 0.3 + i * 0.2, name: i ? undefined : 'Faltenwurf' }, fine), [(a + b) / 2, 0, 0]),
  )
  // the wall as one bumps into it: over the passage, and right of the portal
  F.panel(out.hit, 0, 3.89, 71.9, TOP, 0)
  F.panel(out.hit, 63.71, LOW, 71.9, 3.89, -0.1)
  const step = 3.795
  walkway(out, 56.8, WALK, { t: 0.6, D: 3.83, low: LINTEL, top: 4.17, from: 3.03, step, fields: 14, boards: [[1, 'Tonkrug', '#33507a'], [3, 'Pendel', '#2c2c2c'], [13, 'Lavendel', '#5b4a7c']] }, fine) // prettier-ignore
  // the shops: the windows stand in the rhythm of the piers, one field is closed with stone
  const x0 = 3.34,
    at = range(14).map(i => 5.24 + 3.795 * i - x0),
    tenants: Tenant[] = [
      { from: 0, to: 1, name: 'Lavendel', door: 1, seed: 11, goods: 'lavendel' },
      { from: 2, to: 3, door: 0, seed: 12 },
      { from: 4, to: 5, door: 1, seed: 13 },
      { from: 6, to: 6, seed: 14, shut: true },
      { from: 7, to: 8, door: 0, seed: 15 },
      { from: 9, to: 10, name: 'Pendel', door: 1, seed: 16, goods: 'uhr' },
      { from: 11, to: 11, seed: 17 },
      { from: 12, to: 13, name: 'Tonkrug', door: 0, seed: 18, goods: 'krug' },
    ]
  out.put(shopRow({ at, w: 3.17, z: 0.02, h: LINTEL, L: 56.8 - x0, top: 4.17 }, tenants, fine), [x0, 3.83, 0])
  // left of the last window the wall is plain
  const f = { u0: 0.65, u1: x0 }
  out.m.face([[f.u0, 3.83, LOW], [f.u1, 3.83, LOW], [f.u1, 3.83, 4.17], [f.u0, 3.83, 4.17]], STONE) // prettier-ignore
  out.hit.face([[f.u0, 3.83, LOW], [f.u1, 3.83, LOW], [f.u1, 3.83, 4.17], [f.u0, 3.83, 4.17]]) // prettier-ignore
  return out
}

type Walk = {
  /** Depth of the piers, distance from the front to the shops, height of the openings and of the ceiling. */ t: number
  D: number
  low: number
  top: number
  /** Left edge of the first beam, distance to the next one, how many. */ from: number
  step: number
  fields: number
  /** Boards under the beams, counted from the right. */ boards: [number, string, string][]
}
/** Everything of a covered way but the front and the shops: inner sides of the piers, ceiling with beams and lamps. */
export function walkway(out: Part, L: number, gaps: Gap[], o: Walk, fine: boolean) {
  const m = out.m,
    { t, D, low, top } = o
  const joint = low < 4 ? 3 : 3.6
  if (fine) {
    // the back of the front wall, seen from the passage: here u runs the other way
    const back = new Face([L, t, 0], [0, 1, 0])
    back.panel(m, 0, low, L, top, 0, STONE)
    for (const [a, b] of solids(L, gaps)) slabs(m, back, L - b, L - a, LOW, low, joint)
    const soffit = new Part()
    for (const [a, b] of gaps) {
      if (a > 0) slabs(m, sheet([a, 0], [a, t], 0).f, 0, t, LOW, low, joint)
      slabs(m, sheet([b, t], [b, 0], 0).f, 0, t, LOW, low, joint)
      soffit.m.face([[a, 0, low], [a, t, low], [b, t, low], [b, 0, low]], SLAB) // prettier-ignore
    }
    out.put(shine(soffit, 0, 0.42), [0, 0, 0])
  } else m.face([[0, 0, low], [0, D, low], [L, D, low], [L, 0, low]], SLAB) // prettier-ignore
  // piers to bump into
  const marks = [...gaps.map(g => g[0]).slice(1), L]
  gaps.forEach(([, b], i) => {
    const [a, c] = [b, marks[i]],
      [y0, y1] = [0, t]
    if (c - a < 0.05) return
    out.hit.face([[a, y0, LOW], [c, y0, LOW], [c, y0, low], [a, y0, low]]) // prettier-ignore
    out.hit.face([[c, y1, LOW], [a, y1, LOW], [a, y1, low], [c, y1, low]]) // prettier-ignore
    out.hit.face([[a, y1, LOW], [a, y0, LOW], [a, y0, low], [a, y1, low]]) // prettier-ignore
    out.hit.face([[c, y0, LOW], [c, y1, LOW], [c, y1, low], [c, y0, low]]) // prettier-ignore
  })
  out.hit.face([[0, 0, top], [0, D, top], [L, D, top], [L, 0, top]]) // prettier-ignore
  if (!fine) return
  const field = ceilingField(o.step, t, D, top, true, fine)
  for (const i of range(o.fields)) out.put(field, [o.from + o.step * i, 0, 0])
  const [a, b] = [o.from, o.from + o.step * o.fields]
  for (const [x0, x1] of [[0, a], [b, L]]) if (x1 - x0 > 0.02) m.face([[x0, t, top], [x0, D, top], [x1, D, top], [x1, t, top]], { mat: 'glow', tint: '#dedbd3', k: 0.4 }) // prettier-ignore
  for (const e of [0.12, 0.32]) m.face([[0, 0.05, top + e], [0, D + 0.4, top + e], [L, D + 0.4, top + e], [L, 0.05, top + e]], SHEET) // prettier-ignore
  for (const [i, text, fg] of o.boards) board(out, text, b - o.step * i + 0.31, (t + D) / 2, top - 0.17, fg, fine)
}

// ---- Königsstraße --------------------------------------------------------------------------------------
export const KL = 21.55
export function frontK(k: Windows, fine: boolean): Part {
  const out = new Part(),
    at = range(9).map(i => 1.431 + 2.336 * i),
    gaps = [0.5, 4, 7.5, 11, 14.5, 18].map((u, i): Gap => [u, u + (i === 5 ? 2.95 : 2.93), LINTEL]),
    names = [, 'Faltenwurf', 'Nordlicht', , 'Eis Vanille'],
    IN = 0.33
  facade(out, F, [[0, LINTEL], [KL, LINTEL], [KL, TOP], [0, TOP]], [...spots(at, ROW1, k.lowK), ...spots(at, ROW2, k.highK)], STONE, fine) // prettier-ignore
  for (const [a, b] of solids(KL, gaps)) slabs(out.m, F, a, b, LOW, LINTEL, 3, fine)
  gaps.forEach(([a, b, h], i) => out.put(shopOpening(b - a, h, { clear: true, dark: i > 1, seed: 0.17 + i * 0.13, name: names[i] }, fine), [(a + b) / 2, 0, 0])) // prettier-ignore
  F.panel(out.hit, 0, LOW, KL, TOP, -0.05)
  if (!fine) return out
  // two shops with real things in them, each with one window and one door
  const glass = new Face([0, 0.3, 0], [0, -1, 0])
  for (const [i, kind, door, end] of [
    [2, 'lampe', 3, 14.2],
    [4, 'eis', 4, 21.3],
  ] as const) {
    const x0 = gaps[i][0] - 0.28
    out.put(goods(kind, end - x0, 2.97, [i, i + 1].map(n => ({ u0: gaps[n][0] - x0 + 0.09, u1: gaps[n][1] - x0 - 0.09, door: n === door })), 5), [x0, IN, 0.07]) // prettier-ignore
    skins(out.m, [[x0, IN - 0.05], [end, IN - 0.05], [end, IN + 3.3], [x0, IN + 3.3]], 3) // prettier-ignore
    leaves(out.m, glass, gaps[door][0] + 0.09, gaps[door][1] - 0.09, 0.05)
  }
  F.panel(out.m, 0.5, 3.05, KL - 0.4, 5.2, -0.75, SHEET)
  return out
}

// ---- Ludgeristraße -------------------------------------------------------------------------------------
/** The pavement lies 60 cm higher here, and so do the windows. Its bays are wider: 3.3 m, in 2 cm steps not better known than 3 %. */
export const L1 = 34.377, L2 = 17.3, STEP = 3.3, TOPL = 16.15, FLOORL = 0.6 // prettier-ignore
const [LOWL, HIGHL, OPEN] = [5.75, 10.74, 4.45]
/** The tall entrance of the arcade: open up to the lintel of the second row, its sides step back once. */
export const GATE: Gap = [5.9, 13.9, 14.9]
const loggia = (at: number[]): Gap[] => at.map(u => [u - 1.365, u + 1.365, OPEN])
function gate(out: Part, fine: boolean) {
  const [a, b, top] = GATE,
    [s, w, D] = [0.65, 0.6, 2.9],
    m = out.m,
    // plan of the recess from its right edge to its left edge, as one sees it from the street
    plan: V2[] = [[a, 0], [a, s], [a + w, s], [a + w, D], [b - w, D], [b - w, s], [b, s], [b, 0]] // prettier-ignore
  for (let i = 0; i + 1 < plan.length; i++) {
    const { f, L } = sheet(plan[i], plan[i + 1], 0),
      // on the side of the passage one walks through
      foot = i === 4 ? OPEN : LOW
    f.panel(m, 0, OPEN, L, top, 0, STONE)
    if (i === 3) for (const u of [0, L - 0.45]) slabs(m, f, u, u + 0.45, LOW, OPEN, 3.6, fine)
    else if (i !== 4) slabs(m, f, 0, L, LOW, OPEN, 3.6, fine)
    f.panel(out.hit, 0, foot, L, top, 0)
  }
  // lintel and jamb of that opening
  m.face([[b - w, s, OPEN], [b - w, D, OPEN], [b, D, OPEN], [b, s, OPEN]], SLAB) // prettier-ignore
  for (const o of [m, out.hit]) {
    if (o === m) m.paint(PIER)
    o.face([[b, s, LOW], [b - w, s, LOW], [b - w, s, OPEN], [b, s, OPEN]].reverse() as unknown as V3[]) // prettier-ignore
    o.face([[b - w, D, LOW], [b, D, LOW], [b, D, OPEN], [b - w, D, OPEN]] as unknown as V3[]) // prettier-ignore
    o.face([[b, D, LOW], [b, 3.6, LOW], [b, 3.6, 4.75], [b, D, 4.75]] as unknown as V3[]) // prettier-ignore
  }
  m.face([[a, 0, top], [a, s, top], [b, s, top], [b, 0, top]], SLAB) // prettier-ignore
  m.face([[a + w, s, top], [a + w, D, top], [b - w, D, top], [b - w, s, top]], SLAB) // prettier-ignore
  // the doors: one storey of dark glass
  const f = new Face([0, D, FLOORL], [0, -1, 0]),
    [u0, u1, h] = [a + 1, b - 1, 4.1],
    n = 4
  f.panel(m, u0, -0.5, u1, h, 0.03, BLACK)
  for (const i of range(n)) {
    const [c, d] = [u0 + ((u1 - u0) * i) / n + 0.06, u0 + ((u1 - u0) * (i + 1)) / n - 0.06]
    out.panes.add(f, c, 0.05, d, 2.6, 0.05, { ...LOOK, w: d - c, h: 2.55, fw: 0.05, room: 'hall' }, i * 0.23)
    out.panes.add(f, c, 2.72, d, h - 0.1, 0.05, { ...LOOK, w: d - c, h: 1.2, fw: 0.05, room: 'dark' }, i * 0.31)
  }
  if (!fine) return
  f.block(m, u0 - 0.1, h, u1 + 0.1, h + 0.12, 0, 0.16, BLACK)
  // the two fields in the middle are the leaves: a rail at the foot and long handles beside the post
  for (const s of [-1, 1]) {
    const c = (u0 + u1) / 2,
      u = c + s * 0.17
    f.panel(m, Math.min(c + s * 0.06, c + s * 1.44), 0.05, Math.max(c + s * 0.06, c + s * 1.44), 0.21, 0.062, BLACK)
    f.block(m, u - 0.014, 0.8, u + 0.014, 1.55, 0.11, 0.138, RAIL)
    for (const v of [0.88, 1.45]) f.block(m, u - 0.01, v, u + 0.01, v + 0.02, 0.06, 0.112, RAIL)
  }
}
/** South of the bend: six bays, the tall entrance, and the first bays of the part built later. */
export function frontL1(k: Windows, fine: boolean): Part {
  const out = new Part(),
    at = range(6).map(i => L1 - 2.015 - STEP * (5 - i)),
    gaps = loggia(at),
    south: Gap[] = [
      [0.1, 1.7, OPEN],
      [2.3, 5.03, OPEN],
    ]
  for (const [a, b] of solids(L1, [...south, GATE, ...gaps])) slabs(out.m, F, a, b, LOW, OPEN, 3.6, fine)
  facade(
    out,
    F,
    [[0, OPEN], [GATE[0], OPEN], [GATE[0], GATE[2]], [GATE[1], GATE[2]], [GATE[1], OPEN], [L1, OPEN], [L1, TOPL], [0, TOPL]], // prettier-ignore
    [...spots(at, LOWL, k.lowS), ...spots(at, HIGHL, k.highS), { u: 0.9, v: LOWL, win: k.lowE }, { u: 0.9, v: HIGHL, win: k.highE }, { u: 3.665, v: LOWL, win: k.lowS }, { u: 3.665, v: HIGHL, win: k.highS }], // prettier-ignore
    STONE,
    fine,
  )
  gate(out, fine)
  F.panel(out.hit, 0, OPEN, 5.9, TOPL, 0)
  F.panel(out.hit, 13.9, OPEN, L1, TOPL, 0)
  F.panel(out.hit, 0, LOW, 5.9, OPEN, -0.05)
  south.forEach(([a, b, h], i) =>
    out.put(shopOpening(b - a, h, { seed: 0.2 + i * 0.3, deep: 0.55, floor: FLOORL }, fine), [(a + b) / 2, 0, 0]),
  )
  // the thin canopy of steel over them
  F.block(out.m, 0, 4.66, 5.75, 4.78, 0, 1.25, BLACK)
  const x0 = 13.9,
    sub = new Part()
  walkway(sub, L1 - x0, gaps.map(([a, b, h]): Gap => [a - x0, b - x0, h]), { t: 0.58, D: 3.6, low: OPEN, top: 4.75, from: 0.02, step: STEP, fields: 6, boards: [] }, fine) // prettier-ignore
  sub.put(
    shopRow(
      { at: at.map(u => u - x0), w: 2.73, z: FLOORL, h: OPEN, L: L1 - x0, top: 4.75 },
      [
        { from: 0, to: 1, door: 1, seed: 21, name: 'Faltenwurf' },
        { from: 2, to: 3, door: 0, seed: 22 },
        { from: 4, to: 5, door: 1, seed: 23, name: 'Tonkrug' },
      ],
      fine,
    ),
    [0, 3.6, 0],
  )
  out.put(sub, [x0, 0, 0])
  return out
}
/** North of the bend, up to the house No 110. */
export function frontL2(k: Windows, fine: boolean): Part {
  const out = new Part(),
    at = range(5).map(i => 2.155 + STEP * i),
    gaps = loggia(at)
  for (const [a, b] of solids(L2, gaps)) slabs(out.m, F, a, b, LOW, OPEN, 3.6, fine)
  facade(
    out,
    F,
    [
      [0, OPEN],
      [L2, OPEN],
      [L2, TOPL],
      [0, TOPL],
    ],
    [...spots(at, LOWL, k.lowL), ...spots(at, HIGHL, k.highL)],
    STONE,
    fine,
  )
  F.panel(out.hit, 0, OPEN, L2, TOPL, 0)
  walkway(out, L2, gaps, { t: 0.58, D: 3.6, low: OPEN, top: 4.75, from: 0.2, step: STEP, fields: 5, boards: [] }, fine)
  out.put(
    shopRow(
      { at, w: 2.73, z: FLOORL, h: OPEN, L: L2, top: 4.75 },
      [
        { from: 0, to: 1, door: 0, seed: 24 },
        { from: 2, to: 4, door: 1, seed: 25, name: 'Pendel' },
      ],
      fine,
    ),
    [0, 3.6, 0],
  )
  return out
}
