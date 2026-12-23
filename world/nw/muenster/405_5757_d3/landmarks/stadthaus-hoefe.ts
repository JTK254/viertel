// The low brick wings round the lawn court and along the square of the town hall, the open passage from Klemensstrasse,
// and the glazed bridge to the Stadtweinhaus.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { FOYER, furnish, INN, room, SHOP, DESKS } from './stadthaus-raeume.ts'
import { BASALT, behind, BRICK, brick, BRONZE, ceiling, cowl, DARK, FOOT, framed, GREY, level, pane, pillar, railing, ribbon, ROOF, SAND, sheet, shopfront, side, solid, STEP, type Rect, type Spot } from './stadthaus-teile.ts' // prettier-ignore

const LOW = 10.75,
  SOUTH = 14.1,
  NORTH = 14.1,
  G = 4.15, // first floor of the concrete grid round the lawn court and to the Syndikatplatz
  H = 2.97,
  SOF = 3.75, // ceiling of the open ground floors
  BASE = 4.2, // upper edge of the sandstone band over them
  X0 = -32.35, // west face of the west wing
  XC = -21.3, // its face to the lawn court
  YS = -5.25, // front to Klemensstrasse
  JOINT = -42.45, // here the surveyed wing begins
  YA = 10.84,
  YB = 9.95,
  XW = -70.55
/** North face of the southern strip: it runs a little askew. */
const lineAt = (x: number) => YA + ((x - X0) * (YA - YB)) / (X0 - XW)

/** Sandstone band and dark metal edge along the top of a wall. */
function edge(m: Mesh, path: readonly V2[], top: number, sand = true) {
  if (sand) sweep(m, path, [[0, 0], [0.045, 0], [0.045, 0.28], [0, 0.28]], top - 0.64, SAND) // prettier-ignore
  sweep(m, path, [[0, 0], [0.14, 0], [0.2, 0.07], [0.2, 0.36], [-0.36, 0.38], [-0.36, 0.1]], top - 0.36, BRONZE) // prettier-ignore
}
/** Sandstone band over an open ground floor, with the dark strip under it. */
const lintel = (m: Mesh, path: readonly V2[]) => {
  sweep(m, path, [[-0.3, 0], [0.02, 0], [0.02, 0.1], [0, 0.1]], SOF - 0.02, DARK) // prettier-ignore
  sweep(m, path, [[0, 0], [0.05, 0], [0.05, BASE - SOF - 0.08], [0, BASE - SOF - 0.06]], SOF + 0.08, SAND) // prettier-ignore
}

export function wings(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    kind = new Map<string, Part>(),
    // by day most rooms behind these small windows are dark: three in five, scattered but always the same ones
    count = { n: 0 },
    win = (u: number, v: number, w: number, h: number, panel = 0): Spot => {
      const room = (count.n++ * 7) % 5 < 3 ? 'dark' : 'office',
        key = `${w}/${h}/${panel}/${room}`
      if (!kind.has(key)) kind.set(key, framed(w, h, fine, { panel, room }))
      return { u, v, w, h, part: kind.get(key)! }
    },
    row = (L: number, n: number, v: number, w: number, h: number, panel = 0) =>
      Array.from({ length: n }, (_, i) => win((L * (i + 0.5)) / n, v, w, h, panel)),
    dim: Paint = { mat: 'brick', tint: '#905c4a', k: 0.86 }

  // ---- strip on the square of the town hall: two rows of windows, one half a step on from the other
  const len = X0 - XW,
    step = 3.75, // counted in aerial photos
    n = 10,
    strip: Spot[] = []
  for (let i = 0; i < n; i++) strip.push(win(1.2 + i * step, 8.0, 1.45, 1.55), win(3.05 + i * step, 4.85, 1.45, 2.1))
  brick(p, [X0, YA], [XW, YB], SOF, LOW - 0.3, strip.filter(q => q.u < len - 1), fine) // prettier-ignore
  brick(p, [XW, YB], [XW - 0.3, 5.35], FOOT, LOW - 0.3, [], fine)
  // ---- west wing to the same square: tight rows. Its foot is open in the south and closed in the north
  const wL = 57.5 - YA,
    west: Spot[] = []
  for (let i = 0; i < 17; i++) {
    const u = 7.0 + (39.66 * (i + 0.5)) / 17
    west.push(win(u, 5.05, 1.45, 1.8), win(u, 8.05, 1.45, 1.62))
  }
  const door: Rect = [57.5 - 52.6, 1.25, 57.5 - 50.9, 3.55]
  // south of y = 37 the ground floor is open
  west.push(win(2.1, 5.05, 1.45, 1.5), win(2.1, 8.05, 1.45, 1.5)) // the head of the north wing
  brick(p, [X0, 57.5], [X0, YA], SOF, LOW - 0.3, west, fine)
  brick(p, [X0, 57.5], [X0, 37], FOOT, SOF, [], fine, BRICK, fine ? [door] : [])
  {
    const { f } = side([X0, 57.5], [X0, YA]),
      plain = pane('office', '#ecebe6', { fw: 0.09 })
    for (const u of [57.5 - 42.6, 57.5 - 40.7]) {
      f.block(m, u - 0.06, 1.62, u + 1.16, 1.7, -0.02, 0.07, DARK)
      p.panes.add(f, u, 1.7, u + 1.1, 2.85, 0.015, plain, u * 0.1)
    }
    lintel(m, [[X0, 50.55], [X0, YA], [XW, YB]].map((q): V2 => [q[0], q[1]])) // prettier-ignore
    // the head of the north wing looks over the low roof
    brick(p, [X0, 57.5], [X0, 49], LOW - 0.3, NORTH - 0.3, [win(2.1, 11.25, 1.45, 1.5)], fine)
    if (fine) p.on(f, shopfront(door[2] - door[0], door[3] - 1.25, 2, fine, 0.2, 0), door[0], 1.25, -0.25)
  }

  // ---- behind the pillars: glass, brick with show cases, the way into the house
  const back = -28.2,
    foyer = side([back, 37], [back, 7.2])
  const units = [
    [1, 5, -1],
    [10.2, 5, 1],
    [16.4, 4, 2],
  ] as const
  if (fine) {
    // one looks through the foyer to the lawn
    sheet(m, foyer.f, [0, FOOT, foyer.L, SOF], units.map(([u, k]): Rect => [u, 0, u + k * 1.15, SOF - 0.1]), dim, { mat: 'plaster', tint: '#8f8b80' }) // prettier-ignore
    const hall = [back + 0.08, 7.3, XC - 0.54, 38]
    room(p, hall, 'WE', 0.25, SOF - 0.05, FOYER)
    furnish(p, hall, 'W', 0.25, SOF - 0.05, 'foyer', 1)
  } else foyer.f.panel(m, 0, FOOT, foyer.L, SOF, 0, dim)
  for (const [u, k, d] of units) p.on(foyer.f, shopfront(k * 1.15, SOF - 0.1, k, fine, u, d, 'clear', 0.27), u, 0, fine ? 0 : 0.03)
  for (let i = 0; i < 3; i++) {
    const u = 23.4 + i * 1.5
    foyer.f.block(m, u, 0.9, u + 1.2, 2.6, 0, 0.14, GREY)
    foyer.f.panel(m, u + 0.08, 0.98, u + 1.12, 2.52, 0.145, { mat: 'plain', tint: ['#c9c6b4', '#d6d3c4', '#bfc4bd'][i] })
  }
  for (const [a, b] of [
    [
      [back, 7.2],
      [X0, 7.2],
    ],
    [
      [X0, 7.2],
      [X0, YS],
    ],
    [
      [X0, 37],
      [back, 37],
    ],
  ] as [V2, V2][])
    // prettier-ignore
    brick(p, a, b, FOOT, SOF, [], fine, dim)
  // polling office beside the passage, then a brick wall with two plain steel doors
  const [o0, o1, oy] = [-43.2, -58.5, 6.6]
  const poll: Rect = [0.55, -0.33, o0 - o1 - 0.05, SOF - 0.17]
  brick(p, [o0, oy], [XW, oy], FOOT, SOF, [], fine, dim, fine ? [poll] : [])
  if (fine) {
    const r = [o1, 4.75, o0 - 0.4, oy - 0.08]
    room(p, r, 'N', -0.32, SOF - 0.1, DESKS)
    furnish(p, r, 'N', -0.32, SOF - 0.1, 'foyer', 6)
  }
  brick(p, [o0, 3.7], [o0, oy], FOOT, SOF, [], fine, dim)
  p.on(side([o0, oy], [XW, oy]).f, shopfront(o0 - o1 - 0.6, SOF + 0.16, 11, fine, 0.4, 5, 'clear'), 0.55, -0.33, fine ? 0 : 0.03)
  p.on(side([o0, 3.7], [o0, oy]).f, shopfront(2.2, SOF + 0.16, 2, fine, 0.4, -1), 0.2, -0.33, 0.08)
  {
    const { f } = side([o0, oy], [XW, oy])
    for (const u of [17.6, 19.8]) f.block(m, u, FOOT, u + 1.4, 1.95, 0, 0.06, { mat: 'paint', tint: '#c9cbc7' })
  }
  ceiling(m, [[XW, 5], [JOINT, 3.6], [JOINT, -1.4], [X0, -1.4], [X0, 7], [back, 7], [back, 37], [X0, 37], [X0, YA], [XW, YB]], SOF) // prettier-ignore
  for (let i = 0; i < 7; i++) pillar(p, X0 - 2.6 - i * 5.6, lineAt(X0 - 2.6 - i * 5.6) - 0.5, FOOT, SOF, 0.19, BASALT, fine)
  for (const y of [16.2, 21.8, 27.4, 33]) pillar(p, X0 + 0.5, y, FOOT, SOF, 0.19, BASALT, fine)
  for (const y of [-0.9, 4.2]) pillar(p, -37.4, y, FOOT, SOF, 0.17, DARK, fine)
  if (fine) {
    // hand rail of the ramp in the passage
    tube(m, [[X0 - 0.12, 6.4, 0.86], [X0 - 0.12, -0.6, 0.62]], 0.025, 6, { mat: 'metal', tint: '#b8bbbb' }) // prettier-ignore
    for (const y of [6, 3, 0]) box(m, [X0 - 0.06, y, 0.6 + y * 0.035], 0.14, 0.03, 0.03, 0, GREY)
    const lamp: Paint = { mat: 'glow', tint: '#efe6cf' }
    for (let i = 0; i < 6; i++) box(m, [X0 - 5.4 - i * 5.6, 8.5, SOF - 0.03], 1.2, 0.12, 0.03, 0, lamp, true)
    for (let i = 0; i < 4; i++) box(m, [X0 + 2.2, 13.4 + i * 5.6, SOF - 0.03], 0.12, 1.2, 0.03, 0, lamp, true)
    for (const y of [1.6, 6.4]) box(m, [-35, y, SOF - 0.03], 1.2, 0.12, 0.03, 0, lamp, true)
  }

  // ---- lawn court
  // aerial photos show the slabs' concrete grid on the walls round the lawn too, not the brick of the street fronts
  const grid = (a: V2, b: V2, n: number, all = true) =>
    ribbon(p, a, b, [0.3, Math.hypot(b[0] - a[0], b[1] - a[1]) - 0.3], n, G, 2, H, LOW - 0.36, fine, {
      clear: (_, y) => all || y < 38.2,
      doors: [2],
    })
  grid([XC, 11.08], [XC, 43.5], 6, false)
  grid([XC, 43.5], [0, 43.5], 4)
  grid([0, 11.08], [XC, 11.08], 4)
  edge(m, [[0, 11.08], [XC, 11.08], [XC, 43.5], [0, 43.5]], LOW, false) // prettier-ignore
  if (fine)
    for (const [y0, y1, s, look, kind] of [
      [4.2, 10.54, 'N', INN, 'inn'],
      [44.06, 49.4, 'S', DESKS, 'desks'],
    ] as const) {
      const r = [XC + 0.1, y0, -0.3, y1]
      room(p, r, s, 0.3, G - 0.46, look)
      furnish(p, r, s, 0.3, G - 0.46, kind, 5)
    }

  // ---- south wing: front to Klemensstrasse, upper rows seen over the low roof on the north
  const pitch = (5.88 - X0) / 18,
    front: Spot[] = [],
    walk: Spot[] = []
  for (let k = 0; k < 3; k++) {
    front.push(...row(5.88 - X0, 18, 5.44 + k * 3.05, 1.55, 1.55, 0.6))
    walk.push(...row(X0 - JOINT, 5, 5.44 + k * 3.05, 1.45, 1.55, 0.6))
  }
  const s = brick(p, [X0, YS], [5.88, YS], SOF, SOUTH - 0.6, front, fine)
  brick(p, [JOINT, -1.45], [X0, -1.45], SOF, SOUTH - 0.6, walk, fine)
  brick(p, [X0, -1.45], [X0, YS], SOF, SOUTH - 0.6, row(3.8, 1, 5.44, 1.55, 1.55, 0.6), fine)
  brick(p, [5.88, YS], [5.88, 0.4], FOOT, SOUTH - 0.6, row(5.4, 1, 11.54, 1.45, 1.55), fine)
  brick(p, [0, 3.85], [JOINT, 3.84], LOW - 0.5, SOUTH - 0.3, Array.from({ length: 11 }, (_, i) => win(1.6 + i * step, 11.55, 1.45, 1.45)), fine) // prettier-ignore
  if (fine) for (let i = 1; i < 18; i++) for (let k = 0; k < 3; k++) s.f.panel(m, i * pitch - 0.055, 4.62 + k * 3.05, i * pitch + 0.055, 7.21 + k * 3.05, 0.012, DARK) // prettier-ignore
  lintel(m, [[JOINT, -1.45], [X0, -1.45], [X0, YS], [5.88, YS]]) // prettier-ignore
  // sloping metal edge like that of the long slab
  sweep(m, [[JOINT, -1.45], [X0, -1.45], [X0, YS], [5.88, YS], [5.88, 0]], [[0, 0], [0.06, 0], [0.06, 0.2], [0, 0.2]], SOUTH - 0.8, SAND) // prettier-ignore
  sweep(m, [[JOINT, -1.45], [X0, -1.45], [X0, YS], [5.88, YS], [5.88, 0]], [[0, 0], [0.14, 0], [0.14, 0.07], [-0.3, 0.56], [-0.3, 0.6], [-0.6, 0.6], [-0.6, 0.3]], SOUTH - 0.6, BRONZE) // prettier-ignore
  edge(m, [[0, 3.85], [JOINT, 3.84]], SOUTH - 0.02) // prettier-ignore
  // the restaurant: glass between sandstone piers, cream awnings over the terrace
  s.f.panel(m, 0, FOOT, s.L, -0.24, -0.32, { mat: 'stone', tint: '#9b8f78' })
  if (fine)
    for (const [x0, x1, look, kind] of [
      [X0 + 0.25, -2.7, INN, 'inn'],
      [-2.6, 5.6, SHOP, 'shop'],
    ] as const) {
      const r = [x0, YS + 0.42, x1, 1.6]
      room(p, r, 'S', -0.24, SOF - 0.03, look)
      furnish(p, r, 'S', -0.24, SOF - 0.03, kind, 2)
    }
  else s.f.panel(m, 0, 0.05, s.L, SOF, -0.42, DARK)
  for (let i = 0; i < 9; i++) {
    const u = i * pitch * 2
    p.on(s.f, shopfront(pitch * 2 - 0.5, SOF + 0.24, 3, fine, i * 0.17, i % 4 === 2 ? 1 : -1, 'clear'), u + 0.25, -0.24, -0.34)
    s.f.block(m, u - (i ? 0.25 : 0), FOOT, u + 0.25, SOF + 0.05, -0.42, 0, SAND)
    if (fine) behind(m, s.f, u - (i ? 0.25 : 0), -0.3, u + 0.25, SOF, -0.43)
  }
  s.f.block(m, s.L - 0.25, FOOT, s.L, SOF + 0.05, -0.42, 0, SAND)
  if (fine)
    for (const [a, b] of [
      [10.3, 17.3],
      [18.9, 26.6],
    ] as V2[]) {
      // prettier-ignore
      const cloth: Paint = { mat: 'plaster', tint: '#e8dcc0' },
        [hi, lo, d] = [3.35, 2.75, 2.1]
      m.face([s.f.at(a, lo, d), s.f.at(b, lo, d), s.f.at(b, hi, 0.05), s.f.at(a, hi, 0.05)], cloth)
      m.face([s.f.at(a, hi - 0.02, 0.05), s.f.at(b, hi - 0.02, 0.05), s.f.at(b, lo - 0.02, d), s.f.at(a, lo - 0.02, d)], { mat: 'plaster', tint: '#cdbf9f' }) // prettier-ignore
      s.f.block(m, a, lo - 0.2, b, lo + 0.02, d, d + 0.03, cloth)
      for (const u of [a + 0.5, (a + b) / 2, b - 0.5]) tube(m, [s.f.at(u, hi - 0.35, 0.05), s.f.at(u, lo - 0.04, d - 0.05)], 0.025, 5, GREY)
    }

  // ---- north wing: to the Syndikatplatz the same grid as the slabs, six fields between two pieces of plain brick
  const [n0, n1, top] = [3.1, 35.2, NORTH - 0.8],
    nw = ribbon(p, [7.3, 57.5], [X0, 57.5], [n0, n1], 6, G, 3, H, top, fine, { clear: () => true, doors: [1, 4], n: 3, foot: 0.48 })
  for (const [u, v] of [
    [0, n0],
    [n1, nw.L],
  ]) {
    nw.f.panel(m, u, 0.5, v, G + 3 * H, 0, BRICK)
    nw.f.block(m, u, FOOT, v, 0.5, -0.2, 0.05, { mat: 'stone', tint: '#9b8f78' })
  }
  if (fine)
    for (const [i, look, kind] of [
      [0, DESKS, 'desks'],
      [2, FOYER, 'foyer'],
      [4, SHOP, 'shop'],
    ] as const) {
      const r = [7.3 - n0 - (i + 2) * nw.step + 0.3, 51.6, 7.3 - n0 - i * nw.step + 0.2, 56.94]
      room(p, r, 'N', 0.48, G - 0.46, look)
      furnish(p, r, 'N', 0.48, G - 0.46, kind, i)
    }
  lintel(m, [[X0, 57.5], [X0, 53.35]]) // prettier-ignore
  brick(
    p,
    [X0, 49],
    [0, 49],
    LOW - 0.5,
    NORTH - 0.3,
    Array.from({ length: 8 }, (_, i) => win(2.2 + i * 3.95, 11.4, 1.45, 1.4)),
    fine,
  )
  // sloping metal edge like that of the slab
  sweep(m, [[X0, 57.5], [X0, 49]], [[0, 0], [0.05, 0], [0.05, 0.24], [0, 0.24]], top - 0.24, SAND) // prettier-ignore
  sweep(m, [[7.3, 57.5], [X0, 57.5], [X0, 49]], [[0, 0], [0.16, 0], [0.16, 0.08], [-0.26, 0.76], [-0.26, 0.8], [-0.6, 0.8], [-0.6, 0.6]], top, BRONZE) // prettier-ignore
  edge(m, [[X0, 49], [0, 49]], NORTH) // prettier-ignore

  // ---- roofs
  edge(m, [[X0, 49], [X0, YA], [XW, YB], [XW - 0.3, 5.35]], LOW) // prettier-ignore
  m.face(level([[XW - 0.3, 5.35], [-64.3, 5], [JOINT, 3.84], [0, 3.85], [0, 11.08], [XC, 11.08], [XC, 43.5], [0, 43.5], [0, 49], [X0, 49], [X0, YA], [XW, YB]], LOW - 0.1), ROOF) // prettier-ignore
  m.face(level([[JOINT, -1.45], [X0, -1.45], [X0, YS], [5.88, YS], [5.88, 0.2], [0, 0.2], [0, 3.85], [JOINT, 3.84]], SOUTH - 0.15), ROOF) // prettier-ignore
  m.face(level([[X0, 49], [7.3, 49], [7.3, 57.5], [X0, 57.5]], NORTH - 0.12), ROOF) // prettier-ignore
  if (fine) {
    const c = cowl(fine)
    for (const [x, y, z] of [
      [-61, 7.4, LOW],
      [-52, 7.6, LOW],
      [-44, 7.2, LOW],
      [-36, 8, LOW],
      [-26, 7.4, LOW],
      [-17, 7.6, LOW],
      [-26.4, 17, LOW],
      [-23.4, 23, LOW],
      [-26.8, 28.5, LOW],
      [-26, 34, LOW],
      [-23.6, 39.5, LOW],
      [-26.5, 45.4, LOW],
      [-12, 46.4, LOW],
      [-36, 1, SOUTH],
      [-28, 1.4, SOUTH],
      [-22, -1.5, SOUTH],
      [-14, 0.8, SOUTH],
      [-6, -2, SOUTH],
      [2.6, -2.6, SOUTH],
      [-29.5, 52, NORTH],
      [-24.7, 53, NORTH],
      [-20, 51.8, NORTH],
      [-19.4, 54.4, NORTH],
      [-14.4, 53.2, NORTH],
      [-8.6, 53.4, NORTH],
      [-3, 54, NORTH],
    ] as const)
      // prettier-ignore
      p.put(c, [x, y, z - 0.15])
    prism(m, [[-23.6, 8.4], [-22.2, 8.4], [-22.2, 9.8], [-23.6, 9.8]], LOW - 0.1, LOW + 0.35, { mat: 'metal', tint: '#d8dad6' }, { mat: 'metal', tint: '#aeb9bd' }) // prettier-ignore
    box(m, [-31.2, 1.8, SOUTH - 0.15], 1.3, 1.3, 1.2, 0, { mat: 'metal', tint: '#d0d2ce' })
    box(m, [-30.4, -2.2, SOUTH - 0.15], 1.2, 1.5, 0.9, 0, { mat: 'metal', tint: '#d0d2ce' })
    box(m, [-19.5, 52.6, NORTH - 0.12], 0.8, 0.7, 1.1, 0.2, GREY)
  }

  // ---- what one bumps into
  solid(p, X0, YS, 5.88, 3.85, FOOT, SOUTH)
  solid(p, X0, 3.85, 0, 7.2, FOOT, LOW)
  solid(p, back, 7.2, 0, 11.08, FOOT, LOW)
  solid(p, back, 11.08, XC, 43.5, FOOT, LOW)
  solid(p, X0, 37, back, 49, FOOT, LOW)
  solid(p, X0, 49, 7, 57.5, FOOT, NORTH)
  solid(p, XC, 43.5, 0, 49, FOOT, LOW)
  solid(p, XW, 5, o0, oy, FOOT, LOW)
  // the storeys over the open ways
  solid(p, JOINT, -1.45, X0, 3.85, SOF, SOUTH)
  solid(p, XW, 5, X0, YB, SOF, LOW)
  solid(p, X0, 7.2, back, 37, SOF, LOW)
  solid(p, -49.7, 50.6, X0, 53.3, SOF, LOW)
  p.put(bridge(fine), [0, 0, 0])
  return p
}

/** Two glazed storeys on round pillars across the way between the squares; under them the stairs to a side door. */
function bridge(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    [x0, x1, y0, y1] = [-49.7, X0, 50.6, 53.3],
    mid = 7.35,
    frame: Paint = { mat: 'paint', tint: '#4a5259' }
  ceiling(m, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], SOF) // prettier-ignore
  m.face(level([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], LOW - 0.1), ROOF) // prettier-ignore
  for (const [a, b] of [
    [
      [x0, y0],
      [x1, y0],
    ],
    [
      [x1, y1],
      [x0, y1],
    ],
  ] as [V2, V2][]) {
    // prettier-ignore
    const { f, L } = side(a, b),
      n = 12,
      s = L / n
    lintel(m, [a, b])
    edge(m, [a, b], LOW)
    if (!fine) {
      p.panes.add(f, 0, BASE, L, LOW - 0.6, 0, pane('hall', '#4a5259', { sashes: n, transom: 0.5, fw: 0.08 }), 0.3)
      continue
    }
    p.clear.face([f.at(0, BASE, -0.06), f.at(L, BASE, -0.06), f.at(L, LOW - 0.6, -0.06), f.at(0, LOW - 0.6, -0.06)], 'plain')
    f.block(m, 0, BASE - 0.02, L, BASE + 0.4, -0.1, -0.02, { mat: 'metal', tint: '#6f7f8c' })
    for (const v of [BASE + 0.4, 5.75, mid - 0.2, mid + 0.35, 9.0, LOW - 0.68]) f.block(m, 0, v, L, v + 0.07, -0.12, 0, frame)
    f.block(m, 0, mid - 0.15, L, mid + 0.36, -0.1, -0.03, { mat: 'metal', tint: '#6f7f8c' })
    for (let i = 0; i <= n; i++) f.block(m, Math.max(0, i * s - 0.04), BASE, Math.min(L, i * s + 0.04), LOW - 0.6, -0.14, 0.02, frame)
  }
  if (fine)
    for (const [lo, hi] of [
      [BASE + 0.05, mid - 0.15],
      [mid + 0.15, LOW - 0.35],
    ] as V2[]) {
      // prettier-ignore
      m.face(level([[x0, y0 + 0.14], [x1, y0 + 0.14], [x1, y1 - 0.14], [x0, y1 - 0.14]], lo), { mat: 'plaster', tint: '#8f8b83' }) // prettier-ignore
      ceiling(m, [[x0, y0 + 0.14], [x1, y0 + 0.14], [x1, y1 - 0.14], [x0, y1 - 0.14]], hi, { mat: 'plaster', tint: '#dad6cc' }) // prettier-ignore
    }
  for (const x of [-47.6, -42.3, -37]) for (const y of [y0 + 0.4, y1 - 0.4]) pillar(p, x, y, FOOT, SOF, 0.17, BASALT, fine)
  // landing at the side door with a flight down to either side along the wall
  const Z = 1.25,
    ground = 0.12,
    n = 7,
    rise = (Z - ground) / n,
    [ya, yb] = [50.55, 52.95],
    go = 0.3
  box(m, [X0 - 0.75, (ya + yb) / 2, Z - 0.18], 1.5, yb - ya, 0.18, 0, STEP, true)
  box(p.hit, [X0 - 0.75, (ya + yb) / 2, FOOT], 1.5, yb - ya, Z - FOOT)
  for (const s of [-1, 1]) {
    const y = s < 0 ? ya : yb
    for (let i = 1; i < n; i++) {
      const yy = y + s * (i - 0.5) * go
      if (fine) box(m, [X0 - 0.7, yy, Z - i * rise - 0.06], 1.36, go + 0.03, 0.06, 0, STEP, true)
      // half steps to walk on: whoever plays cannot climb more than about 14 cm at once
      box(p.hit, [X0 - 0.7, yy, FOOT], 1.36, go, Z - i * rise - FOOT)
      box(p.hit, [X0 - 0.7, yy - (s * go) / 4, FOOT], 1.36, go / 2, Z - (i - 0.5) * rise - FOOT)
    }
    m.paint({ mat: 'concrete', tint: '#8d8b85' })
    for (const x of [X0 - 1.2, X0 - 0.2]) {
      const [u, v] = [y + s * go * (n - 0.6), Z - 0.1],
        q = [[x, y, v - 0.3], [x, u, ground - 0.35], [x, u, ground - 0.02], [x, y, v]] as const // prettier-ignore
      m.face(q)
      m.face([...q].reverse())
    }
    if (fine)
      for (const x of [X0 - 1.42]) {
        const L = go * (n - 1)
        tube(m, [[x, y, Z + 0.95], [x, y + s * L, Z - (n - 1) * rise + 0.95], [x, y + s * L, ground]], 0.022, 6, DARK) // prettier-ignore
        for (let i = 0; i < 14; i++) {
          const t = i / 14,
            yy = y + s * L * t,
            z = Z - (n - 1) * rise * t
          box(m, [x, yy, z - 0.02], 0.018, 0.018, 0.96, 0, DARK)
        }
      }
  }
  if (fine) p.put(railing(yb - ya, 0.96, fine), [X0 - 1.44, yb, Z], -Math.PI / 2)
  return p
}
