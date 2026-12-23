// The tower: ten office storeys in a concrete grid over a tall ground floor, end walls of brick that bulge a little,
// and on top a glazed double storey behind loggias, once the staff canteen and today a café.
// Axes of its own: origin in the middle of the south end wall, y to the north. It stands turned by 2.7 degrees against the long slab.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep } from '../../../../../kit/shapes.ts'
import { DESKS, FOYER, furnish, room } from './stadthaus-raeume.ts'
import { behind, BRONZE, ceiling, CLINKER, CONCRETE, DARK, field, FOOT, GREY, level, pane, railing, rectHole, shopfront, side, solid, type Rect } from './stadthaus-teile.ts' // prettier-ignore

export const [HALF, LONG] = [6.85, 27.8]
const G = 4.1, // underside of the first office storey's beam
  H = 3.1,
  TOP = G + 10 * H, // floor of the loggias, 35.1
  EAVE = 41.4,
  END = 0.65, // brick return of the end walls
  PIER = 0.42,
  SILL = 0.5, // floor of the ground floor, just above the pavement at the Syndikatplatz
  BAY = (LONG - 2 * END - 4 * PIER) / 5,
  OUT = 0.32, // how far the piers stand out
  MID = 1.35, // half width of the middle field of the end walls
  BULGE = 0.5,
  DEEP = 1.25 // of the loggias
const PALE: Paint = { mat: 'roof-flat', tint: '#a4ab9d' }
/** The end wall's line: three flat fields, the middle one half a metre further out. */
const line = (north: boolean, out = 0): V2[] => {
  const s: V2[] = [
    [-HALF, 0 - out],
    [-MID, -BULGE - out],
    [MID, -BULGE - out],
    [HALF, 0 - out],
  ]
  return north ? s.map(([x, y]): V2 => [-x, LONG - y]) : s
}

/** Long side: five fields between piers. West has the stairs next to its south end. */
function flank(p: Part, west: boolean, fine: boolean) {
  const { f } = west ? side([-HALF, LONG], [-HALF, 0]) : side([HALF, 0], [HALF, LONG]),
    m = p.m,
    r = random(west ? 'west' : 'east'),
    kinds = [0, 1, 2].map(i => field(BAY, H, fine, 0.17 + i * 0.31)),
    core = field(BAY, H, fine, 0.4, 'core'),
    rail = railing(BAY, 1.02, fine),
    shop = shopfront(BAY, G - 0.35 - SILL, 3, fine, 0.3, 1, 'clear'),
    shop2 = shopfront(BAY, G - 0.35 - SILL, 3, fine, 0.6, -1, 'clear'),
    at = (i: number) => END + i * (BAY + PIER)
  for (const u of [0, LONG - END]) {
    f.block(m, u, FOOT, u + END, TOP, -0.4, 0.1, CLINKER)
    f.block(m, u - 0.02, TOP, u + END + 0.02, TOP + 0.05, -0.4, 0.14, BRONZE)
    f.block(m, u, TOP + 0.05, u + END, EAVE, -DEEP, 0.1, CONCRETE)
  }
  for (let i = 0; i < 5; i++) {
    const u = at(i),
      stairs = west && i === 4
    for (let k = 0; k < 10; k++) p.on(f, stairs ? core : r.pick(kinds), u, G + k * H)
    if (i) {
      // pier from the pavement to above the roof edge
      f.block(m, u - PIER, FOOT, u, EAVE + 0.02, -0.4, OUT, CONCRETE)
      f.block(m, u - PIER - 0.04, EAVE + 0.02, u + 0.04, EAVE + 0.12, -0.4, OUT + 0.05, BRONZE)
      // inside the loggia it goes on as a wall
      f.block(m, u - PIER + 0.06, TOP, u - 0.06, EAVE - 0.8, -DEEP, -0.4, CONCRETE)
    }
    // ground floor: glass under a deep lintel, a step back from the beams
    f.panel(m, u, FOOT, u + BAY, SILL, -0.45, { mat: 'stone', tint: '#8b8a86' })
    f.block(m, u, G - 0.35, u + BAY, G, -0.5, -0.06, CONCRETE)
    if (stairs) f.panel(m, u, SILL, u + BAY, G - 0.35, -0.45, CLINKER)
    else p.on(f, i % 2 ? shop : shop2, u, SILL, -0.45)
    if (fine && i) behind(m, f, u - PIER, 0, u, G, -0.5)
    if (fine) behind(m, f, u, 0, u + BAY, SILL + 0.02, -0.5)
    // loggia: floor, railing, slim white post, glass wall set back, top beam
    m.face([f.at(u, TOP + 0.42, 0), f.at(u + BAY, TOP + 0.42, 0), f.at(u + BAY, TOP + 0.42, -DEEP), f.at(u, TOP + 0.42, -DEEP)], {
      mat: 'concrete',
      tint: '#9b9a95',
    })
    f.block(m, u, TOP, u + BAY, TOP + 0.42, -DEEP, 0, CONCRETE)
    f.block(m, u, TOP + 0.38, u + BAY, TOP + 0.44, -0.1, 0.06, BRONZE)
    p.on(f, rail, u, TOP + 0.44, 0.02)
    f.block(m, u, EAVE - 0.85, u + BAY, EAVE, -DEEP, 0, CONCRETE)
    if (fine) {
      const q = f.at(u + BAY / 2, TOP + 0.42, -0.25)
      lathe(
        m,
        q,
        [
          [0.07, 0],
          [0.07, EAVE - 0.85 - TOP - 0.42],
        ],
        10,
        { mat: 'paint', tint: '#eceae4' },
      )
    }
    glazing(p, f, u, TOP + 0.42, u + BAY, EAVE - 0.85, -DEEP + 0.02, 4, fine, i)
  }
}
/** Two storeys of dark framed glass with a dark band where the gallery floor runs. */
function glazing(p: Part, f: Face, u0: number, v0: number, u1: number, v1: number, d: number, n: number, fine: boolean, seed: number) {
  const m = p.m,
    mid = v0 + (v1 - v0) * 0.44,
    s = (u1 - u0) / n
  if (!fine) {
    p.panes.add(f, u0, v0, u1, v1, d, pane('dark', '#2b2e31', { sashes: n, transom: 0.5, fw: 0.1 }), 0.2)
    return
  }
  f.block(m, u0, mid - 0.25, u1, mid + 0.25, d - 0.02, d + 0.05, DARK)
  f.block(m, u0, v0, u1, v0 + 0.08, d - 0.02, d + 0.06, DARK)
  f.block(m, u0, v1 - 0.08, u1, v1, d - 0.02, d + 0.06, DARK)
  for (let i = 0; i <= n; i++)
    f.block(m, Math.max(u0, u0 + i * s - 0.04), v0, Math.min(u1, u0 + i * s + 0.04), v1, d - 0.02, d + 0.09, DARK)
  for (let i = 0; i < n; i++) {
    const [a, b] = [u0 + i * s + 0.04, u0 + (i + 1) * s - 0.04],
      k = (seed * 0.23 + i * 0.17) % 1,
      t = mid + 0.25 + (v1 - mid) * 0.45,
      kind = (seed * 2 + i * 3) % 7 === 1 ? 'hall' : 'dark'
    p.panes.add(f, a, v0 + 0.08, b, mid - 0.25, d, pane(kind, '#2b2e31', { fw: 0.03 }), k)
    p.panes.add(f, a, mid + 0.25, b, t, d, pane('dark', '#2b2e31', { fw: 0.03 }), k)
    p.panes.add(f, a, t, b, v1 - 0.08, d, pane('dark', '#2b2e31', { fw: 0.03 }), k)
    f.block(m, a, t - 0.02, b, t + 0.03, d, d + 0.05, DARK)
  }
}

/** End wall: closed brick below, three glazed fields between concrete posts above. */
function end(p: Part, north: boolean, fine: boolean) {
  const m = p.m,
    pts = line(north)
  for (let i = 0; i < 3; i++) {
    const { f, L } = side(pts[i], pts[i + 1]),
      slit = north && i === 1,
      holes: Rect[] = []
    if (slit) {
      // the tall window of the north end sits deep between the two brick walls
      const d = -0.95
      for (const [u, n] of [
        [0, 1],
        [L, -1],
      ] as const) {
        // prettier-ignore
        const a = [f.at(u, FOOT, 0), f.at(u, FOOT, d), f.at(u, TOP, d), f.at(u, TOP, 0)]
        m.face(n > 0 ? a : a.reverse(), CLINKER)
      }
      f.panel(m, 0, FOOT, L, 0.45, d, { mat: 'stone', tint: '#8b8a86' })
      p.on(f, shopfront(L, G - 0.45, 2, fine, 0.7, 1, 'dark'), 0, 0.45, d)
      for (let k = 0; k < 10; k++) {
        const v = G + k * H
        f.panel(m, 0, v, L, v + 1.35, d, { mat: 'paint', tint: '#5b636b' })
        p.panes.add(f, 0.1, v + 1.42, L - 0.1, v + H - 0.06, d + 0.01, pane('dark', '#2b2e31', { fw: 0.05 }), k * 0.09)
        if (fine) {
          f.block(m, 0, v + 1.33, L, v + 1.42, d, d + 0.06, DARK)
          f.block(m, 0, v - 0.06, L, v + 0.03, d, d + 0.06, DARK)
        }
      }
      for (const u of [0, L - 0.1]) f.block(m, u, G, u + 0.1, TOP, d, d + 0.09, DARK)
      f.block(m, 0, TOP - 0.1, L, TOP, d, 0, DARK)
    } else {
      // on the south end a small square window per storey, near the street
      if (!north && i === 2)
        for (let k = 0; k < 10; k++) {
          const [u, v, s] = [L - 2.9, G + k * H + 1.35, 0.95]
          holes.push([u, v, u + s, v + s])
          if (!fine) continue
          const W: Paint = { mat: 'paint', tint: '#e7e6e1' }
          f.block(m, u - 0.02, v - 0.05, u + s + 0.02, v + 0.02, -0.3, 0.05, W)
          m.face([f.at(u, v, 0), f.at(u, v, -0.3), f.at(u, v + s, -0.3), f.at(u, v + s, 0)], W)
          m.face([f.at(u + s, v, -0.3), f.at(u + s, v, 0), f.at(u + s, v + s, 0), f.at(u + s, v + s, -0.3)], W)
          m.face([f.at(u, v + s, 0), f.at(u, v + s, -0.3), f.at(u + s, v + s, -0.3), f.at(u + s, v + s, 0)], W)
          p.panes.add(f, u, v, u + s, v + s, -0.28, pane('office', '#e7e6e1', { fw: 0.08 }), k * 0.07)
        }
      if (!fine) for (const [a, b, c, e] of holes) p.panes.add(f, a, b, c, e, 0.02, pane('office'), 0.5)
      m.face([f.at(0, FOOT), f.at(L, FOOT), f.at(L, TOP), f.at(0, TOP)], CLINKER, fine ? holes.map(h => rectHole(f, h)) : [])
    }
    // top storeys
    const [a, b] = [i === 0 ? 0.7 : 0.16, i === 2 ? L - 0.7 : L - 0.16],
      d = -0.22
    f.block(m, 0, TOP + 0.05, a, EAVE, d - 0.3, 0, CONCRETE)
    f.block(m, b, TOP + 0.05, L, EAVE, d - 0.3, 0, CONCRETE)
    f.block(m, a, EAVE - 0.8, b, EAVE, d - 0.3, 0, CONCRETE)
    f.block(m, a, TOP + 0.05, b, TOP + 0.2, d - 0.3, 0, CONCRETE)
    // a dark panel towards the corner
    const [ga, gb] = [i === 0 ? a + 0.45 : a, i === 2 ? b - 0.45 : b]
    if (i === 0) f.block(m, a, TOP + 0.2, ga, EAVE - 0.8, d - 0.1, d + 0.05, { mat: 'paint', tint: '#3d4247' })
    if (i === 2) f.block(m, gb, TOP + 0.2, b, EAVE - 0.8, d - 0.1, d + 0.05, { mat: 'paint', tint: '#3d4247' })
    glazing(p, f, ga, TOP + 0.2, gb, EAVE - 0.8, d, i === 1 ? 2 : 3, fine, i + 3)
    p.on(f, railing(gb - ga + (i === 1 ? 0.3 : 0.1), 1.02, fine), i === 1 ? ga - 0.15 : i === 0 ? ga : ga - 0.1, TOP + 0.12, 0.05)
  }
  // drip edge between brick and glass
  sweep(m, pts, [[0, 0], [0.07, 0], [0.07, 0.06], [0, 0.09]], TOP, BRONZE) // prettier-ignore
}

/** Roof with its plant: a long open cage of louvres with coolers inside. */
function top(p: Part, fine: boolean) {
  const m = p.m,
    s = line(false),
    n = line(true),
    ring: V2[] = [...s, ...n]
  m.face(level(ring, EAVE), PALE)
  sweep(m, ring, [[0, 0], [0.12, 0], [0.12, 0.12], [-0.28, 0.14], [-0.28, 0.02]], EAVE - 0.02, BRONZE, true) // prettier-ignore
  const cage: Paint = { mat: 'metal', tint: '#a9aeae' },
    [x0, x1, y0, y1] = [-1.2, 1.5, 3.8, 24.4]
  if (!fine) {
    box(m, [0.15, 14.1, EAVE], x1 - x0, y1 - y0, 1.9, 0, cage)
    return
  }
  // a low plinth, the louvred sides, posts and a grid of beams over it
  prism(m, [[-3.9, 2.6], [3.4, 2.6], [3.4, 25.4], [-3.9, 25.4]], EAVE, EAVE + 0.16, PALE) // prettier-ignore
  const Z = EAVE + 0.16
  for (const [a, b] of [
    [
      [x0, y0],
      [x1, y0],
    ],
    [
      [x1, y0],
      [x1, y1],
    ],
    [
      [x1, y1],
      [x0, y1],
    ],
    [
      [x0, y1],
      [x0, y0],
    ],
  ] as [V2, V2][]) {
    // prettier-ignore
    const { f, L } = side(a, b)
    f.panel(m, 0, Z + 0.25, L, Z + 1.55, -0.12, { mat: 'metal', tint: '#7b8081' })
    f.block(m, 0, Z + 1.75, L, Z + 1.85, -0.08, 0.02, cage)
    for (let v = 0.3; v < 1.6; v += 0.16)
      m.face([f.at(0, Z + v, 0), f.at(L, Z + v, 0), f.at(L, Z + v + 0.13, -0.1), f.at(0, Z + v + 0.13, -0.1)], cage)
    const k = Math.max(1, Math.round(L / 2.05))
    for (let i = 0; i <= k; i++) f.block(m, Math.max(0, (L * i) / k - 0.04), Z, Math.min(L, (L * i) / k + 0.04), Z + 1.8, -0.1, 0.03, cage)
    // the inside, seen from other towers
    f.panel(m, 0, Z, L, Z + 1.75, -0.13)
    m.face([f.at(L, Z, -0.13), f.at(0, Z, -0.13), f.at(0, Z + 1.7, -0.13), f.at(L, Z + 1.7, -0.13)], { mat: 'metal', tint: '#6b7071' })
  }
  for (let i = 1; i < 10; i++) box(m, [0.15, y0 + ((y1 - y0) * i) / 10, Z + 1.72], x1 - x0, 0.08, 0.1, 0, cage)
  for (let i = 0; i < 9; i++) {
    const y = y0 + 1.5 + i * 2.2
    box(m, [0.15, y, Z], 1.8, i % 3 ? 1.75 : 1.2, 1.15 + (i % 2) * 0.25, 0, { mat: 'metal', tint: i % 4 ? '#c9ccca' : '#8d9294' })
    lathe(m, [0.15, y, Z + 1.15 + (i % 2) * 0.25], [[0.62, 0], [0.62, 0.14], [0.5, 0.14], [0.5, 0.04], [0, 0.04]], 16, GREY) // prettier-ignore
  }
  box(m, [-5.3, 6.4, EAVE], 0.95, 2.7, 0.9, 0, { mat: 'metal', tint: '#d5d7d3' })
  // way up from below, with a railing round the hatch
  box(m, [-3.4, 8.6, EAVE], 1.3, 1.6, 0.5, 0, GREY)
  const rail = railing(2.6, 1.05, fine, { mat: 'metal', tint: '#a9a391' })
  p.put(rail, [-6.3, 9.9, EAVE + 0.02], 0)
  p.put(rail, [-3.7, 9.9, EAVE + 0.02], -Math.PI / 2)
}

export function tower(fine: boolean): Part {
  const p = new Part()
  flank(p, false, fine)
  flank(p, true, fine)
  end(p, false, fine)
  end(p, true, fine)
  top(p, fine)
  // underside of the ground floor's lintels, seen when one stands at the glass
  if (fine) ceiling(p.m, [[-HALF, 0.6], [HALF, 0.6], [HALF, LONG - 0.6], [-HALF, LONG - 0.6]], G - 0.36) // prettier-ignore
  if (fine) {
    const east = [HALF - 5.2, 0.7, HALF - 0.52, 27.1],
      west = [-HALF + 0.52, 5.75, -HALF + 4.6, 27.1]
    room(p, east, 'E', SILL, G - 0.37, FOYER)
    furnish(p, east, 'E', SILL, G - 0.37, 'foyer', 3)
    room(p, west, 'W', SILL, G - 0.37, DESKS)
    furnish(p, west, 'W', SILL, G - 0.37, 'desks', 4)
  }
  solid(p, -HALF + 0.35, 0, HALF - 0.35, LONG, FOOT, EAVE)
  solid(p, -HALF - 0.1, 0, HALF + 0.1, END, FOOT, EAVE)
  solid(p, -HALF - 0.1, LONG - END, HALF + 0.1, LONG, FOOT, EAVE)
  return p
}
