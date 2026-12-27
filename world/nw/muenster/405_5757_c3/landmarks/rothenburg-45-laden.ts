// Ground floor of Rothenburg 45: a shop window at either end, two entrances set far back, and between them a glass case that
// comes forward to the street; before all of it a white awning in three pieces. The shop for linen and its goods are made up.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { mannequin, shine } from './markt-laden.ts'
import { F } from './markt-parts.ts'

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  CREAM: Paint = { mat: 'paint', tint: '#e3d6b4' },
  WHITE = paint('#d9d6cd'),
  RED = paint('#5e2c20'),
  CLOTH: Paint = { mat: 'paint', tint: '#dedacf' },
  SHEET: Paint = { mat: 'plaster', tint: '#8a857b' },
  LOW = -0.25,
  /** Undersides of the lintels, ground floor's top, depth of the entrances. */ HEAD = 3.25,
  TOP = 4.1,
  DEEP = 1.7,
  /** The openings, from left to right. */
  ONE = [0.73, 2.79, 0.55],
  CASE = [4.36, 7.42],
  TWO = [9.73, 11.5, 0.55],
  GAP = [3.03, 9.15]

/** A pillow that leans back a little: only the side one sees. Origin: middle of its lower edge. */
function pillowOf(w: number, h: number, tint: string): Part {
  const out = new Part(),
    n = 5,
    at = (i: number, j: number): V3 => {
      const [a, b] = [(i / n) * 2 - 1, (j / n) * 2 - 1],
        full = Math.sqrt(Math.max(0, (1 - a * a) * (1 - b * b)))
      return [
        (a * w * (1 - 0.07 * (1 - b * b) * Math.abs(a))) / 2,
        -0.1 * full + ((b + 1) / 2) * 0.12,
        ((b + 1) * h * (1 - 0.06 * (1 - a * a) * (b > 0 ? 1 : 0))) / 2,
      ]
    }
  out.m.paint(paint(tint))
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.m.face([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)])
  return shine(out)
}
/** Folded towels, one on the other: each with a round edge to the street, the pile closed at its sides and on top. */
function stack(m: Mesh, x: number, y: number, z: number, n: number, tints: readonly string[], r: () => number, w = 0.36, h = 0.06) {
  const [d, a, b] = [0.27, x - w / 2, x + w / 2]
  for (let i = 0; i < n; i++) {
    const [z0, o, e] = [z + i * h, r() * 0.016, 0.006 + r() * 0.012]
    m.paint(paint(tints[Math.floor(r() * tints.length)]))
    m.face([
      [a + o, y, z0 + 0.004],
      [b - e, y, z0 + 0.004],
      [b - e, y - 0.02, z0 + h * 0.5],
      [a + o, y - 0.02, z0 + h * 0.5],
    ])
    m.face([
      [a + o, y - 0.02, z0 + h * 0.5],
      [b - e, y - 0.02, z0 + h * 0.5],
      [b - e, y, z0 + h * 0.96],
      [a + o, y, z0 + h * 0.96],
    ])
    if (i === n - 1)
      m.face([
        [a + o, y, z0 + h * 0.96],
        [b - e, y, z0 + h * 0.96],
        [b - e, y + d, z0 + h],
        [a + o, y + d, z0 + h],
      ])
  }
  m.paint(paint(tints[0]))
  m.face([
    [b - 0.01, y, z],
    [b - 0.01, y + d, z],
    [b - 0.01, y + d, z + n * h],
    [b - 0.01, y, z + n * h],
  ])
  m.face([
    [a + 0.01, y + d, z],
    [a + 0.01, y, z],
    [a + 0.01, y, z + n * h],
    [a + 0.01, y + d, z + n * h],
  ])
}
/** White folding chair, front to −y. */
function chair(): Part {
  const out = new Part(),
    m = out.m,
    p = paint('#dedbd1')
  for (const s of [-0.19, 0.19]) {
    tube(
      m,
      [
        [s, 0.2, 0],
        [s, -0.2, 0.45],
      ],
      0.013,
      4,
      p,
    )
    tube(
      m,
      [
        [s, -0.21, 0],
        [s, 0.16, 0.45],
        [s, 0.24, 0.86],
      ],
      0.013,
      4,
    )
  }
  for (let i = 0; i < 4; i++) box(m, [0, -0.15 + i * 0.1, 0.45], 0.4, 0.085, 0.016, 0, p)
  for (const [z, y] of [
    [0.66, 0.2],
    [0.78, 0.222],
  ])
    box(m, [0, y, z], 0.38, 0.016, 0.075, 0, p)
  return shine(out)
}
/** Room behind a window, from the glass to a closed back wall. */
function room(m: Mesh, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, wall: string, floor: string) {
  const dark = (q: V3) => 0.62 + 0.38 / (1 + Math.max(0, q[1] - y0) * 0.9)
  m.face(
    [
      [u0, y0, v0],
      [u1, y0, v0],
      [u1, y1, v0],
      [u0, y1, v0],
    ],
    paint(floor),
    [],
    dark,
  )
  m.face(
    [
      [u0, y1, v1],
      [u1, y1, v1],
      [u1, y0, v1],
      [u0, y0, v1],
    ],
    paint('#4a4640'),
    [],
    dark,
  )
  m.face(
    [
      [u0, y1, v0],
      [u1, y1, v0],
      [u1, y1, v1],
      [u0, y1, v1],
    ],
    paint(wall),
    [],
    dark,
  )
  m.face(
    [
      [u0, y0, v0],
      [u0, y1, v0],
      [u0, y1, v1],
      [u0, y0, v1],
    ],
    paint(wall),
    [],
    dark,
  )
  m.face(
    [
      [u1, y1, v0],
      [u1, y0, v0],
      [u1, y0, v1],
      [u1, y1, v1],
    ],
    paint(wall),
    [],
    dark,
  )
}
const LAMP: Paint = { mat: 'glow', tint: '#ffeccb' }
const lamps = (m: Mesh, u0: number, u1: number, y: number, v: number) => {
  for (let u = u0 + 0.35; u < u1 - 0.1; u += 0.62) m.face([[u - 0.05, y + 0.05, v], [u + 0.05, y + 0.05, v], [u + 0.05, y - 0.05, v], [u - 0.05, y - 0.05, v]], LAMP) // prettier-ignore
}

export function groundFloor(out: Part, fine: boolean) {
  const m = out.m,
    L = 12.22,
    pane: WindowLook = {
      w: 2,
      h: 2.7,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: '#4a2a20',
      fw: 0.07,
      deep: 0.1,
      arch: 0,
      room: 'shop',
    },
    wall = (u0: number, v0: number, u1: number, v1: number, p: Paint = CREAM) => F.panel(m, u0, v0, u1, v1, 0, p)
  out.hit.face([F.at(0, LOW), F.at(GAP[0], LOW), F.at(GAP[0], TOP), F.at(0, TOP)])
  out.hit.face([F.at(GAP[1], LOW), F.at(L, LOW), F.at(L, TOP), F.at(GAP[1], TOP)])
  out.hit.face([F.at(GAP[0], LOW, -DEEP), F.at(GAP[1], LOW, -DEEP), F.at(GAP[1], TOP, -DEEP), F.at(GAP[0], TOP, -DEEP)])
  box(out.hit, [(CASE[0] + CASE[1]) / 2, 0.65, LOW], CASE[1] - CASE[0], 1.3, 3.5)
  wall(0, HEAD, L, TOP)
  if (!fine) {
    // from afar the white awning counts most: one long piece
    m.face([F.at(0.23, 2.84, 1.3), F.at(11.98, 2.84, 1.3), F.at(11.98, 3.9, 0.03), F.at(0.23, 3.9, 0.03)], CLOTH)
    m.face([F.at(0.23, 2.52, 1.3), F.at(11.98, 2.52, 1.3), F.at(11.98, 2.84, 1.3), F.at(0.23, 2.84, 1.3)])
    m.face([F.at(11.98, 2.52, 1.29), F.at(0.23, 2.52, 1.29), F.at(0.23, 3.88, 0.03), F.at(11.98, 3.88, 0.03)], paint('#8d8778'))
    wall(0, LOW, L, HEAD)
    for (const [a, b, v] of [ONE, [3.1, 4.3, 0], [CASE[0], CASE[1], 0.37], [7.5, 9.1, 0], TWO])
      out.panes.add(F, a, v, b, HEAD, 0.02, pane, a * 0.1)
    return
  }
  // ---- piers, and the walls under the windows
  for (const [a, b, v] of [
    [0, ONE[0], HEAD],
    [ONE[0], ONE[1], ONE[2] - 0.08],
    [ONE[1], GAP[0], HEAD],
    [GAP[1], TWO[0], HEAD],
    [TWO[0], TWO[1], TWO[2] - 0.06],
    [TWO[1], L, HEAD],
  ])
    wall(a, LOW, b, v)
  F.panel(m, 0, LOW, GAP[0], 0.06, 0.008, { mat: 'plaster', tint: '#8b8474' })
  F.panel(m, GAP[1], LOW, L, 0.06, 0.008, { mat: 'plaster', tint: '#8b8474' })
  // ---- the two shop windows: frames of red-brown wood on the left, white ones on the right
  for (const [k, [a, b, v]] of [ONE, TWO].entries()) {
    const p = k ? WHITE : RED,
      d = k ? -0.1 : -0.06,
      w = k ? 0.05 : 0.09
    for (const [x, y, s] of [[a, d, 1], [b, d, -1]] as const) m.face((s > 0 ? [F.at(x, v - 0.08, y - 0.05), F.at(x, v - 0.08, 0), F.at(x, HEAD, 0), F.at(x, HEAD, y - 0.05)].reverse() : [F.at(x, v - 0.08, y - 0.05), F.at(x, v - 0.08, 0), F.at(x, HEAD, 0), F.at(x, HEAD, y - 0.05)]) as V3[], CREAM) // prettier-ignore
    m.face([F.at(b, HEAD, 0), F.at(a, HEAD, 0), F.at(a, HEAD, d), F.at(b, HEAD, d)].reverse(), CREAM)
    F.block(m, a, v - 0.08, b, v + 0.05, d - 0.05, k ? 0.02 : 0.05, p)
    F.block(m, a, v + 0.05, a + w, HEAD, d - 0.05, d, p)
    F.block(m, b - w, v + 0.05, b, HEAD, d - 0.05, d, p)
    F.block(m, a + w, HEAD - w, b - w, HEAD, d - 0.05, d, p)
    out.clear.face(
      [F.at(a + w, v + 0.05, d - 0.02), F.at(b - w, v + 0.05, d - 0.02), F.at(b - w, HEAD - w, d - 0.02), F.at(a + w, HEAD - w, d - 0.02)],
      'plain',
    )
  }
  // ---- the recess with its two doors
  const G = new Face([0, DEEP, 0], [0, -1, 0]),
    up = DEEP * 0.05 // the pavement rises into the house
  G.panel(m, GAP[0], LOW, GAP[1], HEAD, 0, { mat: 'plaster', tint: '#5d5340' })
  m.face(
    [
      [GAP[0], 0, LOW],
      [GAP[0], DEEP, LOW],
      [GAP[0], DEEP, HEAD],
      [GAP[0], 0, HEAD],
    ],
    CREAM,
  )
  m.face(
    [
      [GAP[1], DEEP, LOW],
      [GAP[1], 0, LOW],
      [GAP[1], 0, HEAD],
      [GAP[1], DEEP, HEAD],
    ],
    CREAM,
  )
  m.face(
    [
      [GAP[0], DEEP, HEAD],
      [GAP[1], DEEP, HEAD],
      [GAP[1], 0, HEAD],
      [GAP[0], 0, HEAD],
    ],
    { mat: 'plaster', tint: '#b8b2a2' },
  )
  lamps(m, GAP[0], CASE[0] + 0.2, 0.8, HEAD - 0.01)
  lamps(m, CASE[1], GAP[1], 0.8, HEAD - 0.01)
  for (const [a, b, c] of [
    [3.12, 4.2, 1],
    [7.5, 9.06, -1],
  ]) {
    G.block(m, a - 0.07, LOW, b + 0.07, 2.95, 0, 0.03, paint('#2b2624'))
    out.panes.add(G, a, up + 0.04, b, 2.2, 0.04, { ...pane, w: b - a, h: 2.1, fw: 0.09, sashes: c > 0 ? 1 : 2, frame: '#3a2a22' }, a * 0.07)
    out.panes.add(G, a, 2.26, b, 2.9, 0.04, { ...pane, w: b - a, h: 0.6, fw: 0.05, frame: '#3a2a22' }, a * 0.07)
    const u = c > 0 ? b - 0.17 : (a + b) / 2 + 0.12
    tube(m, [G.at(u, 0.95, 0.04), G.at(u, 0.97, 0.1), G.at(u, 1.5, 0.1), G.at(u, 1.52, 0.04)], 0.013, 5, { mat: 'metal', tint: '#b9a778' })
  }
  // ---- the glass case between them
  const [a, b] = CASE,
    [f0, f1, D] = [0.4, 2.2, 1.3],
    ring = (z0: number, z1: number, o: number, p: Paint) =>
      box(m, [(a + b) / 2, D / 2 - o / 2, z0], b - a + 2 * o, D + o, z1 - z0, 0, p, true)
  ring(LOW, f0 - 0.05, -0.03, CREAM)
  ring(f0 - 0.05, f0, 0.03, CREAM)
  ring(f1, HEAD, 0, CREAM)
  ring(f1 - 0.045, f1, 0.02, WHITE)
  for (const u of [a, b - 0.045]) F.block(m, u, f0, u + 0.045, f1 - 0.045, -0.045, 0, WHITE)
  out.clear.face(
    [F.at(a + 0.045, f0, -0.02), F.at(b - 0.045, f0, -0.02), F.at(b - 0.045, f1 - 0.045, -0.02), F.at(a + 0.045, f1 - 0.045, -0.02)],
    'plain',
  )
  out.clear.face(
    [
      [a + 0.01, D, f0],
      [a + 0.01, 0.045, f0],
      [a + 0.01, 0.045, f1],
      [a + 0.01, D, f1],
    ],
    'plain',
  )
  out.clear.face(
    [
      [b - 0.01, 0.045, f0],
      [b - 0.01, D, f0],
      [b - 0.01, D, f1],
      [b - 0.01, 0.045, f1],
    ],
    'plain',
  )
  for (const u of [a + 1.02, a + 2.04]) F.panel(m, u - 0.006, f0, u + 0.006, f1 - 0.045, -0.015, paint('#8d9490'))
  goods(out)
  awning(out)
  // hidden sheets over the rooms: they look down, away from the sun
  for (const e of [0.12, 0.34])
    m.face(
      [
        [0.1, 2.4, HEAD + e],
        [L - 0.1, 2.4, HEAD + e],
        [L - 0.1, 0.05, HEAD + e],
        [0.1, 0.05, HEAD + e],
      ],
      SHEET,
    )
}

/** What stands in the three windows. */
function goods(out: Part) {
  const inside = new Part(),
    m = inside.m,
    r = random('winterwaesche'),
    pale = ['#dcd8cc', '#cfc7b4', '#a9bcc4', '#c4a9a0', '#8fa2ab'],
    warm = ['#a33a34', '#d8d2c2', '#c98f58', '#8a2f33', '#d9b98a']
  // left: a nightdress and a dressing gown, towels on shelves at both sides
  room(m, ONE[0] + 0.02, ONE[1] - 0.02, ONE[2] - 0.05, 3.2, 0.12, 1.3, '#5b3a2e', '#7c5b41')
  for (const s of [0, 1]) {
    const u = s ? ONE[1] - 0.24 : ONE[0] + 0.24
    for (let k = 0; k < 4; k++) {
      const z = 0.62 + k * 0.52
      box(m, [u, 0.75, z - 0.03], 0.4, 0.3, 0.03, 0, paint('#c9c2b2'), true)
      stack(m, u, 0.72, z, 2 + Math.floor(r() * 4), k % 2 ? warm : pale, r, 0.32)
    }
  }
  // right: folded linen from the floor to the top
  room(m, TWO[0] + 0.02, TWO[1] - 0.02, TWO[2] - 0.04, 3.2, 0.16, 1.2, '#b3a88f', '#8d7b62')
  for (let k = 0; k < 4; k++) {
    const z = 0.56 + k * 0.5
    if (k) box(m, [(TWO[0] + TWO[1]) / 2, 0.95, z - 0.03], TWO[1] - TWO[0] - 0.1, 0.36, 0.03, 0, paint('#e0dacb'), true)
    for (let i = 0; i < 4; i++)
      stack(m, TWO[0] + 0.28 + i * 0.4, 0.92, z, 3 + Math.floor(r() * 4), r() < 0.5 ? pale : ['#dcd8cc', '#cfc7b4'], r, 0.33)
  }
  // the case, from left to right as in the photo: pillows and quilts, a white folding chair, a table with a red cloth, blankets
  room(m, CASE[0] + 0.03, CASE[1] - 0.03, 0.4, 2.15, 0.06, 1.28, '#5a4634', '#7a6750')
  const [a] = CASE,
    [w, s] = [pillowOf(0.66, 0.42, '#e2ddcf'), pillowOf(0.44, 0.34, '#a8433c')]
  for (const z of [1.32, 1.72]) {
    box(m, [a + 1.53, 1.12, z - 0.025], 2.94, 0.3, 0.025, 0, paint('#b9a684'), true)
    for (let u = 0.32; u < 2.9; u += 0.43 + r() * 0.12) stack(m, a + u, 0.99, z, 2 + Math.floor(r() * 3), r() < 0.45 ? warm : pale, r, 0.36)
  }
  box(m, [a + 0.55, 0.72, 0.4], 0.92, 0.8, 0.24, 0, paint('#c9bea6'))
  // two quilts with round edges, one over the other
  for (const [z, k] of [
    [0.64, '#a9bcc4'],
    [0.76, '#dedacd'],
  ] as const) {
    const q: V2[] = [
      [0.3, 0],
      [0.26, 0.03],
      [0.255, 0.08],
      [0.3, 0.115],
      [0.42, 0.13],
      [1.1, 0.13],
    ]
    m.paint(paint(k))
    for (let i = 0; i + 1 < q.length; i++)
      m.face([
        [a + 0.1, q[i][0], z + q[i][1]],
        [a + 1, q[i][0], z + q[i][1]],
        [a + 1, q[i + 1][0], z + q[i + 1][1]],
        [a + 0.1, q[i + 1][0], z + q[i + 1][1]],
      ])
    m.face(
      q
        .map(([y, h]): V3 => [a + 1, y, z + h])
        .concat([[a + 1, 1.1, z]])
        .reverse(),
    )
    m.face(q.map(([y, h]): V3 => [a + 0.1, y, z + h]).concat([[a + 0.1, 1.1, z]]))
  }
  inside.put(w, [a + 0.5, 0.92, 0.89], 0.12)
  inside.put(s, [a + 0.66, 0.74, 0.89], -0.1)
  inside.put(chair(), [a + 1.34, 0.72, 0.4], -0.5)
  const n = 14,
    t: V2[] = Array.from({ length: n }, (_, i): V2 => [Math.cos((i / n) * Math.PI * 2), Math.sin((i / n) * Math.PI * 2)]),
    at = (c: V2, k: number, z: number): V3 => [a + 2.12 + c[0] * k, 0.62 + c[1] * k, z],
    hem = (i: number) => 0.44 + (i % 2) * 0.05
  t.forEach((q, i) =>
    m.face([at(q, hem(i), 0.46), at(t[(i + 1) % n], hem(i + 1), 0.46), at(t[(i + 1) % n], 0.38, 1.1), at(q, 0.38, 1.1)], paint('#a33a34')),
  )
  m.face(
    t.map(q => at(q, 0.38, 1.1)),
    paint('#ad453d'),
  )
  // the flowers on the cloth
  for (let i = 0; i < 16; i++) {
    const c = Math.PI * (1.12 + 0.76 * ((i * 0.37) % 1)),
      z = 0.56 + ((i * 0.61) % 1) * 0.44,
      k = 0.478 - (z - 0.46) * 0.14,
      [x, y] = [a + 2.12 + Math.cos(c) * k, 0.62 + Math.sin(c) * k - 0.012],
      o = 0.026
    m.face(
      [
        [x - o, y, z],
        [x, y, z - o],
        [x + o, y, z],
        [x, y, z + o],
      ],
      paint(i % 3 ? '#e6d7c0' : '#d8a25a'),
    )
  }
  for (const [x, y, z, k] of [
    [-0.13, -0.08, 0.13, '#e0dacb'],
    [0.1, 0.02, 0.2, '#c98f58'],
    [0.03, -0.18, 0.06, '#d9d4c8'],
  ] as const)
    box(m, [a + 2.12 + x, 0.62 + y, 1.1], 0.13, 0.13, z, 0.2, paint(k))
  stack(m, a + 2.79, 0.62, 0.4, 7, warm, r, 0.4, 0.075)
  stack(m, a + 2.79, 0.6, 0.93, 3, pale, r, 0.34, 0.075)
  shine(inside)
  inside.put(mannequin('dress', '#d8cfc0', '#a9bcc4'), [1.42, 0.62, 0.5], 0.15)
  inside.put(mannequin('coat', '#8a3b38', '#d9d4c8'), [2.1, 0.72, 0.5], -0.2)
  // two printed cards that hang in the left window
  for (const [u, k, q] of [
    [1.05, '#d5dcdc', '#5b8794'],
    [2.42, '#ddd6c6', '#a8685a'],
  ] as const) {
    F.panel(m, u - 0.12, 1.15, u + 0.12, 1.49, -0.14, paint(k))
    F.panel(m, u - 0.09, 1.28, u + 0.09, 1.46, -0.137, paint(q))
  }
  lamps(m, ONE[0], ONE[1], 0.45, 3.19)
  lamps(m, TWO[0], TWO[1], 0.45, 3.19)
  lamps(m, CASE[0] + 0.1, CASE[1], 0.35, 2.14)
  out.put(inside, [0, 0, 0])
}

/** White awning in three pieces: cloth from the wall to a bar 1.3 m before it, a hanging edge, folding arms. */
function awning(out: Part) {
  const m = out.m,
    [V, W, D, H] = [3.9, 2.84, 1.3, 0.32]
  for (const [a, b] of [
    [0.23, 2.88],
    [2.92, 9.42],
    [9.46, 11.98],
  ]) {
    m.face([F.at(a, W, D), F.at(b, W, D), F.at(b, V, 0.06), F.at(a, V, 0.06)], CLOTH)
    m.face([F.at(a, V - 0.02, 0.06), F.at(b, V - 0.02, 0.06), F.at(b, W - 0.02, D), F.at(a, W - 0.02, D)], {
      mat: 'paint',
      tint: '#c9c0a8',
    })
    // the hanging edge falls in shallow waves
    const n = Math.round((b - a) / 0.55)
    for (let i = 0; i < n; i++) {
      const [u, e] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n],
        [p, q] = [i % 2 ? D - 0.02 : D + 0.012, i % 2 ? D + 0.012 : D - 0.02]
      m.face([F.at(u, W - H, p), F.at(e, W - H, q), F.at(e, W, D), F.at(u, W, D)], CLOTH)
      m.face([F.at(e, W - H, q - 0.02), F.at(u, W - H, p - 0.02), F.at(u, W, D - 0.02), F.at(e, W, D - 0.02)])
    }
    F.block(m, a, V - 0.04, b, V + 0.09, 0, 0.11, WHITE)
    F.block(m, a, W - 0.035, b, W + 0.012, D - 0.05, D - 0.006, WHITE)
    for (const [u, s] of [
      [a + 0.12, 1],
      [b - 0.12, -1],
    ])
      tube(m, [F.at(u, V - 0.12, 0.05), F.at(u + s * 0.5, V - 0.62, 0.62), F.at(u, W - 0.03, D - 0.04)], 0.02, 4, WHITE)
  }
  // seams of the long middle piece
  for (const u of [5.07, 7.25])
    m.face(
      [F.at(u - 0.006, W + 0.004, D), F.at(u + 0.006, W + 0.004, D), F.at(u + 0.006, V + 0.004, 0.06), F.at(u - 0.006, V + 0.004, 0.06)],
      { mat: 'paint', tint: '#a8a499' },
    )
}
