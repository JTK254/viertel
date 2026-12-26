// What one sees through the glass of the Arkaden: the clothes shop at the corner of Rothenburg and Königsstraße, the
// row of shops along a passage, and the hall behind the great portal. All names and goods are made up.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random } from '../../../../../kit/shapes.ts'
import { BLACK, DARKGLASS, flat, LOOK, LOW, PIER, SHEET, SLAB, slabs, STONE } from './arkaden-teile.ts'
import { goods, type Kind } from './arkaden-waren.ts'
import { mannequin, shine } from './markt-laden.ts'
import { F } from './markt-parts.ts'
import { sheet } from './rothenburg-plan.ts'

const paint = (tint: string): Paint => ({ mat: 'paint', tint })
/** Hidden faces over a room that look down, and one behind it: they keep the sun out (see SHEET). The first side of `ring` is the glass. */
export function skins(m: Mesh, ring: V2[], z: number) {
  for (const e of [0.12, 0.32]) m.face(flat(ring, z + e).reverse(), SHEET)
  if (ring.length !== 4) return
  const { f, L } = sheet(ring[3], ring[2], 0)
  f.panel(m, 0, LOW - 0.1, L, z + 0.35, 0, SHEET)
}

/** The shop at the corner: `ring` is its floor, counter-clockwise, the first two sides are the windows. */
export function cornerShop(out: Part, ring: V2[], windows: V3[], top: number) {
  const room = new Part(),
    m = room.m,
    r = random('faltenwurf'),
    shade = (q: V3) => {
      const d = Math.min(...windows.map(w => Math.hypot(q[0] - w[0], q[1] - w[1])))
      return 0.66 + 0.34 / (1 + Math.max(0, d - 1) * 0.35)
    },
    n = ring.length
  m.face(flat(ring, 0.06), paint('#6a5a4a'), [], shade)
  m.face(flat(ring, top).reverse(), { mat: 'plaster', tint: '#8d8a83' }, [], shade)
  for (let i = 2; i < n; i++) {
    // seen from inside: the wall runs the other way round
    const { f, L } = sheet(ring[(i + 1) % n], ring[i], 0)
    m.face([f.at(0, 0.06), f.at(L, 0.06), f.at(L, top), f.at(0, top)], { mat: 'plaster', tint: '#57504a' }, [], shade)
    const fields = Math.max(1, Math.round(L / 1.35))
    for (let k = 0; k < fields; k++) {
      // white fields up to the height of a door, dark posts between them, a framed picture in every second one
      const [u0, u1] = [(L * k) / fields + 0.09, (L * (k + 1)) / fields - 0.09]
      f.panel(m, u0, 0.12, u1, 2.12, 0.02, paint('#d8d6cc'))
      if (k % 2 || u1 - u0 < 0.7) continue
      const c = (u0 + u1) / 2
      f.block(m, c - 0.3, 1.22, c + 0.3, 1.95, 0.02, 0.05, paint('#3a322b'))
      f.panel(m, c - 0.2, 1.33, c + 0.2, 1.84, 0.055, paint(r.pick(['#8fa3b0', '#a7a08c', '#7d8a78'])))
    }
  }
  // strips of warm light under the ceiling, one along every row of windows
  for (const [a, b] of [
    [ring[0], ring[1]],
    [ring[1], ring[2]],
  ]) {
    const { f, L } = sheet(a, b, 0)
    for (let u = 1.2; u < L - 1; u += 2.6) {
      const [p, q] = [f.at(u, top - 0.28, -1.3), f.at(u + 1.5, top - 0.28, -1.3)]
      const t: V3 = [f.n[0] * 0.05, f.n[1] * 0.05, 0]
      m.face([[p[0] - t[0], p[1] - t[1], p[2]], [q[0] - t[0], q[1] - t[1], q[2]], [q[0] + t[0], q[1] + t[1], q[2]], [p[0] + t[0], p[1] + t[1], p[2]]], { mat: 'glow', tint: '#ffcf8f' }) // prettier-ignore
    }
  }
  // figures and low tables in the windows
  const kinds = ['coat', 'dress', 'suit'] as const,
    cloth = ['#2f3d55', '#b89a6a', '#8a8d92', '#7d3b34', '#3f4a3c', '#c9bfae'] as const
  windows.forEach(([x, y, z], i) => {
    // z holds the direction out of the shop
    const [dx, dy] = [Math.cos(z), Math.sin(z)],
      turn = z + Math.PI / 2,
      at = (u: number, d: number, h: number): V3 => [x - dy * u - dx * d, y + dx * u - dy * d, h]
    box(m, at(0, 0.62, 0.06), 2.5, 0.9, 0.16, turn, paint('#8a6b4b'))
    room.put(mannequin(kinds[i % 3], cloth[i % 6], '#d9d4c8'), at(i % 2 ? -0.75 : 0.7, 0.6, 0.22), turn + r.range(-0.25, 0.25))
    const t = at(i % 2 ? 0.55 : -0.5, 0.75, 0.22)
    box(m, t, 1.05, 0.55, 0.5, turn, paint('#4b3d31'))
    for (let k = 0; k < 4; k++) box(m, at((i % 2 ? 0.55 : -0.5) + (k - 1.5) * 0.25, 0.72, 0.72), 0.2, 0.28, r.range(0.05, 0.18), turn, paint(cloth[(i * 2 + k) % 6])) // prettier-ignore
  })
  out.put(shine(room), [0, 0, 0])
  skins(out.m, ring, top)
}

/** Names over the windows of a passage: on the dark glass over every opening that has one. */
export type Row = {
  /** Middle of each opening, and its width. */ at: number[]
  w: number
  /** Floor and head of the opening. */ z: number
  h: number
  L: number
  top: number
}
export type Tenant = {
  /** First and last opening. */ from: number
  to: number
  /** Real things behind clear glass; without it the game draws a room. */ goods?: Kind
  name?: string
  fg?: string
  door?: number
  seed: number
  /** A wall of stone instead of windows. */ shut?: boolean
}
/** Depth of the glass behind the stone piers, head of the glass, bar over it, foot of a window. */
const D = 0.28, HEAD = 2.93, BAR = 0.1, FOOT = 0.14 // prettier-ignore
/** Two leaves of glass in black frames with long handles, in the opening u0…u1; `f` is the plane of the glass. */
export function leaves(m: Mesh, f: Face, u0: number, u1: number, z: number) {
  const c = (u0 + u1) / 2,
    w = 0.92,
    v0 = z + 0.03,
    v1 = z + 2.3
  // fixed glass beside and over the leaves
  for (const u of [c - w - 0.06, c + w]) f.block(m, u, v0, u + 0.06, z + HEAD, 0.005, 0.06, BLACK)
  f.block(m, c - w, v1, c + w, v1 + 0.07, 0.005, 0.06, BLACK)
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [c - w, c - 0.008] : [c + 0.008, c + w]
    for (const u of [a, b - 0.055]) f.block(m, u, v0, u + 0.055, v1, 0.005, 0.045, BLACK)
    f.panel(m, a + 0.055, v0, b - 0.055, v0 + 0.13, 0.03, BLACK)
    f.panel(m, a + 0.055, v1 - 0.06, b - 0.055, v1, 0.03, BLACK)
    const u = c + s * 0.1
    f.block(m, u - 0.013, z + 0.82, u + 0.013, z + 1.5, 0.075, 0.1, STEEL)
    for (const v of [z + 0.88, z + 1.42]) f.block(m, u - 0.01, v, u + 0.01, v + 0.02, 0.04, 0.076, STEEL)
  }
}
const STEEL: Paint = { mat: 'metal', tint: '#a9abaa' }
/** The wall of shops along a passage, seen from the passage: y = 0 is the face of its stone piers, the glass stands behind them. */
export function shopRow(row: Row, tenants: Tenant[], fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    { at, w, z, h, L, top } = row,
    edge = (i: number): number => (i < 0 ? 0 : i >= at.length - 1 ? L : (at[i] + at[i + 1]) / 2)
  F.panel(out.hit, 0, LOW + z, L, top, -D / 2)
  if (!fine) {
    // from afar: one wall with dark windows on it
    F.panel(m, 0, LOW + z, L, top, 0, STONE)
    for (const t of tenants) if (!t.shut) for (let i = t.from; i <= t.to; i++) out.panes.add(F, at[i] - w / 2, z, at[i] + w / 2, h, 0.03, { ...LOOK, w, h, transom: 0.76, fw: 0.08, room: 'shop' }, (t.seed * 0.37 + i * 0.21) % 1) // prettier-ignore
    return out
  }
  // stone over the openings, and the piers between them
  F.panel(m, 0, h, L, top, 0, STONE)
  m.face([F.at(0, h, -D), F.at(L, h, -D), F.at(L, h, 0), F.at(0, h, 0)], SLAB)
  const marks = [0, ...at.flatMap(u => [u - w / 2, u + w / 2]), L]
  for (let i = 0; i < marks.length; i += 2) {
    const [a, b] = [marks[i], marks[i + 1]]
    slabs(m, F, a, b, LOW + z, h, 3 + (z > 0.3 ? z : 0))
    m.face([F.at(b, LOW + z, 0), F.at(b, LOW + z, -D), F.at(b, h, -D), F.at(b, h, 0)], PIER)
    m.face([F.at(a, LOW + z, -D), F.at(a, LOW + z, 0), F.at(a, h, 0), F.at(a, h, -D)], PIER)
  }
  for (const t of tenants) {
    const [x0, x1] = [edge(t.from - 1), edge(t.to)],
      n = t.to - t.from + 1
    if (t.shut) {
      F.panel(m, x0, LOW + z, x1, h, -0.06, STONE)
      F.panel(m, x0, LOW, x1, top + 0.75, -0.6, SHEET)
      continue
    }
    F.panel(m, x0, t.goods ? z + HEAD + 0.05 : LOW, x1, top + 0.75, -D - 0.24, SHEET)
    const f = new Face([0, D, 0], [0, -1, 0]),
      bays = range(n).map(i => ({ u0: at[t.from + i] - w / 2 + 0.05, u1: at[t.from + i] + w / 2 - 0.05, door: t.door === i })),
      foot = (b: { door: boolean }) => z + (b.door ? 0.03 : FOOT)
    m.face([f.at(x0, LOW + z), f.at(x1, LOW + z), f.at(x1, h), f.at(x0, h)], BLACK, t.goods ? bays.map(b => [f.at(b.u0, foot(b)), f.at(b.u1, foot(b)), f.at(b.u1, z + HEAD), f.at(b.u0, z + HEAD)]) : []) // prettier-ignore
    for (const [i, b] of bays.entries()) {
      // a frame that stands out, so that the glass has an edge
      f.block(m, b.u0, z + HEAD, b.u1, z + HEAD + BAR, 0, 0.07, BLACK)
      f.block(m, b.u0 - 0.05, LOW + z, b.u0 + 0.02, h, 0, 0.055, BLACK)
      f.block(m, b.u1 - 0.02, LOW + z, b.u1 + 0.05, h, 0, 0.055, BLACK)
      f.panel(m, b.u0 + 0.03, z + HEAD + BAR, b.u1 - 0.03, h - 0.09, 0.015, DARKGLASS)
      if (t.goods) out.clear.face([f.at(b.u0, foot(b)), f.at(b.u1, foot(b)), f.at(b.u1, z + HEAD), f.at(b.u0, z + HEAD)], 'plain')
      else out.panes.add(f, b.u0 + 0.02, foot(b), b.u1 - 0.02, z + HEAD, 0.012, { ...LOOK, w, h: 2.9, fw: 0.02, room: 'shop' }, (t.seed * 0.37 + i * 0.21) % 1) // prettier-ignore
      if (b.door) leaves(m, f, b.u0, b.u1, z)
      else f.block(m, b.u0 + 0.02, LOW + z, b.u1 - 0.02, z + FOOT, 0, 0.055, BLACK)
    }
    if (t.goods) {
      out.put(goods(t.goods, x1 - x0, HEAD + 0.03, bays.map(b => ({ ...b, u0: b.u0 - x0, u1: b.u1 - x0 })), t.seed), [x0, D, z + 0.035]) // prettier-ignore
      skins(m, [[x0, D - 0.05], [x1, D - 0.05], [x1, D + 3.2], [x0, D + 3.2]], z + HEAD + 0.02) // prettier-ignore
    }
    if (t.name) {
      const c = t.door ?? 0
      out.signs.push({ text: t.name, at: F.at(at[t.from + c], z + 3.42, -D + 0.04), bearing: 180, w: Math.min(w - 0.5, t.name.length * 0.26), h: 0.36, kind: 'letters', fg: t.fg ?? '#e2dfd5' }) // prettier-ignore
    }
  }
  return out
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/** The hall behind the doors of the portal: a dark floor with pale lozenges, white walls with lit windows, a bright end. `x` runs across it, `y` into the house. */
export function hall(w: number, len: number, top: number): Part {
  const p = new Part(),
    m = p.m,
    shade = (q: V3) => 0.7 + 0.3 / (1 + q[1] * 0.12),
    q = (x: number, y: number, z: number): V3 => [x, y, z]
  m.face([q(0, 0, 0.03), q(w, 0, 0.03), q(w, len, 0.03), q(0, len, 0.03)], paint('#38383a'), [], shade)
  for (let i = 0; i < Math.floor(w / 1.3); i++)
    for (let k = 0; k < Math.floor(len / 1.3); k++) {
      const [x, y, s] = [0.65 + i * 1.3, 0.6 + k * 1.3, 0.13]
      m.face([q(x, y - s, 0.035), q(x + s, y, 0.035), q(x, y + s, 0.035), q(x - s, y, 0.035)], paint('#d5d2c8'))
    }
  m.face([q(0, len, top), q(w, len, top), q(w, 0, top), q(0, 0, top)], { mat: 'plaster', tint: '#e2dfd7' }, [], shade)
  // both sides: white posts, lit windows between them
  for (const s of [0, 1]) {
    const f = s ? new Face([w, len, 0], [-1, 0, 0]) : new Face([0, 0, 0], [1, 0, 0])
    m.face([f.at(0, 0), f.at(len, 0), f.at(len, top), f.at(0, top)], { mat: 'plaster', tint: '#d9d5cb' }, [], shade)
    for (let u = 0.5; u + 2.8 < len; u += 3.4) {
      f.panel(m, u, 0.03, u + 2.8, 2.75, 0.02, paint('#2d2c2b'))
      f.panel(m, u + 0.08, 0.2, u + 2.72, 2.67, 0.03, { mat: 'glow', tint: s ? '#e8d9b8' : '#dfe4de', k: 0.42 })
      for (const c of [0.7, 1.6, 2.2]) f.panel(m, u + c - 0.18, 0.25, u + c + 0.18, 1.5, 0.04, paint(c < 1 ? '#6d5a48' : '#4d5663'))
    }
  }
  const end = new Face([0, len, 0], [0, -1, 0])
  m.face([end.at(0, 0), end.at(w, 0), end.at(w, top), end.at(0, top)], { mat: 'glow', tint: '#d9d2c2', k: 0.55 })
  end.panel(m, 0.6, 0.03, w - 0.6, 2.6, 0.03, paint('#4a4640'))
  end.panel(m, 0.75, 0.05, w - 0.75, 2.5, 0.04, { mat: 'glow', tint: '#e8e0cc', k: 0.6 })
  for (let y = 1.2; y < len - 0.6; y += 2.4) for (const x of [w * 0.3, w * 0.7]) lathe(m, [x, y, top - 0.02], [[0.001, 0], [0.09, 0]], 8, { mat: 'glow', tint: '#fff1d2' }) // prettier-ignore
  return shine(p)
}
