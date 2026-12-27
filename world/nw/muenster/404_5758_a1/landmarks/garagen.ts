// The garages between the rows of flats: piers of dark clinker, white doors with upright ribs, and one flat roof that stands forward over the
// doors behind a broad pale edge and falls 40 cm to the back. Beside two of them the refuse containers of the houses.
// Heights from the surface model, fronts from street pictures of November 2022, roofs and containers from the aerial picture.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, random, tube } from '../../../../../kit/shapes.ts'
import { DARK, far, inset, quad, side } from './bauteile.ts'

type Coat = Exclude<Paint, string>
type Row = {
  /** The front from left to right, seen from the yard, and how deep the row is. */ a: V2
  b: V2
  deep: number
  /** Ground above sea level. */ z: number
  doors: number
  roof: string
  /** A store room of this width at the left end, in pale plaster. */ store?: number
}
const CLINKER: Coat = { mat: 'brick', tint: '#5c443a' },
  PLASTER: Coat = { mat: 'plaster', tint: '#a3968e', uv: 1.4 },
  DOOR: Paint = { mat: 'paint', tint: '#cfd1cf' },
  RIB: Paint = { mat: 'paint', tint: '#989c9d' },
  EDGE: Paint = { mat: 'paint', tint: '#b6b8b5' },
  [FRONT, BACK, THICK, OVER] = [2.66, 2.24, 0.2, 0.45]
const ROWS: Row[] = [
  { a: [52.54, 34.43], b: [70.36, 32.89], deep: 6.12, z: 62.5, doors: 5, roof: '#4d544d', store: 2.95 },
  { a: [17.71, 36.37], b: [32.73, 35.75], deep: 6.24, z: 62.72, doors: 5, roof: '#383c3c' },
  { a: [65.13, 84.16], b: [49.16, 83.39], deep: 6.1, z: 62.44, doors: 5, roof: '#474e46' },
  { a: [59.59, 19.26], b: [50.23, 20.48], deep: 5.55, z: 62.55, doors: 3, roof: '#3a3d3d' },
]
function row(out: Part, o: Row, at: (x: number, y: number) => V2, base: number, fine: boolean) {
  const m = out.m,
    [a, b] = [at(...o.a), at(...o.b)],
    L = far(a, b),
    f = side(a, b, o.z - base),
    [nx, ny] = f.n,
    [c, d]: V2[] = [
      [b[0] - nx * o.deep, b[1] - ny * o.deep],
      [a[0] - nx * o.deep, a[1] - ny * o.deep],
    ],
    /** Underside of the roof, `q` metres behind the front. */
    under = (q: number) => FRONT - ((FRONT - BACK) * (q + OVER)) / (o.deep + OVER + 0.12) - THICK,
    s = o.store ?? 0,
    left = s ? PLASTER : CLINKER
  // ---- side and back walls
  for (const [p, q, h0, h1, coat] of [
    [d, a, under(o.deep), under(0), left],
    [b, c, under(0), under(o.deep), CLINKER],
    [c, d, under(o.deep), under(o.deep), CLINKER],
  ] as [V2, V2, number, number, Coat][]) {
    const w = side(p, q, o.z - base),
      l = far(p, q)
    m.face([w.at(0, -0.4), w.at(l, -0.4), w.at(l, h1), w.at(0, h0)], coat)
    if (fine) out.stain('ledge', w, 0.05, Math.min(h0, h1) - 0.9, l - 0.05, Math.min(h0, h1), 0.5)
    if (fine) out.stain('damp', w, 0.05, -0.05, l - 0.05, 0.7, 0.6)
  }
  // ---- the store room: plaster, a grey shutter
  if (s) {
    const hole = quad(f, 0.75, 0.05, 1.95, 2.05)
    m.face([f.at(0, -0.4), f.at(s, -0.4), f.at(s, under(0)), f.at(0, under(0))], PLASTER, fine ? [hole] : [])
    m.face(quad(f, 0.75, 0.05, 1.95, 2.05, fine ? -0.12 : 0.01), { mat: 'paint', tint: '#7d868b' })
    if (fine) {
      for (const [u0, v0, u1, v1] of [
        [0.75, 0.05, 0.75, 2.05],
        [1.95, 2.05, 1.95, 0.05],
        [0.75, 2.05, 1.95, 2.05],
      ])
        m.face([f.at(u0, v0, 0), f.at(u0, v0, -0.12), f.at(u1, v1, -0.12), f.at(u1, v1, 0)], PLASTER)
      for (let k = 1; k < 13; k++)
        m.face(quad(f, 0.75, 0.05 + k * 0.155, 1.95, 0.063 + k * 0.155, -0.117), { mat: 'paint', tint: '#5d656a' })
    }
  }
  // ---- doors between their piers, 35 cm back
  const n = o.doors,
    bay = (L - s - 0.3) / n,
    IN = 0.35,
    TOP = 2.1
  m.face([f.at(s, TOP, 0), f.at(L, TOP, 0), f.at(L, under(0), 0), f.at(s, under(0), 0)], CLINKER)
  for (let i = 0; i <= n; i++) {
    const u0 = i ? s + 0.15 + i * bay - 0.17 : s,
      u1 = i < n ? s + 0.15 + i * bay + 0.17 : L
    if (fine) f.block(m, u0, -0.4, u1, TOP, -IN, 0, CLINKER)
    else m.face(quad(f, u0, -0.4, u1, TOP), CLINKER)
    if (i === n) break
    const [g0, g1] = [u1, s + 0.15 + (i + 1) * bay - 0.17]
    m.face(quad(f, g0, -0.2, g1, TOP, fine ? -IN + 0.03 : 0), DOOR)
    if (!fine) continue
    m.face([f.at(g0, TOP, -IN), f.at(g1, TOP, -IN), f.at(g1, TOP, 0), f.at(g0, TOP, 0)], CLINKER)
    for (let k = 1, ribs = 15; k < ribs; k++) {
      const u = g0 + 0.07 + ((g1 - g0 - 0.14) * k) / ribs
      m.face(quad(f, u - 0.011, 0.06, u + 0.011, TOP - 0.07, -IN + 0.037), RIB)
    }
    for (const [x0, y0, x1, y1] of [
      [g0, -0.1, g0 + 0.05, TOP],
      [g1 - 0.05, -0.1, g1, TOP],
      [g0, TOP - 0.05, g1, TOP],
    ])
      f.block(m, x0, y0, x1, y1, -IN, -IN + 0.055, DOOR)
    f.block(m, (g0 + g1) / 2 - 0.05, 0.92, (g0 + g1) / 2 + 0.05, 0.97, -IN, -IN + 0.075, DARK)
  }
  // ---- the roof, open to the gutter at the back, with a raised pale edge on the other three sides
  const upper = [
    f.at(-0.12, FRONT, OVER),
    f.at(L + 0.12, FRONT, OVER),
    f.at(L + 0.12, BACK, -o.deep - 0.12),
    f.at(-0.12, BACK, -o.deep - 0.12),
  ]
  m.face(upper, { mat: 'roof-flat', tint: o.roof })
  m.face(
    [...upper].reverse().map(([x, y, z]) => [x, y, z - THICK] as V3),
    { mat: 'wood', tint: '#4b423b' },
  )
  for (let i = 0; i < 4; i++) {
    const [p, q] = [upper[i], upper[(i + 1) % 4]]
    m.face([[p[0], p[1], p[2] - THICK], [q[0], q[1], q[2] - THICK], q, p], i === 2 ? { mat: 'metal', tint: '#6f7476' } : EDGE) // prettier-ignore
  }
  const rim = (u0: number, d0: number, u1: number, d1: number) => {
    const z = (q: number) => FRONT - ((FRONT - BACK) * (OVER - q)) / (o.deep + OVER + 0.12) + 0.03
    m.face([f.at(u0, z(d1), d1), f.at(u1, z(d1), d1), f.at(u1, z(d0), d0), f.at(u0, z(d0), d0)], EDGE)
  }
  rim(-0.12, OVER - 0.2, L + 0.12, OVER)
  rim(-0.12, -o.deep - 0.12, 0.1, OVER - 0.2)
  rim(L - 0.1, -o.deep - 0.12, L + 0.12, OVER - 0.2)
  // a core that nobody sees keeps the sun from shining through to the doors
  if (fine) prism(m, inset([a, b, c, d], 0.5), o.z - base - 0.4, o.z - base + 1.95, DARK, false)
  prism(out.hit, [a, b, c, d], o.z - base - 0.5, o.z - base + BACK)
}
/** A refuse container on four wheels, 1100 litres: a tub that widens to the top, a lid that hangs over. */
function container(tint: string, lid: string): Part {
  const p = new Part(),
    m = p.m,
    ring = (w: number, d: number, z: number): V3[] => [[-w / 2, -d / 2, z], [w / 2, -d / 2, z], [w / 2, d / 2, z], [-w / 2, d / 2, z]], // prettier-ignore
    [low, up] = [ring(1.12, 0.78, 0.22), ring(1.32, 1.02, 1.18)],
    BODY: Paint = { mat: 'paint', tint },
    LID: Paint = { mat: 'paint', tint: lid }
  for (let i = 0; i < 4; i++) m.face([low[i], low[(i + 1) % 4], up[(i + 1) % 4], up[i]], BODY)
  m.face([...low].reverse(), DARK)
  box(m, [0, 0, 1.14], 1.4, 1.1, 0.07, 0, LID, true)
  // the lid is a flat vault
  const arc = Array.from({ length: 5 }, (_, i): V2 => [-0.55 + i * 0.275, 1.21 + 0.13 * Math.sin((i / 4) * Math.PI)])
  for (let i = 0; i < 4; i++) m.face([[-0.7, arc[i][0], arc[i][1]], [0.7, arc[i][0], arc[i][1]], [0.7, arc[i + 1][0], arc[i + 1][1]], [-0.7, arc[i + 1][0], arc[i + 1][1]]], LID) // prettier-ignore
  for (const s of [-1, 1]) {
    const end = arc.map(([y, z]): V3 => [s * 0.7, y, z])
    m.face(s > 0 ? end : end.reverse(), LID)
  }
  for (const [x, y] of [[-0.45, -0.28], [0.45, -0.28], [-0.45, 0.28], [0.45, 0.28]]) tube(m, [[x - 0.03, y, 0.1], [x + 0.03, y, 0.1]], 0.1, 8, DARK, true) // prettier-ignore
  tube(m, [[-0.42, -0.53, 0.98], [0.42, -0.53, 0.98]], 0.016, 5, DARK, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 1.36, 1.06, 1.3)
  return p
}
/** The open shelter behind the northern row of flats: steel posts, boards at the back, and a light sheet that falls to the north, where the leaves stay on it.
 *  Outline from the aerial picture, heights from the surface model; what it is used for no picture shows. */
function shelter(out: Part, at: (x: number, y: number) => V2, z: number, fine: boolean) {
  const m = out.m,
    [p, q] = [at(56.7, 92.8), at(66.3, 94.4)],
    f = side(p, q, z),
    L = far(p, q),
    [HIGH, LOW, D, T] = [2.5, 1.62, 3.3, 0.05],
    /** Underside of the sheet, `d` behind its front edge. */ under = (d: number) => HIGH - T - ((HIGH - LOW) * d) / D,
    sheet = [f.at(-0.1, HIGH, 0.1), f.at(L + 0.1, HIGH, 0.1), f.at(L + 0.1, LOW, -D - 0.1), f.at(-0.1, LOW, -D - 0.1)],
    TIN: Coat = { mat: 'metal', tint: '#a9b3b5' },
    POST: Paint = { mat: 'paint', tint: '#4b5152' }
  m.face(sheet, TIN)
  m.face([...sheet].reverse().map(([x, y, h]): V3 => [x, y, h - T]), { mat: 'metal', tint: '#7d8587' }) // prettier-ignore
  for (let i = 0; i < 4; i++) {
    const [a, b] = [sheet[i], sheet[(i + 1) % 4]]
    m.face([[a[0], a[1], a[2] - T], [b[0], b[1], b[2] - T], b, a], TIN) // prettier-ignore
  }
  out.hit.face(sheet)
  // nobody stands upright under the low end
  f.block(out.hit, 0, -0.4, L, LOW - 0.1, -D, -D + 0.8)
  for (let i = 0; i < 5; i++) {
    const u = 0.08 + ((L - 0.16) * i) / 4
    f.block(out.hit, u - 0.05, -0.4, u + 0.05, under(0.15), -0.2, -0.1)
    if (fine) f.block(m, u - 0.035, -0.4, u + 0.035, under(0.15), -0.185, -0.115, POST)
    if (fine) f.block(m, u - 0.035, -0.4, u + 0.035, under(D - 0.1), -D + 0.06, -D + 0.13, POST)
  }
  f.block(m, 0, 0.1, L, LOW - 0.16, -D + 0.02, -D + 0.055, { mat: 'wood', tint: '#5d5245' })
  m.face(quad(side(q, p, z), 0, 0.1, L, LOW - 0.16, D - 0.02), { mat: 'wood', tint: '#5d5245' })
  if (!fine) return
  f.block(m, 0, under(0.15) - 0.12, L, under(0.15), -0.175, -0.125, POST)
  for (let i = 1; i < 9; i++) f.block(m, 0, 0.1 + i * 0.152, L, 0.112 + i * 0.152, -D + 0.05, -D + 0.058, DARK)
  // folds of the sheet, and last year's leaves on its lower third
  for (let i = 1; i < 32; i++) {
    const u = (L * i) / 32
    m.face([f.at(u - 0.02, HIGH + 0.012, 0.1), f.at(u + 0.02, HIGH + 0.012, 0.1), f.at(u + 0.02, LOW + 0.012, -D - 0.1), f.at(u - 0.02, LOW + 0.012, -D - 0.1)], { mat: 'metal', tint: '#929c9e' }) // prettier-ignore
  }
  const r = random('leaves'),
    n = 16,
    d = Array.from({ length: n + 1 }, () => r.range(2.05, 2.75)),
    on = (i: number, t: number) => f.at((L * i) / n, under(t) + T + 0.018, -t)
  for (let i = 0; i < n; i++) m.face([on(i, D + 0.08), on(i, d[i]), on(i + 1, d[i + 1]), on(i + 1, D + 0.08)], { mat: 'soil', tint: '#6b4a38', k: r.range(0.85, 1.15) }) // prettier-ignore
}
/** All rows, seen from the origin `at` maps to, `base` metres above sea level. */
export function garages(
  out: Part,
  at: (x: number, y: number) => V2,
  on: (x: number, y: number, up?: number) => V3,
  base: number,
  fine: boolean,
) {
  for (const o of ROWS) row(out, o, at, base, fine)
  shelter(out, at, on(61.5, 95)[2], fine)
  if (!fine) return
  const [yellow, blue, black] = [container('#b58f2c', '#c79d2a'), container('#2f3235', '#2b5c93'), container('#34373a', '#3b3f42')],
    r = random('containers')
  for (const [part, x, y, turn] of [
    [yellow, 50.75, 39.85, 1.49], [yellow, 50.65, 38.35, 1.5], [blue, 52.25, 39.7, -1.6], [blue, 52.15, 38.2, -1.64], [black, 51.95, 36.75, -1.65], [black, 50.7, 36.9, 1.5],
    [yellow, 15.95, 41.5, 0.05], [blue, 16.55, 39.9, 0.02], [black, 17.05, 41.55, 1.52],
  ] as [Part, number, number, number][]) out.put(part, on(x, y, 0.05), turn + (r() - 0.5) * 0.08) // prettier-ignore
}
