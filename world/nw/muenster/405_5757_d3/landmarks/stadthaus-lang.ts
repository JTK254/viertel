// The long slab on Heinrich-Bruening-Strasse: a glazed ground floor behind free pillars, six office storeys in the same
// concrete grid as the tower, a sloping bronze edge all round and a low metal roof house on top.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, prism, random, sweep } from '../../../../../kit/shapes.ts'
import { DESKS, FOYER, furnish, room, SHOP } from './stadthaus-raeume.ts'
import { behind, BRONZE, ceiling, CLINKER, CONCRETE, cowl, field, FOOT, GREY, level, pane, railing, rectHole, ROOF, sheet, shopfront, side, solid, type Rect } from './stadthaus-teile.ts' // prettier-ignore

const W = 18.15,
  L = 44.2, // of the street front
  N = 54.2, // of the courtyard side, which runs on as far as the north wing
  G = 4.2,
  H = 3.02,
  FL = 6,
  BEAM = G + FL * H, // 22.32
  EAVE = BEAM + 0.45,
  TOP = 24,
  FLAT = 23.4,
  END = 0.6,
  PIER = 0.5,
  BACK = 2, // depth of the open ground floor
  /** Door sills of the eight shops: the street climbs by 0.7 m from Klemensstrasse to the tower. */
  STEP = [-0.3, -0.25, -0.2, -0.17, 0.05, 0.22, 0.2, 0.39]
/** Outline; the corner by the tower runs on into it. */
const RING: V2[] = [
  [0, 0],
  [W, 0],
  [W, L],
  [14.74, L],
  [14.74, 50.2],
  [6.45, 50.2],
  [4, N],
  [0, N],
]

function grid(p: Part, a: V2, b: V2, bays: number, fine: boolean, seed: string, hidden: (y0: number, y1: number) => number) {
  const { f, L: len } = side(a, b),
    m = p.m,
    r = random(seed),
    w = (len - 2 * END - (bays - 1) * PIER) / bays,
    kinds = [0, 1, 2, 3, 4].map(i => field(w, H, fine, 0.11 + i * 0.17)),
    yAt = (u: number) => a[1] + ((b[1] - a[1]) * u) / len
  for (let i = 0; i < bays; i++) {
    const u = END + i * (w + PIER),
      [y0, y1] = [yAt(u), yAt(u + w)].sort((s, t) => s - t),
      from = hidden(y0, y1)
    for (let k = 0; k < FL; k++) if (G + (k + 1) * H > from + 0.2) p.on(f, r.pick(kinds), u, G + k * H)
    if (i && fine) f.block(m, u - PIER, FOOT, u, EAVE, -0.36, 0.2, CONCRETE)
    else if (i) f.panel(m, u - PIER, FOOT, u, EAVE, 0.1, CONCRETE)
  }
  for (const u of [0, len - END]) f.block(m, u, G - 0.05, u + END, BEAM, -0.36, 0.06, CLINKER)
  f.block(m, 0, BEAM, len, EAVE, -0.36, 0.1, CONCRETE)
  return { f, w }
}

export function slab(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    street = grid(p, [W, 0], [W, L], 8, fine, 'street', () => 0),
    court = grid(p, [0, N], [0, 0], 10, fine, 'court', (y0, y1) =>
      y1 < 3.85 ? 14.1 : y1 < 11.08 ? 10.75 : y0 > 49 ? 13.9 : y0 > 43.5 ? 10.75 : 0,
    )

  // ---- street: pillars in front, shops two metres behind them, a deep lintel between
  const x = W - BACK,
    inner = side([x, 0.4], [x, L]),
    grey: Paint = { mat: 'stone', tint: '#8f8c86' },
    shopAt = (i: number) => END + i * (street.w + PIER) - 0.35
  street.f.block(m, 0, G - 0.6, L, G, -0.42, -0.04, CONCRETE)
  if (fine) {
    const cuts = Array.from({ length: 8 }, (_, i): Rect => [shopAt(i), STEP[i], shopAt(i) + street.w - 0.1, G - 1.03])
    sheet(m, inner.f, [0, FOOT, inner.L, G - 0.55], cuts, grey, { mat: 'plaster', tint: '#8d8a81' })
    // the corner has glass on two sides; the others are one or two fields wide
    const [xi, y] = [x - 0.08, (i: number) => 0.4 + shopAt(i) - 0.25]
    for (const [i, k, look, kind] of [
      [0, 1, SHOP, 'shop'],
      [1, 2, FOYER, 'foyer'],
      [3, 1, SHOP, 'shop'],
      [4, 2, DESKS, 'desks'],
      [6, 2, SHOP, 'shop'],
    ] as const) {
      const r = [i ? xi - 5.4 : 5.95, i ? y(i) : 0.45, xi, y(i + k) - 0.05]
      room(p, r, i ? 'E' : 'SE', STEP[i + k - 1], G - 0.57, look)
      furnish(p, r, i ? 'E' : 'S', STEP[i + k - 1], G - 0.57, kind, i)
    }
  } else inner.f.panel(m, 0, FOOT, inner.L, G - 0.55, 0, grey)
  for (let i = 0; i < 8; i++) {
    const floor = STEP[[0, 2, 2, 3, 5, 5, 7, 7][i]], // of the room behind, which may span two fields
      shop = shopfront(street.w - 0.1, G - 1.03 - STEP[i], 3, fine, i * 0.27, i % 3 === 1 ? 1 : -1, 'clear', 0.14 + floor - STEP[i])
    p.on(inner.f, shop, shopAt(i), STEP[i], fine ? 0 : 0.03)
  }
  for (const u of [0, L - 0.5]) street.f.block(m, u, FOOT, u + 0.5, G, -0.5, 0.06, CONCRETE)
  ceiling(m, [[x - 0.2, 0], [W - 0.1, 0], [W - 0.1, L], [x - 0.2, L]], G - 0.55) // prettier-ignore

  // ---- courtyard side, ground floor
  for (let i = 0; i < 10; i++) {
    const u = END + i * (court.w + PIER),
      y = N - u
    if (y < 11.5 || y - court.w > 43.4) continue
    // the glass stands well back between the piers
    court.f.panel(m, u, FOOT, u + court.w, 0.3, -0.6, grey)
    court.f.block(m, u, G - 0.45, u + court.w, G, -0.7, -0.04, CONCRETE)
    court.f.block(m, u - PIER, FOOT, u, G, -0.7, -0.3, CONCRETE)
    p.on(court.f, shopfront(court.w, G - 0.75, 4, fine, 0.4, i === 5 ? 1 : -1, 'clear'), u, 0.3, -0.6)
    if (fine) {
      behind(m, court.f, u - PIER, 0, u, G, -0.71)
      behind(m, court.f, u, 0, u + court.w, 0.32, -0.65)
    }
  }

  if (fine) {
    const r = [0.72, 11.4, 6, 43.2]
    room(p, r, 'W', 0.3, G - 0.46, DESKS)
    furnish(p, r, 'W', 0.3, G - 0.46, 'desks', 7)
  }

  // ---- south end: closed brick, one small window per storey, glass at the foot
  const s = side([0, 0], [W, 0]),
    white: Paint = { mat: 'paint', tint: '#e7e6e1' },
    holes: Rect[] = []
  for (let k = 0; k < FL; k++) {
    const [u, v, e] = [W - 3.3, G + k * H + 1.3, 0.95]
    holes.push([u, v, u + e, v + e])
    if (fine) {
      s.f.block(m, u - 0.02, v - 0.05, u + e + 0.02, v + 0.02, -0.3, 0.05, white)
      m.face([s.f.at(u, v, 0), s.f.at(u, v, -0.3), s.f.at(u, v + e, -0.3), s.f.at(u, v + e, 0)], white)
      m.face([s.f.at(u + e, v, -0.3), s.f.at(u + e, v, 0), s.f.at(u + e, v + e, 0), s.f.at(u + e, v + e, -0.3)], white)
      m.face([s.f.at(u, v + e, 0), s.f.at(u, v + e, -0.3), s.f.at(u + e, v + e, -0.3), s.f.at(u + e, v + e, 0)], white)
    }
    p.panes.add(s.f, u, v, u + e, v + e, fine ? -0.28 : 0.02, pane('office', '#e7e6e1', { fw: 0.08 }), k * 0.13)
  }
  m.face([s.f.at(0, G), s.f.at(W, G), s.f.at(W, BEAM), s.f.at(0, BEAM)], CLINKER, fine ? holes.map(h => rectHole(s.f, h)) : [])
  s.f.block(m, 0, BEAM, W, EAVE, -0.3, 0.1, CONCRETE)
  s.f.block(m, 5.88, G - 0.6, W, G, -0.42, -0.04, CONCRETE)
  s.f.panel(m, 5.8, FOOT, x, STEP[0], -0.4, { mat: 'stone', tint: '#8f8c86' })
  p.on(s.f, shopfront(x - 5.9, G - 0.58 - STEP[0], 6, fine, 0.9, 4, 'clear'), 5.9, STEP[0], -0.4)
  if (fine) behind(m, s.f, 5.8, FOOT, x, STEP[0], -0.45)

  // ---- north return and the recess in front of the tower
  const n = side([W, L], [14.74, L])
  n.f.panel(m, 0, FOOT, n.L, BEAM, 0, CLINKER)
  n.f.block(m, 0, BEAM, n.L, EAVE, -0.3, 0.1, CONCRETE)
  const g = side([14.74, L], [14.74, 50.2])
  g.f.panel(m, 0, FOOT, g.L, EAVE, 0, CLINKER)
  p.on(g.f, shopfront(2.6, 3.2, 2, fine, 0.5, 0), 1.1, 0.15, 0.06)
  for (let k = 0; k < FL; k++) p.panes.add(g.f, 1.1, G + k * H + 0.5, 3.7, G + k * H + 2.5, 0.04, pane('dark', '#e2ded3', { sashes: 2, fw: 0.09 }), k * 0.17) // prettier-ignore
  for (const [a, b] of [
    [
      [4, N],
      [0, N],
    ],
    [
      [6.45, 50.2],
      [4, N],
    ],
  ] as [V2, V2][]) {
    // prettier-ignore
    const q = side(a, b)
    q.f.panel(m, 0, 10, q.L, BEAM, 0, CLINKER)
    q.f.block(m, 0, BEAM, q.L, EAVE, -0.3, 0.08, CONCRETE)
  }

  // ---- roof: sloping bronze edge with standing seams, flat felt behind it, the low roof house
  sweep(m, RING, [[0.05, 0], [0.18, 0], [0.18, 0.09], [-0.42, TOP - EAVE - 0.08], [-0.42, TOP - EAVE], [-0.72, TOP - EAVE], [-0.72, FLAT - EAVE]], EAVE, BRONZE, true) // prettier-ignore
  if (fine)
    for (const [a, b] of [
      [RING[0], RING[1]],
      [RING[1], RING[2]],
      [RING[7], RING[0]],
    ] as [V2, V2][]) {
      // prettier-ignore
      const q = side(a, b),
        k = Math.round(q.L / 0.62)
      m.paint({ mat: 'metal', tint: '#4c3e37' })
      for (let i = 1; i < k; i++) {
        const u = (q.L * i) / k,
          at = (o: number, up: boolean, lift: number) =>
            q.f.at(u + o, EAVE + (up ? TOP - EAVE - 0.08 : 0.09) + lift * 0.4, (up ? -0.42 : 0.18) + lift)
        m.face([at(-0.014, false, 0.03), at(0.014, false, 0.03), at(0.014, true, 0.03), at(-0.014, true, 0.03)])
        m.face([at(-0.014, false, 0), at(-0.014, false, 0.03), at(-0.014, true, 0.03), at(-0.014, true, 0)])
        m.face([at(0.014, false, 0.03), at(0.014, false, 0), at(0.014, true, 0), at(0.014, true, 0.03)])
      }
    }
  m.face(level(RING, FLAT), ROOF)
  const [x0, x1, y0, y1, lo, hi] = [5.05, 13.5, 6.2, 40.8, 25.65, 26.05],
    mid = (x0 + x1) / 2,
    RIB: Paint = { mat: 'metal', tint: '#5d5f69' }
  prism(m, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], FLAT, lo, { mat: 'metal', tint: '#5b4a45' }, false) // prettier-ignore
  const e = 0.18
  m.face([[x0 - e, y0 - e, lo], [mid, y0 - e, hi], [mid, y1 + e, hi], [x0 - e, y1 + e, lo]].map(q => [q[0], q[1], q[2]] as const), RIB) // prettier-ignore
  m.face([[mid, y0 - e, hi], [x1 + e, y0 - e, lo], [x1 + e, y1 + e, lo], [mid, y1 + e, hi]].map(q => [q[0], q[1], q[2]] as const), RIB) // prettier-ignore
  sweep(m, [[x0 - e, y0 - e], [x1 + e, y0 - e], [x1 + e, y1 + e], [x0 - e, y1 + e]], [[-0.1, -0.16], [0, -0.16], [0.02, 0.02], [-0.1, 0.04]], lo, { mat: 'metal', tint: '#7b4f42' }, true) // prettier-ignore
  for (const [y, k] of [
    [y0 - e, -1],
    [y1 + e, 1],
  ] as V2[])
    // prettier-ignore
    m.face(k < 0 ? [[x0 - e, y, lo], [x1 + e, y, lo], [mid, y, hi]] : [[x1 + e, y, lo], [x0 - e, y, lo], [mid, y, hi]], {
      mat: 'metal',
      tint: '#5b4a45',
    })
  if (fine) {
    for (let y = y0; y < y1; y += 0.72)
      for (const s of [-1, 1]) {
        const o = s * (mid - x0 + e)
        m.face(
          s > 0
            ? [[mid, y, hi + 0.05], [mid + o, y, lo + 0.05], [mid + o, y + 0.1, lo + 0.05], [mid, y + 0.1, hi + 0.05]]
            : [[mid + o, y, lo + 0.05], [mid, y, hi + 0.05], [mid, y + 0.1, hi + 0.05], [mid + o, y + 0.1, lo + 0.05]],
          { mat: 'metal', tint: '#686a74' },
        ) // prettier-ignore
      }
    // coolers behind a screen at its north end, and the railed way to the tower
    const pale: Paint = { mat: 'metal', tint: '#c3c6c6' }
    for (const [a, b] of [
      [
        [x0, 41],
        [x0, 43.6],
      ],
      [
        [x0, 43.6],
        [x1, 43.6],
      ],
      [
        [x1, 43.6],
        [x1, 41],
      ],
    ] as [V2, V2][]) {
      // prettier-ignore
      const [cx, cy] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      box(m, [cx, cy, FLAT + 0.2], Math.abs(b[0] - a[0]) + 0.08, Math.abs(b[1] - a[1]) + 0.08, 1.5, 0, pale)
    }
    box(m, [7.4, 42.3, FLAT], 2.3, 1.5, 1.35, 0, { mat: 'metal', tint: '#dadcd9' })
    box(m, [11, 42.3, FLAT], 3, 0.9, 1.1, 0, { mat: 'metal', tint: '#dadcd9' })
    const rail = railing(4.6, 1.05, fine, { mat: 'metal', tint: '#8f9393' })
    p.put(rail, [6.2, 48.4, FLAT], -0.2)
    p.put(rail, [6.2, 43.9, FLAT], Math.PI / 2)
    p.put(rail, [11, 43.9, FLAT], Math.PI / 2)
    const c = cowl(fine)
    for (const [a, b] of [
      [2.2, 8],
      [2.1, 14],
      [2.4, 20.5],
      [2.2, 27],
      [2.3, 33.5],
      [2, 40],
      [2.6, 47],
      [15.9, 9],
      [16.2, 15],
      [15.8, 21.5],
      [16, 28],
      [15.7, 34.5],
      [16.1, 40],
      [4.6, 3],
      [9.8, 2.6],
      [13.6, 3.4],
      [mid - 1.5, 9],
    ] as V2[])
      // prettier-ignore
      p.put(c, [a, b, a > x0 && a < x1 && b > y0 ? hi - 0.15 : FLAT])
    box(m, [mid - 0.6, 14.5, hi - 0.15], 0.8, 1, 0.7, 0, { mat: 'metal', tint: '#4a4b52' })
    box(m, [2.6, 50.5, FLAT], 1.7, 1.5, 0.45, 0, GREY)
  }
  solid(p, 0, 0, x - 0.05, N - 0.1, FOOT, G)
  solid(p, 0, 0, W, L, G - 0.6, TOP)
  for (let i = 0; i <= 8; i++) {
    const y = i === 0 ? 0.25 : i === 8 ? L - 0.25 : END + i * (street.w + PIER) - PIER / 2
    solid(p, W - 0.42, y - 0.25, W + 0.2, y + 0.25, FOOT, G)
  }
  solid(p, x - 0.1, L - 0.2, W, L, FOOT, G)
  return p
}
