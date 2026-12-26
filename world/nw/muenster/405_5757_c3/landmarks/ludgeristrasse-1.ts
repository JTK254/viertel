// The department store at the corner of Ludgeristraße and Klemensstraße (Ludgeristraße 1): three storeys of brick with
// hundreds of narrow slits between white bands, a glass storey behind sloping steel fins, and a stepped glass corner over the doors.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { box, Face, lathe } from '../../../../../kit/shapes.ts'
import { BRICK, CONCRETE, corner, HEAD, MAROON, P, Q, WHITE, X0 } from './ludgeristrasse-1-ecke.ts'
import { display } from './lud-auslage.ts'
import { SITE } from './ludgeristrasse-1-plan.ts'
import { site } from './markt-parts.ts'

/** Edges of the white bands, from the canopy up: brick lies between them. */
const BANDS: V2[] = [[7.85, 8.25], [11.6, 12.06], [15.5, 15.87]], // prettier-ignore
  FOOT = 4.45,
  LEDGE = 16.12,
  /** The fins bend at KNEE and lean back to the edge of the flat roof. */ KNEE = 17.75,
  ROOF = 20.02,
  BACK = 1.95,
  /** Axes of the fins, and of the piers with their lamps on the ground floor. */ FIN = 1.25,
  BAY = 5
const SLIT: Paint = { mat: 'plain', tint: '#2c2624', k: 0.45 },
  JOINT: Paint = { mat: 'brick', tint: '#5a3a33', uv: 1.33 },
  DARK: Paint = { mat: 'paint', tint: '#34322f' },
  STEEL: Paint = { mat: 'paint', tint: '#8b867d' },
  BLIND: Paint = { mat: 'paint', tint: '#b7b6ae' },
  METAL: Paint = { mat: 'metal', tint: '#7d8784' },
  RENDER: Paint = { mat: 'plaster', tint: '#b4b8b8' },
  GLOBE: Paint = { mat: 'glow', tint: '#f3dfae', k: 0.75 }
/** One of the two fronts: `s` runs from the corner outwards. */
type Side = { f: Face; u: (s: number) => number; flip: boolean; len: number; cells: number[] }
const NORTH = 39.53,
  WEST: Side = { f: new Face([X0, 0, 0], [0, -1, 0]), u: s => s, flip: false, len: 27.23 - X0, cells: P },
  KLEMENS: Side = { f: new Face([X0, NORTH, 0], [-1, 0, 0]), u: s => NORTH - s, flip: true, len: NORTH, cells: Q }
const span = (o: Side, a: number, b: number): V2 => (o.flip ? [o.u(b), o.u(a)] : [o.u(a), o.u(b)]),
  plate = (m: Mesh, o: Side, a: number, v0: number, b: number, v1: number, d: number, p: Paint) => {
    const [u0, u1] = span(o, a, b)
    o.f.panel(m, u0, v0, u1, v1, d, p)
  },
  block = (m: Mesh, o: Side, a: number, v0: number, b: number, v1: number, d0: number, d1: number, p: Paint) => {
    const [u0, u1] = span(o, a, b)
    o.f.block(m, u0, v0, u1, v1, d0, d1, p)
  },
  shape = (m: Mesh, o: Side, l: V2[], d: number, p: Paint) => {
    const q = l.map(([s, v]) => o.f.at(o.u(s), v, d))
    m.face(o.flip ? q.reverse() : q, p)
  }
const EDGE = 0.2 // width of the white frame round the glass

function brick(m: Mesh, o: Side, fine: boolean) {
  const c = o.cells,
    [s1, s2, s3, s4] = [c[1], c[2], c[3], c[4]].map(s => s + EDGE),
    [A, B, C] = BANDS
  shape(m, o, [[c[4], FOOT], [o.len, FOOT], [o.len, A[0]], [c[4], A[0]]], 0, BRICK) // prettier-ignore
  shape(m, o, [[s3, A[1]], [o.len, A[1]], [o.len, B[0]], [s1, B[0]], [s1, HEAD[1] + EDGE], [s2, HEAD[1] + EDGE], [s2, HEAD[2] + EDGE], [s3, HEAD[2] + EDGE]], 0, BRICK) // prettier-ignore
  shape(
    m,
    o,
    [
      [0, B[1]],
      [o.len, B[1]],
      [o.len, C[0]],
      [0, C[0]],
    ],
    0,
    BRICK,
  )
  // bands of white concrete; the lowest one over the glass is the frame itself
  const band = (a: number, v: V2, d = 0.07) =>
    fine ? block(m, o, a, v[0], o.len, v[1], -0.03, d, WHITE) : plate(m, o, a, v[0], o.len, v[1], d, WHITE)
  band(c[3], A)
  band(-0.07, B)
  band(-0.07, C)
  if (!fine) return
  // the frame climbs over the glass in three steps
  const step = (a: number, v0: number, b: number, v1: number) => block(m, o, a, v0, b, v1, -0.24, 0.07, WHITE)
  step(c[3], HEAD[3], c[4] + EDGE, A[1])
  step(c[3], A[1], s3, HEAD[2] + EDGE)
  step(c[2], HEAD[2], c[3], HEAD[2] + EDGE)
  step(c[2], HEAD[2] + EDGE, s2, HEAD[1] + EDGE)
  step(c[1], HEAD[1], c[2], HEAD[1] + EDGE)
  step(c[1], HEAD[1] + EDGE, s1, B[0])
  step(c[4], FOOT - 1.1, c[4] + 0.12, HEAD[3])
  // slits: one stone wide, eight courses high, every second column half a turn higher
  const rows: [number, number, (s: number, v: number) => boolean][] = [
    [FOOT, A[0], s => s > c[4] + 0.35],
    [A[1], B[0], (s, v) => s > (v < HEAD[2] + EDGE + 0.1 ? s3 : v < HEAD[1] + EDGE + 0.1 ? s2 : s1) + 0.2],
    [B[1], C[0], s => s > 0.25],
  ]
  for (const [lo, hi, free] of rows)
    for (let i = 0; 0.31 * i + 0.3 < Math.min(o.len - 0.2, REACH); i++) {
      const s = 0.31 * i + 0.3,
        g = (s - BAY / 2 + BAY * 10) % BAY
      if (g < 0.24 || g > BAY - 0.24) continue
      for (let k = 0; k < 4; k++) {
        const v0 = lo + 0.06 + k + (i % 2) * 0.5,
          v1 = Math.min(v0 + 0.49, hi)
        if (v1 - v0 > 0.2 && free(s, v0)) plate(m, o, s - 0.067, v0, s + 0.067, v1, 0.012, SLIT)
      }
    }
  // dark joints between the fields of brick
  for (let s = BAY * 1.5; s < o.len - 1; s += BAY)
    for (const [lo, hi] of rows) if (s > 10 || lo > B[0] || lo === FOOT) plate(m, o, s - 0.08, lo, s + 0.08, hi, 0.01, JOINT)
}
/** How far from the corner the slits go: further east nobody in this block sees Klemensstraße. */
const REACH = 28

/** The glass storey: railing, windows, fins that lean back, and the edge of the roof. */
function crown(m: Mesh, out: Part, o: Side, fine: boolean) {
  const top = ROOF - 0.2,
    lean = (top - KNEE) / (BACK - 0.06),
    end = o.len
  block(m, o, -0.1, BANDS[2][1], end, LEDGE, -0.9, 0.12, { mat: 'concrete', tint: '#c3b395' })
  const look: WindowLook = {
    w: 1.25,
    h: 2,
    sill: 0,
    sashes: 4,
    transom: 0,
    bars: [1, 1],
    frame: '#d9d8d3',
    fw: 0.07,
    deep: 0,
    arch: 0,
    room: 'office',
  }
  for (let s = 0.42; s < end - 1; s += BAY) {
    const [u0, u1] = span(o, s, Math.min(s + BAY, end))
    out.panes.add(o.f, u0, LEDGE, u1, KNEE - 0.12, -0.42, look, 0.13 * s)
  }
  const slope = (s: number, y: number, drop: number): V3 => o.f.at(o.u(s), KNEE - drop + (y - 0.06) * lean, -y),
    skin = [slope(0.42, 0.42, 0.32), slope(end, 0.42, 0.32), slope(end, BACK, 0.32), slope(BACK, BACK, 0.32)]
  m.face(o.flip ? skin.reverse() : skin, BLIND)
  const [a, b] = span(o, BACK - 0.05, end)
  o.f.block(m, a, ROOF - 0.32, b, ROOF + 0.1, -BACK - 0.1, -BACK + 0.08, WHITE)
  if (!fine) return
  for (let k = 1; k < 7; k++) plate(m, o, 0.05, LEDGE + 0.02 + 0.16 * k, end, LEDGE + 0.045 + 0.16 * k, -0.12, DARK)
  for (let s = FIN; s < end; s += FIN) {
    // a bent plate: two cheeks, and the narrow side one sees from below
    const reach = Math.min(BACK, s),
      line: V2[] = [[0.05, LEDGE], [0.36, LEDGE], [0.36, KNEE - 0.17], [reach, KNEE - 0.42 + (reach - 0.06) * lean], [reach, KNEE + (reach - 0.06) * lean], [0.05, KNEE]] // prettier-ignore
    for (const w of [-0.05, 0.05]) {
      const l = line.map(([y, z]) => o.f.at(o.u(s) + w, z, -y))
      m.face(w > 0 ? l : l.reverse(), STEEL)
    }
    const front = (i: number, j: number) => {
      const [p, q] = [line[i], line[j]]
      m.face(
        [
          o.f.at(o.u(s) - 0.05, p[1], -p[0]),
          o.f.at(o.u(s) + 0.05, p[1], -p[0]),
          o.f.at(o.u(s) + 0.05, q[1], -q[0]),
          o.f.at(o.u(s) - 0.05, q[1], -q[0]),
        ],
        STEEL,
      )
    }
    front(0, 5)
    front(5, 4)
  }
}

/** Ground floor: piers of brick with round lamps, shop windows in their shade, and the canopy before them. */
const BALL: V2[] = [[0.001, 0], [0.09, 0.024], [0.156, 0.09], [0.18, 0.18], [0.156, 0.27], [0.09, 0.336], [0.001, 0.36]] // prettier-ignore
function shops(m: Mesh, out: Part, o: Side, from: number, fine: boolean) {
  const end = o.len,
    c = o.cells[4],
    deep = -0.75
  block(m, o, c, 4.0, end, FOOT, -0.05, 0.08, CONCRETE)
  plate(m, o, c, 3.8, end, 4.0, -0.04, DARK)
  if (from > c) block(m, o, c, 3.18, from, 3.85, -0.05, 0.05, CONCRETE)
  block(m, o, from, 3.18, end + 0.4, 3.8, -0.05, 1.35, WHITE)
  const [a, b] = span(o, c, end)
  m.face([o.f.at(a, 3.2, deep), o.f.at(b, 3.2, deep), o.f.at(b, 3.2, 0), o.f.at(a, 3.2, 0)], DARK)
  // hidden skins over that soffit: without them the sun shines on the first hand's breadth of the piers below it
  if (fine) for (const z of [3.38, 3.6]) m.face([o.f.at(a, z, deep), o.f.at(b, z, deep), o.f.at(b, z, -0.08), o.f.at(a, z, -0.08)], DARK)
  plate(m, o, c, -0.3, end, 0.3, deep, DARK)
  plate(m, o, c, 3.0, end, 3.25, deep, DARK)
  // sheets that keep the sun from shining through; behind the two windows with real rooms they lie further back
  const lit = BAY * 1.5,
    [far0, far1] = fine ? [lit, lit + 2 * BAY] : [c, c]
  if (fine) plate(m, o, c, -0.3, lit, 3.3, deep - 0.4, DARK)
  if (fine) plate(m, o, lit, -0.3, far1, 3.3, deep - 1.45, DARK)
  if (fine) plate(m, o, lit, 3.06, far1, 3.6, deep - 0.4, DARK)
  plate(m, o, far1, -0.3, end, 3.3, deep - 0.4, DARK)
  const look: WindowLook = {
    w: 4,
    h: 2.7,
    sill: 0.3,
    sashes: 3,
    transom: 0,
    bars: [1, 1],
    frame: '#3a3633',
    fw: 0.05,
    deep: 0,
    arch: 0,
    room: 'shop',
  }
  for (let s = BAY * 1.5; s < end + 1; s += BAY) {
    const r = Math.min(s + 0.45, end)
    if (fine) block(m, o, s - 0.45, -0.3, r, 3.2, deep, s === lit ? 0 : -0.12, BRICK)
    else plate(m, o, s - 0.45, -0.3, r, 3.2, -0.12, BRICK)
    if (r < end) {
      const [u0, u1] = span(o, r, Math.min(s + BAY - 0.45, end))
      if (s < far1 && s >= far0)
        out.on(o.f, display(u1 - u0, 2.7, s === lit ? 'clothes' : 'bags', `${o.len.toFixed(1)} ${s}`, 3), u0, 0.3, deep + 0.05)
      else out.panes.add(o.f, u0, 0.3, u1, 3.0, deep + 0.03, look, 0.17 * s)
    }
    if (fine && s < 26) lathe(m, o.f.at(o.u(s), 2.42, 0.06), s < 18 ? BALL : [[0.001, 0], [0.13, 0.05], [0.18, 0.18], [0.13, 0.31], [0.001, 0.36]], s < 18 ? 10 : 7, GLOBE) // prettier-ignore
  }
  // the pier at the corner reaches to the first window
  block(m, o, c, -0.3, BAY * 1.5 - 0.45, 3.2, deep, 0, BRICK)
}

/** The pale house front that belongs to the store and stands two metres before it, over an open passage. */
function south(m: Mesh, out: Part) {
  const f = new Face([27.24, -2.1, 0], [0, -1, 0]),
    side = new Face([27.24, 0, 0], [-1, 0, 0])
  f.panel(m, 0, 3.4, 5.79, 22.28, 0, RENDER)
  side.panel(m, 0, -0.3, 2.1, 22.28, 0, RENDER)
  for (const [a, b] of [[0, 0.5], [5.29, 5.79]]) f.block(m, a, -0.3, b, 3.4, -0.5, 0, CONCRETE) // prettier-ignore
  f.panel(m, 0, -0.3, 5.79, 3.5, -1.9, DARK)
  out.panes.add(
    f,
    0.6,
    0.2,
    5.2,
    3.0,
    -1.86,
    { w: 1, h: 1, sill: 0, sashes: 3, transom: 0, bars: [1, 1], frame: '#3a3633', fw: 0.05, deep: 0, arch: 0, room: 'shop' },
    0.4,
  )
  m.face([f.at(0, 3.4, -2.1), f.at(5.79, 3.4, -2.1), f.at(5.79, 3.4, 0), f.at(0, 3.4, 0)], DARK)
  m.face(
    [
      [27.23, -2.1, 22.28],
      [33.03, -2.1, 22.28],
      [32.9, 0, 22.28],
      [27.23, 0, 22.28],
    ],
    METAL,
  )
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  for (const o of [WEST, KLEMENS]) {
    brick(m, o, fine)
    crown(m, out, o, fine)
    shops(m, out, o, o === WEST ? 9 : 7.05, fine)
  }
  corner(out, fine)
  south(m, out)
  // flat roof, the rear wall over the low neighbour, and the paving under the glass
  const z = ROOF
  m.face(
    [
      [X0 + BACK, BACK, z],
      [27.23, BACK, z],
      [27.24, 19.78, z],
      [29.74, 19.78, z],
      [29.62, 39.79, z],
      [X0 + BACK, NORTH, z],
    ],
    METAL,
  )
  new Face([29.74, 19.78, 0], [1, 0, 0]).panel(m, 0, 16, 20, z, 0, BRICK)
  new Face([27.23, 19.78, 0], [0, -1, 0]).panel(m, 0, 16, 2.51, z, 0, BRICK)
  new Face([27.2, 2.2, 0], [-1, 0, 0]).panel(m, 0, 16, 2.2, z, 0, RENDER)
  m.face(
    [
      [X0 + 5.2, 0, 0.03],
      [X0 + P[4], 0, 0.03],
      [X0 + P[4], Q[1], 0.03],
      [X0 + 5.2, 2.6, 0.03],
    ],
    { mat: 'plain', tint: '#8d8a84' },
  )
  if (fine) {
    corner3(m)
    // skylights, placed from the aerial picture
    for (const [x, y] of [[4.8, 14.8], [8.8, 15], [8.7, 22.5], [18.1, 15.1], [18.2, 20], [18, 25.1], [9, 27.4], [5.1, 27.5]]) box(m, [x, y, z], 1.5, 1.5, 0.45, 0, WHITE) // prettier-ignore
  }
  // what one bumps into
  for (const o of [WEST, KLEMENS]) {
    plate(out.hit, o, o.cells[4], 0, o.len, 16, 0, BRICK)
    const [a, b] = [new Face([X0 + P[4], Q[1], 0], [-1, 0, 0]), new Face([X0, Q[4], 0], [0, -1, 0])]
    a.panel(out.hit, 0, 0, Q[1], 4, 0, BRICK)
    b.panel(out.hit, 0, 0, P[1], 4, 0, BRICK)
  }
  out.hit.face(
    [
      [X0 + P[1], Q[4], 0],
      [X0 + P[4], Q[1], 0],
      [X0 + P[4], Q[1], 4],
      [X0 + P[1], Q[4], 4],
    ],
    BRICK,
  )
  return out
}
/** Post and hip at the corner of the glass storey. */
function corner3(m: Mesh) {
  const top = ROOF - 0.2,
    w = 0.09,
    a: V3[] = [[X0, w, KNEE], [X0 + BACK, BACK + w, top], [X0 + BACK, BACK - w, top], [X0 + w, 0, KNEE]] // prettier-ignore
  m.face([a[0], a[3], a[2], a[1]], STEEL)
  WEST.f.block(m, 0, LEDGE, 0.12, KNEE, -0.12, 0, STEEL)
  KLEMENS.f.panel(m, NORTH - 0.45, LEDGE, NORTH, KNEE, -0.42, MAROON)
}

export default landmark({
  title: 'Department store with the glass corner, Ludgeristraße 1',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Muenster_Ludgeristra%C3%9Fe_2011.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Galeria_Kaufhof_--_2017_--_9772.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
