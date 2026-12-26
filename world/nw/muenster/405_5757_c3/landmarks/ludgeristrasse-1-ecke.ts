// The glass corner of the department store: a mountain of glass boxes turned upside down. Above the pavement the brick is
// cut away in steps, the panes step back cell by cell towards the doors, and small warm lamps hang under every step.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { box, Face, random } from '../../../../../kit/shapes.ts'
import { sheet } from './rothenburg-plan.ts'
import { shine } from './markt-laden.ts'

/** The corner of the two brick fronts. It stands 26 cm further north than the survey has it: there the kit still builds the strip of the next block. */
export const X0 = -5.53
/** Lines of the glass cells, from the corner southwards along Ludgeristraße (P) and eastwards along Klemensstraße (Q). */
export const P = [0.22, 1.77, 3.32, 4.87, 6.42],
  Q = [0.22, 1.39, 2.56, 3.73, 4.9]
/** Height of one row of panes, the underside of the first step, of the zigzag wall over the doors, and of the strip at the top. */
const H = 0.46,
  Z0 = 7.0,
  ZS = 3.44,
  STRIP = 10.95
/** Lower edges of the white frame over the glass, from the corner outwards. */
export const HEAD = [11.6, 10.4, 9.0, 8.05]
export const WHITE: Paint = { mat: 'paint', tint: '#dcdbd6' },
  BRICK: Paint = { mat: 'brick', tint: '#965c4b', uv: 1.33 },
  CONCRETE: Paint = { mat: 'concrete', tint: '#c6c2b7' },
  MAROON: Paint = { mat: 'paint', tint: '#43282a' }
const MIRROR: Paint = { mat: 'lacquer', tint: '#48524e' },
  LAMP: Paint = { mat: 'glow', tint: '#f2dcae', k: 0.95 }
const GLASS: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#dcdbd6',
  fw: 0.05,
  deep: 0,
  arch: 0,
  room: 'dark',
}
/** Hidden dark sheets behind the glass keep the sun from shining through the empty house. */
const SHEET: Paint = { mat: 'paint', tint: '#2b2a29' }
const at = (i: number, j: number): V2 => [X0 + P[i], Q[j]]

/** A white profile lying before the glass: its face and its underside. */
function bar(m: Mesh, f: Face, u0: number, u1: number, v: number, h: number, d = 0.05) {
  f.panel(m, u0, v - h / 2, u1, v + h / 2, d, WHITE)
  m.face([f.at(u0, v - h / 2, -0.02), f.at(u1, v - h / 2, -0.02), f.at(u1, v - h / 2, d), f.at(u0, v - h / 2, d)], WHITE)
}
/** One field of glass from `a` (left) to `b`, with its posts and cross bars. */
function field(out: Part, a: V2, b: V2, z0: number, z1: number, seed: number, foot = 0.12) {
  const { f, L } = sheet(a, b, 0),
    m = out.m
  out.panes.add(f, 0, z0, L, z1, 0, GLASS, seed)
  f.panel(m, 0.02, z0, L - 0.02, z1, -0.25, SHEET)
  for (let k = Math.ceil((z0 + 0.2 - Z0) / H); Z0 + k * H < z1 - 0.12; k++) bar(m, f, 0.04, L - 0.04, Z0 + k * H, 0.085)
  bar(m, f, 0, L, z0 + foot / 2, foot, 0.06)
  for (const u of [0, L - 0.08]) f.panel(m, u, z0, u + 0.08, z1, 0.058, WHITE)
}
/** Dark mirror glass seen from below, white profiles round it, eight lamps. */
function under(m: Mesh, i: number, j: number, z: number) {
  const [x0, x1, y0, y1] = [X0 + P[i], X0 + P[i + 1], Q[j], Q[j + 1]],
    down = (a: number, b: number, c: number, d: number, e: number, p: Paint) =>
      m.face([[a, c, e], [a, d, e], [b, d, e], [b, c, e]], p) // prettier-ignore
  down(x0, x1, y0, y1, z, MIRROR)
  for (const t of [-0.05, 0.5])
    down(x0 + (x1 - x0) * Math.max(t, 0) - 0.05, x0 + (x1 - x0) * Math.max(t, 0) + 0.05, y0, y1, z - 0.012, WHITE)
  for (const y of [y0, y1 - 0.09]) down(x0, x1, y, y + 0.09, z - 0.014, WHITE)
  for (let a = 0; a < 4; a++) for (const b of [0.27, 0.73]) lamp(m, x0 + ((x1 - x0) * (a + 0.5)) / 4, y0 + (y1 - y0) * b, z)
}
function lamp(m: Mesh, x: number, y: number, z: number) {
  const r = 0.042,
    c: V3[] = [[x - r, y - r, z], [x + r, y - r, z], [x + r, y + r, z], [x - r, y + r, z]], // prettier-ignore
    l = c.map(q => [q[0], q[1], z - 0.1] as V3)
  for (let k = 0; k < 4; k++) m.face([l[k], l[(k + 1) % 4], c[(k + 1) % 4], c[k]], LAMP)
  m.face([l[3], l[2], l[1], l[0]], LAMP)
}

export function corner(out: Part, fine: boolean) {
  const m = out.m
  if (!fine) {
    // from afar: dark glass in the two fronts and on the slope over the doors
    const dark: Paint = { mat: 'lacquer', tint: '#5d6a6c' }
    for (const [a, b] of [
      [at(0, 4), at(0, 0)],
      [at(0, 0), at(4, 0)],
    ] as [V2, V2][])
      out.panes.add(sheet(a, b, 0).f, 0, 6.5, sheet(a, b, 0).L, 9.6, 0, { ...GLASS, sashes: 4, bars: [1, 7] }, 0.4)
    const { f, L } = sheet(at(1, 4), at(4, 1), 0)
    f.panel(m, 0, 2.45, L, 3.44, 0.02, WHITE)
    out.panes.add(f, 0, 3.44, L, 6.5, 0, { ...GLASS, sashes: 6, bars: [1, 6] }, 0.6)
    out.panes.add(f, 0, 0, L, 2.45, 0, { ...GLASS, sashes: 5, room: 'shop' }, 0.2)
    m.face([[X0 + P[0], Q[0], 6.5], [X0 + P[0], Q[4], 6.5], [X0 + P[4], Q[4], 6.5], [X0 + P[4], Q[0], 6.5]], dark) // prettier-ignore
    return
  }
  // three columns on each front; the fourth one, at the corner itself, begins only at the strip
  for (const c of [1, 2, 3]) {
    const z0 = Z0 - (c - 1) * H
    field(out, at(0, c + 1), at(0, c), z0, HEAD[c] + 0.05, 0.13 * c)
    field(out, at(c, 0), at(c + 1, 0), z0, HEAD[c] + 0.05, 0.17 * c + 0.3)
  }
  field(out, at(0, 1), at(0, 0), STRIP, 11.65, 0.7)
  field(out, at(0, 0), at(1, 0), STRIP, 11.65, 0.8)
  under(m, 0, 0, STRIP)
  // step by step inwards
  const low = [Z0, Z0 - H, Z0 - 2 * H, ZS],
    high = [STRIP, Z0, Z0 - H, Z0 - 2 * H]
  for (let n = 0; n < 4; n++)
    for (let i = 0; i <= n; i++) {
      const j = n - i
      if (n) under(m, i, j, high[n])
      if (n < 3 || i < 3) field(out, at(i + 1, j + 1), at(i + 1, j), low[n], high[n], 0.11 * i + 0.07 * n) // looks north
      if (n < 3 || j < 3) field(out, at(i, j + 1), at(i + 1, j + 1), low[n], high[n], 0.19 * i + 0.05 * n + 0.4) // looks west
    }
  // the brick beside the doors, with the pale band of the fronts running on into the recess
  for (const [a, b] of [
    [at(4, 1), [X0 + P[4], 0.02]],
    [[X0 + 0.02, Q[4]], at(1, 4)],
  ] as [V2, V2][]) {
    const { f, L } = sheet(a, b, 0)
    f.panel(m, 0, -0.3, L, 6.1, 0, BRICK)
    f.block(m, 0, 3.35, L, 4.45, -0.02, 0.05, CONCRETE)
  }
  // teeth of the zigzag wall over the sign
  for (let k = 1; k < 4; k++) {
    const [a, b, c] = [at(k, 5 - k), at(k, 4 - k), at(k + 1, 4 - k)]
    m.face(
      [
        [...a, ZS],
        [...c, ZS],
        [...b, ZS],
      ],
      MIRROR,
    )
    for (const [s, t] of [[0.2, 0.2], [0.45, 0.2], [0.2, 0.45]]) lamp(m, b[0] + (c[0] - b[0]) * t, b[1] + (a[1] - b[1]) * s, ZS) // prettier-ignore
  }
  doors(out)
}

/** The doors stand askew across the corner under a white board with the name. */
/** The hall behind the doors: mat, lamps, two counters, shelves along the walls. Guessed: the photos show only reflections there.
 *  Its walls run with the building and not with the door, and stop short of the survey piece 8ebbd8d5, which begins at y = 5.65. */
function hall(): Part {
  const room = new Part(),
    m = room.m,
    r = random('halle'),
    H = 2.72,
    // from the left end of the doors round to the right one, as one sees the walls from inside
    WALLS: V2[] = [[-3.62, 4.95], [-3.2, 5.5], [0.1, 5.5], [0.1, 7.4], [3.6, 7.4], [3.6, 2.6], [1.0, 1.5]], // prettier-ignore
    p = (tint: string): Paint => ({ mat: 'paint', tint }),
    GOODS = ['#33425c', '#8f4338', '#c2a878', '#55654f', '#d8cfc0', '#6a5672', '#b98f5d', '#7f98a6'],
    flat = (z: number) => WALLS.map(q => [q[0], q[1], z] as V3)
  m.face(flat(0.02).reverse(), p('#aaa294'))
  m.face(flat(H), p('#a9a59c'))
  for (const e of [0.15, 0.35]) m.face(flat(H + e), SHEET)
  WALLS.slice(1).forEach((b, i) => {
    const { f, L } = sheet(WALLS[i], b, 0)
    f.panel(m, 0, 0, L, H + 0.05, 0, p(i % 2 ? '#c9c3b7' : '#bdb7ab'))
    if (L < 3 || i === 5) return
    for (let u0 = 0.25; u0 + 1.4 < L && u0 < 3; u0 += 1.6) {
      const u1 = u0 + 1.4
      f.panel(m, u0, 0.1, u1, 2.15, 0.02, p('#dcd7cc'))
      for (const v of [0.55, 1.05, 1.55]) {
        f.block(m, u0, v - 0.04, u1, v, 0.02, 0.32, p('#8a837a'))
        for (let u = u0 + 0.14; u < u1 - 0.1; u += r.range(0.18, 0.27))
          f.panel(m, u - 0.065, v, u + 0.065, v + r.range(0.14, 0.32), 0.2, p(r.pick(GOODS)))
      }
    }
  })
  for (const [x, y] of [[-1.5, 4.5], [0.3, 3.1], [0.6, 5], [2.4, 4], [2.2, 6.2]]) m.face([[x - 0.6, y, H - 0.02], [x - 0.6, y + 0.16, H - 0.02], [x + 0.6, y + 0.16, H - 0.02], [x + 0.6, y, H - 0.02]] as V3[], { mat: 'glow', tint: '#fff0d2' }) // prettier-ignore
  for (const [x, y] of [
    [0.25, 4.3],
    [2.1, 5.2],
  ]) {
    box(m, [x, y, 0.02], 1.5, 0.6, 0.92, 0, p('#e4dfd4'))
    for (let k = 0; k < 5; k++) box(m, [x - 0.52 + k * 0.26, y - 0.05, 0.94], 0.11, 0.11, r.range(0.1, 0.24), 0, p(r.pick(GOODS)))
  }
  return shine(room)
}
function doors(out: Part) {
  const m = out.m,
    { f, L } = sheet(at(1, 4), at(4, 1), 0),
    look: WindowLook = { ...GLASS, room: 'shop', fw: 0.05, frame: '#d2d0ca' }
  f.block(m, 0.02, 2.42, L - 0.02, ZS + 0.02, -0.3, 0.03, WHITE)
  for (const [u, w] of [[0, 0.3], [L - 0.3, 0.3]]) f.block(m, u, -0.2, u + w, ZS + 0.02, -0.05, 0.07, WHITE) // prettier-ignore
  const posts = [0.47, 1.36, 3.42, 5.4]
  for (const u of posts) f.block(m, u - 0.05, 0, u + 0.05, 2.42, -0.12, 0.0, WHITE)
  for (const [a, b, s] of [
    [0.3, 0.42, 1],
    [0.52, 1.31, 1],
    [1.41, 3.37, 2],
    [3.47, 5.35, 2],
    [5.45, L - 0.3, 1],
  ]) {
    // prettier-ignore
    out.clear.face([f.at(a, 0.02, -0.08), f.at(b, 0.02, -0.08), f.at(b, 2.42, -0.08), f.at(a, 2.42, -0.08)], 'plain')
    if (b - a < 0.2) continue
    for (const u of [a, b - 0.06]) f.block(m, u, 0.02, u + 0.06, 2.42, -0.11, -0.04, WHITE)
    if (s > 1) f.block(m, (a + b) / 2 - 0.05, 0.02, (a + b) / 2 + 0.05, 2.42, -0.11, -0.04, WHITE)
    for (const [v, h] of [[0.02, 0.12], [2.35, 0.07]]) f.block(m, a + 0.06, v, b - 0.06, v + h, -0.11, -0.045, WHITE) // prettier-ignore
  }
  out.put(hall(), [0, 0, 0])
  m.face([f.at(0.75, 0.03, -0.12), f.at(L - 0.45, 0.03, -0.12), f.at(L - 0.45, 0.03, -1.25), f.at(0.75, 0.03, -1.25)], { mat: 'paint', tint: '#4a4642' }) // prettier-ignore
  for (const [a, b] of [[1.41, 3.37], [3.47, 5.35]]) f.panel(m, (a + b) / 2 - 0.5, 1.02, (a + b) / 2 + 0.5, 1.07, -0.04, { mat: 'metal', tint: '#a9aaa8' }) // prettier-ignore
  f.panel(m, 0, 2.76, L, ZS + 0.3, -0.5, SHEET)
  const c = f.at(L / 2, 2.93, 0.05)
  out.signs.push({
    text: 'Kaufhaus',
    at: c,
    bearing: (Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI,
    w: 2.6,
    h: 0.56,
    kind: 'letters',
    fg: '#2d4a5c',
  })
}
