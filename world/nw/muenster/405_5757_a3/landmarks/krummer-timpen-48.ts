// The corner house of the 1950s. Everything on the two street fronts was read off one photo whose camera was solved against the survey;
// the garden side is in no photo, only its dormers, chimneys and balcony are in the aerial picture.
import { hole, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { lining } from './bispinghof-9.ts'
import { hips, type Span } from './fassade.ts'

const BRICK: Paint = { mat: 'brick', tint: '#74503f', uv: 1.12 },
  /** Bricks standing on end over every opening. */
  UPRIGHT: Paint = { mat: 'brick', tint: '#6b4738', turn: true, uv: 1.12 },
  /** Glazed bricks of the sills and of the thin courses that tie the windows of a storey together. */
  SILL: Paint = { mat: 'brick', tint: '#523330', turn: true },
  DARK: Paint = { mat: 'brick', tint: '#5d4036' },
  STONE: Paint = { mat: 'stone', tint: '#aaa18f' },
  SLAB = { mat: 'stone' as const, tint: '#a89a7c' },
  /** The slope towards the sun is more orange than the one to the north. */
  TILE: Paint = { mat: 'roof-tile', tint: '#87462d' },
  TILE_N: Paint = { mat: 'roof-tile', tint: '#80452f' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#4a4f55', uv: 2.2 },
  WHITE: Paint = { mat: 'paint', tint: '#e6e6e1' },
  BLIND: Paint = { mat: 'paint', tint: '#6d5038' },
  WOOD: Paint = { mat: 'wood', tint: '#40342c' },
  ZINC: Paint = { mat: 'metal', tint: '#959a99' },
  LEAD: Paint = { mat: 'metal', tint: '#5c6166' },
  CHIMNEY: Paint = { mat: 'brick', tint: '#7d4b39' },
  INSIDE: Paint = { mat: 'paint', tint: '#2b2a2a' }

const NE: V2 = [126.46, 168.96],
  NW: V2 = [107.45, 175.22],
  W: V2 = [103.63, 163.81],
  IN: V2 = [111.25, 161.2],
  SW: V2 = [107.27, 149.57],
  SE: V2 = [118.85, 146.18],
  outline: V2[] = [NE, NW, W, IN, SW, SE],
  /** The wall ends behind the soffit, a little below the roof. */
  TOP = 9.64,
  /** How far the eaves stand out. */
  O = 0.45,
  P: V3 = [118.78, 165, 16.72],
  RW: V3 = [105.54, 169.52, 16.67],
  RS: V3 = [113.06, 147.88, 16.67]
/** Height of the roof, metres behind the front wall. */
const roof = (d: number) => 10.12 + 1.085 * d,
  E = roof(-O)
const NORTH: V2[] = [
    [1.42, 2.76],
    [4.18, 5.6],
    [7.03, 8.5],
  ],
  EAST: V2[] = [
    [1.4, 2.74],
    [4.14, 5.54],
    [7.05, 8.44],
  ]
const out2 = (p: V2, a: readonly number[], d: number): V2 => [p[0] + a[0] * d, p[1] + a[1] * d]
const turnOf = (f: Face) => Math.atan2(f.t[1], f.t[0])

/** Four bars round an opening: the front `a` metres before the wall (negative = set back), the inner flank back to `b`. */
function bars(m: Mesh, f: Face, [u0, u1, v0, v1]: Span, w: number, a: number, b: number) {
  const o: V2[] = [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ],
    i: V2[] = [
      [u0 + w, v0 + w],
      [u1 - w, v0 + w],
      [u1 - w, v1 - w],
      [u0 + w, v1 - w],
    ]
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4,
      at = (q: V2, d: number) => f.at(q[0], q[1], d)
    m.face([at(o[k], a), at(o[n], a), at(i[n], a), at(i[k], a)])
    m.face([at(i[k], a), at(i[n], a), at(i[n], b), at(i[k], b)])
  }
}

type Filling = {
  /** Sashes side by side. */
  sashes?: number
  /** Share of the width that the first of two sashes takes. */
  first?: number
  /** Which sashes are tipped open at the top. */
  tipped?: readonly number[]
  /** How much of the opening the roller blind covers. */
  blind?: number
  /** What the reveal is made of. */
  reveal?: Paint
  /** Height of the white panel below the glass. */
  panel?: number
  deep?: number
  /** Bricks on end above and a sill of glazed bricks below. */
  bricks?: boolean
}
const PANE: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#e6e6e1',
  fw: 0.012,
  deep: 0,
  arch: 0,
  room: 'home',
}

/** White windows with frames that catch the light: a fixed frame, sashes behind it, glass behind those. */
function filling(fine: boolean) {
  const made = new Map<string, Part>()
  let nth = 0
  return ([u0, u1, v0, v1]: Span, o: Filling = {}): Opening => {
    const w = Math.round((u1 - u0) * 50) / 50,
      h = Math.round((v1 - v0) * 50) / 50,
      key = JSON.stringify([w, h, o])
    let p = made.get(key)
    if (!p) made.set(key, (p = make(w, h, o, fine, ++nth)))
    return { u: (u0 + u1) / 2, v: v0, part: p, ring: (f, u, v) => hole(f, u, v, w, h) }
  }
}
function make(w: number, h: number, o: Filling, fine: boolean, nth: number): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([-w / 2, 0, 0], [0, -1, 0]),
    n = o.sashes ?? 1,
    low = o.panel ?? 0,
    /** Left edge of sash i, as a share of the width. */
    cut = (i: number) => (i === 1 && n === 2 ? (o.first ?? 0.5) : i / n)
  if (!fine) {
    // seen from hundreds of metres only: far enough before the wall that the two never flicker
    p.panes.add(f, 0, low, w, h, 0.09, { ...PANE, sashes: n, fw: 0.1 }, 0.5)
    if (low) f.panel(m, 0, 0, w, low, 0.09, WHITE)
    return p
  }
  const r = random(`fenster ${nth} ${w} ${h}`),
    deep = o.deep ?? 0.1,
    F = 0.05,
    S = 0.058,
    rim: V2[] = [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ]
  m.paint(o.reveal ?? BRICK)
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % 4]
    m.face([f.at(a[0], a[1]), f.at(b[0], b[1]), f.at(b[0], b[1], -deep), f.at(a[0], a[1], -deep)])
  })
  if (o.bricks !== false) {
    f.panel(m, -0.07, h, w + 0.07, h + 0.235, 0.008, UPRIGHT)
    f.block(m, -0.04, -0.06, w + 0.04, 0, -deep, 0.045, SILL)
    p.stain('sill', f, -0.1, -0.85, w + 0.1, -0.075, 0.55)
  }
  m.paint(WHITE)
  bars(m, f, [0, w, 0, h], F, -deep, -deep - 0.02)
  const v0 = low ? low : F
  if (low) {
    // two fields below the glass:
    f.block(m, F, low - 0.045, w - F, low + 0.02, -deep - 0.05, -deep - 0.004, WHITE)
    // one sheet from side to side, the joints are strips drawn on it: nothing can shine through
    f.panel(m, F, F, w - F, low, -deep - 0.03, WHITE)
    for (let i = 1; i < n; i++) {
      const a = F + (w - 2 * F) * cut(i)
      f.panel(m, a - 0.006, F, a + 0.006, low - 0.045, -deep - 0.026, { mat: 'paint', tint: '#a4a49f' })
    }
  }
  for (let i = 0; i < n; i++) {
    const a = F + (w - 2 * F) * cut(i) - (i ? 0.006 : 0),
      b = F + (w - 2 * F) * cut(i + 1) + (i + 1 < n ? 0.006 : 0),
      open = o.tipped?.includes(i),
      lean = open ? 0.12 + r() * 0.03 : 0,
      // a tipped sash turns about its lower edge, so its upper edge stands back in the room
      g = new Face([f.o[0] + a, deep + 0.02, v0 + (low ? 0.02 : 0)], [0, -Math.cos(lean), Math.sin(lean)], [1, 0, 0]),
      H = h - F - v0 - (low ? 0.02 : 0)
    m.paint(WHITE)
    bars(m, g, [0, b - a, 0, H], S, 0, -0.03)
    p.panes.add(g, S - 0.004, S - 0.004, b - a - S + 0.004, H - S + 0.004, -0.028, PANE, r())
    if (open) {
      const q = (u: number, v: number, d: number) => f.at(u, v, d)
      // the edges of the sash, and the dark room one sees past them
      for (const [u, s] of [
        [0, 1],
        [b - a, -1],
      ]) {
        const e = [g.at(u, 0, 0), g.at(u, H, 0), g.at(u, H, -0.06), g.at(u, 0, -0.06)]
        m.face(s > 0 ? e.reverse() : e)
      }
      m.face([g.at(0, H, 0), g.at(b - a, H, 0), g.at(b - a, H, -0.06), g.at(0, H, -0.06)], WHITE)
      m.paint(INSIDE)
      const k = -deep - 0.36,
        t = h - F
      m.face([q(a, v0, k), q(b, v0, k), q(b, t, k), q(a, t, k)])
      m.face([q(a, v0, -deep), q(a, v0, k), q(a, t, k), q(a, t, -deep)])
      m.face([q(b, v0, k), q(b, v0, -deep), q(b, t, -deep), q(b, t, k)])
      m.face([q(a, t, k), q(b, t, k), q(b, t, -deep), q(a, t, -deep)])
    }
  }
  if (o.blind) {
    // slats of a wooden roller blind, each leaning over the next
    const from = h - (h - 0.02) * o.blind,
      c = Math.max(1, Math.round((h - from) / 0.052)),
      s = (h - from) / c
    m.paint(BLIND)
    for (let i = 0; i < c; i++) {
      const z = from + i * s
      m.face([
        f.at(0.02, z, -deep + 0.026),
        f.at(w - 0.02, z, -deep + 0.026),
        f.at(w - 0.02, z + s, -deep + 0.014),
        f.at(0.02, z + s, -deep + 0.014),
      ])
      if (i)
        m.face([
          f.at(0.02, z, -deep + 0.014),
          f.at(w - 0.02, z, -deep + 0.014),
          f.at(w - 0.02, z, -deep + 0.026),
          f.at(0.02, z, -deep + 0.026),
        ])
    }
    f.block(m, 0.03, from - 0.035, w - 0.03, from, -deep, -deep + 0.03, { mat: 'paint', tint: '#5b4431' })
  }
  return p
}

/** Half-round gutter along the edge of a roof, seen from below as from above. The path has the outside on its right. */
function gutter(m: Mesh, path: V3[], fine: boolean, r = 0.075) {
  const n = fine ? 7 : 3,
    half = Array.from({ length: n }, (_, i): V2 => {
      const a = -Math.PI + (Math.PI * i) / (n - 1)
      return [r + Math.cos(a) * r, Math.sin(a) * r]
    })
  m.paint(ZINC)
  sweep(m, path, half, 0)
  if (!fine) return
  sweep(
    m,
    path,
    [
      [2 * r - 0.004, -0.012],
      [2 * r + 0.012, 0],
      [2 * r - 0.004, 0.012],
    ],
    0,
    ZINC,
    false,
    false,
  )
  sweep(
    m,
    path,
    [
      [2 * r, -0.02],
      [0, -0.02],
    ],
    0,
    INSIDE,
    false,
    false,
  )
}
/** Rain pipe that leaves the gutter in a swan's neck, `reach` metres in front of the wall, and runs down on it. */
function downpipe(m: Mesh, f: Face, u: number, top: number, low: number, reach: number, r = 0.05) {
  const w = r + 0.035,
    drop = Math.max(0.25, reach * 0.9)
  tube(
    m,
    [
      f.at(u, top, reach),
      f.at(u, top - 0.12, reach),
      f.at(u, top - 0.2, reach - 0.05),
      f.at(u, top - 0.12 - drop, w + 0.05),
      f.at(u, top - 0.22 - drop, w),
      f.at(u, low, w),
    ],
    r,
    8,
    ZINC,
  )
  for (let v = top - 0.5 - drop; v > low + 0.3; v -= 1.9) {
    tube(m, [f.at(u, v, w), f.at(u, v + 0.05, w)], r + 0.012, 8, LEAD, true)
    f.block(m, u - 0.012, v, u + 0.012, v + 0.04, 0, w)
  }
}
/** Half-round tiles laid over each other along a ridge or a hip. */
function capping(out: Part, a: V3, b: V3, p: Paint, fine: boolean) {
  if (!fine) return tube(out.m, [a, b], 0.1, 5, p)
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    n = Math.round(l / 0.34),
    step: V3 = [d[0] / n, d[1] / n, d[2] / n],
    t = new Part()
  t.m.wear = 0.7
  // the lower end is the wider one and lies on its neighbour
  tube(t.m, [[-step[0] * 0.09, -step[1] * 0.09, -step[2] * 0.09], step], i => (i ? 0.098 : 0.122), 8, p, true)
  for (let i = 0; i < n; i++) out.put(t, [a[0] + step[0] * i, a[1] + step[1] * i, a[2] + step[2] * i + 0.01])
}

type DormerPlan = {
  /** Left and right edge along the wall below. */
  u: V2
  /** How far the front stands behind the wall. */
  back: number
  /** Lower edge and top of the front, and lower and upper edge of the glass. */
  v: V2
  glass: V2
  /** Panes in groups; between the groups the slate is wider. */
  panes: readonly number[]
  /** Slate between two panes of a group. */
  gap?: number
  /** White boards above the panes. */
  boards?: boolean
  tipped?: readonly number[]
  front?: Paint
  cheek?: Paint
  tile?: Paint
  /** Rain pipe at the left or the right edge. */
  pipe?: 0 | 1
}
/** A broad dormer hung with slates, under tiles that run back into the main roof. */
function dormer(out: Part, f: Face, o: DormerPlan, fine: boolean, win: ReturnType<typeof filling>, height = roof) {
  const m = out.m,
    [u0, u1] = o.u,
    [v0, v1] = o.v,
    b = o.back,
    rise = 0.33,
    over = 0.36,
    side = 0.14
  let end = b
  while (height(end) < v1 + rise * (end - b) && end < b + 7) end += 0.04
  const v2 = v1 + rise * (end - b),
    front = new Face(f.at(0, 0, -b), f.n, f.t),
    slate = o.front ?? SLATE,
    cheek = o.cheek ?? SLATE,
    // where the panes sit
    count = o.panes.reduce((a, c) => a + c, 0),
    edge = 0.14,
    post = 0.3,
    gap = o.gap ?? 0.11,
    w = (u1 - u0 - 2 * edge - (o.panes.length - 1) * post - (count - o.panes.length) * gap) / count,
    at: V2[] = []
  let u = u0 + edge
  for (const k of o.panes) {
    for (let i = 0; i < k; i++) {
      at.push([u, u + w])
      u += w + gap
    }
    u += post - gap
  }
  const list = at.map(([a, c], i) =>
    win([a, c, o.glass[0], o.glass[1]], { bricks: false, reveal: slate, deep: 0.05, tipped: o.tipped?.includes(i) ? [0] : undefined }),
  )
  m.face(
    [front.at(u0, v0), front.at(u1, v0), front.at(u1, v1), front.at(u0, v1)],
    slate,
    fine ? list.map(h => h.ring(front, h.u, h.v)) : [],
  )
  for (const h of list) out.on(front, h.part, h.u, h.v)
  if (o.boards) {
    const a = o.glass[1] + 0.12,
      c = v1 - 0.1
    if (fine) for (const q of at) front.block(m, q[0] - 0.02, a, q[1] + 0.02, c, 0, 0.022, WHITE)
    else front.panel(m, u0 + edge, a, u1 - edge, c, 0.09, WHITE)
  }
  m.face([f.at(u0, Math.min(v0, height(b)) - 0.05, -b), f.at(u0, v1, -b), f.at(u0, v2, -end)], cheek)
  m.face([f.at(u1, Math.min(v0, height(b)) - 0.05, -b), f.at(u1, v2, -end), f.at(u1, v1, -b)], cheek)
  const low = v1 - rise * over,
    a = [
      f.at(u0 - side, low, over - b),
      f.at(u1 + side, low, over - b),
      f.at(u1 + side, v2 + 0.02, -end - 0.05),
      f.at(u0 - side, v2 + 0.02, -end - 0.05),
    ],
    up = (p: V3, z = 0.11): V3 => [p[0], p[1], p[2] + z]
  m.face(
    a.map(p => up(p)),
    o.tile ?? TILE,
  )
  m.paint(WOOD)
  m.face([a[0], a[1], up(a[1]), up(a[0])])
  m.face([a[1], a[2], up(a[2]), up(a[1])])
  m.face([a[3], a[0], up(a[0]), up(a[3])])
  if (!fine) return
  m.face([a[0], f.at(u0 - side, v1, -b), f.at(u1 + side, v1, -b), a[1]])
  // undersides beside the cheeks
  for (const [p, q] of [
    [u0 - side, u0],
    [u1, u1 + side],
  ])
    m.face([f.at(p, v1, -b), f.at(p, v2, -end), f.at(q, v2, -end), f.at(q, v1, -b)])
  const g = new Face(f.at(0, 0, over - b), f.n, f.t)
  gutter(m, [g.at(u0 - side, low + 0.05), g.at(u1 + side, low + 0.05)], true, 0.058)
  if (o.pipe !== undefined) {
    const x = o.pipe ? u1 - 0.05 : u0 + 0.05
    downpipe(m, front, x, low + 0.02, Math.max(v0, height(b)) + 0.1, over + 0.05, 0.04)
  }
  // lead where the front meets the tiles
  front.block(m, u0 - 0.06, v0 - 0.06, u1 + 0.06, v0 + 0.05, 0, 0.03, LEAD)
}

export default landmark({
  title: 'Corner of Universitätsstraße and Krummer Timpen',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OPU',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_(16132366637).jpg (photobeppus, CC BY-SA 2.0)',
    'Geobasis NRW DOP, dl-de/zero-2-0: https://www.wms.nrw.de/geobasis/wms_nw_dop',
  ],
  at: [0, 0],
  bearing: 180,
  z: 55.65,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = filling(fine)
    prism(out.hit, outline, -1, TOP)
    if (fine) {
      // A second skin inside keeps the sun out of the fronts in the shade. Below, it steps back round the niche of the entrance.
      const at = (u: number, d: number): V2 => {
          const l = Math.hypot(NW[0] - NE[0], NW[1] - NE[1]),
            t = [(NW[0] - NE[0]) / l, (NW[1] - NE[1]) / l]
          return [NE[0] + t[0] * u - t[1] * d, NE[1] + t[1] * u + t[0] * d]
        },
        niche = [at(10.2, 0), at(10.2, 1.42), at(12.24, 1.42), at(12.24, 0)]
      lining(m, [NE, ...niche, NW, W, IN, SW, SE], -1, 3.1, 0.58, false)
      lining(m, outline, 3, TOP + 0.4, 0.58)
    }

    // Universitätsstraße, u from the corner.
    const north: Opening[] = [
      win([2.17, 3.44, ...NORTH[2]]),
      win([5.2, 6.46, ...NORTH[2]], { tipped: [0] }),
      win([8.2, 9.44, ...NORTH[2]], { tipped: [0] }),
      win([10.57, 11.81, ...NORTH[2]]),
      win([10.57, 11.81, ...NORTH[1]]),
      win([13.78, 16.14, ...NORTH[2]], { sashes: 2, blind: 0.87 }),
      win([17.12, 19.44, ...NORTH[2]], { sashes: 2, blind: 0.8 }),
      win([13.78, 16.14, ...NORTH[1]], { sashes: 2 }),
      win([17.12, 19.44, ...NORTH[1]], { sashes: 2 }),
      win([13.78, 16.14, ...NORTH[0]], { sashes: 2, tipped: [0, 1] }),
      win([17.12, 19.44, ...NORTH[0]], { sashes: 2 }),
      win([2.06, 3.7, ...NORTH[0]], { sashes: 2, tipped: [0] }),
      win([5, 6.6, ...NORTH[0]], { sashes: 2, tipped: [0, 1] }),
      win([7.92, 9.52, ...NORTH[0]], { sashes: 2, tipped: [0] }),
    ]
    // One stone frame holds the three tall windows of the first floor.
    const trio: V2[] = [
      [2.3, 4.46],
      [4.74, 6.9],
      [7.18, 9.34],
    ]
    for (const [a, b] of trio) north.push(win([a, b, 3.66, 5.74], { sashes: 2, panel: 0.66, reveal: STONE, bricks: false, deep: 0.1 }))
    const door = { u0: 10.36, u1: 12.08, v0: 0.24, v1: 2.74 }
    if (fine) north.push({ u: 11.22, v: door.v0, part: new Part(), ring: (f, u, v) => hole(f, u, v, door.u1 - door.u0, door.v1 - door.v0) })
    const n = wall(out, NE, NW, -1, TOP, BRICK, north, fine)
    n.block(m, 2.12, 5.74, 9.52, 5.94, 0, 0.09, STONE)
    n.block(m, 2.12, 3.5, 9.52, 3.66, 0, 0.12, STONE)
    for (const [i, u] of [2.21, 4.6, 7.04, 9.43].entries()) {
      const e = i % 3 ? 0.14 : 0.09
      n.block(m, u - e, 3.32, u + e, 5.74, 0, 0.09, STONE)
    }
    n.block(m, 10.1, 0.24, 10.36, 2.98, 0, 0.09, STONE)
    n.block(m, 12.08, 0.24, 12.34, 2.98, 0, 0.09, STONE)
    n.block(m, 10.36, 2.74, 12.08, 2.98, 0, 0.09, STONE)
    n.block(m, 10.02, -0.4, 12.42, 0.24, 0, 0.32, { mat: 'concrete', tint: '#8d897e' })
    if (fine) porch(m, n, door)
    else n.panel(m, door.u0, door.v0, door.u1, door.v1, 0.12, { mat: 'stone', tint: '#6b6252' })

    // Krummer Timpen, u from the southern end.
    const cols: V2[] = [
        [0.9, 2.24],
        [3.6, 4.96],
        [6.28, 7.66],
        [9, 10.4],
        [11.76, 13.14],
        [14.54, 15.94],
      ],
      closed: Record<string, Filling> = {
        '0,3': { blind: 1 },
        '0,4': { blind: 1 },
        '0,2': { tipped: [0] },
        '0,5': { tipped: [0] },
        '1,1': { blind: 0.78 },
        '1,2': { blind: 0.8 },
        '1,4': { blind: 0.84 },
        '2,0': { blind: 0.36, tipped: [0] },
        '2,1': { blind: 0.8 },
        '2,2': { tipped: [0] },
      },
      east = EAST.flatMap((v, i) => cols.map((u, k) => win([...u, ...v], closed[`${i},${k}`]))),
      bay: V2[] = [
        [1.42, 2.76],
        [4.28, 5.64],
        [7.16, 8.52],
      ]
    for (const v of bay) east.push(win([19.5, 21.8, ...v], { sashes: 2, first: 0.35, reveal: STONE, bricks: false, deep: 0.13 }))
    const e = wall(out, SE, NE, -1, TOP, BRICK, east, fine)
    for (const [v0, v1] of bay) {
      e.block(m, 19.28, v0, 19.5, v1, 0, 0.055, STONE)
      e.block(m, 21.8, v0, 22.02, v1, 0, 0.055, STONE)
      e.block(m, 19.28, v1, 22.02, v1 + 0.18, 0, 0.055, STONE)
      e.block(m, 19.25, v0 - 0.21, 22.05, v0, 0, 0.09, STONE)
      if (fine) out.stain('sill', e, 19.2, v0 - 1, 22.1, v0 - 0.21, 0.6)
    }
    for (const [a, b] of BOXES) e.block(out.hit, a, -0.4, b, 1.17, 0, 0.39)
    if (fine) {
      // Thin glazed courses above and below each row of windows, up to the joint before the corner bay.
      for (const [v0, v1] of EAST) {
        for (const v of [v0 - 0.115, v1 + 0.235]) e.block(m, 0.1, v, 16.95, v + 0.04, 0, 0.024, DARK)
      }
      e.block(m, 17.22, -1, 17.25, TOP, 0, 0.004, INSIDE)
      downpipe(m, n, 0.78, E - 0.06, -0.3, O + 0.07)
      downpipe(m, n, 19.86, E - 0.06, -0.3, O + 0.07)
      downpipe(m, e, 0.16, E - 0.06, -0.3, O + 0.07)
      trifles(m, n, e)
      cabinets(m, e)
    }

    // Garden side: no photo. The rhythm of the street, a stair window and a door in the corner, the balcony of the aerial picture.
    const back = (a: V2, b: V2, k: number): V2[] => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1])
        return Array.from({ length: k }, (_, i): V2 => [((i + 0.5) * l) / k - 0.62, ((i + 0.5) * l) / k + 0.62])
      },
      GARDEN: V2[] = [
        [1.5, 2.84],
        [4.24, 5.58],
        [7.05, 8.39],
      ],
      rowW = back(W, IN, 3),
      rowS = back(IN, SW, 4),
      rearW = GARDEN.flatMap((v, i) =>
        rowW.map((u, k) =>
          k === 1 && i
            ? win([u[0], u[1], v[0] - 0.95, v[1]], { sashes: 2 })
            : win([...u, ...v], { sashes: 2, tipped: i === k ? [0] : undefined }),
        ),
      ),
      rearS = GARDEN.flatMap((v, i) =>
        rowS.flatMap((u, k) =>
          k ? [win([...u, ...v], { sashes: 2, blind: i === 1 && k === 2 ? 0.45 : undefined, tipped: i + k === 3 ? [1] : undefined })] : [],
        ),
      )
    for (const v of [3.05, 5.9]) rearS.push(win([rowS[0][0] + 0.12, rowS[0][1] - 0.12, v, v + 1.7], { sashes: 1 }))
    const rw = wall(out, W, IN, -1, TOP, BRICK, rearW, fine),
      rs = wall(out, IN, SW, -1, TOP, BRICK, rearS, fine)
    if (fine) garden(out, rw, rs, rowW, rowS)
    for (const [a, b, r] of [
      [NW, W, RW],
      [SW, SE, RS],
    ] as const) {
      wall(out, a, b, -1, TOP, BRICK, [], fine)
      const t = roof(0) - 0.03
      m.face(
        [
          [...a, TOP],
          [...b, TOP],
          [...b, t],
          [r[0], r[1], r[2] - 0.05],
          [...a, t],
        ],
        BRICK,
      )
    }

    // Roof: two slopes meet in the hip above the corner. The ends lean on the neighbours, so the eave does not run round them.
    const nn: V2 = [n.n[0], n.n[1]],
      en: V2 = [e.n[0], e.n[1]],
      corner = (p: V2, a: number, b: number): V3 => [p[0] + nn[0] * a + en[0] * b, p[1] + nn[1] * a + en[1] * b, E],
      eave: V3[] = [
        corner(NE, O, O),
        [...out2(NW, nn, O), E],
        [...out2(W, nn, -O), E],
        corner(IN, -O, -O),
        [...out2(SW, en, -O), E],
        [...out2(SE, en, O), E],
      ],
      tops: V3[] = [P, RW, RW, P, RS, RS]
    m.wear = 0.15
    hips(m, eave, tops, TILE_N, [1, 2, 3, 4, 5])
    hips(m, eave, tops, TILE, [0, 1, 4])
    m.wear = 1
    const soffit = (path: number[], walls: V2[]) => {
      for (let i = 0; i + 1 < path.length; i++) {
        const [a, b] = [eave[path[i]], eave[path[i + 1]]],
          [c, d] = [walls[i], walls[i + 1]],
          low = (p: V3): V3 => [p[0], p[1], p[2] - 0.09]
        m.face([[...c, TOP - 0.05], [...d, TOP - 0.05], low(b), low(a)], WOOD)
        m.face([low(a), low(b), b, a], WOOD)
      }
      gutter(
        m,
        path.map((i): V3 => [eave[i][0], eave[i][1], E + 0.01]),
        fine,
      )
    }
    soffit([5, 0, 1], [SE, NE, NW])
    soffit([2, 3, 4], [W, IN, SW])
    // the ends of the eaves at the two neighbours
    for (const [p, q] of [
      [eave[1], NW],
      [eave[2], W],
      [eave[4], SW],
      [eave[5], SE],
    ] as const) {
      const t: V3[] = [[p[0], p[1], p[2] - 0.09], [...q, TOP - 0.05], [...q, roof(0)], p]
      m.face(t, WOOD)
      m.face([...t].reverse(), WOOD)
    }
    capping(out, P, RW, TILE, fine)
    capping(out, P, RS, TILE, fine)
    capping(out, eave[0], P, TILE, fine)
    if (fine) {
      tube(m, [eave[3], P], 0.05, 6, LEAD)
      // loose tiles bedded along the neighbours' roofs
      for (const [a, b] of [
        [eave[1], RW],
        [eave[2], RW],
        [eave[4], RS],
        [eave[5], RS],
      ])
        tube(m, [a, b], 0.055, 6, TILE)
    }

    // Slate-hung dormers in two rows, those below with white boards over the panes.
    const LOW = { back: 0.2, v: [10.24, 12.2] as V2, glass: [10.36, 11.42] as V2, boards: true, pipe: 0 as const },
      HIGH = { back: 2.45, v: [12.7, 14.58] as V2, glass: [12.92, 14.34] as V2, pipe: 0 as const, gap: 0.015 }
    dormer(out, n, { ...LOW, u: [4.8, 6.95], panes: [2], tile: TILE_N }, fine, win)
    dormer(out, n, { ...LOW, u: [8.24, 12.6], panes: [2, 2], tipped: [0, 3], tile: TILE_N }, fine, win)
    dormer(out, n, { ...LOW, u: [14.4, 18.45], panes: [2, 2], tipped: [1], tile: TILE_N }, fine, win)
    dormer(out, n, { ...HIGH, u: [9, 12.2], panes: [3], tile: TILE_N }, fine, win)
    dormer(out, n, { ...HIGH, u: [15.2, 18.4], panes: [3], tipped: [0, 2], tile: TILE_N }, fine, win)
    dormer(out, e, { ...LOW, u: [0.35, 6.3], panes: [3, 3], tipped: [0, 1, 3] }, fine, win)
    dormer(out, e, { ...LOW, u: [9.93, 15.45], panes: [3, 2], tipped: [0, 3, 4] }, fine, win)
    dormer(out, e, { ...LOW, u: [17.27, 20.5], panes: [3], tipped: [0, 1, 2] }, fine, win)
    dormer(out, e, { ...HIGH, u: [0.6, 4.7], panes: [2, 2], tipped: [0] }, fine, win)
    dormer(out, e, { ...HIGH, u: [10.1, 14.3], panes: [2, 2], tipped: [0] }, fine, win)
    // Towards the garden: five of them under tiles, from the aerial picture.
    const REAR = { cheek: TILE, front: TILE, panes: [2] }
    dormer(out, rw, { ...LOW, ...REAR, u: [1.1, 3.9], boards: false, v: [10.2, 11.6] }, fine, win)
    dormer(out, rw, { ...LOW, ...REAR, u: [4.5, 7.4], boards: false, v: [10.2, 11.6] }, fine, win)
    dormer(out, rs, { ...LOW, ...REAR, u: [1.6, 3.4], boards: false, v: [10.2, 11.6] }, fine, win)
    dormer(out, rs, { ...LOW, ...REAR, u: [5.2, 7.2], boards: false, v: [10.2, 11.6] }, fine, win)
    dormer(
      out,
      rs,
      { ...HIGH, u: [1.6, 6.9], panes: [2, 2], v: [12.3, 13.9], glass: [12.5, 13.7], back: 2.1, front: TILE, cheek: TILE },
      fine,
      win,
    )

    chimneys(m, fine, turnOf(e), turnOf(n))
    if (fine) skylight(out, e)
    return out
  },
})

/** The entrance: a deep niche lined with slabs of stone, the door at its end. */
function porch(m: Mesh, f: Face, d: { u0: number; u1: number; v0: number; v1: number }) {
  const deep = 1.35,
    { u0, u1, v0, v1 } = d,
    q = (u: number, v: number, k: number) => f.at(u, v, -k),
    r = random('porch')
  m.paint({ mat: 'stone', tint: '#6b6250' })
  m.face([q(u0, v0, 0), q(u0, v0, deep), q(u0, v1, deep), q(u0, v1, 0)])
  m.face([q(u1, v0, 0), q(u1, v0, deep), q(u1, v1, deep), q(u1, v1, 0)].reverse())
  m.face([q(u0, v1, 0), q(u0, v1, deep), q(u1, v1, deep), q(u1, v1, 0)], { mat: 'plaster', tint: '#d6d1c4' })
  m.face([q(u0, v0, 0), q(u1, v0, 0), q(u1, v0, deep), q(u0, v0, deep)], { mat: 'paving', tint: '#8b867b' })
  // three slabs side by side in three courses, with open joints
  const rows = [v0 + 0.01, v0 + 0.52, v0 + 1.02, v1 - 0.01]
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < 3; k++) {
      const a = 0.02 + ((deep - 0.02) * i) / 3 + 0.005,
        b = 0.02 + ((deep - 0.02) * (i + 1)) / 3 - 0.005,
        [z0, z1] = [rows[k] + 0.005, rows[k + 1] - 0.005]
      for (const s of [0, 1]) {
        const u = s ? u1 - 0.012 : u0 + 0.012,
          ring = [q(u, z0, a), q(u, z0, b), q(u, z1, b), q(u, z1, a)]
        m.face(s ? ring.reverse() : ring, { ...SLAB, k: 0.86 + r() * 0.2 })
      }
    }
  m.face([q(u0, v0, deep), q(u1, v0, deep), q(u1, v1, deep), q(u0, v1, deep)], { mat: 'paint', tint: '#4a3a2e' })
  const g = new Face(q(0, 0, deep), f.n, f.t)
  g.block(m, u0 + 0.02, v0, u0 + 0.09, v1, 0, 0.07, { mat: 'wood', tint: '#6b4a32' })
  g.block(m, u1 - 0.09, v0, u1 - 0.02, v1, 0, 0.07)
  g.block(m, u0 + 0.09, v1 - 0.4, u1 - 0.09, v1 - 0.32, 0, 0.07)
  g.block(m, u0 + 0.56, v0, u0 + 0.63, v1 - 0.4, 0, 0.07)
  g.block(m, u0 + 0.65, v0 + 0.03, u1 - 0.11, v1 - 0.42, 0, 0.035, { mat: 'wood', tint: '#7a5638' })
  g.block(m, u0 + 0.8, v0 + 0.9, u1 - 0.26, v1 - 0.6, 0.02, 0.04, { mat: 'metal', tint: '#39444a' })
  g.block(m, u0 + 0.11, v0 + 0.9, u0 + 0.54, v1 - 0.42, 0, 0.02, { mat: 'metal', tint: '#39444a' })
  g.block(m, u0 + 0.7, v0 + 0.75, u0 + 0.73, v0 + 1.25, 0.07, 0.1, { mat: 'metal', tint: '#b9bab6' })
  // letter boxes and bells
  const s = new Face(q(u0, 0, 0), f.t)
  s.block(m, 0.35, v0 + 1.05, 0.95, v0 + 1.6, 0.012, 0.03, { mat: 'metal', tint: '#9fa3a3' })
}
/** Two low street cabinets against the wall, left end, right end: measured in the photo, their tops just under the ledge of the corner window. */
const BOXES: V2[] = [
  [21.75, 22.95],
  [23.02, 23.78],
]
function cabinets(m: Mesh, f: Face) {
  const SHELL: Paint = { mat: 'paint', tint: '#a3a398' },
    GAP: Paint = { mat: 'paint', tint: '#6f7069' }
  for (const [a, b] of BOXES) {
    f.block(m, a, -0.2, b, 0.29, 0.04, 0.38, { mat: 'concrete', tint: '#9b968a' })
    f.block(m, a + 0.012, 0.29, b - 0.012, 1.13, 0.05, 0.37, SHELL)
    f.block(m, a - 0.012, 1.13, b + 0.012, 1.17, 0.035, 0.392, { mat: 'paint', tint: '#96968c' })
    // doors: joints all round and between the leaves, slits for air, a lock
    const n = b - a > 1 ? 2 : 1,
      w = (b - a - 0.08) / n
    for (let i = 0; i < n; i++) {
      const [u0, u1] = [a + 0.04 + i * w, a + 0.04 + (i + 1) * w]
      f.panel(m, u0, 0.32, u0 + 0.006, 1.1, 0.372, GAP)
      f.panel(m, u1 - 0.006, 0.32, u1, 1.1, 0.372, GAP)
      f.panel(m, u0, 0.32, u1, 0.326, 0.372, GAP)
      f.panel(m, u0, 1.094, u1, 1.1, 0.372, GAP)
      for (let k = 0; k < 4; k++) f.panel(m, u0 + 0.12, 1.0 + k * 0.02, u1 - 0.12, 1.007 + k * 0.02, 0.373, GAP)
      f.block(m, u0 + 0.05, 0.7, u0 + 0.075, 0.76, 0.37, 0.382, GAP)
    }
  }
}
/** What people have screwed to the walls: boards without names, a vent, gratings of the cellar. */
function trifles(m: Mesh, n: Face, e: Face) {
  const board = (f: Face, u0: number, u1: number, v0: number, v1: number, lines: number) => {
    f.block(m, u0, v0, u1, v1, 0.012, 0.03, { mat: 'paint', tint: '#dcdcd6' })
    // grey strokes where the lettering stands: names stay out
    for (let i = 0; i < lines; i++) {
      const v = v1 - ((i + 0.6) * (v1 - v0)) / lines,
        w = (u1 - u0) * (0.3 + ((i * 7) % 5) * 0.035),
        c = (u0 + u1) / 2
      f.panel(m, c - w, v - 0.012, c + w, v + 0.012, 0.032, { mat: 'paint', tint: '#85858a' })
    }
  }
  board(n, 12.4, 12.9, 1.52, 2.5, 5)
  board(n, 12.95, 13.45, 2.2, 2.5, 3)
  board(e, 23.3, 23.82, 1.4, 2.42, 5)
  board(e, 22.74, 23.25, 2.1, 2.42, 3)
  const grid = (f: Face, u0: number, u1: number, v0: number, v1: number, p: Paint) => {
    f.block(m, u0, v0, u1, v1, 0, 0.012, p)
    const k = Math.round((v1 - v0) / 0.055)
    for (let i = 0; i < k; i++) f.block(m, u0 + 0.025, v0 + 0.018 + i * 0.055, u1 - 0.025, v0 + 0.04 + i * 0.055, 0.012, 0.024)
  }
  grid(e, 18.17, 18.6, 5.42, 5.86, { mat: 'metal', tint: '#4b3b37' })
  for (const u of [1.8, 4.4, 7.1, 9.8, 12.4, 15.2]) e.block(m, u, 0.22, u + 0.36, 0.36, 0, 0.008, INSIDE)
  for (const u of [3, 6, 8.7, 14.9, 18.2]) n.block(m, u, 0.42, u + 0.36, 0.56, 0, 0.008, INSIDE)
}
/** Balcony, back door and pipes on the two garden walls. */
function garden(out: Part, rw: Face, rs: Face, rowW: V2[], rowS: V2[]) {
  const m = out.m,
    c = (rowW[1][0] + rowW[1][1]) / 2,
    IRON: Paint = { mat: 'paint', tint: '#cfd2cf' }
  for (const v of [3.24, 6.05]) {
    rw.block(m, c - 1.35, v - 0.16, c + 1.35, v, 0, 1.15, { mat: 'concrete', tint: '#b4b0a5' })
    const posts: V3[][] = [
      [rw.at(c - 1.32, v + 0.98, 0.02), rw.at(c - 1.32, v + 0.98, 1.1), rw.at(c + 1.32, v + 0.98, 1.1), rw.at(c + 1.32, v + 0.98, 0.02)],
    ]
    for (const p of posts) for (let i = 0; i + 1 < p.length; i++) tube(m, [p[i], p[i + 1]], 0.022, 6, IRON)
    for (let u = c - 1.32; u <= c + 1.33; u += 0.12) rw.block(m, u - 0.007, v, u + 0.007, v + 0.97, 1.093, 1.107, IRON)
    for (const u of [c - 1.32, c + 1.32])
      for (let d = 0.12; d < 1.08; d += 0.12) rw.block(m, u - 0.007, v, u + 0.007, v + 0.97, d - 0.007, d + 0.007, IRON)
  }
  const [a, b] = rowS[0]
  rs.block(m, a, 0.25, b, 2.5, 0, 0.012, { mat: 'paint', tint: '#5f6a63' })
  rs.block(m, a - 0.07, 0.25, a, 2.57, 0, 0.05, WHITE)
  rs.block(m, b, 0.25, b + 0.07, 2.57, 0, 0.05, WHITE)
  rs.block(m, a, 2.5, b, 2.57, 0, 0.05, WHITE)
  rs.block(m, a + 0.16, 1.3, b - 0.16, 2.3, 0.012, 0.02, { mat: 'metal', tint: '#3a444a' })
  rs.block(m, b - 0.14, 1.2, b - 0.1, 1.26, 0.012, 0.07, { mat: 'metal', tint: '#b9bab6' })
  rs.block(m, a - 0.35, 2.68, b + 0.35, 2.78, 0, 0.95, { mat: 'concrete', tint: '#a8a499' })
  rs.block(m, a - 0.2, -0.4, b + 0.2, 0.25, 0, 0.9, { mat: 'concrete', tint: '#9a968c' })
  downpipe(m, rw, 0.3, E - 0.06, 0, O + 0.07)
  downpipe(m, rs, 12, E - 0.06, 0, O + 0.07)
}
function chimneys(m: Mesh, fine: boolean, along: number, across: number) {
  // middle, length along its wing, depth, top
  for (const [x, y, w, d, top, turn] of [
    [118.12, 161.78, 1.3, 0.55, 17.45, along],
    [114.9, 155.2, 0.7, 0.55, 17.35, along],
    [112.85, 166.5, 0.66, 0.6, 18.4, across],
    [105.6, 170.1, 0.55, 0.8, 17.1, across],
    [105.32, 169.2, 0.55, 0.8, 17.1, across],
    [112.85, 147.95, 0.6, 1.1, 16.98, across],
  ] as const) {
    box(m, [x, y, 14.2], w, d, top - 14.2, turn, CHIMNEY)
    if (!fine) continue
    box(m, [x, y, top - 0.16], w + 0.05, d + 0.05, 0.075, turn, CHIMNEY, true)
    box(m, [x, y, top], w + 0.07, d + 0.07, 0.05, turn, { mat: 'concrete', tint: '#6f6a62' }, true)
    const k = w > d ? Math.round(w / 0.45) : 1,
      l = w > d ? 1 : Math.round(d / 0.6)
    for (let i = 0; i < k; i++)
      for (let j = 0; j < l; j++) {
        const a = ((i + 0.5) / k - 0.5) * w * 0.9,
          b = ((j + 0.5) / l - 0.5) * d * 0.9,
          p: V3 = [x + a * Math.cos(turn) - b * Math.sin(turn), y + a * Math.sin(turn) + b * Math.cos(turn), top + 0.05]
        box(m, p, 0.2, 0.2, 0.1, turn, { mat: 'paint', tint: '#2f2c2a' })
      }
  }
}
/** The one roof window on the street side. */
function skylight(out: Part, e: Face) {
  const m = out.m,
    l = Math.hypot(1, 1.085),
    s = 1.085 / l,
    c = 1 / l,
    u = 18.3,
    d = 3.95,
    f = new Face(e.at(u, roof(d), -d), [e.n[0] * s, e.n[1] * s, c], e.t)
  f.block(m, -0.33, -0.42, 0.33, 0.42, 0, 0.05, LEAD)
  f.block(m, -0.27, -0.36, 0.27, 0.36, 0.05, 0.085, { mat: 'metal', tint: '#4c5054' })
  out.panes.add(f, -0.21, -0.3, 0.21, 0.3, 0.09, { ...PANE, room: 'dark' }, 0.4)
}
