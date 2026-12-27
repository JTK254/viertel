// Rothenburg 51: broad gable of red-brown brick with yellow stone frames. Its middle stands 0.24 m before the wings, on consoles over a white
// ground floor with three deep shop entrances, and rises between two hanging curves to a low pediment with a copper edge.
//
// Two photos, solved together with the corners of the survey (86 points, 3 pixels), give all measures: 2 to 3 cm in the front.
import { mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, random, tube } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'
import { back, BLACK, F, front, name, pipe, site, solid, type Spot, windowOf } from './markt-parts.ts'
import { HOUSES, SITE } from './rothenburg-51-plan.ts'

const L = 14.65,
  /** Middle axis, and the piece that stands forward. */ AX = 7.21,
  B0 = 4.07,
  B1 = 10.36,
  OUT = 0.24,
  T = 0.42,
  FOOT = 4.93,
  EAVES = 18.69,
  BRICK: Paint = { mat: 'brick', tint: '#66483d' },
  SOLDIER: Paint = { mat: 'brick', tint: '#5b3e34' },
  FRAME: Paint = { mat: 'plaster', tint: '#b7a26c' },
  WHITE: Paint = { mat: 'plain', tint: '#dcdcd6' },
  SHADE: Paint = { mat: 'plain', tint: '#c4c3bd' },
  FLANK: Paint = { mat: 'brick', tint: '#94866f' },
  /** Weathered stone of the mouldings high up. */ OLD: Paint = { mat: 'plaster', tint: '#8f8160' },
  COPPER: Paint = { mat: 'metal', tint: '#87978f' },
  TILE: Paint = { mat: 'roof-tile', tint: '#6a463d' },
  FLAT: Paint = { mat: 'roof-flat', tint: '#85867f' },
  STEEL: Paint = { mat: 'metal', tint: '#aeb2b3' },
  paint = (tint: string): Paint => ({ mat: 'paint', tint })

// ---- windows ------------------------------------------------------------------------------------------------------
/** Outer edges of the stone frames: left, bottom, right, top. */
const LEFT = [[1.01, 2.25], [2.42, 3.62]] as const, // prettier-ignore
  MID = [[4.34, 5.58], [5.8, 7.05], [7.305, 8.55], [8.8, 10.05]] as const, // prettier-ignore
  RIGHT = [[10.72, 11.96], [12.09, 13.35]] as const, // prettier-ignore
  ROWS = [[5.1, 6.89], [7.98, 9.565], [10.98, 12.56]] as const, // prettier-ignore
  HIGH = [[4.96, 5.94, 13.95, 15.39], [6.01, 7.07, 13.95, 15.39], [7.3, 8.31, 13.95, 15.39], [8.39, 9.43, 13.95, 15.39], [6.15, 7.14, 16.66, 17.82], [7.3, 8.28, 16.66, 17.82]] as const // prettier-ignore
let seed = 0
/** White casement in a flat frame of yellow stone, 0.1 m wide. */
const pane = (u0: number, u1: number, v0: number, v1: number, fine: boolean): Spot => ({
  u: (u0 + u1) / 2,
  v: v0 + 0.08,
  win: windowOf(
    {
      w: u1 - u0 - 0.2,
      h: v1 - v0 - 0.18,
      p: FRAME,
      frameW: 0.1,
      frameD: 0.018,
      sashes: 2,
      transom: 0,
      bars: [2, v0 > 13 ? 3 : 4],
      frame: '#e4e3dc',
      fw: 0.07,
      deep: 0.15,
      sillOut: [0.045, 0.08, 0.1],
      seed: ++seed,
    },
    fine,
  ),
})
const rows = (cols: readonly (readonly [number, number])[], fine: boolean): Spot[] =>
  ROWS.flatMap(([a, b]) => cols.map(([u0, u1]) => pane(u0, u1, a, b, fine)))

// ---- brick front --------------------------------------------------------------------------------------------------
/** Hanging curve of the wings: distance from the axis and height, from the corner of the house up to the middle. */
const CURVE: readonly V2[] = [[7.44, 14.0], [6.86, 14.0], [6.4, 14.08], [5.9, 14.35], [5.4, 14.75], [4.73, 15.55], [4.1, 16.3], [3.66, 16.98], [3.14, 17.0]] // prettier-ignore
/** Upright bricks over a row of windows. */
const soldiers = (m: Mesh, u0: number, u1: number, rowTops: readonly number[]) => {
  for (const v of rowTops) F.panel(m, u0, v + 0.005, u1, v + 0.235, 0.004, SOLDIER)
}
function wings(out: Part, fine: boolean) {
  const m = out.m,
    line = (s: 1 | -1) => CURVE.map(([a, v]): V2 => [Math.min(L, Math.max(0, AX + s * a)), v]),
    [l, r] = [line(-1), line(1)]
  front(out, [[0, FOOT], [B0, FOOT], ...[...l].reverse()], BRICK, rows(LEFT, fine), fine) // prettier-ignore
  front(out, [[B1, FOOT], [L, FOOT], ...r], BRICK, rows(RIGHT, fine), fine) // prettier-ignore
  const COPE: V2[] = [[0, -0.06], [0.04, -0.05], [0.045, 0.015], [-T, 0.02]] // prettier-ignore
  mould(m, F, l, fine ? COPE : COPE.slice(2), COPPER)
  mould(m, F, [...r].reverse(), fine ? COPE : COPE.slice(2), COPPER)
  if (!fine) return
  soldiers(m, 1.01, 3.62, [6.89, 9.565, 12.56])
  soldiers(m, 10.72, 13.35, [6.89, 9.565, 12.56])
  back(m, [[0, 12.4], [B0, 12.4], ...[...l].reverse()], T, BRICK) // prettier-ignore
  back(m, [[B1, 12.4], [L, 12.4], ...r], T, BRICK) // prettier-ignore
  // moulded blocks where the curves meet the middle
  for (const [a, b] of [[3.5, B0], [B1, 10.92]]) { solid(m, a + 0.05, 16.95, b - 0.05, 17.05, -T, 0.05, OLD); solid(m, a, 17.05, b, 17.15, -T - 0.04, 0.1); solid(m, a - 0.02, 17.15, b + 0.02, 17.19, -T - 0.06, 0.13, COPPER) } // prettier-ignore
  m.face([F.at(L, 13.9, -T), F.at(L, 14.0, -T), F.at(L, 14.0, 0), F.at(L, 13.9, 0)], BRICK)
}
function bay(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    spots = [...rows(MID, fine), ...HIGH.map(([a, b, c, d]) => pane(a, b, c, d, fine))]
  front(out, [[B0, FOOT], [B1, FOOT], [B1, EAVES], [B0, EAVES]], BRICK, spots, fine) // prettier-ignore
  // both cheeks: narrow below, the whole thickness of the wall above the curves
  for (const [u, s] of [[B0, -1], [B1, 1]] as const) for (const [v0, v1, d] of [[FOOT, 16.9, OUT + 0.02], [16.9, EAVES, OUT + T]]) { const q = [F.at(u, v0, 0), F.at(u, v0, -d), F.at(u, v1, -d), F.at(u, v1, 0)]; m.face(s > 0 ? q : q.reverse(), BRICK) } // prettier-ignore
  const tri: V2[] = [[4.45, 19.05], [9.97, 19.05], [AX, 20.42]] // prettier-ignore
  m.face(tri.map(q => F.at(q[0], q[1], -0.03)), BRICK) // prettier-ignore
  if (!fine) {
    F.block(m, B0 - 0.12, EAVES, B1 + 0.12, 19.05, -0.3, 0.12, FRAME)
    return out
  }
  soldiers(m, 4.34, 10.05, [6.89, 9.565, 12.56])
  soldiers(m, 4.96, 9.43, [15.39])
  soldiers(m, 6.15, 8.28, [17.82])
  // cornice of yellow stone with a copper edge, running round the corners
  const W = OUT + T
  solid(m, B0 - 0.03, EAVES, B1 + 0.03, EAVES + 0.09, -W, 0.03, OLD)
  solid(m, B0 - 0.06, EAVES + 0.09, B1 + 0.06, EAVES + 0.2, -W, 0.06, OLD)
  solid(m, B0 - 0.12, EAVES + 0.2, B1 + 0.12, EAVES + 0.31, -W, 0.12, OLD)
  solid(m, B0 - 0.15, EAVES + 0.31, B1 + 0.15, EAVES + 0.345, -W, 0.15, COPPER)
  mould(m, F, [[4.3, 19.0], [AX, 20.45], [10.12, 19.0]], [[-0.03, -0.1], [0.03, -0.08], [0.03, 0.01], [-W - 0.05, 0.02], [-W - 0.05, -0.1]], COPPER) // prettier-ignore
  back(m, [[B0, 16.6], [B1, 16.6], [B1, 19.05], [9.97, 19.05], [AX, 20.42], [4.45, 19.05], [B0, 19.05]], W - 0.02, BRICK) // prettier-ignore
  // ledge under the lowest windows
  mould(m, F, [[B0 - 0.06, 5.08], [B1 + 0.06, 5.08]], [[0, -0.24], [0.05, -0.24], [0.05, -0.12], [0.12, -0.06], [0.12, 0], [0, 0.02]], WHITE) // prettier-ignore
  for (const [u, s] of [[B0 - 0.06, -1], [B1 + 0.06, 1]] as const) { const q = [F.at(u, 4.84, 0.05), F.at(u, 4.84, -OUT), F.at(u, 5.08, -OUT), F.at(u, 5.08, 0.12)]; m.face(s > 0 ? q : q.reverse(), WHITE) } // prettier-ignore
  m.face([F.at(B0 - 0.06, 4.84, -OUT), F.at(B1 + 0.06, 4.84, -OUT), F.at(B1 + 0.06, 4.84, 0.05), F.at(B0 - 0.06, 4.84, 0.05)], SHADE)
  // five consoles
  const side: V2[] = [[0.0, 4.5], [0.08, 4.52], [0.17, 4.62], [0.2, 4.74], [0.27, 4.84]] // prettier-ignore
  for (const u of [4.32, 5.76, AX, 8.66, 10.1]) {
    m.paint(WHITE)
    for (let i = 0; i + 1 < side.length; i++)
      m.face([
        F.at(u - 0.15, side[i][1], side[i][0] - OUT),
        F.at(u + 0.15, side[i][1], side[i][0] - OUT),
        F.at(u + 0.15, side[i + 1][1], side[i + 1][0] - OUT),
        F.at(u - 0.15, side[i + 1][1], side[i + 1][0] - OUT),
      ])
    for (const s of [-1, 1]) { const q = [F.at(u + s * 0.15, 4.84, -OUT), ...side.map(([d, v]) => F.at(u + s * 0.15, v, d - OUT))]; m.face(s > 0 ? q.reverse() : q, SHADE) } // prettier-ignore
  }
  return out
}

// ---- white ground floor -------------------------------------------------------------------------------------------
type Hole = { u0: number; u1: number; spring: number; rise: number; deep: number }
const SHOP: Hole = { u0: 0.97, u1: 6.95, spring: 2.42, rise: 0, deep: 0.62 },
  DOOR: Hole = { u0: 7.55, u1: 9.95, spring: 3.38, rise: 0.17, deep: 0.69 },
  SIDE: Hole = { u0: 10.6, u1: 13.0, spring: 3.3, rise: 0.17, deep: 0.78 }
/** Upper edge of an opening from left to right. */
const top = (h: Hole, n: number): V2[] => (h.rise ? Array.from({ length: n + 1 }, (_, i): V2 => { const t = i / n; return [h.u0 + (h.u1 - h.u0) * t, h.spring + h.rise * 4 * t * (1 - t)] }) : [[h.u0, h.spring], [h.u1, h.spring]]) // prettier-ignore
function ground(out: Part, fine: boolean) {
  const m = out.m,
    n = fine ? 10 : 2,
    all = [SHOP, DOOR, SIDE],
    ring: V2[] = [[0, -0.2], ...all.flatMap((h): V2[] => [[h.u0, -0.2], ...top(h, n), [h.u1, -0.2]]), [L, -0.2], [L, FOOT], [0, FOOT]] // prettier-ignore
  m.face(ring.map(q => F.at(q[0], q[1])), WHITE) // prettier-ignore
  for (const [a, b] of [
    [0, 0.97],
    [6.95, 7.55],
    [9.95, 10.6],
    [13, L],
  ])
    box(out.hit, [(a + b) / 2, 0.35, -0.3], b - a, 0.7, 3.9, 0, 'plain')
  for (const h of all)
    out.hit.face([F.at(h.u0, -0.3, -h.deep), F.at(h.u1, -0.3, -h.deep), F.at(h.u1, 3.5, -h.deep), F.at(h.u0, 3.5, -h.deep)], 'plain')
  if (!fine) {
    for (const h of all) F.panel(m, h.u0, -0.2, h.u1, h.spring, -h.deep / 2, paint('#33363a'))
    F.block(m, 0, 4.85, L, 5.08, 0, 0.1, WHITE)
    return
  }
  // jambs and soffits of the three recesses
  for (const h of all) {
    const l: V2[] = [[h.u0, -0.2], ...top(h, n), [h.u1, -0.2]] // prettier-ignore
    for (let i = 0; i + 1 < l.length; i++)
      m.face(
        [F.at(...l[i], -h.deep - 0.05), F.at(...l[i + 1], -h.deep - 0.05), F.at(...l[i + 1], 0), F.at(...l[i], 0)],
        i && i < l.length - 2 ? SHADE : WHITE,
      )
  }
  for (const h of all) {
    m.face([[h.u0, -0.02, 0.06], [h.u1, -0.02, 0.075], [h.u1, h.deep, 0.13], [h.u0, h.deep, 0.115]], { mat: 'plaster', tint: '#aca79b' }) // prettier-ignore
    m.face([[h.u0, -0.02, -0.2], [h.u1, -0.02, -0.2], [h.u1, -0.02, 0.075], [h.u0, -0.02, 0.06]]) // prettier-ignore
  }
  // thin ledge, string under the windows of the wings
  mould(m, F, [[0, 3.76], [14.3, 3.76]], [[0, -0.1], [0.05, -0.08], [0.07, -0.01], [0, 0.02]], WHITE) // prettier-ignore
  F.panel(m, 0, 3.625, 14.3, 3.655, 0.004, paint('#77756f'))
  for (const [a, b] of [[0, B0 - 0.06], [B1 + 0.06, 14.3]]) mould(m, F, [[a, 5.08], [b, 5.08]], [[0, -0.2], [0.04, -0.18], [0.09, -0.06], [0.09, 0], [0, 0.02]], WHITE) // prettier-ignore
  out.stain('ledge', F, 0, 3.0, L, 3.65, 0.3)
  out.stain('ledge', F, 0, 4.2, L, 4.85, 0.35)
  out.stain('damp', F, 0, -0.1, 0.97, 0.7, 0.5)
  // sheet-metal lintel over the wide opening
  F.block(m, SHOP.u0 - 0.03, 2.42, SHOP.u1 + 0.03, 2.62, 0, 0.025, paint('#8f9192'))
  bags(out)
  passages(out)
  // letters and a small board at right angles
  name(out, 'Tornister', 4.012, 3.082, 2.5, 0.62, '#77756f', 0.012)
  name(out, 'Tornister', 4.0, 3.1, 2.5, 0.62, '#565a5c', 0.06)
  box(m, [0.8, -0.44, 2.78], 0.07, 0.66, 0.4, 0, paint('#26282a'), true)
  for (const v of [2.85, 3.1]) F.block(m, 0.78, v, 0.82, v + 0.03, 0, 0.12, BLACK)
  for (const s of [-1, 1])
    out.signs.push({
      text: 'Tornister',
      at: [0.8 + s * 0.037, -0.44, 2.98],
      bearing: s > 0 ? 90 : 270,
      w: 0.56,
      h: 0.17,
      kind: 'letters',
      fg: '#dcdad2',
    })
}
/** A bag of box shape with a handle. */
function bag(m: Mesh, x: number, y: number, z: number, w: number, h: number, tint: string) {
  box(m, [x, y, z], w, 0.13, h, 0, paint(tint))
  const r = w * 0.26,
    up = h * 0.42,
    l: V2[] = [[-r, 0], [-r * 0.75, up * 0.8], [0, up], [r * 0.75, up * 0.8], [r, 0]] // prettier-ignore
  for (let i = 0; i < 4; i++) {
    const [a, b] = [l[i], l[i + 1]],
      k = 0.8
    m.face(([[x + a[0] * k, y - 0.02, z + h + a[1] * k], [x + b[0] * k, y - 0.02, z + h + b[1] * k], [x + b[0], y - 0.02, z + h + b[1]], [x + a[0], y - 0.02, z + h + a[1]]] as V3[]).reverse(), paint(tint)) // prettier-ignore
  }
}
const LEATHER = ['#7b4a2c', '#2c2b2d', '#a5713f', '#5b2f28', '#36465a', '#8d8a80', '#a63f2e', '#4c5a43']
/** Room behind a shop window: lit walls, a floor over the rising ground, shelves with bags at the back. */
function room(out: Part, u0: number, u1: number, y0: number, y1: number, z1: number, goods: (m: Mesh) => void) {
  const inside = new Part(),
    m = inside.m,
    r = random(`t${u0}`),
    quad = (a: V2, b: V2, v0: number, v1: number, p: Paint) => m.face([[...a, v0], [...b, v0], [...b, v1], [...a, v1]] as V3[], p) // prettier-ignore
  m.face([[u0, y0, 0.12], [u1, y0, 0.13], [u1, y1, 0.36], [u0, y1, 0.36]], paint('#5a4f44')) // prettier-ignore
  m.face([[u0, y0, z1], [u0, y1, z1], [u1, y1, z1], [u1, y0, z1]], paint('#4d4a46')) // prettier-ignore
  quad([u0, y1], [u1, y1], 0, z1, paint('#5e564c'))
  quad([u0, y0], [u0, y1], 0, z1, paint('#524b43'))
  quad([u1, y1], [u1, y0], 0, z1, paint('#524b43'))
  for (const v of [0.75, 1.3, 1.85]) {
    box(m, [(u0 + u1) / 2, y1 - 0.16, v], u1 - u0 - 0.3, 0.3, 0.03, 0, paint('#c4a272'))
    for (let x = u0 + 0.4; x < u1 - 0.3; x += r.range(0.42, 0.62))
      bag(m, x, y1 - 0.18, v + 0.03, r.range(0.22, 0.34), r.range(0.18, 0.27), r.pick(LEATHER))
  }
  for (let x = u0 + 0.6; x < u1 - 0.3; x += 1.1) m.face([[x, y0 + 0.5, z1 - 0.02], [x, y0 + 1.6, z1 - 0.02], [x + 0.12, y0 + 1.6, z1 - 0.02], [x + 0.12, y0 + 0.5, z1 - 0.02]], { mat: 'glow', tint: '#fff2d8' }) // prettier-ignore
  goods(m)
  out.put(shine(inside, 0, 1.9), [0, 0, 0])
  for (const e of [0.06, 0.26]) out.m.face([[u0 - 0.15, y0 - 0.3, z1 + e], [u0 - 0.15, y1 + 0.2, z1 + e], [u1 + 0.15, y1 + 0.2, z1 + e], [u1 + 0.15, y0 - 0.3, z1 + e]], SHADE) // prettier-ignore
  out.m.face([[u1 + 0.15, y1 + 0.2, 0], [u0 - 0.15, y1 + 0.2, 0], [u0 - 0.15, y1 + 0.2, z1 + 0.3], [u1 + 0.15, y1 + 0.2, z1 + 0.3]], SHADE) // prettier-ignore
}
/** Pane with a frame round it, d metres behind the front. */
function glazed(out: Part, u0: number, v0: number, u1: number, v1: number, d: number, p: Paint, w = 0.06) {
  for (const [a, b, c, e] of [
    [u0, v0, u0 + w, v1],
    [u1 - w, v0, u1, v1],
    [u0 + w, v0, u1 - w, v0 + w],
    [u0 + w, v1 - w, u1 - w, v1],
  ])
    F.block(out.m, a, b, c, e, -d - 0.05, -d + 0.03, p)
  out.clear.face([F.at(u0 + w, v0 + w, -d), F.at(u1 - w, v0 + w, -d), F.at(u1 - w, v1 - w, -d), F.at(u0 + w, v1 - w, -d)], 'plain')
}
function handle(m: Mesh, u: number, d: number) {
  tube(m, [F.at(u, 0.8, -d + 0.09), F.at(u, 1.45, -d + 0.09)], 0.014, 5, STEEL)
  for (const v of [0.85, 1.4]) F.block(m, u - 0.01, v - 0.01, u + 0.01, v + 0.01, -d, -d + 0.09, STEEL)
}
/** The wide opening on the left: a display, a free pier, a glass door and a ribbed wall that runs back at an angle. */
function bags(out: Part) {
  const m = out.m,
    D = SHOP.deep,
    ALU = paint('#c8c9c6'),
    [p0, p1, q] = [3.85, 4.4, 6.1]
  F.block(m, SHOP.u0, -0.2, p0, 0.2, -D - 0.05, -D + 0.06, WHITE)
  glazed(out, SHOP.u0, 0.2, p0, 2.2, D, ALU)
  F.block(m, SHOP.u0, 2.2, q, 2.44, -D - 0.05, -D + 0.02, WHITE)
  box(m, [(p0 + p1) / 2, 0.56, -0.2], p1 - p0, 0.34, 2.64, 0, WHITE)
  glazed(out, p1, 0.06, 5.32, 2.2, D, ALU)
  glazed(out, 5.32, 0.06, q, 2.2, D, ALU)
  handle(m, 5.42, D)
  const a: V3 = [q, D + 0.03, 0],
    l = Math.hypot(SHOP.u1 - q, D),
    t: V3 = [(SHOP.u1 - q) / l, -D / l, 0],
    f = new Face(a, [t[1], -t[0], 0], t)
  f.panel(m, 0, -0.2, l, 2.44, 0, paint('#b9bab7'))
  for (let i = 0; i < 9; i++) f.panel(m, (l * (i + 0.55)) / 9, -0.2, (l * (i + 0.95)) / 9, 2.44, 0.004, paint('#8a8b89'))
  room(out, SHOP.u0, q, D + 0.02, 3.4, 2.44, i => {
    const r = random('auslage')
    box(i, [2.4, D + 0.42, 0.2], 2.7, 0.62, 0.22, 0, paint('#d6d3cb'))
    for (const [x, z, w, h] of [
      [1.35, 0.42, 0.36, 0.3],
      [1.85, 0.42, 0.28, 0.4],
      [2.4, 0.42, 0.42, 0.28],
      [2.98, 0.42, 0.3, 0.34],
      [3.45, 0.42, 0.26, 0.24],
    ])
      bag(i, x, D + 0.38, z, w, h, r.pick(LEATHER))
    box(i, [2.1, D + 0.6, 0.98], 1.7, 0.24, 0.025, 0, paint('#d6d3cb'))
    for (const [x, w, h] of [
      [1.55, 0.3, 0.26],
      [2.1, 0.24, 0.3],
      [2.62, 0.32, 0.22],
    ])
      bag(i, x, D + 0.6, 1.005, w, h, r.pick(LEATHER))
    for (const x of [1.3, 2.9]) box(i, [x, D + 0.6, 0.42], 0.03, 0.03, 0.58, 0, STEEL)
  })
}
/** The two arched recesses on the right. */
function passages(out: Part) {
  const m = out.m,
    DARK = paint('#35383a')
  glazed(out, DOOR.u0, 0.08, 8.72, 2.35, DOOR.deep, DARK)
  glazed(out, 8.72, 0.08, DOOR.u1, 2.35, DOOR.deep, DARK)
  glazed(out, DOOR.u0, 2.35, DOOR.u1, 3.58, DOOR.deep, DARK)
  handle(m, 8.86, DOOR.deep)
  F.block(m, SIDE.u0, -0.2, SIDE.u1, 0.32, -SIDE.deep - 0.05, -SIDE.deep + 0.05, WHITE)
  glazed(out, SIDE.u0, 0.32, SIDE.u1, 3.5, SIDE.deep, DARK)
  room(out, DOOR.u0 - 0.1, 10.2, DOOR.deep + 0.02, 3.6, 3.62, i => {
    box(i, [9.3, 2.3, 0.2], 1.1, 0.5, 0.85, 0, paint('#c9c5ba'))
  })
  room(out, 10.4, SIDE.u1 + 0.1, SIDE.deep + 0.02, 3.4, 3.52, i => {
    const r = random('rechts')
    box(i, [11.8, SIDE.deep + 0.4, 0.3], 1.9, 0.5, 0.3, 0, paint('#d3d1ca'))
    for (const x of [11.1, 11.65, 12.25]) bag(i, x, SIDE.deep + 0.38, 0.6, r.range(0.28, 0.38), r.range(0.24, 0.36), r.pick(LEATHER))
  })
}

// ---- roof, flank and rear -----------------------------------------------------------------------------------------
/** The survey's roof stands over the curves of the gable and its eaves rise to the rear. Photos and the aerial picture show another one: a level
 *  eave 13.05 m up as far as 5.9 m behind the front, with a long dormer; behind that the yellow flank goes on up to 15.6 m. On the left, too, the house ends at 6.3 m, a court lies behind. */
function rest(out: Part, fine: boolean) {
  const m = out.m,
    Y = 0.4,
    EAVE = 13.05,
    HIGH = 15.6,
    STEP = 5.9,
    COURT = 6.3,
    right = (y: number) => L - 0.1125 * y,
    left = (y: number) => 0.104 * y,
    top = (y: number): V3 => [7.33 - 0.005 * y, y, 19.85],
    yard: Paint = { mat: 'plaster', tint: '#b9b1a2' },
    DARK: Paint = { mat: 'paint', tint: '#44423f' }
  m.face([[left(Y), Y, 12.8], top(Y), top(COURT), [left(COURT), COURT, 12.8]], TILE) // prettier-ignore
  m.face([top(Y), [right(Y), Y, EAVE], [right(STEP), STEP, EAVE], top(STEP)]) // prettier-ignore
  m.face([top(STEP), [right(STEP), STEP, HIGH], [13.32, 11.82, HIGH], top(11.82)]) // prettier-ignore
  m.face([[5, COURT, 17.7], top(COURT), top(11.82), [5, 11.85, 17.7]]) // prettier-ignore
  // flanks
  m.face([[L, 0, 5], [right(STEP), STEP, 5], [right(STEP), STEP, EAVE], [L - 0.045, Y, EAVE], [L - 0.045, Y, 14], [L, 0, 14]], FLANK) // prettier-ignore
  m.face([[right(STEP), STEP, 5], [13.32, 11.82, 4], [13.32, 11.82, HIGH], [right(STEP), STEP, HIGH]]) // prettier-ignore
  m.face([top(STEP), [right(STEP), STEP, EAVE], [right(STEP), STEP, HIGH]], FLANK) // prettier-ignore
  m.face([[left(COURT), COURT, 0], [0, 0, 0], [0, 0, 13.9], [left(Y), Y, 13.9], [left(Y), Y, 12.8], [left(COURT), COURT, 12.8]], BRICK) // prettier-ignore
  const side = (p: V2, q: V2, z0: number, z1: number, rowsAt: readonly number[]) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      t: V3 = [(q[0] - p[0]) / l, (q[1] - p[1]) / l, 0],
      f = new Face([p[0], p[1], 0], [t[1], -t[0], 0], t),
      k = l > 1.5 ? Math.max(1, Math.floor(l / 1.9)) : 0
    f.panel(m, 0, z0, l, z1, 0, yard)
    f.panel(out.hit, 0, -0.3, l, Math.min(4, z1), 0, 'plain')
    if (fine)
      for (const v of rowsAt)
        for (let i = 0; i < k; i++)
          out.panes.add(
            f,
            (l * (i + 0.5)) / k - 0.5,
            v,
            (l * (i + 0.5)) / k + 0.5,
            v + 1.5,
            0.03,
            {
              w: 1,
              h: 1.5,
              sill: 0,
              sashes: 2,
              transom: 0.7,
              bars: [1, 1],
              frame: '#dcdcd6',
              fw: 0.06,
              deep: 0.1,
              arch: 0,
              room: 'office',
            },
            ((i * 7 + v) * 0.137) % 1,
          )
  }
  side([13.32, 11.82], [5, 11.85], -0.2, HIGH, [1, 5.4, 8.3, 11.3])
  m.face([[13.32, 11.82, HIGH], [5, 11.85, HIGH], [5, 11.85, 17.7], top(11.82)], yard) // prettier-ignore
  side([5, 11.85], [5, COURT], 4.8, 17.7, [5.4, 8.3, 11.3])
  side([5, COURT], [left(COURT), COURT], 4.8, 12.8, [5.4, 8.3])
  m.face([[5, COURT, 12.8], [left(COURT), COURT, 12.8], [5, COURT, 17.4]], yard) // prettier-ignore
  m.face([[left(COURT), COURT, 4.8], [5, COURT, 4.8], [5, 11.9, 4.8], [1.23, 11.92, 4.8], [1.09, 10.44, 4.8]], FLAT) // prettier-ignore
  side([1.23, 11.92], [1.09, 10.44], -0.2, 5.4, [])
  side([1.09, 10.44], [left(COURT), COURT], -0.2, 5.4, [])
  for (const k of ['67eda385', 'ced351f6'] as const) {
    const low = HOUSES[k].foot,
      turn = low.reduce((s, p, i) => s + p[0] * low[(i + 1) % low.length][1] - p[1] * low[(i + 1) % low.length][0], 0) > 0,
      ring = turn ? low : [...low].reverse()
    ring.forEach((p, i) => side(p, ring[(i + 1) % ring.length], -0.2, 4.88, [1]))
    m.face(ring.map((p): V3 => [p[0], p[1], 4.8]), FLAT) // prettier-ignore
  }
  // long dormer over the flank, clad in red-brown sheet, with a dark flat roof
  const [x0, x1, y0, y1, z] = [12.7, 13.78, 2.2, STEP, 14.82]
  box(m, [(x0 + x1) / 2, (y0 + y1) / 2, 13.2], x1 - x0, y1 - y0, z - 13.2, 0, { mat: 'paint', tint: '#6b3a30' })
  box(m, [(x0 + x1) / 2 + 0.05, (y0 + y1) / 2 - 0.05, z], x1 - x0 + 0.3, y1 - y0 + 0.1, 0.14, 0, DARK, true)
  if (!fine) return
  const d = new Face([x1, y0, 0], [1, 0, 0])
  for (const y of [0.35, 1.75]) {
    out.panes.add(
      d,
      y,
      13.86,
      y + 1,
      14.56,
      0.03,
      { w: 1, h: 0.7, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#e2e2dc', fw: 0.07, deep: 0.05, arch: 0, room: 'office' },
      0.3 + y / 4,
    )
  }
  // pale vent pipe on the slope, dark sheet along the eave, gutter pipes
  tube(
    m,
    [
      [12.85, 2.7, 14.6],
      [12.85, 2.7, 17.2],
    ],
    0.09,
    8,
    paint('#c9cbc8'),
  )
  const [a, b]: V3[] = [[right(Y), Y, EAVE], [right(STEP), STEP, EAVE]] // prettier-ignore
  m.face([[a[0] + 0.1, a[1], a[2] - 0.1], [b[0] + 0.1, b[1], b[2] - 0.1], [b[0] + 0.12, b[1], b[2] + 0.05], [a[0] + 0.12, a[1], a[2] + 0.05]], paint('#6f7678')) // prettier-ignore
  m.face([[a[0] + 0.12, a[1], a[2] + 0.05], [b[0] + 0.12, b[1], b[2] + 0.05], [b[0] - 0.1, b[1], b[2] + 0.06], [a[0] - 0.1, a[1], a[2] + 0.06]]) // prettier-ignore
  box(m, [right(5.8) + 0.05, 5.8, EAVE], 0.09, 0.09, HIGH - EAVE, 0, paint('#8d9698'))
  mould(m, new Face([right(STEP), STEP, 0], [0.9937, 0.1118, 0], [-0.1118, 0.9937, 0]), [[0, HIGH], [5.95, HIGH]], [[0, -0.12], [0.06, -0.1], [0.06, 0.03], [-0.25, 0.04]], paint('#7d8382')) // prettier-ignore
  const q = new Part()
  pipe(q, 0.4, 8.4, 12.95, { p: { mat: 'metal', tint: '#7d8688' }, d: 0.08 }, fine)
  out.put(q, [L, 0, 0], Math.atan2(11.82, -1.33))
  // under the slopes and behind the front the sun is shut out
  m.face(([[0.4, 0.8, 12.6], [7.33, 0.8, 19.3], [7.3, 11.5, 19.3], [5.2, 11.5, 17.3], [5.2, 6.2, 17.3], [0.8, 6.2, 12.6]] as V3[]).reverse(), SHADE) // prettier-ignore
  m.face(([[7.33, 0.8, 19.3], [14.3, 0.8, 12.6], [13.2, 11.5, 12.8], [7.3, 11.5, 19.3]] as V3[]).reverse()) // prettier-ignore
  m.face(([[0.2, 0.55, 4], [14.4, 0.55, 4], [14.4, 0.55, 12.5], [AX, 0.55, 19.0], [0.2, 0.55, 12.5]] as V3[]).reverse()) // prettier-ignore
}

export function build(fine: boolean): Part {
  seed = 0
  const out = new Part()
  wings(out, fine)
  out.put(bay(fine), [0, -OUT, 0])
  ground(out, fine)
  rest(out, fine)
  return out
}

export default landmark({
  title: 'Rothenburg 51',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Rothenburg_51,_1,_Mitte,_M%C3%BCnster.jpg',
    'https://commons.wikimedia.org/wiki/File:Rothenburg_51,_2,_Altstadt,_M%C3%BCnster.jpg',
    'Geobasis NRW: building models, terrain and aerial pictures',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
