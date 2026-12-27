// The passage behind both fronts, and what one walks past in it: one long wall of dark wood, brown marble and glass. The two houses
// share it; only at the outer party walls the walls come down in round arches.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shine, shop } from './markt-laden.ts'
import { F, PALE } from './markt-parts.ts'
import { arcade, bar, type Bow, bow, tone, toward } from './prinzipalmarkt-25-zier.ts'

export const D = 3.5
const TOP = 4.4,
  WOOD: Paint = { mat: 'wood', tint: '#4a2f25' },
  BEAM: Paint = { mat: 'wood', tint: '#3d261e' },
  MARBLE: Paint = { mat: 'stone', tint: '#7a664c' },
  SILL: Paint = { mat: 'wood', tint: '#33211b' },
  IRON: Paint = { mat: 'metal', tint: '#2f302f' },
  BRASS: Paint = { mat: 'metal', tint: '#a98f55' },
  FRAME = '#38231c'
/** Along the wall: the window of the bookshop, the way in, a glass case, and where the second shop ends and shut wood begins. The first
 *  four were measured on the photo; the wide posts lie between them. */
const BOOKS: V2 = [0.45, 4.16],
  WAY: V2 = [4.56, 6.39],
  CASE: V2 = [6.85, 7.56],
  CHINA: V2 = [7.85, 10.4],
  SHUT = 10.56,
  /** Lower and upper edge of the glass, and of the row of small panes above it. */ GLASS: V2 = [0.65, 3],
  SMALL: V2 = [3.27, 4.23]

export function laube(
  o: { left: Bow[]; right: Bow[]; L: number; mid: number; t: number; /** Segments of the arches. */ arcs: V2 },
  fine: boolean,
): Part {
  const out = new Part(),
    m = out.m,
    { L, mid, t } = o,
    ceiling: V3[] = [
      [0, 0, TOP],
      [0, D, TOP],
      [L, D, TOP],
      [L, 0, TOP],
    ]
  m.face(ceiling, PALE)
  out.hit.face(ceiling)
  // ---- the wooden wall with the shops behind it
  const S = new Face([0, D, 0], [0, -1, 0]),
    books = new Part(),
    china = new Part(),
    end = BOOKS[1] + 0.2
  shop(
    books,
    {
      L: end,
      D,
      top: TOP,
      bays: [{ u0: BOOKS[0], u1: BOOKS[1], kind: 'glass', v0: GLASS[0], v1: GLASS[1] }],
      goods: 'buch',
      wall: WOOD,
      base: MARBLE,
      frame: FRAME,
      seed: 383,
    },
    fine,
  )
  shop(
    china,
    {
      L: SHUT - mid,
      D,
      top: TOP,
      bays: [{ u0: CHINA[0] - mid, u1: CHINA[1] - mid, kind: 'glass', v0: GLASS[0], v1: GLASS[1] }],
      goods: 'porzellan',
      wall: WOOD,
      base: MARBLE,
      frame: FRAME,
      seed: 107,
    },
    fine,
  )
  out.put(books, [0, 0, 0])
  out.put(china, [mid, 0, 0])
  const look = (w: number, h: number, l: Partial<WindowLook>): WindowLook => ({
      w,
      h,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: FRAME,
      fw: 0.05,
      deep: 0.1,
      arch: 0,
      room: 'dark',
      ...l,
    }),
    pane = (u0: number, v0: number, u1: number, v1: number, d: number, l: Partial<WindowLook>, seed: number) =>
      out.panes.add(S, u0, v0, u1, v1, d, look(u1 - u0, v1 - v0, l), seed),
    wall = (u0: number, u1: number, holes: V2[][] = []) => {
      const ring = [S.at(u0, -0.25), S.at(u1, -0.25), S.at(u1, TOP), S.at(u0, TOP)]
      m.face(
        ring,
        WOOD,
        holes.map(h => h.map(q => S.at(q[0], q[1]))),
      )
      out.hit.face(ring)
    }
  if (!fine) {
    wall(end, mid)
    wall(SHUT, L)
    pane(WAY[0], 0, CASE[1], 3, 0.02, { sashes: 3, fw: 0.1, room: 'shop' }, 0.3)
    return out
  }
  // two hidden skins above the ceiling, facing down as only such faces throw a shadow
  for (const e of [0.12, 0.32])
    m.face(
      [
        [0, 0.05, TOP + e],
        [0, D + 0.4, TOP + e],
        [L, D + 0.4, TOP + e],
        [L, 0.05, TOP + e],
      ],
      PALE,
    )
  // inner side of the front: its arches have the corners of the stones in them, or the sky would show between the two
  const shift = o.right.map(b => ({ ...b, c: b.c + mid })),
    left = arcade(mid, o.left, o.arcs[0]),
    inside: V2[] = [...left, [mid, shift[0].foot], ...arcade(L, shift, o.arcs[1]).slice(1), [L, TOP], [0, TOP]]
  m.face(inside.map(q => F.at(q[0], q[1], -t)).reverse(), PALE)

  // ---- the walls across the passage at both ends, half of each: the neighbours build the other half
  const across = (s: 0 | 1, k: number, y0: number, spring: number) => {
    const x = s ? L - k : k,
      f = s ? new Face([x, D, 0], [-1, 0, 0]) : new Face([x, 0, 0], [1, 0, 0]),
      at = (y: number, z: number, d = 0) => f.at(s ? D - y : y, z, d),
      y1 = 3.12,
      arc = bow((y0 + y1) / 2, spring, (y1 - y0) / 2, 180, 0, 12),
      ring = [[0, spring] as V2, ...arc, [D, spring] as V2, [D, TOP] as V2, [0, TOP] as V2].map(q => at(q[0], q[1]))
    m.face(s ? ring.reverse() : ring, PALE)
    for (let i = 0; i + 1 < arc.length; i++) {
      const q = [at(...arc[i]), at(...arc[i], -k), at(...arc[i + 1], -k), at(...arc[i + 1])]
      m.face(s ? q.reverse() : q)
    }
    // the pier beside the shops, with a plain cap
    const c = s ? L - k / 2 : k / 2
    box(m, [c, (y1 + D) / 2, -0.25], k, D - y1, spring + 0.25, 0, PALE)
    box(m, [c + (s ? -0.02 : 0.02), (y1 + D) / 2 - 0.02, spring - 0.08], k + 0.04, D - y1 + 0.04, 0.08, 0, PALE, true)
    box(out.hit, [c, (y1 + D) / 2, -0.25], k, D - y1, spring + 0.25, 0, 'plain')
  }
  across(0, 0.42, 1, 1.7)
  across(1, 0.46, 0.95, 2.14)

  // ---- one row of small dark panes over all of it, wood round the windows
  const strip = (u0: number, v0: number, u1: number, v1: number, d: number, p: Paint = BEAM) => bar(m, S, u0, v0, u1, v1, 0, d, p)
  for (const [a, b, n] of [
    [BOOKS[0] - 0.03, BOOKS[1], 5],
    [WAY[0] + 0.04, WAY[1] - 0.03, 2],
    [CASE[0] - 0.05, CASE[1] + 0.04, 1],
    [CHINA[0], SHUT - 0.06, 3],
    [SHUT + 0.08, 13.6, 4],
  ])
    pane(a, SMALL[0], b, SMALL[1], 0.012, { sashes: n, bars: [n === 2 ? 7 : 6, 8] }, 0.13 * n)
  strip(0.42, 3, 13.61, 3.22, 0.05)
  for (const [a, b] of [
    [BOOKS[0] - 0.05, BOOKS[1] + 0.05],
    [CASE[0] - 0.05, CASE[1] + 0.05],
    [CHINA[0] - 0.05, CHINA[1] + 0.05],
  ])
    S.block(m, a, 0.55, b, GLASS[0], 0, 0.06, SILL)
  // posts with upright grooves beside the way in, plain ones where the shops meet
  for (const [a, b] of [
    [BOOKS[1] + 0.03, WAY[0]],
    [WAY[1], CASE[0] - 0.06],
  ])
    for (let k = 0; k < 3; k++) strip(a + 0.03 + (k * (b - a)) / 3, 0.12, a + ((k + 1) * (b - a)) / 3 - 0.03, 2.96, 0.035)
  for (const u of [CASE[1] + 0.06, CHINA[1] + 0.05]) strip(u, 0, u + 0.13, 3, 0.03)

  // ---- the way in: a niche under a flat arch, a glass door, and behind it a stair to the upper floor
  const [n0, n1] = WAY,
    c = (n0 + n1) / 2,
    b = D + 0.95,
    head = 2.98
  wall(end, mid, [
    [
      [n0, -0.25],
      [n1, -0.25],
      [n1, 2.7],
      [c + 0.5, 2.86],
      [c, 2.91],
      [c - 0.5, 2.86],
      [n0, 2.7],
    ],
    [
      [CASE[0], GLASS[0]],
      [CASE[1], GLASS[0]],
      [CASE[1], GLASS[1]],
      [CASE[0], GLASS[1]],
    ],
  ])
  S.panel(m, CASE[0] - 0.05, -0.25, CASE[1] + 0.05, 0.55, 0.012, MARBLE)
  m.paint(WOOD)
  m.face([
    [n0, D, -0.25],
    [n0, b, -0.25],
    [n0, b, head],
    [n0, D, head],
  ])
  m.face([
    [n1, b, -0.25],
    [n1, D, -0.25],
    [n1, D, head],
    [n1, b, head],
  ])
  m.face(
    [
      [n0, D, head],
      [n0, b, head],
      [n1, b, head],
      [n1, D, head],
    ],
    tone(PALE, 0.9),
  )
  m.face(
    [
      [n0, D - 0.02, 0.05],
      [n1, D - 0.02, 0.05],
      [n1, b, 0.05],
      [n0, b, 0.05],
    ],
    MARBLE,
  )
  m.face([
    [n0, D - 0.02, -0.2],
    [n1, D - 0.02, -0.2],
    [n1, D - 0.02, 0.05],
    [n0, D - 0.02, 0.05],
  ])
  m.face(
    [
      [c - 0.11, D + 0.36, head - 0.01],
      [c - 0.11, D + 0.58, head - 0.01],
      [c + 0.11, D + 0.58, head - 0.01],
      [c + 0.11, D + 0.36, head - 0.01],
    ],
    { mat: 'glow', tint: '#ffd79c' },
  )
  const door = new Face([0, b, 0], [0, -1, 0])
  for (const [u0, v0, u1, v1] of [
    [n0, 0.05, n0 + 0.1, 2.3],
    [n1 - 0.1, 0.05, n1, 2.3],
    [c - 0.08, 0.05, c + 0.08, 2.3],
    [n0, 2.22, n1, 2.36],
    [n0, 2.86, n1, head],
    [n0, 0.05, n1, 0.28],
  ])
    bar(m, door, u0, v0, u1, v1, 0, 0.05, BEAM)
  for (const s of [-1, 1]) bar(m, door, c + s * 0.055 - 0.015, 0.9, c + s * 0.055 + 0.015, 1.45, 0.05, 0.09, BRASS)
  out.clear.face([door.at(n0, 0.05, 0.012), door.at(n1, 0.05, 0.012), door.at(n1, head, 0.012), door.at(n0, head, 0.012)], 'plain')
  out.hit.face([
    [n0, b, -0.25],
    [n1, b, -0.25],
    [n1, b, head],
    [n0, b, head],
  ])
  out.put(stair(n0, n1, b), [0, 0, 0])
  // the glass case beside it
  const rim: V2[] = [
    [CASE[0], GLASS[0]],
    [CASE[1], GLASS[0]],
    [CASE[1], GLASS[1]],
    [CASE[0], GLASS[1]],
  ]
  rim.forEach((q, i) => m.face([S.at(...q, 0), S.at(...rim[(i + 1) % 4], 0), S.at(...rim[(i + 1) % 4], -0.12), S.at(...q, -0.12)], WOOD))
  for (const [u0, v0, u1, v1] of [
    [CASE[0], GLASS[0], CASE[0] + 0.05, GLASS[1]],
    [CASE[1] - 0.05, GLASS[0], CASE[1], GLASS[1]],
    [CASE[0], GLASS[1] - 0.05, CASE[1], GLASS[1]],
    [CASE[0], GLASS[0], CASE[1], GLASS[0] + 0.05],
  ])
    bar(m, S, u0, v0, u1, v1, -0.12, -0.06, SILL)
  out.clear.face(
    [S.at(CASE[0], GLASS[0], -0.1), S.at(CASE[1], GLASS[0], -0.1), S.at(CASE[1], GLASS[1], -0.1), S.at(CASE[0], GLASS[1], -0.1)],
    'plain',
  )
  out.put(showcase(), [0, 0, 0])

  // ---- behind the right arch the front is shut: panelled wood with a door in it
  wall(SHUT, L)
  for (const [u0, u1, v] of [
    [10.72, 11.5, 1.1],
    [12.92, 13.55, 1.1],
    [11.62, 12.21, 0.98],
    [12.23, 12.82, 0.98],
  ])
    for (const [v0, v1] of [
      [0.1, v],
      [v + 0.08, v > 1 ? 2.9 : 2.3],
    ]) {
      strip(u0, v0, u1, v1, 0.02)
      S.panel(m, u0 + 0.08, v0 + 0.08, u1 - 0.08, v1 - 0.08, 0.024, tone(WOOD, 0.75))
    }
  strip(11.58, 2.34, 12.86, 2.43, 0.04)
  bar(m, S, 12.26, 0.98, 12.29, 1.4, 0.05, 0.08, BRASS)

  // ---- lanterns: small iron boxes with lit panes
  const lantern = new Part(),
    l = lantern.m
  tube(
    l,
    [
      [0, 0, 0],
      [0, 0, 2.84 - TOP],
    ],
    0.012,
    3,
    IRON,
  )
  lathe(
    l,
    [0, 0, 2.76 - TOP],
    [
      [0.175, 0],
      [0.05, 0.1],
    ],
    4,
    IRON,
    Math.PI / 4,
    Math.PI * 2.25,
  )
  box(l, [0, 0, 2.47 - TOP], 0.2, 0.2, 0.29, 0, IRON, true)
  for (let i = 0; i < 4; i++) {
    const [x, y] = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ][i],
      side = new Face([x * 0.1, y * 0.1, 0], [x, y, 0])
    side.panel(l, -0.078, 2.5 - TOP, 0.078, 2.74 - TOP, 0.002, { mat: 'glow', tint: '#f4e3bd', k: 0.9 })
  }
  for (const u of [3.83, 8.4, 12.2]) out.put(lantern, [u, (t + D) / 2, TOP])
  return out
}

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  SPINES = ['#7a2e2a', '#28435e', '#c2b28c', '#36503f', '#d8d2c2', '#8a5a2c', '#4a3558', '#b8742f']
/** Room behind the door: a stair goes up on the left, a case of books stands on the right. From x0 to x1, behind y0. The photo shows a stair at this place; how the room looks is made up. */
function stair(x0: number, x1: number, y0: number): Part {
  const out = new Part(),
    m = out.m,
    [z, lid, high] = [0.05, 2.95, 5],
    [y1, y2, side] = [y0 + 1.95, y0 + 4.6, x0 + 1.05],
    [first, rise, run, n] = [y0 + 0.75, 0.178, 0.25, 13],
    top = z + n * rise,
    wall = paint('#c9b99c')
  m.face(
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    paint('#7d5a3e'),
  )
  m.paint(wall)
  m.face([
    [x0, y0, z],
    [x0, y2, z],
    [x0, y2, high],
    [x0, y1, high],
    [x0, y1, lid],
    [x0, y0, lid],
  ])
  m.face([
    [x1, y1, z],
    [x1, y0, z],
    [x1, y0, lid],
    [x1, y1, lid],
  ])
  m.face([
    [side, y1, z],
    [x1, y1, z],
    [x1, y1, lid],
    [side, y1, lid],
  ])
  m.face([
    [side, y2, z],
    [side, y1, z],
    [side, y1, high],
    [side, y2, high],
  ])
  m.face(
    [
      [x0, y2, top],
      [side, y2, top],
      [side, y2, high],
      [x0, y2, high],
    ],
    paint('#d3c5a8'),
  )
  m.face(
    [
      [x0, y0, lid],
      [x0, y1, lid],
      [x1, y1, lid],
      [x1, y0, lid],
    ],
    paint('#ddd6c6'),
  )
  for (let i = 0; i < n; i++) {
    const [y, h] = [first + i * run, z + (i + 1) * rise]
    m.face(
      [
        [x0, y, h - rise],
        [side, y, h - rise],
        [side, y, h],
        [x0, y, h],
      ],
      paint('#5a3b29'),
    )
    m.face(
      [
        [x0, y, h],
        [side, y, h],
        [side, y + (i === n - 1 ? y2 - y : run), h],
        [x0, y + (i === n - 1 ? y2 - y : run), h],
      ],
      paint('#8a6244'),
    )
  }
  // side of the stair, a post and the handrail
  m.face(
    (
      [
        [side, first, z],
        [side, y1, z],
        [side, y1, z + ((y1 - first) / run + 1) * rise],
        [side, first, z + rise],
      ] as V3[]
    ).reverse(),
    paint('#6b4731'),
  )
  m.paint(paint('#a8743f'))
  box(m, [side - 0.03, first - 0.05, z], 0.08, 0.08, 1.15, 0)
  tube(
    m,
    [
      [side - 0.03, first, z + 1.08],
      [side - 0.03, y2, z + 1.08 + ((y2 - first) / run) * rise],
    ],
    0.035,
    4,
  )
  // books
  const [a, w] = [side + 0.06, (x1 - side - 0.12) / 6]
  for (let r = 0; r < 5; r++) {
    const h = 0.35 + r * 0.4
    toward(
      m,
      [
        [a, y1 - 0.2, h - 0.03],
        [a + 6 * w, y1 - 0.2, h - 0.03],
        [a + 6 * w, y1 - 0.2, h],
        [a, y1 - 0.2, h],
      ],
      [0, -1, 0],
      paint('#a5825a'),
    )
    for (let k = 0; k < 6; k++)
      m.face(
        [
          [a + k * w, y1 - 0.18, h],
          [a + (k + 0.94) * w, y1 - 0.18, h],
          [a + (k + 0.94) * w, y1 - 0.18, h + 0.24 + ((k * 5 + r * 3) % 4) * 0.025],
          [a + k * w, y1 - 0.18, h + 0.24 + ((k * 5 + r * 3) % 4) * 0.025],
        ],
        paint(SPINES[(k * 3 + r * 5) % 8]),
      )
  }
  return shine(out)
}
/** A lit case with three books on blocks and a picture behind them. */
function showcase(): Part {
  const out = new Part(),
    m: Mesh = out.m,
    [x0, x1] = CASE,
    [y0, y1, z0, z1] = [D + 0.12, D + 0.85, GLASS[0], GLASS[1]]
  m.face(
    [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    paint('#94734f'),
  )
  m.paint(paint('#b9ab94'))
  m.face([
    [x0, y1, z0],
    [x1, y1, z0],
    [x1, y1, z1],
    [x0, y1, z1],
  ])
  m.face(
    [
      [x0, y0, z0],
      [x0, y1, z0],
      [x0, y1, z1],
      [x0, y0, z1],
    ],
    tone(paint('#b9ab94'), 0.9),
  )
  m.face([
    [x1, y1, z0],
    [x1, y0, z0],
    [x1, y0, z1],
    [x1, y1, z1],
  ])
  m.face(
    [
      [x0, y0, z1],
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y0, z1],
    ],
    paint('#dedbd3'),
  )
  for (const [x, y, h, i] of [
    [x0 + 0.17, y0 + 0.42, 0.75, 0],
    [x0 + 0.38, y0 + 0.2, 0.2, 1],
    [x0 + 0.55, y0 + 0.5, 0.45, 5],
  ]) {
    box(m, [x, y, z0], 0.2, 0.2, h, 0, paint('#a5825a'))
    m.face(
      [
        [x - 0.085, y - 0.06, z0 + h],
        [x + 0.085, y - 0.06, z0 + h],
        [x + 0.085, y + 0.02, z0 + h + 0.24],
        [x - 0.085, y + 0.02, z0 + h + 0.24],
      ],
      paint(SPINES[i]),
    )
  }
  m.face(
    [
      [x0 + 0.14, y1 - 0.01, 1.85],
      [x1 - 0.14, y1 - 0.01, 1.85],
      [x1 - 0.14, y1 - 0.01, 2.6],
      [x0 + 0.14, y1 - 0.01, 2.6],
    ],
    paint('#5d6f63'),
  )
  return shine(out)
}
