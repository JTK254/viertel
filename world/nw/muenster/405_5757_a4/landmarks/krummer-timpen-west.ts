// Krummer Timpen, north-west side, lower half: no. 62 of pale salmon brick, the house of long balconies, the end wall at the Bäckergasse.
//
// MEASURED: outlines and ridges from the survey; openings, balconies and planters from street photos whose cameras were solved together from
// house corners that the survey knows, the last ones levelled by the balconies themselves (Mapillary, 27 February 2026); eaves, dormers and
// chimneys from those photos and the laser model of the surface; the colours of the roofs from the aerial picture.
// ASSUMED: the backs, the south side of the last house below its roof balcony, the right-hand flats behind their dark partition.
// The paint on the parapet is only paint here: its words and the posters beside it stay out.
import type { Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { type Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import {
  blossoms,
  bond,
  bump,
  chimney,
  clinker,
  dormerBox,
  dormerGable,
  foot,
  gap,
  grid,
  gridAt,
  house,
  line,
  odd,
  overhang,
  pipe,
  recess,
  rect,
  roofWindow,
  skin,
  WHITE,
} from './fronts.ts'
import { blank, casements, CEMENT, front, GUTTER, lid, lintel, PLAIN, settle, slab, SOOT, tiles, upright, without } from './gasse.ts'
import { ground, PLANS } from './plans.ts'

const A62: V2 = [181.01, 62.01],
  E62: V2 = [191.78, 71.89],
  A61: V2 = [168.58, 53.23],
  E61: V2 = [179.71, 63.4],
  /** The end wall of the last house and its two corners. */ A59: V2 = [165.76, 48.44],
  E59: V2 = [168.3, 50.76],
  W59: V2 = [150.83, 49.64]
const BLACK: Paint = { mat: 'paint', tint: '#35322f' },
  FRAME = '#dcdbd5',
  STEEL: Paint = { mat: 'metal', tint: '#8f9495' }

// ---- 62: pale salmon brick, every opening a dark hole, the door in an arch
function no62(fine: boolean) {
  const BRICK = clinker('#a0736a'),
    UP = upright('#8f6155'),
    SIDE = clinker('#6d443b'),
    TILE = tiles('#5f5049'),
    TOP = 63.42,
    OVER = 0.16,
    back: V2 = [184.76, 79.98],
    N = line(E62, back, 0),
    look = { frame: FRAME, bars: [1, 1] as [number, number], deep: 0.27, e: 0.055, sill: { mat: 'concrete', tint: '#5d534d' } as Paint },
    big = casements(1.98, 1.31, SIDE, fine, { ...look, sashes: [0.33, 0.34, 0.33], seed: 621 }),
    two = casements(1.33, 1.31, SIDE, fine, { ...look, sashes: [1], e: 0.075, seed: 622 }),
    high = casements(1.35, 1.46, SIDE, fine, { ...look, sashes: [1], e: 0.075, seed: 623 }),
    // the arch: a flat bow over a door that stands half a metre deep
    [u0, u1, spring, rise] = [6.95, 8.29, 60.3, 0.2],
    bow = Array.from({ length: 9 }, (_, i): V2 => {
      const s = i / 8
      return [u1 + (u0 - u1) * s, spring + rise * (1 - (2 * s - 1) ** 2)]
    }),
    way: Opening = { ...gap(u0, 56.9, u1, 60.5), ring: g => ([[u0, 56.9], [u1, 56.9], ...bow] as V2[]).map(q => g.at(q[0], q[1])) },
    list = [
      big(1.97, 61.34),
      two(4.98, 61.34),
      high(7.62, 61.34),
      two(10.24, 61.34),
      two(12.83, 61.34),
      big(1.88, 58.9),
      two(4.94, 58.9),
      two(10.24, 58.9),
      two(12.85, 58.9),
      way,
      ...[10.35, 12.8].map(u => gap(u - 0.5, 57.42, u + 0.5, 58.02)),
    ],
    r = front(
      { plan: without(PLANS.t62, [E62, back]), a: A62, b: E62, top: TOP, over: OVER, bare: true, brick: BRICK, tile: TILE, list },
      fine,
    ),
    { out, m, f, L, tan } = r
  overhang(out, [A62, E62], TOP, OVER, tan, BLACK, fine, BLACK, BLACK)
  const g = recess(out, f, u0, 57.3, u1, 60.52, 0.5, SIDE, CEMENT, SIDE),
    PALE: Paint = { mat: 'dressed', tint: '#cbb98d' }
  out.on(
    g,
    grid(
      {
        w: u1 - u0,
        h: 2.02,
        cols: [
          [0.98, [[0, 'leaf']]],
          [0, [[0, 'solid']]],
        ],
        frame: WHITE,
        fill: WHITE,
        side: WHITE,
        e: 0.075,
        deep: 0,
        room: 'hall',
        hand: -1,
        seed: 624,
      },
      fine,
    ),
    0,
    0,
    0.03,
  )
  // a lintel of pale stone in two steps, over it a fanlight behind a white lattice
  g.block(m, 0, 2.02, u1 - u0, 2.2, 0, 0.16, PALE)
  g.block(m, 0, 2.2, u1 - u0, 2.35, 0, 0.26, PALE)
  g.panel(m, 0, 2.35, u1 - u0, 3.22, 0.02, { mat: 'lacquer', tint: '#2d3436' })
  slab(out, f, 6.75, 56.9, 8.5, 57.3, 0.12)
  // the gable: dark brick without a window
  const top = settle(PLANS.t62, A62, E62, TOP, OVER)
  blank(
    out,
    N.f,
    [
      [0, 56.6],
      [N.L, 56.6],
      [N.L, 64.04],
      [N.L - 5.37, 70.41],
      [0, TOP],
    ],
    SIDE,
    [],
    fine,
  )
  const PANE = casements(1.72, 0.94, WHITE, fine, { ...look, sashes: [0.42, 0.58], deep: 0.05, sill: null, seed: 625 })
  lid(
    out,
    f,
    {
      u0: 2.2,
      u1: 12.2,
      back: 0.6,
      v1: 65.62,
      meet: 3.35,
      eave: TOP,
      tan: top.tan,
      tile: { mat: 'paint', tint: '#8d8379' },
      skin: WHITE,
      cheek: TILE,
      list: v => [3.5, 6.1, 8.6, 11.1].map(u => PANE(u, v + 0.1)),
    },
    fine,
  )
  // chimneys: the broad one on the wall between the two houses, one at the gable, one on the ridge
  const STACK = clinker('#6d4d41')
  chimney(out, 177.15, 65.5, 67, 72.6, 0.7, 2.1, 0.742, STACK, 0)
  chimney(out, 184.3, 71.1, 67.5, 70.6, 0.6, 0.5, 0.742, STACK, fine ? 1 : 0)
  chimney(out, 180.9, 68.4, 68, 71.3, 0.75, 0.6, 0.742, STACK, fine ? 1 : 0)
  if (!fine) return out
  // lead round the foot of the small one
  f.block(m, 11.05, 69.05, 11.75, 69.25, -4.9, -4.45, { mat: 'paint', tint: '#b9b8b2' })
  for (const [u, w, v] of [
    [1.97, 1.98, 62.65],
    [4.98, 1.33, 62.65],
    [10.24, 1.33, 62.65],
    [12.83, 1.33, 62.65],
    [1.88, 1.98, 60.21],
    [4.94, 1.33, 60.21],
    [10.24, 1.33, 60.21],
    [12.85, 1.33, 60.21],
  ])
    lintel(m, f, u - w / 2, u + w / 2, v, UP, 0.23)
  // bricks on end round the bow of the door
  for (let i = 0; i < 8; i++) {
    const [a, b] = [bow[i], bow[i + 1]]
    m.face([f.at(b[0], b[1], 0.006), f.at(a[0], a[1], 0.006), f.at(a[0], a[1] + 0.24, 0.006), f.at(b[0], b[1] + 0.24, 0.006)], UP)
  }
  const q = (u: number, v: number) => g.at(u, v, 0.05)
  for (const s of [-1, 0, 1]) {
    tube(m, [q(0.67 + s * 0.42 - 0.32, 2.36), q(0.67 + s * 0.42 + 0.32, 3.2)], 0.012, 4, WHITE)
    tube(m, [q(0.67 + s * 0.42 + 0.32, 2.36), q(0.67 + s * 0.42 - 0.32, 3.2)], 0.012, 4, WHITE)
  }
  for (const u of [0.03, 1.31]) tube(m, [q(u, 2.36), q(u, 3.2)], 0.022, 4, WHITE)
  // cellar windows, their grey shutters closed, each with a slab of stone in front
  for (const u of [10.35, 12.8]) {
    const c = recess(out, f, u - 0.5, 57.42, u + 0.5, 58.02, 0.2, SIDE, CEMENT)
    c.panel(m, 0, 0, 1, 0.6, 0.012, { mat: 'paint', tint: '#cfcbc2' })
    c.panel(m, 0.09, 0.05, 0.95, 0.56, 0.02, { mat: 'paint', tint: '#8f8c86' })
    f.block(m, u - 0.54, 57.36, u + 0.54, 57.43, -0.2, 0.05, { mat: 'stone', tint: '#a1978a' })
    lintel(m, f, u - 0.5, u + 0.5, 58.02, UP, 0.16)
  }
  // pale mortar under the last row of tiles, all the way up the gable
  for (let i = 0; i < 22; i++) {
    const [a, b] = [(i + 0.06) / 22, (i + 0.94) / 22],
      at = (t: number, up: number): V3 => N.f.at(5.37 * t, TOP + (70.41 - TOP) * t + up, 0.075)
    m.face([at(a, -0.13), at(b, -0.13), at(b, 0.02), at(a, 0.02)], { mat: 'plaster', tint: '#8f857c', k: 0.85 + ((i * 7) % 5) * 0.07 })
  }
  f.block(m, 8.42, 59.48, 8.6, 59.6, 0, 0.12, BLACK)
  // a low grid that holds the snow back, only at the end of the roof
  for (const v of [0.12, 0.26]) tube(m, [f.at(11.7, TOP - tan * 0.25 + v, 0.25), f.at(14.35, TOP - tan * 0.25 + v, 0.25)], 0.012, 4, STEEL)
  for (let u = 11.75; u < 14.35; u += 0.13)
    tube(m, [f.at(u, TOP - tan * 0.25, 0.25), f.at(u, TOP - tan * 0.25 + 0.3, 0.25)], 0.007, 4, STEEL)
  // on the gable: a weathered stone under a little roof, worn past telling what it was, a pipe, a round sign and a yellow plate
  const h = N.f,
    STONE: Paint = { mat: 'stone', tint: '#4c4843' },
    c = h.at(0.85, 59.05, 0.2)
  h.block(m, 0.66, 58.9, 1.04, 59.05, 0, 0.36, STONE)
  lathe(
    m,
    c,
    [
      [0.13, 0],
      [0.15, 0.2],
      [0.14, 0.5],
      [0.17, 0.72],
      [0.13, 0.9],
      [0.09, 0.98],
      [0.1, 1.12],
      [0.03, 1.22],
    ],
    9,
    STONE,
  )
  h.block(m, 0.48, 60.36, 1.22, 60.44, 0, 0.42, STONE)
  h.block(m, 0.6, 60.44, 1.1, 60.54, 0, 0.3, STONE)
  pipe(out, h, 0.24, 63.05, ground(...E62), 0.16, { mat: 'paint', tint: '#5a423c' })
  h.block(m, 3.72, 59.12, 3.98, 59.28, 0, 0.02, { mat: 'paint', tint: '#c39a3a' })
  pipe(out, f, 0.12, 63, ground(...A62), 0.22, { mat: 'paint', tint: '#4b403b' })
  return out
}

/** Paint sprayed on a wall: fat strokes that swing through each other, dark round their edges, a few thin scrawls. No letters. */
function sprayed(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, n: number) {
  const r = random(`${u0} ${v1} spray`),
    stroke = (p: readonly V2[], w: number, d: number, q: Paint) => {
      const c = p.map((_, i): V2 => {
          const [b, e] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]],
            l = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1
          return [(-(e[1] - b[1]) / l) * w, ((e[0] - b[0]) / l) * w]
        }),
        at = (i: number, s: number): V3 =>
          f.at(Math.max(u0, Math.min(u1, p[i][0] + c[i][0] * s)), Math.max(v0, Math.min(v1, p[i][1] + c[i][1] * s)), d)
      m.paint(q)
      for (let i = 0; i + 1 < p.length; i++) m.face([at(i, -1), at(i + 1, -1), at(i + 1, 1), at(i, 1)])
      for (const e of [p[0], p[p.length - 1]])
        m.face(
          Array.from({ length: 10 }, (_, k): V3 => {
            const t = k * 0.6283
            return f.at(Math.max(u0, Math.min(u1, e[0] + Math.cos(t) * w)), Math.max(v0, Math.min(v1, e[1] + Math.sin(t) * w)), d)
          }),
        )
    },
    mid = (v0 + v1) / 2,
    h = (v1 - v0) / 2
  // what was there before has been painted over once
  for (let u = u0; u < u1 - 0.6; u += r.range(1.1, 1.9))
    f.panel(m, u, v0 + r.range(0.02, 0.14), Math.min(u1, u + r.range(0.7, 1.3)), v1 - r.range(0.05, 0.25), 0.003, {
      mat: 'paint',
      tint: r.pick(['#b9b8b1', '#c3c0b6', '#aeb2b2']),
    })
  const swings = Array.from({ length: n }, (_, i): V2[] => {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n,
      [a, b, g, k] = [r.range(0.16, 0.3), r.range(0.42, 0.6) * h, r.range(0, 6.28), r.pick([1, 1, 2])]
    return Array.from({ length: 13 }, (_, j): V2 => {
      const t = j / 12
      return [u + a * Math.cos(g + t * 5.2) + 0.1 * (t - 0.5), mid + b * Math.sin(k * (g + t * 4.4)) + 0.04]
    })
  })
  swings.forEach((p, i) => stroke(p, 0.165, 0.006 + (i % 2) * 0.004, { mat: 'paint', tint: '#2b4f69' }))
  swings.forEach((p, i) =>
    stroke(p, 0.125, 0.008 + (i % 2) * 0.004, { mat: 'paint', tint: r.pick(['#c3cdd1', '#79b0c9', '#6ba4c0', '#cdd3d4']) }),
  )
  for (let i = 0; i < n + 4; i++) {
    const [u, v] = [r.range(u0 + 0.2, u1 - 0.4), r.range(v0 + 0.12, v1 - 0.2)],
      line = Array.from({ length: 7 }, (_, k): V2 => [u + k * 0.05 + r.range(-0.03, 0.03), v + (k % 2 ? 0.11 : 0) + r.range(-0.03, 0.03)])
    stroke(line, 0.007, 0.015, { mat: 'paint', tint: r.pick(['#33383c', '#7b2f36', '#33383c']) })
  }
}

// ---- 61: three storeys set back behind balconies that run the whole length
function no61(fine: boolean) {
  const WALL: Paint = { mat: 'plaster', tint: '#cbc0a9' },
    SLAB: Paint = { mat: 'concrete', tint: '#a8a297' },
    SOFFIT: Paint = { mat: 'plaster', tint: '#c9bfad' },
    /** Boards stained nearly black round the first flat. */ STAINED: Paint = { mat: 'wood', tint: '#3a2b24' },
    PANEL: Paint = { mat: 'paint', tint: '#b2b6b7' },
    EDGE: Paint = { mat: 'paint', tint: '#77746e' },
    RAIL: Paint = { mat: 'metal', tint: '#a9adac' },
    WOOD: Paint = { mat: 'wood', tint: '#33271f' },
    TIMBER: Paint = { mat: 'paint', tint: '#a18e79' },
    TILE = tiles('#75655a'),
    EDIT = { ...PLAIN, wall: clinker('#805a50'), roof: TILE },
    { f, L } = line(A61, E61, 0),
    [p, q] = [settle(PLANS.t61, A61, E61, 66.31, 0.32), settle(PLANS.t61b, A61, E61, 65.84, 0.32)],
    out = house(p.plan, EDIT, [[A61, E61]], fine),
    m = out.m,
    at = (u: number): V2 => [f.at(u, 0)[0], f.at(u, 0)[1]],
    S = 11.36, // here the roof of the second part begins, half a metre lower
    frame = { frame: TIMBER, side: WALL, e: 0.085, deep: 0.1, room: 'home' as const },
    pair = gridAt(
      {
        ...frame,
        w: 1.9,
        h: 2.36,
        cols: [
          [0, [[0, 'leaf']]],
          [0, [[0, 'glass']]],
        ],
        seed: 611,
      },
      fine,
    ),
    leaf = gridAt({ ...frame, w: 0.95, h: 2.36, cols: [[0, [[0, 'leaf']]]], seed: 612 }, fine),
    wide = gridAt(
      {
        ...frame,
        w: 2.95,
        h: 1.62,
        cols: [
          [1.1, [[0, 'glass']]],
          [1.25, [[0, 'glass']]],
          [0, [[0, 'glass']]],
        ],
        seed: 613,
      },
      fine,
    ),
    last = gridAt(
      {
        ...frame,
        w: 1.7,
        h: 1.62,
        cols: [
          [0, [[0, 'glass']]],
          [0, [[0, 'glass']]],
        ],
        seed: 614,
      },
      fine,
    ),
    list = [57.82, 60.24, 62.82].flatMap(z => [pair(1.72, z), leaf(5.24, z), wide(6.72, z + 0.74), last(12.6, z + 0.74)])
  out.put(house(q.plan, EDIT, [[A61, E61]], fine), [0, 0, 0])
  skin(
    out,
    f,
    [
      [0, 56.9],
      [L, 56.9],
      [L, 65.84],
      [S, 65.84],
      [S, 66.31],
      [0, 66.31],
    ],
    WALL,
    list,
    fine,
    0,
    0.2,
  )
  overhang(out, [A61, at(S)], 66.31, 0.32, p.tan, SLAB, fine, EDGE, GUTTER)
  overhang(out, [at(S), E61], 65.84, 0.32, q.tan, SLAB, fine, EDGE, GUTTER)

  // the balconies stand in line with the houses on both sides
  const B = line(E59, A62, 0),
    b = B.f,
    W = B.L,
    joints = [0, 1.6, 3.22, 4.84, 6.46, 8.08, 9.7, 11.32, 12.85, 14.3, 15.4, 16.45, W],
    parapet = (v0: number, v1: number, rails: readonly number[]) => {
      if (!fine) return b.panel(m, 0, v0, W, v1, 0, PANEL)
      for (let i = 0; i + 1 < joints.length; i++) b.block(m, joints[i] + 0.012, v0, joints[i + 1] - 0.012, v1, -0.025, 0, PANEL)
      for (const u of joints) b.block(m, Math.max(0, u - 0.022), v0 - 0.02, Math.min(W, u + 0.022), v1 + 0.02, -0.06, -0.004, EDGE)
      b.block(m, 0, v0 - 0.05, W, v0, -0.05, 0.012, EDGE)
      for (const h of rails) tube(m, [b.at(0, v1 + h, -0.03), b.at(W, v1 + h, -0.03)], 0.021, 6, RAIL)
      for (const u of joints)
        b.block(m, Math.max(0, u - 0.012), v1, Math.min(W, u + 0.012), v1 + rails[rails.length - 1], -0.045, -0.015, RAIL)
    }
  for (const z of [60.42, 62.86]) {
    b.block(m, 0, z, W, z + 0.17, -2, -0.03, SLAB)
    m.face([b.at(0, z - 0.004, -2), b.at(W, z - 0.004, -2), b.at(W, z - 0.004, -0.06), b.at(0, z - 0.004, -0.06)], SOFFIT)
    parapet(z - 0.01, z + 0.88, [0.035, 0.1])
    // small iron arms under the slab
    if (fine)
      for (const u of joints.slice(1, -1)) {
        const [p, q, r] = [b.at(u, z, -0.08), b.at(u, z, -0.36), b.at(u, z - 0.09, -0.08)]
        m.face([p, q, r], BLACK)
        m.face([r, q, p], BLACK)
      }
  }
  // the terrace of the ground floor floats over a dark gap
  b.block(m, 0, 57.68, W, 57.82, -2, -0.08, SLAB)
  b.panel(m, 0, 56.8, W, 57.7, -0.5, SOOT)
  parapet(57.82, 58.68, [0.1])
  bump(out, b, 0, 56.6, W, 59)
  // dark partitions between the flats, each behind a steel post
  for (const u of [3.95, 14.3]) {
    for (const [v0, v1] of [
      [57.8, 60.3],
      [60.59, 62.7],
      [63.03, 65],
    ])
      b.block(m, u, v0, u + 0.07, v1, -1.95, -0.16, WOOD)
    b.block(m, u - 0.03, 57.8, u + 0.03, 63, -0.13, -0.07, { mat: 'paint', tint: '#7d6156' })
  }
  // the first flat has its window in the wall that turns towards us, its shutter down
  const e = line([167.2, 52], A61, 0)
  skin(out, e.f, rect(0, 56.9, e.L, 64.3), STAINED, [], fine, 0.01, 0)
  f.panel(m, 0, 57.8, 0.58, 65.6, 0.012, STAINED)
  for (const z of [58.35, 61.05]) e.f.block(m, 0.2, z, 1.6, z + 1.65, 0, 0.05, { mat: 'paint', tint: '#6f7274' })

  // on the roof: a white storey with a railing on its lid, a long slate dormer further back
  const pane = casements(0.62, 0.52, WHITE, fine, { sashes: [1], bars: [1, 1], deep: 0.05, sill: null, seed: 615 }),
    grey = casements(1.5, 0.7, { mat: 'roof-slate', tint: '#6f7479' }, fine, { bars: [1, 1], deep: 0.05, sill: null, seed: 616 })
  dormerBox(
    out,
    f,
    {
      u0: 0.1,
      u1: 3.4,
      v0: 66.42,
      v1: 67.2,
      eave: 66.31,
      tan: p.tan,
      skin: WHITE,
      lid: SLAB,
      over: 0.2,
      list: [0.7, 1.75, 2.8].map(u => pane(u, 66.56)),
    },
    fine,
  )
  dormerBox(
    out,
    f,
    {
      u0: 6.1,
      u1: 12.9,
      v0: 66.95,
      v1: 68.1,
      eave: 66.31,
      tan: p.tan,
      skin: { mat: 'roof-slate', tint: '#5d6368' },
      lid: { mat: 'paint', tint: '#84887d' },
      list: [7.1, 9.5, 11.9].map(u => grey(u, 67.15)),
    },
    fine,
  )
  for (const [u, s] of [
    [4.9, 3.4],
    [2.1, 4.3],
    [9.2, 3.2],
  ])
    roofWindow(out, f, u, s, 66.31, p.tan, 0.85, 1.05)
  chimney(out, 173.1, 63.9, 71, 73.9, 0.9, 0.75, 0.74, clinker('#7d5b4d'), fine ? 2 : 0)
  if (!fine) return out
  const deck = [0, 1.15, 2.3, 3.4].map(u => f.at(u, 67.33, 0.06))
  for (const h of [0.4, 0.8])
    tube(
      m,
      deck.map((c): V3 => [c[0], c[1], c[2] + h]),
      0.02,
      5,
      STEEL,
    )
  for (const c of deck) tube(m, [c, [c[0], c[1], c[2] + 0.8]], 0.02, 5, STEEL)

  // planters hung over the rails; what the winter has left in them
  const TROUGH: Paint = { mat: 'paint', tint: '#55585a' },
    LEAF = ['#6f6a4c', '#7f7750', '#5f6b48', '#8a6a4e'] as const,
    trough = (u: number, v: number, w: number, k: number) => {
      b.block(m, u, v - 0.19, u + w, v, 0.02, 0.22, TROUGH)
      blossoms(m, b, u + 0.04, u + w - 0.04, v - 0.01, 0.12, k % 3 ? LEAF : ['#7d8f58', '#93a066', '#a3524a'], 26)
    }
  for (const [i, [u, w]] of (
    [
      [4.95, 0.7],
      [6.3, 0.85],
      [7.75, 0.85],
      [9.3, 0.9],
      [10.75, 0.85],
    ] as V2[]
  ).entries())
    trough(u, 61.42, w, i)
  for (const [i, [u, w]] of (
    [
      [2.4, 0.5],
      [5.2, 0.55],
      [11.2, 0.6],
      [13.1, 0.5],
      [15.2, 0.7],
      [16, 0.6],
    ] as V2[]
  ).entries())
    trough(u, 63.9, w, i + 1)
  for (const [i, u] of [8.3, 5.4, 12.1].entries()) trough(u, 58.76, 1.1, i)
  // bare climbers in front of the first partition
  const r = random('climbers')
  for (let i = 0; i < 16; i++) {
    const u = 4 + i * 0.1
    tube(
      m,
      Array.from({ length: 6 }, (_, k): V3 => b.at(u + r.range(-0.14, 0.14), 61.35 + k * 0.27, -0.12 + r.range(-0.05, 0.05))),
      0.008,
      3,
      { mat: 'bark', tint: '#6f6050' },
    )
  }
  // the parapet at the street: sprayed over, a row of torn posters without words
  sprayed(m, b, 1.7, 57.86, 7.9, 58.62, 9)
  for (const [i, u] of [9.8, 10.32, 10.84].entries()) {
    b.panel(m, u, 57.88, u + 0.48, 58.56, 0.004, { mat: 'plain', tint: ['#c98fae', '#d3a3bd', '#c487a8'][i] })
    b.panel(m, u + 0.06, 58, u + 0.42, 58.26, 0.006, { mat: 'plain', tint: '#e6dcd8' })
    b.panel(m, u + 0.05, 58.34, u + 0.43, 58.39, 0.006, { mat: 'plain', tint: '#7d3e5c' })
    b.panel(m, u + 0.05, 58.45, u + 0.36, 58.5, 0.006, { mat: 'plain', tint: '#7d3e5c' })
  }
  return out
}

/** The survey leaves out the slanted corner of the last roof: a ridge runs out over the end wall, up to three metres above anything the laser
 *  has found there. This puts in the third slope, from the eaves over the end wall up to the end of the ridge. */
const hipped = (p: typeof PLANS.t59): typeof PLANS.t59 => {
  const cut = (r: readonly number[]) => r.filter((_, i) => r[i - (i % 3)] !== 16695)
  return {
    ...p,
    walls: p.walls.map(cut).filter(w => w.length > 6),
    roofs: [...p.roofs.map(([r]) => [cut(r)]), [[16576, 4844, 6387, 16830, 5076, 6424, 16166, 5500, 7366]]],
  }
}
// ---- the last house: its end wall on Krummer Timpen under wide eaves, its long side on the Bäckergasse with a balcony in the roof
function no59(fine: boolean) {
  const BRICK = clinker('#6f5750'),
    UP = upright('#6c534b'),
    TILE = tiles('#75655a'),
    TOP = 63.87,
    OVER = 0.55,
    axes = [1.6, 4.3, 9.6, 12.6],
    up = casements(1.5, 1.35, BRICK, fine, { bars: [1, 1], deep: 0.15, seed: 591 }),
    low = casements(1.5, 1.45, BRICK, fine, { bars: [1, 1], deep: 0.15, shutter: '#cfcdc6', seed: 592 }),
    r = front(
      {
        plan: without(hipped(PLANS.t59), [A59, E59], [E59, [167.2, 52]]),
        a: W59,
        b: A59,
        top: TOP,
        over: OVER,
        brick: BRICK,
        tile: TILE,
        list: [
          ...axes.flatMap((u, i) => [up(u, 61.35), low(u, 58.65, i === 1 ? 0.5 : 0.08)]),
          up(6.95, 61.35),
          gap(6.45, 56.9, 7.45, 59.9),
        ],
      },
      fine,
    ),
    { out, m, f, tan } = r,
    g = recess(out, f, 6.45, 57.45, 7.45, 59.9, 0.35, BRICK, CEMENT)
  out.on(
    g,
    grid(
      {
        w: 1,
        h: 2.45,
        cols: [
          [
            0,
            [
              [2.05, 'leaf'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: WHITE,
        side: BRICK,
        deep: 0,
        room: 'hall',
        seed: 593,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  slab(out, f, 6.2, 56.9, 7.7, 57.45, 0.6)
  // the balcony let into the roof: white boards and glass under a lid of green copper, in front of them a white parapet above the gutter
  const pane = casements(1.35, 1.75, WHITE, fine, { sashes: [1], bars: [1, 1], deep: 0.05, sill: null, seed: 594 })
  lid(
    out,
    f,
    {
      u0: 5.2,
      u1: 11.2,
      back: 0.95,
      v1: 67.45,
      meet: 4,
      eave: TOP,
      tan,
      tile: { mat: 'copper', tint: '#93a897' },
      skin: WHITE,
      list: v => [6.1, 7.5, 8.9, 10.3].map(u => pane(u, v + 0.12)),
    },
    fine,
  )
  f.block(m, 5.1, 63.7, 11.3, 65.2, -0.03, 0.03, WHITE)
  for (const u of [5.1, 11.24]) f.block(m, u, 63.8, u + 0.06, 65.2, -0.95, 0, WHITE)
  // a wing of its own at the other end of the front, its gable flush with the wall
  dormerGable(
    out,
    f,
    {
      u0: 0.25,
      u1: 4.75,
      back: -0.02,
      v0: 63.3,
      v1: 65.1,
      top: 69.1,
      eave: TOP,
      tan,
      skin: BRICK,
      tile: TILE,
      list: [casements(1.3, 1.35, BRICK, fine, { bars: [1, 1], deep: 0.12, seed: 595 })(2.5, 65.15)],
    },
    fine,
  )

  // the end wall, bare brick under a boxed eaves
  const E = line(A59, E59, 0),
    s = E.f
  skin(
    out,
    s,
    [
      [0, 56.8],
      [E.L, 56.8],
      [E.L, 64.1],
      [0, 63.7],
    ],
    BRICK,
    [],
    fine,
    0,
    0.3,
  )
  bump(out, s, 0, 56.8, E.L, 63)
  const t = line(E59, [167.2, 52], 0)
  skin(out, t.f, rect(0, 56.8, t.L, 64.2), { mat: 'wood', tint: '#33261f' }, [], fine, 0, 0)
  const [u0, u1, D, z0, z1] = [-0.35, E.L + 0.05, 0.62, 63.05, 63.88],
    a = (u: number, v: number, d: number) => s.at(u, v, d),
    TARRED: Paint = { mat: 'paint', tint: '#2f2926' }
  m.face([a(u0, z0, D), a(u1, z0, D), a(u1, z1 + 0.42, -0.05), a(u0, z1, -0.05)], TILE)
  m.face([a(u0, z0 - 0.17, D), a(u1, z0 - 0.17, D), a(u1, z0, D), a(u0, z0, D)], TARRED)
  m.face([a(u1, z0 - 0.17, D), a(u0, z0 - 0.17, D), a(u0, z0 - 0.4, 0), a(u1, z0 - 0.4, 0)], TARRED)
  m.face([a(u1, z0 - 0.17, D), a(u1, z0 - 0.4, 0), a(u1, z1 + 0.42, -0.05), a(u1, z0, D)], TARRED)
  m.face([a(u0, z0 - 0.4, 0), a(u0, z0 - 0.17, D), a(u0, z0, D), a(u0, z1, -0.05)], TARRED)
  chimney(out, 162.8, 53.7, 71, 74, 0.8, 0.8, 0.1, clinker('#6d4d41'), fine ? 1 : 0)
  if (!fine) return out
  for (const u of axes) {
    lintel(m, f, u - 0.75, u + 0.75, 62.7, UP, 0.24)
    lintel(m, f, u - 0.75, u + 0.75, 60.1, UP, 0.24)
  }
  odd(out, s, [0, 57.4, E.L, 62.6], [], 0.16, ['#7d635a', '#614a43'])
  foot(out, s, E.L, 0.7)
  tube(m, [a(E.L - 0.7, z0 - 0.1, D + 0.05), a(E.L - 0.62, z0 - 0.35, D - 0.02), a(E.L - 0.2, 61.95, 0.12)], 0.042, 7, {
    mat: 'paint',
    tint: '#8b8681',
  })
  pipe(out, s, E.L - 0.16, 62.1, ground(...E59), 0.1, { mat: 'paint', tint: '#5a4a44' })
  // faint green strokes on the brick
  const k = random('green')
  for (let i = 0; i < 4; i++)
    tube(
      m,
      Array.from({ length: 9 }, (_, j): V3 =>
        a(0.7 + i * 0.55 + 0.3 * Math.cos(j * 0.9 + i), 58.9 + 0.35 * Math.sin(j * 0.9 + i * 2) + k.range(-0.04, 0.04), 0.008),
      ),
      0.008,
      3,
      { mat: 'plain', tint: '#6f8a66' },
    )
  return out
}

export default landmark({
  title: 'Krummer Timpen 59 to 62',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=2214318792308326&focus=photo', // the walk of 27 February 2026
  ],
  at: [176, 60],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const h of [no62, no61, no59]) out.put(h(fine), [-176, -60, -57])
    return bond(out)
  },
})
