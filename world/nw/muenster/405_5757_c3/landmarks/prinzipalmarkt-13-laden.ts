// The shop in the arcade of Prinzipalmarkt 13. Its front is the one the photos of 2006 and 2014 show in the shade of the
// arches: pale slabs up to a dark ledge that carries large letters, a long window of five panes, an entrance set back into the
// wall. The room behind the glass is real, because one walks past it at arm's length. The name and the bakery are made up.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'
import { LEAD, SLAB, tone } from './prinzipalmarkt-13-zier.ts'

const paint = (tint: string, k = 1): Paint => ({ mat: 'paint', tint, k }),
  OAK = paint('#a07d55'),
  BROWN = paint('#7a5c40'),
  DARK = paint('#3a322b'),
  CREAM = paint('#d9d2c2'),
  FRAME: Paint = { mat: 'metal', tint: '#4a4540' },
  GLOW: Paint = { mat: 'glow', tint: '#ffd79c' },
  CRUST = ['#b57a3e', '#9c6431', '#c08c4e', '#8c5629', '#c99a5e'] as const,
  /** The ledge: heights, how far it stands before the wall, and its ends. */ LEDGE = { v0: 2.24, v1: 2.47, out: 0.5, u0: 0.17, u1: 9.88 },
  /** The long window: five panes of 83 cm. */ PANE = 0.832,
  WIN = { u0: 5.42, u1: 5.42 + 5 * PANE + 0.06, v0: 0.92, v1: 2.2 },
  /** The entrance, and how far its door lies back. */ DOOR = { u0: 1.5, u1: 3.4, back: 1.05 },
  /** The pavement rises to 7 cm at the shop: floors lie above it. */ LIFT = 0.1

/** Loaf of bread, `a` long and `b` wide, darker below, with one pale cut along its back. */
function loaf(a: number, b: number, h: number, tint: string, n: number, cut = false): Part {
  const out = new Part(),
    m = out.m,
    ring = (k: number, z: number, up: number, p: Paint) => {
      const first = m.verts,
        s = Math.sqrt(1 - up * up)
      m.paint(p)
      for (let i = 0; i < n; i++) {
        const [x, y] = [Math.cos((i / n) * Math.PI * 2), Math.sin((i / n) * Math.PI * 2)]
        m.vert(x * a * k, y * b * k, z * h, x * s, y * s, up, x, y)
      }
      return first
    },
    [low, high] = [ring(1, 0.02, 0.05, paint(tint, 0.72)), ring(0.84, 0.72, 0.6, paint(tint))]
  m.paint(paint(tint, 1.12))
  const top = m.vert(0, 0, h, 0, 0, 1, 0, 0)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    m.tri(low + i, low + j, high + j)
    m.tri(low + i, high + j, high + i)
    m.tri(high + i, high + j, top)
  }
  if (cut) {
    // the cut follows the crown of the loaf: four faces that rise to its middle
    const q: V3[] = [
      [-0.62 * a, 0, h * 0.89],
      [0, -0.13 * b, h * 0.985],
      [0.62 * a, 0, h * 0.89],
      [0, 0.13 * b, h * 0.985],
    ]
    m.paint(paint('#e3c794'))
    for (let i = 0; i < 4; i++) m.face([q[i], q[(i + 1) % 4], [0, 0, h * 1.01]])
  }
  return shine(out)
}
/** Small round table with two chairs. */
function table(): Part {
  const out = new Part(),
    m = out.m
  lathe(
    m,
    [0, 0, 0],
    [
      [0.2, 0],
      [0.03, 0.03],
      [0.03, 0.72],
    ],
    6,
    DARK,
  )
  lathe(
    m,
    [0, 0, 0.72],
    [
      [0.34, 0],
      [0.34, 0.03],
      [0.001, 0.032],
    ],
    12,
    OAK,
  )
  for (const s of [-1, 1]) {
    box(m, [s * 0.6, 0.05, 0.43], 0.38, 0.4, 0.035, 0, OAK, true)
    box(m, [s * 0.78, 0.05, 0.62], 0.025, 0.4, 0.26, 0, OAK, true)
    for (const [x, y] of [
      [-0.16, -0.12],
      [0.16, -0.12],
      [-0.16, 0.22],
      [0.16, 0.22],
    ])
      tube(
        m,
        [
          [s * (0.6 + x), y, 0],
          [s * (0.6 + x), y, s * x > 0 ? 0.64 : 0.43],
        ],
        0.014,
        3,
        DARK,
      )
  }
  return shine(out)
}
/** Cake on a stand. */
function cake(tint: string, h: number): Part {
  const out = new Part()
  lathe(
    out.m,
    [0, 0, 0],
    [
      [0.075, 0],
      [0.018, 0.02],
      [0.018, h],
      [0.15, h + 0.01],
      [0.15, h + 0.022],
      [0.12, h + 0.022],
    ],
    9,
    CREAM,
  )
  lathe(
    out.m,
    [0, 0, h + 0.022],
    [
      [0.12, 0],
      [0.12, 0.075],
      [0.001, 0.085],
    ],
    9,
    paint(tint),
  )
  return shine(out)
}
export function bakery(out: Part, o: { L: number; D: number; top: number; wall: Paint }, fine: boolean) {
  const { L, D, top } = o,
    f = new Face([0, D, 0], [0, -1, 0]),
    m = out.m,
    rect = (u0: number, v0: number, u1: number, v1: number): V3[] => [f.at(u0, v0), f.at(u1, v0), f.at(u1, v1), f.at(u0, v1)],
    { v0, v1, out: far, u0, u1 } = LEDGE,
    // the photos show large standing letters along the ledge, from the middle of the shop to its right end; the words are made up
    sign = (d: number, fg: string) =>
      out.signs.push({
        text: 'Bäckerei · Konditorei · Café',
        at: f.at(6.95, v1 + 0.25, d),
        bearing: 180,
        w: 6.2,
        h: 0.46,
        kind: 'letters',
        fg,
      })
  // plaster above the ledge, slabs below it
  m.face(rect(0, v1 - 0.1, L, top), o.wall)
  out.hit.face(rect(0, -0.3, DOOR.u0, top))
  out.hit.face(rect(DOOR.u0, -0.3, DOOR.u1, top).map(q => [q[0], q[1] + DOOR.back, q[2]]))
  out.hit.face(rect(DOOR.u1, -0.3, L, top))
  if (!fine) {
    m.face(rect(0, -0.3, L, v1 - 0.1), SLAB)
    f.panel(m, u0, v0, u1, v1, 0.06, FRAME)
    const look = {
      w: 1,
      h: 1,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1] as [number, number],
      frame: '#4a4540',
      fw: 0.05,
      deep: 0.1,
      arch: 0,
      room: 'shop' as const,
    }
    out.panes.add(f, WIN.u0, WIN.v0, WIN.u1, WIN.v1, 0.02, { ...look, sashes: 5 }, 0.4)
    out.panes.add(f, DOOR.u0, 0.05, DOOR.u1, v0, 0.02, { ...look, sashes: 2 }, 0.7)
    return
  }
  m.face([f.at(0, -0.3), f.at(DOOR.u0, -0.3), f.at(DOOR.u0, v1 - 0.1), f.at(0, v1 - 0.1)], SLAB)
  m.face(rect(DOOR.u1, -0.3, L, v1 - 0.1), undefined, [rect(WIN.u0, WIN.v0, WIN.u1, WIN.v1)])
  // the slabs: one course below the sill, one above it, a third where nothing interrupts them; thin joints
  const joint = (a: number, c: number, e: number, k: number) => f.panel(m, a, c, e, k, 0.002, tone(SLAB, 0.55))
  for (const [a, b] of [
    [0, DOOR.u0],
    [DOOR.u1, L],
  ])
    joint(a, 0.455, b, 0.465)
  for (const [a, b] of [
    [0, DOOR.u0],
    [DOOR.u1, WIN.u0],
    [WIN.u1, L],
  ])
    joint(a, 1.345, b, 1.355)
  for (const [u, a, b] of [
    [0.75, -0.3, 0.46],
    [4.45, -0.3, 0.46],
    [6.25, -0.3, 0.46],
    [8.05, -0.3, 0.46],
    [5.3, 0.46, 0.87],
    [7.15, 0.46, 0.87],
    [8.95, 0.46, 0.87],
    [4.6, 1.35, v0],
  ])
    joint(u - 0.005, a, u + 0.005, b)
  // the ledge: a box of dark metal with zinc on top; the letters stand on its edge
  box(m, [(u0 + u1) / 2, D - far / 2, v0], u1 - u0, far, v1 - v0, 0, FRAME, true)
  f.panel(m, u0, v1 - 0.02, u1, v1 + 0.004, far + 0.006, LEAD)
  m.face([f.at(u0, v1 + 0.004, far + 0.006), f.at(u1, v1 + 0.004, far + 0.006), f.at(u1, v1 + 0.004, 0), f.at(u0, v1 + 0.004, 0)])
  sign(far - 0.02, '#231f1b')
  window(out, f)
  entrance(out, f)
  room(out, D)
}
/** The long window: posts and rims of dark metal, clear glass, a sill of stone. */
function window(out: Part, f: Face) {
  const m: Mesh = out.m,
    { u0, u1, v0, v1 } = WIN,
    e = -0.12,
    B = (a: number, c: number, g: number, k: number, front = e + 0.045) => f.block(m, a, c, g, k, e - 0.02, front, FRAME)
  for (const [p, q] of [
    [
      [u0, v0],
      [u1, v0],
    ],
    [
      [u1, v0],
      [u1, v1],
    ],
    [
      [u1, v1],
      [u0, v1],
    ],
    [
      [u0, v1],
      [u0, v0],
    ],
  ] as [V2, V2][])
    m.face([f.at(...p, 0), f.at(...q, 0), f.at(...q, e), f.at(...p, e)], tone(SLAB, 0.9))
  B(u0, v0, u1, v0 + 0.05)
  B(u0, v1 - 0.05, u1, v1)
  for (let i = 0; i <= 5; i++) B(u0 + i * PANE, v0 + 0.05, u0 + i * PANE + 0.06, v1 - 0.05, e + 0.04)
  f.block(m, u0 - 0.04, v0 - 0.05, u1 + 0.04, v0 + 0.012, -0.1, 0.035, tone(SLAB, 0.8))
  out.clear.face([f.at(u0, v0, e + 0.01), f.at(u1, v0, e + 0.01), f.at(u1, v1, e + 0.01), f.at(u0, v1, e + 0.01)], 'plain')
}
/** The way in: walls of the same slabs, a low ceiling with two lights, the door between two narrow panes. */
function entrance(out: Part, f: Face) {
  const m = out.m,
    { u0, u1, back } = DOOR,
    { v0: h } = LEDGE,
    g = new Face([0, f.o[1] + back, 0], [0, -1, 0]),
    B = (a: number, c: number, e: number, k: number, front = 0.03) => g.block(m, a, c, e, k, -0.02, front, FRAME)
  m.face([f.at(u0, -0.3), f.at(u0, -0.3, -back), f.at(u0, h, -back), f.at(u0, h)], tone(SLAB, 0.92))
  m.face([f.at(u1, -0.3, -back), f.at(u1, -0.3), f.at(u1, h), f.at(u1, h, -back)])
  m.face([f.at(u1, h), f.at(u0, h), f.at(u0, h, -back), f.at(u1, h, -back)], { mat: 'plaster', tint: '#9a958a' })
  // the floor lies a hand above the falling pavement, with a grating before the door
  f.block(m, u0, -0.3, u1, LIFT, -back, 0.02, { mat: 'stone', tint: '#77716a' })
  m.face(
    [
      f.at(u0 + 0.45, LIFT + 0.004, -0.5),
      f.at(u1 - 0.45, LIFT + 0.004, -0.5),
      f.at(u1 - 0.45, LIFT + 0.004, -0.95),
      f.at(u0 + 0.45, LIFT + 0.004, -0.95),
    ],
    { mat: 'metal', tint: '#3a3835' },
  )
  for (const u of [u0 + 0.5, u1 - 0.5])
    lathe(
      m,
      f.at(u, h - 0.008, -0.5),
      [
        [0.001, 0],
        [0.055, 0],
      ],
      7,
      GLOW,
    )
  // posts at both sides and beside the door, a beam over it
  const [a, b] = [u0 + 0.42, u1 - 0.42]
  for (const u of [u0, u1 - 0.05]) B(u, LIFT, u + 0.05, h)
  for (const u of [a, b - 0.07]) B(u, LIFT, u + 0.07, h, 0.045)
  B(u0 + 0.05, h - 0.06, u1 - 0.05, h)
  B(u0 + 0.05, LIFT, u1 - 0.05, LIFT + 0.09)
  tube(m, [g.at(b - 0.14, 0.95, 0.03), g.at(b - 0.14, 0.97, 0.08), g.at(b - 0.14, 1.55, 0.08), g.at(b - 0.14, 1.57, 0.03)], 0.014, 5, {
    mat: 'metal',
    tint: '#b9a27a',
  })
  out.clear.face([g.at(u0, LIFT, 0.005), g.at(u1, LIFT, 0.005), g.at(u1, h, 0.005), g.at(u0, h, 0.005)], 'plain')
}
/** What one sees through the glass. Everything here shines a little itself, as lamps light nothing in the game. */
function room(out: Part, D: number) {
  const inside = new Part(),
    i = inside.m,
    r = random('bakery13'),
    [x0, x1, y0, yd, y1, z1] = [1.2, 9.78, D + 0.14, D + DOOR.back + 0.02, D + 3.9, 2.85],
    mid = DOOR.u1 + 0.1, // left of it the room begins behind the entrance
    shade = (q: V3) => 0.7 + 0.3 / (1 + Math.max(0, q[1] - y0) * 0.5),
    wall: Paint = { mat: 'plaster', tint: '#cbb48f' }
  // floor of broad boards, ceiling, walls
  // left of the door's right jamb the boards begin behind the door, right of it at the window
  for (const [u0, u1, y, n] of [
    [x0, mid, yd + 0.05, 3],
    [mid, x1, y0, 6],
  ] as const)
    // the first ones end inside the door frame
    for (let k = 0; k < n; k++) {
      const [p, q] = [u0 + ((u1 - u0) * k) / n, u0 + ((u1 - u0) * (k + 1)) / n]
      i.face(
        [
          [p, y - 0.08, 0.01],
          [q, y - 0.08, 0.01],
          [q, y1, 0.01],
          [p, y1, 0.01],
        ],
        { mat: 'paint', tint: '#8b6a49', k: r.range(0.88, 1.06) },
        [],
        shade,
      )
    }
  i.face(
    [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y0, z1],
      [x0, y0, z1],
    ],
    { mat: 'plaster', tint: '#dedbd3' },
    [],
    shade,
  )
  i.paint(wall)
  i.face(
    [
      [x0, y1, 0],
      [x1, y1, 0],
      [x1, y1, z1],
      [x0, y1, z1],
    ],
    undefined,
    [],
    shade,
  )
  i.face(
    [
      [x0, y0, 0],
      [x0, y1, 0],
      [x0, y1, z1],
      [x0, y0, z1],
    ],
    undefined,
    [],
    shade,
  )
  i.face(
    [
      [x1, y1, 0],
      [x1, y0, 0],
      [x1, y0, z1],
      [x1, y1, z1],
    ],
    undefined,
    [],
    shade,
  )
  i.face(
    [
      [mid, y0, 0],
      [mid, yd, 0],
      [mid, yd, z1],
      [mid, y0, z1],
    ],
    undefined,
    [],
    shade,
  )
  // opposite the door: wainscot with a rail, a board without writing, a table
  box(i, [2.9, y1 - 0.02, 0], 3.3, 0.04, 1.05, 0, BROWN)
  box(i, [2.9, y1 - 0.04, 1.05], 3.3, 0.08, 0.035, 0, OAK)
  box(i, [2.7, y1 - 0.02, 1.35], 1.5, 0.03, 0.8, 0, paint('#2f3533'), true)
  box(i, [2.7, y1 - 0.015, 1.31], 1.6, 0.03, 0.88, 0, OAK, true)
  inside.put(table(), [2.5, y1 - 0.85, 0], 0.15)
  // shelves with bread behind the long window
  const loaves = CRUST.map((t, k) =>
      loaf([0.16, 0.14, 0.21, 0.125, 0.18][k], [0.11, 0.125, 0.08, 0.115, 0.095][k], [0.12, 0.13, 0.09, 0.12, 0.1][k], t, 6),
    ),
    [sx0, sx1] = [4.9, 9.7]
  for (let k = 0; k <= 3; k++) box(i, [sx0 + ((sx1 - sx0) * k) / 3, y1 - 0.18, 0.4], 0.04, 0.34, 1.95, 0, OAK)
  for (const z of [1.12, 1.5, 1.88]) {
    box(i, [(sx0 + sx1) / 2, y1 - 0.18, z - 0.03], sx1 - sx0, 0.34, 0.03, 0, OAK, true)
    let x = sx0 + 0.24
    while (x < sx1 - 0.18) {
      const k = Math.floor(r() * 5)
      if (r() < 0.92) inside.put(loaves[k], [x, y1 - 0.2 + r.range(-0.03, 0.03), z], r.range(-0.25, 0.25))
      x += [0.42, 0.38, 0.5, 0.36, 0.46][k]
    }
  }
  // the counter with its till, lamps over it
  box(i, [7.1, y1 - 1.4, 0], 4.3, 0.62, 0.95, 0, BROWN)
  box(i, [7.1, y1 - 1.4, 0.95], 4.4, 0.7, 0.045, 0, CREAM)
  box(i, [6.0, y1 - 1.35, 0.995], 0.34, 0.3, 0.12, 0, DARK)
  box(i, [6.0, y1 - 1.28, 1.11], 0.3, 0.03, 0.24, 0, DARK)
  for (const [x, y] of [
    [5.7, y1 - 1.4],
    [7.2, y1 - 1.4],
    [8.7, y1 - 1.4],
    [2.5, y1 - 0.85],
  ] as V2[]) {
    tube(
      i,
      [
        [x, y, 2.05],
        [x, y, z1],
      ],
      0.007,
      3,
      DARK,
    )
    lathe(
      i,
      [x, y, 1.86],
      [
        [0.15, 0],
        [0.05, 0.16],
        [0.02, 0.2],
      ],
      8,
      paint('#6d5637'),
    )
    lathe(
      i,
      [x, y, 1.87],
      [
        [0.001, 0],
        [0.12, 0.01],
      ],
      8,
      GLOW,
    )
  }
  // the display: a broad board at the sill, crates of bread, long loaves, cakes, a tube of light over every pane
  const sill = WIN.v0 - LIFT + 0.03,
    y = y0 + 0.3,
    fresh = CRUST.map((t, k) =>
      loaf([0.19, 0.15, 0.17, 0.155, 0.2][k], [0.125, 0.135, 0.11, 0.13, 0.115][k], [0.13, 0.14, 0.12, 0.135, 0.12][k], t, 9, true),
    ),
    long = loaf(0.3, 0.045, 0.06, '#bd8547', 8, true),
    cakes = [cake('#8a5230', 0.12), cake('#d8b06a', 0.2)]
  box(i, [(WIN.u0 + WIN.u1) / 2, y, sill - 0.05], WIN.u1 - WIN.u0 + 0.1, 0.62, 0.05, 0, OAK, true)
  i.face(
    [
      [WIN.u0 - 0.05, y - 0.29, 0],
      [WIN.u1 + 0.05, y - 0.29, 0],
      [WIN.u1 + 0.05, y - 0.29, sill - 0.05],
      [WIN.u0 - 0.05, y - 0.29, sill - 0.05],
    ],
    BROWN,
  )
  for (let k = 0; k < 5; k++) {
    const x = WIN.u0 + 0.03 + (k + 0.5) * PANE
    i.face(
      [
        [x - 0.3, y - 0.2, 2.0],
        [x + 0.3, y - 0.2, 2.0],
        [x + 0.3, y - 0.23, 2.03],
        [x - 0.3, y - 0.23, 2.03],
      ],
      GLOW,
    )
    if (k === 1)
      for (const [d, e, c] of [
        [-0.19, 0.03, 0],
        [0.17, -0.04, 1],
      ])
        inside.put(cakes[c], [x + d, y + e, sill])
    else if (k === 3) for (let j = 0; j < 4; j++) inside.put(long, [x + (j % 2) * 0.03, y - 0.15 + j * 0.105, sill], r.range(-0.08, 0.08))
    else {
      box(i, [x, y, sill], 0.66, 0.42, 0.07, 0, paint('#94703f'))
      for (const [dx, dy, c] of [
        [-0.17, 0.09, k],
        [0.17, 0.1, (k + 1) % 5],
        [-0.14, -0.1, (k + 3) % 5],
        [0.18, -0.09, (k + 2) % 5],
      ])
        inside.put(fresh[c], [x + dx, y + dy, sill + 0.05], dx * 2 + dy)
    }
  }
  out.put(shine(inside), [0, 0, LIFT])
  // hidden skins behind and above the room keep the sun out of its corners
  const m = out.m,
    skin = (q: V3[]) => m.face(q, { mat: 'plaster', tint: '#8a857b' })
  for (const e of [0.2, 0.4])
    skin([
      [0.5, y1 + e, z1 + e],
      [x1 + 0.3, y1 + e, z1 + e],
      [x1 + 0.3, D + 0.04, z1 + e],
      [0.5, D + 0.04, z1 + e],
    ])
  skin([
    [0.5, y1 + 0.2, -0.3],
    [x1 + 0.3, y1 + 0.2, -0.3],
    [x1 + 0.3, y1 + 0.2, z1 + 0.4],
    [0.5, y1 + 0.2, z1 + 0.4],
  ])
}
