// Rothenburg 14 to 16, a commercial building of the years between the wars: a front of dark clinker piers with white
// strips, tall white windows, white panels and iron railings, a white bay with six narrow windows over the entrance and
// three white dormers. The survey has only a slice of the wing in the yard, cut off at a slant. Outline from the official
// cadastre, roof from the aerial picture and the surface model, the front from the photo below.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { nameFor } from '../../../../../kit/names.ts'
import { box, prism, random, sweep, tube, type Face } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, WindowLook } from '../../../../../kit/types.ts'
import { level, raise, settle, sheet, up, type Place } from './rothenburg-plan.ts'

const CLINKER = '#5b4740',
  BRICK: Paint = { mat: 'brick', tint: CLINKER },
  WHITE: Paint = { mat: 'plaster', tint: '#ebe7dd' },
  SHADE: Paint = { mat: 'plaster', tint: '#d3cdc0' },
  STONE: Paint = { mat: 'dressed', tint: '#a5937d' },
  LEAD: Paint = { mat: 'metal', tint: '#45474a' },
  ZINC: Paint = { mat: 'metal', tint: '#83878a' },
  IRON: Paint = { mat: 'paint', tint: '#24272a' }

// the front runs from the corner of No 13 to the lane, seen from the street from left to right
const E: V2 = [49.8, 48.67],
  W: V2 = [29.97, 45.86],
  SW: V2 = [30.45, 24.43],
  SE: V2 = [41.34, 24.44],
  IN: V2 = [41.2, 36.1],
  ES: V2 = [50.2, 36.49],
  STREET = 58.76,
  BASE = 58.3,
  EAVE = 75.14,
  RIDGE = 81.2,
  R1: V3 = [45.7, 42.775, RIDGE],
  R2: V3 = [36, 41.4, RIDGE],
  R3: V3 = [36.35, 28.3, RIDGE],
  AT: [number, number] = [40, 40]

const place: Place = {
  ground: (_, y) => 58.76 + Math.max(0, 47 - y) * 0.016,
  near: [
    { top: 79.09, ring: [[49.8, 48.67], [50.2, 36.49], [57.84, 36.69], [57.95, 49.06]] }, // No 13
    { top: 66, ring: [[30.45, 24.43], [30.25, 9.82], [36.62, 9.95], [36.3, 24.3]] },
  ], // prettier-ignore
  streets: [{ name: 'Rothenburg', line: [[0, 51.5], [61, 54], [100, 53]] }, { name: 'Lütke Gasse', line: [[28, 48], [28.3, 10]] }], // prettier-ignore
}

// ---- the front, in metres from its left end and above the street
const L = Math.hypot(W[0] - E[0], W[1] - E[1]),
  MID = L / 2,
  TOP = EAVE - STREET,
  SOFFIT = TOP - 0.42,
  STOREY = 3.7,
  TALL = 2.42,
  BAND = 4.95, // top of the shop front
  BAY = 2.62, // half the width of the white bay
  OUT = 0.6, // and how far it stands out
  BACK = -0.3, // windows and panels lie this far behind the piers
  AXES = [1.5, 3.46, 5.42],
  axes = [...AXES, ...AXES.map(u => L - u).reverse()],
  sill = (k: number) => SOFFIT - TALL - STOREY * (2 - k)
const TALL_WIN: WindowLook = { w: 1.06, h: TALL, sill: 0, sashes: 2, transom: 0.64, bars: [2, 2], frame: '#ece9e1', fw: 0.055, deep: 0.3, arch: 0, room: 'office' }, // prettier-ignore
  SLIM_WIN: WindowLook = { ...TALL_WIN, w: 0.58, sashes: 1, bars: [1, 1], transom: 0.7 },
  SHOP: WindowLook = { w: 2, h: 3, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#e6e2d8', fw: 0.07, deep: 0.3, arch: 0, room: 'shop' } // prettier-ignore

/** White box at the foot of a window with an iron railing over it; its middle is the origin. */
function flowerBox(w: number, rail: 'full' | 'bar'): Part {
  const p = new Part(),
    m = p.m
  box(m, [0, -0.02, -0.23], w, 0.36, 0.21, 0, WHITE, true)
  for (const s of [-1, 1]) box(m, [s * w * 0.33, -0.022, -0.235], 0.035, 0.375, 0.22, 0, IRON, true)
  const y = -0.12
  if (rail === 'bar') {
    box(m, [0, y, 0.2], w - 0.08, 0.02, 0.025, 0, IRON, true)
    for (const s of [-1, 1]) box(m, [(s * (w - 0.1)) / 2, y, -0.03], 0.02, 0.02, 0.25, 0, IRON)
    return p
  }
  for (const z of [0.05, 0.62]) box(m, [0, y, z], w - 0.06, 0.022, 0.03, 0, IRON, true)
  for (let i = 0; i < 4; i++) box(m, [(w - 0.09) * (i / 3 - 0.5), y, -0.03], 0.018, 0.018, 0.68, 0, IRON)
  // rings between the bars
  const ring = (x: number, z: number, r: number) =>
    tube(
      m,
      Array.from({ length: 9 }, (_, i): V3 => [x + Math.cos((i / 4) * Math.PI) * r, y, z + Math.sin((i / 4) * Math.PI) * r]),
      0.012,
      3,
      IRON,
    )
  for (let i = 0; i < 3; i++) {
    const x = (w - 0.09) * ((i + 0.5) / 3 - 0.5)
    ring(x, 0.45, 0.13)
    ring(x, 0.2, 0.1)
  }
  return p
}
/** Flat field with a second and a third square drawn into it. */
function field(m: Mesh, f: Face, c: number, v0: number, v1: number, w: number, d: number) {
  f.block(m, c - w / 2, v0, c + w / 2, v1, BACK, d, WHITE)
  const h = v1 - v0,
    k = (v0 + v1) / 2
  ;[0.34, 0.31, 0.2, 0.17, 0.08].forEach((s, i) => f.panel(m, c - w * s, k - h * s, c + w * s, k + h * s, d + 0.004 * (i + 1), i % 2 ? WHITE : SHADE)) // prettier-ignore
}

/** White dormer with a low pediment, standing `back` behind the wall line; `s` is the slope of the roof behind it. */
function dormer(p: Part, f: Face, c: number, w: number, n: number, h: number, s: number, fine: boolean, r: () => number) {
  const m = p.m,
    back = -0.08, // the front stands a little before the wall, on the eaves
    a = c - w / 2,
    e = c + w / 2,
    v0 = TOP + 0.1,
    v1 = TOP + h,
    peak = v1 + w * 0.17,
    deep = (v: number) => -(v - TOP - 0.13) / s - 0.1 // where the roof reaches this height
  m.face([f.at(a, v0, -back), f.at(e, v0, -back), f.at(e, v1, -back), f.at(c, peak, -back), f.at(a, v1, -back)], WHITE)
  m.face([f.at(a, v1, deep(v1)), f.at(a, v0, -back), f.at(a, v1, -back)], WHITE)
  m.face([f.at(e, v0, -back), f.at(e, v1, deep(v1)), f.at(e, v1, -back)], WHITE)
  const o = 0.2, // the roof reaches this far over front and sides
    y = v1 - o * 0.34,
    slab = (u: number, sgn: number) => {
      const low = [f.at(u, y, o - back), f.at(u, y, deep(y))],
        high = [f.at(c, peak, o - back), f.at(c, peak, deep(peak))],
        top = (q: V3): V3 => [q[0], q[1], q[2] + 0.13],
        turn = (l: V3[]) => (sgn > 0 ? l : l.reverse())
      m.face(turn([low[0], high[0], high[1], low[1]].map(top).reverse()), ZINC)
      if (!fine) return
      m.face(turn([low[0], high[0], high[1], low[1]]), WHITE)
      m.face(turn([low[0], high[0], top(high[0]), top(low[0])].reverse()), WHITE) // edge of the pediment
      m.face(turn([low[0], low[1], top(low[1]), top(low[0])]), LEAD)
    }
  slab(a - o, -1)
  slab(e + o, 1)
  const step = (w - 0.24) / n
  for (let i = 0; i < n; i++) {
    const u = a + 0.12 + step * i
    p.panes.add(f, u + 0.09, v0 + 0.32, u + step - 0.09, v1 - 0.18, 0.015 - back, { ...TALL_WIN, sashes: 1, transom: 0, bars: [1, 1] }, r(), 3) // prettier-ignore
    if (fine) f.block(m, u - 0.07, v0, u + 0.07, v1 - 0.1, -back, 0.1 - back, WHITE)
  }
  if (!fine) return
  f.block(m, e - 0.19, v0, e - 0.05, v1 - 0.1, -back, 0.1 - back, WHITE)
  f.block(m, a, v1 - 0.12, e, v1, -back, 0.14 - back, WHITE)
}

function front(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    r = random('rothenburg-14'),
    { f } = sheet(E, W, STREET),
    [b0, b1] = [MID - BAY, MID + BAY],
    low = BASE - STREET,
    slope = (RIDGE - EAVE) / 5.45,
    pane = (c: number, w: number, k: number, d: number, look: WindowLook, g = f) =>
      p.panes.add(g, c - w / 2, sill(k), c + w / 2, sill(k) + TALL, d, look, r(), k + 1)

  // ---- upper floors: piers of clinker with a white strip, everything between them set back
  f.panel(m, 0, BAND - 0.1, L, TOP, BACK, WHITE)
  f.block(m, 0, SOFFIT + 0.02, L, TOP, BACK, 0.02, WHITE)
  const gaps = [...axes.map((u): V2 => [u - 0.53, u + 0.53])],
    ends = [0, ...gaps.flat(), L],
    pier = (u0: number, u1: number, strip: number) => {
      f.block(m, u0, BAND - 0.1, u1, TOP, BACK, 0, BRICK)
      if (fine) {
        f.block(m, strip - 0.2, BAND - 0.06, strip + 0.2, SOFFIT + 0.05, 0, 0.06, WHITE)
        // the clinker is laid in steps towards the strip
        for (const s of [-1, 1]) f.block(m, strip + s * 0.265 - 0.055, BAND - 0.06, strip + s * 0.265 + 0.055, SOFFIT + 0.05, 0, 0.03, BRICK) // prettier-ignore
      } else f.panel(m, strip - 0.2, BAND, strip + 0.2, SOFFIT, 0.03, WHITE)
    }
  for (let i = 0; i < ends.length; i += 2) {
    const [a, e] = [ends[i], ends[i + 1]]
    if (e - a > 5) {
      pier(a, b0, a + 0.46)
      pier(b1, e, e - 0.46)
      f.panel(m, b0, TOP - 0.45, b1, TOP, 0, WHITE)
    } else pier(a, e, i === 0 ? e - 0.42 : i === ends.length - 2 ? a + 0.42 : (a + e) / 2)
  }
  const boxes = { full: flowerBox(1.12, 'full'), bar: flowerBox(1.12, 'bar'), slim: flowerBox(0.52, 'bar') }
  for (const u of axes)
    for (let k = 0; k < 3; k++) {
      pane(u, 1.06, k, BACK + 0.02, TALL_WIN)
      if (!fine) continue
      field(m, f, u, k ? sill(k - 1) + TALL : BAND - 0.05, sill(k) - 0.02, 1.06, BACK + 0.1)
      p.on(f, k === 2 ? boxes.bar : boxes.full, u, sill(k), -0.02)
    }

  // ---- the white bay
  const v0 = BAND + 0.05,
    post = 0.2,
    side = 0.34,
    w = (2 * BAY - 2 * side - 5 * post) / 6
  f.block(m, b0, v0, b1, SOFFIT + 0.1, BACK, OUT - 0.26, WHITE)
  for (let i = 0; i <= 6; i++) {
    const c = i === 0 ? b0 + side / 2 : i === 6 ? b1 - side / 2 : b0 + side + i * (w + post) - post / 2,
      h = i % 6 ? post / 2 : side / 2
    f.block(m, c - h, v0, c + h, SOFFIT + 0.1, OUT - 0.27, OUT, WHITE)
  }
  for (let i = 0; i < 6; i++) {
    const c = b0 + side + i * (w + post) + w / 2
    for (let k = 0; k < 3; k++) {
      pane(c, w, k, OUT - 0.245, SLIM_WIN)
      if (!fine) continue
      const a = k ? sill(k - 1) + TALL : v0,
        e = sill(k) - 0.02,
        v = (a + e) / 2 - 0.08
      f.block(m, c - w / 2, a, c + w / 2, e, OUT - 0.27, OUT - 0.14, WHITE)
      // plain rings where the house has round reliefs
      for (const q of [0.2, 0.12])
        tube(m, Array.from({ length: 13 }, (_, j) => f.at(c + Math.cos((j / 6) * Math.PI) * q, v + Math.sin((j / 6) * Math.PI) * q * 1.25, OUT - 0.14)), 0.018, 4, WHITE) // prettier-ignore
      p.on(f, boxes.slim, c, sill(k), OUT - 0.06)
    }
  }
  if (fine)
    for (const s of [0, 1]) {
      // narrow windows in its sides
      const a = f.at(s ? b1 : b0, 0, s ? OUT : 0),
        e = f.at(s ? b1 : b0, 0, s ? 0 : OUT),
        q = sheet([a[0], a[1]], [e[0], e[1]], STREET)
      for (let k = 0; k < 3; k++) pane(0.3 + (s ? 0.1 : -0.06), 0.3, k, 0.012, { ...SLIM_WIN, fw: 0.04 }, q.f)
    }
  // it rests on a stepped moulding over the entrance
  for (let i = 0; i < (fine ? 5 : 2); i++) {
    const n = fine ? 5 : 2,
      d = 0.1 + ((OUT - 0.05) * (i + 1)) / n - 0.05,
      [a, e] = [3.98 + (0.95 * i) / n, 3.98 + (0.95 * (i + 1)) / n]
    f.block(m, b0 - 0.02, a, b1 + 0.02, e, BACK, d, WHITE)
  }
  f.block(m, b0 - 0.06, 4.93, b1 + 0.06, v0 + 0.02, 0, OUT + 0.08, LEAD)

  // ---- shops: warm stone, big panes, a white board over them
  const pillars: V2[] = [[0, 0.5], [6.6, b0], [b1, L - 6.6], [L - 0.5, L]] // prettier-ignore
  for (const [a, e] of pillars) f.block(m, a, low, e, 3.98, BACK - 0.1, 0.03, STONE)
  for (const [a, e] of [
    [0, b0],
    [b1, L],
  ]) {
    // prettier-ignore
    f.block(m, a, 3.62, e, 4, BACK, 0.05, STONE)
    f.block(m, a, 4, e, BAND - 0.12, BACK, 0.1, WHITE)
    f.block(m, a, BAND - 0.12, e, BAND, BACK, 0.2, LEAD)
  }
  for (const [a, e, kind] of [
    [0.5, 6.6, 'clothes'],
    [L - 6.6, L - 0.5, 'tea'],
  ] as const) {
    // prettier-ignore
    const door = 1.3,
      wide = (e - a - door) / 2,
      cut = [a, a + wide, a + wide + door, e]
    for (let i = 0; i < 3; i++) {
      const isDoor = i === 1,
        d = isDoor ? -0.75 : -0.2,
        sillV = isDoor ? 0.03 : 0.56
      p.panes.add(f, cut[i] + 0.02, sillV, cut[i + 1] - 0.02, 3.62, d, { ...SHOP, sashes: isDoor ? 1 : 2, transom: isDoor ? 0.7 : 0 }, r(), 0) // prettier-ignore
      if (isDoor) {
        const s = (u: number, flip: boolean) => {
          const l = [f.at(u, low, d), f.at(u, low, -0.2), f.at(u, 3.62, -0.2), f.at(u, 3.62, d)]
          m.face(flip ? l.reverse() : l, WHITE)
        }
        s(cut[1], true)
        s(cut[2], false)
        m.face([f.at(cut[1], 3.62, -0.2), f.at(cut[1], 3.62, d), f.at(cut[2], 3.62, d), f.at(cut[2], 3.62, -0.2)], WHITE)
        m.face([f.at(cut[1], 0.03, d), f.at(cut[1], 0.03, 0), f.at(cut[2], 0.03, 0), f.at(cut[2], 0.03, d)], STONE)
      } else f.block(m, cut[i], low, cut[i + 1], 0.56, BACK, 0, STONE)
    }
    if (fine) {
      const text = nameFor(kind, r)
      const at = f.at((a + e) / 2, 4.4, 0.115)
      p.signs.push({ text, at, bearing: compassOf(f), w: Math.min(4.6, text.length * 0.3), h: 0.46, kind: 'letters', fg: kind === 'tea' ? '#3a3f42' : '#8a3b2a' }) // prettier-ignore
    }
  }
  // ---- the entrance, a deep recess under the bay
  const deep = -1.9,
    wall = (u: number, flip: boolean) => {
      const l = [f.at(u, low, deep), f.at(u, low, 0), f.at(u, 3.98, 0), f.at(u, 3.98, deep)]
      m.face(flip ? l.reverse() : l, STONE)
    }
  wall(b0, true)
  wall(b1, false)
  m.face([f.at(b0, 3.7, BACK), f.at(b0, 3.7, deep), f.at(b1, 3.7, deep), f.at(b1, 3.7, BACK)], WHITE)
  f.block(m, b0, 3.7, b1, 4, BACK, 0.03, STONE)
  m.face([f.at(b0, 0.035, deep), f.at(b0, 0.035, 0.02), f.at(b1, 0.035, 0.02), f.at(b1, 0.035, deep)], { mat: 'paving', tint: '#8f877c' })
  f.panel(m, b0, low, b1, 3.98, deep, STONE)
  p.panes.add(f, b0 + 0.25, 0.06, b0 + 1.55, 3.45, deep + 0.02, { ...SHOP, frame: '#3a3d40' }, r(), 0)
  p.panes.add(f, MID - 0.95, 0.06, MID + 0.95, 3.45, deep + 0.02, { ...SHOP, frame: '#3a3d40', sashes: 2, transom: 0.72, room: 'hall' }, r(), 0) // prettier-ignore
  p.panes.add(f, b1 - 1.55, 0.06, b1 - 0.25, 3.45, deep + 0.02, { ...SHOP, frame: '#3a3d40' }, r(), 0)

  // ---- the white eaves run round the bay
  const path = [f.at(0, 0), f.at(b0, 0), f.at(b0, 0, OUT), f.at(b1, 0, OUT), f.at(b1, 0), f.at(L, 0)].map((q): V2 => [q[0], q[1]])
  sweep(m, path, fine ? [[0, -0.52], [0.1, -0.52], [0.1, -0.42], [0.2, -0.36], [0.56, -0.32], [0.56, -0.08], [0, -0.02]] : [[0, -0.42], [0.56, -0.32], [0.56, -0.08], [0, -0.02]], EAVE, WHITE) // prettier-ignore
  sweep(m, path, [[0.54, -0.09], [0.65, -0.09], [0.65, 0.03], [0, 0.13]], EAVE, LEAD) // prettier-ignore

  dormer(p, f, 3.6, 2.6, 2, 2.2, slope, fine, r)
  dormer(p, f, MID, 6.2, 6, 2.3, slope, fine, r)
  dormer(p, f, L - 3.9, 2.8, 2, 2.2, slope, fine, r)

  if (!fine) return p
  for (const [n, u] of [['14', b0 - 0.4], ['16', b1 + 0.4]] as const) p.signs.push({ text: n, at: f.at(u, 2.15, 0.045), bearing: compassOf(f), w: 0.22, h: 0.22, kind: 'number' }) // prettier-ignore
  // what one bumps into
  const h = p.hit
  for (const [a, e] of [[0, b0], [b1, L]]) f.block(h, a, low, e, TOP, BACK, 0) // prettier-ignore
  f.panel(h, b0, low, b1, 3.98, deep)
  f.block(h, b0, 3.98, b1, TOP, BACK, OUT)
  h.face([f.at(b0, low, deep), f.at(b0, low, 0), f.at(b0, 3.98, 0), f.at(b0, 3.98, deep)])
  h.face([f.at(b1, low, 0), f.at(b1, low, deep), f.at(b1, 3.98, deep), f.at(b1, 3.98, 0)])
  return p
}
const compassOf = (f: Face) => ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360

// ---- everything behind the front, by the kit
const BODY: BuildingEdit = {
  style: 'town-brick',
  wall: BRICK,
  trim: { mat: 'stone', tint: '#b3ab9b' },
  roof: { mat: 'roof-tile', tint: '#925c40' },
  floors: 4,
  ground: 4.6,
  storey: 3.7,
  bay: 2.3,
  win: { w: 1.2, h: 1.6, sashes: 2, transom: 0, bars: [1, 2], frame: '#e8e6df' },
  surround: 'none',
  course: 'none',
  dormers: 'none',
  door: 'none',
  skylights: 0,
}

export default landmark({
  title: 'Rothenburg 14 to 16',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Rothenburg14-16_Geschaeftshaus_A_IMG_0494.jpg',
    'Geobasis NRW: cadastre, aerial picture and surface model 2024 (dl-de/zero-2-0)',
  ],
  at: AT,
  bearing: 180,
  z: STREET,
  build({ fine }) {
    const p = new Part(),
      e = (q: V2) => up(q, EAVE),
      t = { 'building:levels': '4', 'addr:street': 'Rothenburg' }
    // front house and the wing along the lane, one roof with a valley; the front wall itself comes from front()
    raise(
      {
        id: 'rothenburg-14',
        z: BASE,
        foot: [W, SW, SE, IN, ES, E],
        walls: [level(W, SW, BASE, EAVE), level(SW, SE, BASE, EAVE), level(SE, IN, BASE, EAVE), level(IN, ES, BASE, EAVE), level(ES, E, BASE, EAVE)], // prettier-ignore
        roofs: [
          [e(E), e(W), R2, R1],
          [e(ES), e(E), R1],
          [e(IN), e(ES), R1],
          [e(IN), R1, R2],
          [e(SE), e(IN), R3],
          [e(IN), R2, R3],
          [e(SW), e(SE), R3],
          [e(W), e(SW), R3],
          [e(W), R3, R2],
        ],
        t,
        edit: BODY,
      },
      place,
      p,
      fine,
    )
    // the house in the yard behind No 13, with a flat roof
    const yard: V2[] = [[45.08, 29.29], [59.8, 29.2], [58.3, 34.7], [50.47, 34.54], [50.42, 36.46], [45, 36.24]], // prettier-ignore
      near = [...place.near, { top: EAVE, ring: [W, SW, SE, IN, ES, E] }, { top: 75.2, ring: [[58.3, 34.7], [59.8, 29.2], [66, 30], [66, 41]] as V2[] }] // prettier-ignore
    raise(
      {
        id: 'rothenburg-14-yard',
        z: BASE,
        foot: yard,
        walls: yard.map((a, i) => level(a, yard[(i + 1) % yard.length], BASE, 76.5)),
        roofs: [yard.map(q => up(q, 76.5))],
        t,
        edit: { ...BODY, wall: { mat: 'plaster', tint: '#b9b2a4' }, roof: { mat: 'roof-flat', tint: '#77756f' }, chimneys: 0 },
      },
      { ...place, near },
      p,
      fine,
    )
    // low roof between the two, and the stairs that stand out into the lane
    p.m.solid = p.hit.solid = true
    prism(p.m, [[41.34, 24.44], [41.48, 19.86], [45.38, 19.88], [45.08, 29.29], [45, 36.2], [41.2, 36.1]], BASE, 63.2, { mat: 'plaster', tint: '#aaa498' }, { mat: 'roof-flat', tint: '#7f7c74' }) // prettier-ignore
    prism(
      p.m,
      [
        [28.66, 35.95],
        [28.75, 31.77],
        [30.29, 31.8],
        [30.2, 35.99],
      ],
      BASE,
      72.4,
      BRICK,
      LEAD,
    )
    p.m.solid = false
    const stairs = sheet([28.66, 35.95], [28.75, 31.77], STREET)
    for (let i = 0; i < 6; i++) {
      const [u, v] = [i % 2 ? 3 : 1.15, 1.7 + i * 1.9],
        h = 1.25
      p.panes.add(stairs.f, u - 0.35, v, u + 0.35, v + h, 0.015, { ...SLIM_WIN, w: 0.7, h, transom: 0, bars: [1, 2], room: 'hall' }, 0.3, 1) // prettier-ignore
      if (fine) stairs.f.block(p.m, u - 0.45, v - 0.09, u + 0.45, v, 0, 0.07, { mat: 'stone', tint: '#b3ab9b' })
    }
    p.put(front(fine), [0, 0, 0])
    return settle(p, AT, STREET)
  },
})
