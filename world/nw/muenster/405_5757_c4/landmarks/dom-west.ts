// The west: closed wall with its ring of round holes, the two towers, and the walls and roof of the west transept.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, type Face } from '../../../../../kit/shapes.ts'
import * as g from './dom-gothic.ts'

const W = 10.5
/** Twin opening of the belfry: stepped round arch, two small lights with a column between them, louvres. */
function biforium(h: number, fine: boolean): g.Win {
  const light = g.window({ w: 0.64, h: h * 0.79, k: 0.7, splay: 0.07, deep: 0.2, blind: g.DARK, sill: 0.02 }, fine),
    win = g.window(
      {
        w: 1.66,
        h,
        k: 0.55,
        splay: 0.36,
        steps: 2,
        deep: 0.42,
        sill: 0.12,
        blind: g.TOWER,
        inner: [g.at(light, -0.4, 0.06), g.at(light, 0.4, 0.06)],
      },
      fine,
    )
  if (!fine) return { ...win, far: g.archLine(1.5, h * 0.8, 0.5, 2).reverse(), glass: g.DARK }
  const f = g.side([-1, 0], [1, 0])
  win.part.put(g.shaft(h * 0.62, 0.09), [0, 0.3, 0.04])
  for (const s of [-1, 1]) win.part.put(g.shaft(h * 0.62, 0.08), [s * 0.94, 0.12, -0.02])
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const v = 0.2 + i * h * 0.08
      win.part.m.face(
        [
          f.at(1 + s * 0.4 - 0.31, v, -0.5),
          f.at(1 + s * 0.4 + 0.31, v, -0.5),
          f.at(1 + s * 0.4 + 0.31, v + 0.2, -0.6),
          f.at(1 + s * 0.4 - 0.31, v + 0.2, -0.6),
        ],
        { mat: 'wood', tint: '#54382c' },
      )
    }
  return win
}
/** Upper four storeys of one tower side, 21.1 to 46.9 m, middle at u = 0. */
function storeys(fine: boolean): Part {
  const out = new Part(),
    f = g.side([-W / 2, 0], [W / 2, 0]),
    c = W / 2,
    level = (z0: number, z1: number, holes: g.Hole[]) =>
      g.plate(
        out,
        f,
        g.rect(0, z0, W, z1),
        // from afar strips and rough fields blend into one colour
        fine ? g.TOWER : { mat: 'dressed', tint: '#c6ab82', uv: 1.5 },
        holes.map(h => ({ ...h, u: h.u + c })),
        fine,
      ),
    big = g.field(2.55, 6.1, 1, 0.34, g.RUBBLE, fine, 0.5),
    pair = g.field(2.55, 5.1, 2, 0.3, g.RUBBLE, fine, 0.75)
  level(21.1, 28.3, [g.at(big, -3, 21.5), g.at(big, 0, 21.5), g.at(big, 3, 21.5)])
  level(28.3, 34.4, [g.at(pair, -3, 28.75), g.at(pair, 0, 28.75), g.at(pair, 3, 28.75)])
  for (const [z0, z1, h] of [
    [34.4, 40.4, 4.05],
    [40.4, 46.9, 4.55],
  ]) {
    const b = biforium(h, fine),
      H = z1 - z0 - 0.75
    level(z0, z1, [
      g.at(g.field(1.55, H, 3, 0.26, g.RUBBLE, fine, 0.5), -3.72, z0 + 0.3),
      g.at(g.field(5.3, H, 9, 0.26, g.RUBBLE, fine, 0.5, g.TRIM, [g.at(b, -1.38, 0.3), g.at(b, 1.38, 0.3)]), 0, z0 + 0.3),
      g.at(g.field(1.55, H, 3, 0.26, g.RUBBLE, fine, 0.5), 3.72, z0 + 0.3),
    ])
  }
  if (fine) {
    for (const z of [21.1, 28.3, 34.4, 40.4]) g.ledge(out.m, f, -0.16, W + 0.16, z, 0.17, 0.26)
    g.ledge(out.m, f, -0.2, W + 0.2, 46.75, 0.22, 0.3, g.TRIM)
    // thin line where the big arches spring, and the slits in the middle
    for (const [a, b] of [
      [0, 0.97],
      [3.53, 3.97],
      [6.53, 6.97],
      [9.53, W],
    ])
      f.block(out.m, a, 25.95, b, 26.08, 0, 0.07, g.TRIM)
    g.flatSlit(out.m, f, c, 23.4, 0.34, 1.3, -0.34)
    g.flatSlit(out.m, f, c - 0.65, 30, 0.26, 1.1, -0.3)
  } else for (const z of [21.1, 28.3, 34.4, 40.4]) f.panel(out.m, 0, z - 0.15, W, z + 0.12, g.OFF, g.LEDGE)
  return out
}
/** One tower round the middle x, y. `low` lists the small windows of the plain lower part: side (0 south, 1 east, 2 north, 3 west), u, v, height. */
function tower(out: Part, x: number, y: number, top: number, low: [number, number, number, number][], fine: boolean) {
  const up = storeys(fine),
    h = W / 2,
    m = out.m,
    q: V2[] = [
      [x - h, y - h],
      [x + h, y - h],
      [x + h, y + h],
      [x - h, y + h],
    ]
  for (let i = 0; i < 4; i++) {
    const f = g.side(q[i], q[(i + 1) % 4])
    out.on(f, up, h, 0)
    g.plate(
      out,
      f,
      g.rect(0, -0.8, W, 21.1),
      g.TOWER,
      low
        .filter(l => l[0] === i)
        .map(l => g.at(g.window({ w: l[3] * 0.4, h: l[3], k: 0.5, splay: 0.06 + l[3] * 0.13, steps: 1, deep: 0.55 }, fine), l[1], l[2])),
      fine,
    )
    if (fine && i !== 1) g.ledge(m, f, -0.12, W + 0.12, 1.75, 0.14, 0.24)
  }
  // roof with a small kick at the eaves
  const e = h + 0.42,
    k = h - 0.35,
    ring = (r: number, z: number): V3[] => [
      [x - r, y - r, z],
      [x + r, y - r, z],
      [x + r, y + r, z],
      [x - r, y + r, z],
    ],
    a = ring(e, 46.95),
    b = ring(k, 47.95)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    m.face([a[i], a[j], b[j], b[i]], g.COPPER)
    m.face([b[i], b[j], [x, y, 55.3]])
    if (fine) {
      const f = g.side(q[i], q[j])
      f.block(m, -0.42, 46.82, W + 0.42, 46.98, -0.1, 0.44, g.GUTTER)
      // spout at every corner
      const c = a[i],
        s = [c[0] - x, c[1] - y].map(v => Math.sign(v))
      box(m, [c[0] + s[0] * 0.2, c[1] + s[1] * 0.2, 46.8], 0.55, 0.14, 0.16, Math.atan2(s[1], s[0]), g.GUTTER, true)
    }
  }
  if (!fine) m.face([...a].reverse(), g.TOWER)
  if (fine) out.put(g.vane(top - 55.1, g.GUTTER), [x, y, 55.1])
  else box(m, [x, y, 55], 0.12, 0.12, top - 55.2, 0, g.IRON)
}

/** Wheel windows of the west transept. */
export const wheel = (r: number, k: number, hub: number, fine: boolean, rot = 0, o: { e?: number } = {}) =>
  g.rose(
    r,
    [
      g.ring(0, 0, hub, 18),
      ...Array.from({ length: k }, (_, i) =>
        g.petal(hub + r * 0.13, r * 0.95, Math.min(r * 0.3, r * 0.65 * Math.tan(Math.PI / k) - 0.07), rot + (i * 360) / k),
      ),
    ],
    fine,
    { e: o.e ?? 0.5 },
  )
/** Plate with twelve round holes round a rosette: east side, south of the nave. */
const plateRose = (fine: boolean) => {
  const r = 2.75
  return g.rose(
    r,
    [...g.holesRound(12, r * 0.79, r * 0.145, 15, 12), ...g.holesRound(8, r * 0.36, r * 0.105, 22.5, 10), g.ring(0, 0, r * 0.15, 12)],
    fine,
    { e: 0.5, ribs: [g.ringRib(0, 0, r * 0.57, 32, 0.12), g.ringRib(0, 0, r * 0.23, 16, 0.08)] },
  )
}

export function west(out: Part, fine: boolean) {
  const m = out.m
  // ---- west wall
  const w = g.side([-25.0, 6.87], [-24.68, -11.05]),
    mid = 8.98,
    hole = g.porthole(0.47, fine, 0.13, 0.7),
    small = g.porthole(0.4, fine, 0.12, 0.7),
    slit = g.slit(0.26, 1.25, fine),
    holes: g.Hole[] = []
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180
    holes.push(g.at(hole, mid + Math.cos(a) * 3.88, 13.62 + Math.sin(a) * 3.88))
  }
  for (const i of [-1, 1]) for (const j of [-1, 1]) holes.push(g.at(small, mid + i * 1.15, 13.62 + j * 1.15))
  for (const [y, z] of [
    [-2.1, 26.1],
    [1.2, 23.1],
    [-5.35, 23.1],
    [4.3, 20],
    [-8.5, 20.1],
    [5.1, 16.4],
  ])
    holes.push(g.at(slit, 6.87 - y, z))
  g.plate(
    out,
    w,
    [
      [0, -0.8],
      [w.L, -0.8],
      [w.L, 21.26],
      [mid, 28.75],
      [0, 21.26],
    ],
    g.WEST,
    holes,
    fine,
  )
  // the two short returns, and the roof between the towers
  const s = g.side([-24.68, -11.05], [-18.6, -11]),
    n = g.side([-19.29, 6.98], [-25, 6.87]),
    twin = g.window({ w: 0.75, h: 2, k: 0.5, splay: 0.2, deep: 0.5 }, fine),
    ribbon = g.slit(0.22, 1, fine)
  g.plate(
    out,
    s,
    g.rect(0, -0.8, s.L, 21.26),
    g.TOWER,
    [g.at(twin, 2.9, 4.6), g.at(twin, 2.9, 10.4), g.at(ribbon, 1.7, 17.6), g.at(ribbon, 4.1, 17.6)],
    fine,
  )
  g.plate(
    out,
    n,
    g.rect(0, -0.8, n.L, 21.26),
    g.TOWER,
    [g.at(twin, 3, 4.6), g.at(twin, 3, 10.4), g.at(ribbon, 1.8, 17.6), g.at(ribbon, 4, 17.6)],
    fine,
  )
  g.slope(out, [-24.6, -11.05, 21.26], [-8.2, -10.95, 21.26], [-1.3, -2, 28.28], [-24.75, -2.1, 28.28], g.COPPER, fine, 0.25)
  g.slope(out, [-8.5, 7.2, 21.26], [-24.9, 6.87, 21.26], [-24.75, -2.1, 28.28], [-1.3, -2, 28.28], g.COPPER, fine, 0.25)
  if (fine) {
    for (const [f, L] of [
      [w, w.L],
      [s, s.L],
      [n, n.L],
    ] as const)
      g.ledge(m, f, -0.1, L + 0.1, 1.75, 0.14, 0.24)
    // coping of the gable
    for (const l of [
      [
        [w.L + 0.12, 21.15],
        [mid, 28.82],
      ],
      [
        [mid, 28.82],
        [-0.12, 21.15],
      ],
    ] as V2[][])
      coping(out, w, l[0], l[1], 0.7, g.LEDGE)
  }
  // ---- towers
  tower(
    out,
    -13.375,
    -14.3,
    58.8,
    [
      [3, 4.85, 9.9, 1.95],
      [3, 7.65, 11, 1.3],
      [3, 4.85, 3.7, 2.2],
      [3, 4.6, 16.3, 0.95],
      [0, 4.7, 16.3, 1.4],
      [0, 5.5, 11.3, 1.4],
      [0, 6.4, 6.6, 1.2],
      [0, 5.3, 4.3, 1.5],
    ],
    fine,
  )
  tower(
    out,
    -14.04,
    11,
    59.9,
    [
      [3, 5.6, 16.3, 0.95],
      [3, 5.4, 9.9, 1.2],
      [2, 5.2, 16.3, 1.4],
      [2, 5.2, 10.6, 1.4],
      [2, 5.2, 5.2, 1.5],
    ],
    fine,
  )
  transept(out, fine)
}

/** Stone band on a gable slope from a to b (right to left seen from outside), a hand above the roof and `back` deep. */
export function coping(out: Part, f: Face, a: V2, b: V2, back: number, p: Paint, h = 0.26, over = 0.16) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    o: V2 = [((b[1] - a[1]) / L) * h, (-(b[0] - a[0]) / L) * h],
    P = (q: V2, k: number, d: number): V3 => f.at(q[0] + o[0] * k, q[1] + o[1] * k, d)
  out.m.paint(p)
  // the front goes a little below the line, so that no sky shows between wall and stone band
  out.m.face([P(a, -0.4, over), P(a, 1, over), P(b, 1, over), P(b, -0.4, over)])
  out.m.face([P(a, 1, over), P(a, 1, -back), P(b, 1, -back), P(b, 1, over)])
  out.m.face([P(b, -0.4, 0), P(a, -0.4, 0), P(a, -0.4, over), P(b, -0.4, over)])
  out.m.face([P(b, -1, -back), P(b, 1, -back), P(a, 1, -back), P(a, -1, -back)])
  out.m.face([P(a, 0, 0), P(a, 0, -back), P(a, 1, -back), P(a, 1, over), P(a, 0, over)])
}

function transept(out: Part, fine: boolean) {
  const m = out.m,
    ridge: V3 = [0.19, -21.4, 29.8],
    end: V3 = [-0.28, 18.2, 29.8]
  g.slope(out, [8.45, -21.4, 21.72], [8.2, 18.2, 21.72], end, ridge, g.COPPER, fine)
  g.slope(out, [-8.72, 18.2, 21.72], [-8.1, -21.4, 21.72], ridge, end, g.COPPER, fine)
  // ---- east side: south of the nave with the plate rose, north of it with the wheel
  const es = g.side([8.47, -22.46], [8.3, -10.5]),
    en = g.side([8.26, 6.6], [8.18, 18.41]),
    low = g.window({ w: 0.95, h: 4.1, k: 0.5, splay: 0.25, deep: 0.45 }, fine)
  g.plate(out, es, g.rect(0, -0.6, es.L, 21.72), g.STONE, [g.at(plateRose(fine), 6.5, 17.35)], fine)
  g.plate(out, en, g.rect(0, -0.6, en.L, 21.72), g.STONE, [g.at(wheel(2.5, 8, 0.85, fine, 22.5), 5.6, 16.6), g.at(low, 8.9, 4)], fine)
  // two medallions beside the plate rose: only their frames, the field stays smooth
  if (fine) {
    for (const u of [2.7, 10.4])
      g.run(
        m,
        es,
        g.ring(u, 19.6, 0.4, 14).reverse(),
        [
          [0, 0],
          [0.08, 0.05],
          [0.08, 0.14],
          [0, 0.2],
        ],
        g.TRIM,
        true,
      )
    g.frieze(out, es, 2, es.L, 21.5, fine)
    g.frieze(out, en, 0, en.L - 0.2, 21.5, fine)
    g.ledge(m, en, 6.3, en.L, 12.2)
    g.ledge(m, en, 6.3, en.L, 9.6, 0.22, 0.4)
    g.ledge(m, en, 6.3, en.L + 0.1, 3.2)
  }
  // ---- west side: only the ends stand free beside the towers
  const ws = g.side([-8.09, -19.4], [-8.05, -22.56]),
    wn = g.side([-8.74, 18.28], [-8.74, 16.2])
  g.plate(out, ws, g.rect(0, -0.6, ws.L, 21.72), g.STONE, [], fine)
  g.plate(out, wn, g.rect(0, -0.6, wn.L, 21.72), g.STONE, [], fine)
  // ---- north gable towards the cloister yard
  const f = g.side([8.18, 18.41], [-8.74, 18.28]),
    c = 8.46,
    disc = g.porthole(0.42, fine, 0.16, 0.4, 16),
    slot = g.window({ w: 0.5, h: 1.5, k: 0.5, splay: 0.18, deep: 0.4, blind: g.DARK }, fine),
    lower = g.window({ w: 0.8, h: 2.6, k: 0.5, splay: 0.2, deep: 0.4 }, fine)
  g.plate(
    out,
    f,
    [
      [0, -0.6],
      [f.L, -0.6],
      [f.L, 21.72],
      [c, 30],
      [0, 21.72],
    ],
    g.STONE,
    [
      g.at(wheel(3.1, 12, 1.15, fine, 15), c, 16.6),
      g.at(slot, c, 26.7),
      g.at(disc, c - 5, 23.5),
      g.at(disc, c + 5, 23.5),
      g.at(disc, c - 3.9, 13.4),
      g.at(disc, c + 3.9, 13.4),
      g.at(lower, c - 5.6, 5),
      g.at(lower, c + 5.6, 5),
    ],
    fine,
  )
  if (fine) {
    coping(out, f, [f.L + 0.2, 21.6], [c, 30], 0.5, g.LEDGE)
    coping(out, f, [c, 30], [-0.2, 21.6], 0.5, g.LEDGE)
    g.ledge(m, f, 0, f.L, 23.1 - 1, 0.14, 0.24)
    g.ledge(m, f, 0, f.L, 3.2)
    m.face(
      [
        [c, 30.2],
        [c - 0.2, 30.2],
      ]
        .map(q => f.at(q[0], q[1], 0))
        .concat([f.at(c - 0.1, 31, 0)]),
      g.LEDGE,
    )
  }
  // corner buttresses, with a ledge every few metres
  const steps: [number, number][] = [
    [3.2, 1.45],
    [8, 1.3],
    [12.4, 1.15],
    [16.6, 1],
    [20.6, 0.85],
  ]
  g.buttress(out, en, en.L - 0.6, 1.2, -0.6, steps, g.STONE, fine)
  g.buttress(
    out,
    f,
    1.05,
    1.25,
    -0.6,
    steps.map(q => [q[0], q[1] * 0.55]),
    g.STONE,
    fine,
  )
  g.buttress(
    out,
    f,
    f.L - 1.8,
    1.5,
    -0.6,
    steps.map(q => [q[0], q[1] * 0.6]),
    g.STONE,
    fine,
  )
  // low annexes in the corners
  const e2 = g.side([10.1, -20.74], [10.05, -16.7])
  g.plate(out, e2, g.rect(0, -0.6, e2.L, 8.4), g.STONE, [g.at(g.window({ w: 0.6, h: 2.2, k: 0.9, deep: 0.35 }, fine), 2, 4.6)], fine)
  m.face([e2.at(0, 8.4, 0.12), e2.at(e2.L, 8.4, 0.12), e2.at(e2.L, 9.3, -1.6), e2.at(0, 9.3, -1.6)], g.COPPER)
  const n2 = g.side([9.12, 12.7], [8.95, 17.2])
  g.plate(out, n2, g.rect(0, -0.6, n2.L, 8.6), g.STONE, [], fine)
  m.face([n2.at(0, 8.6, 0.1), n2.at(n2.L, 8.6, 0.1), n2.at(n2.L, 9.1, -0.9), n2.at(0, 9.1, -0.9)], g.LEDGE)
}
