// What one sees between the piers of Rothenburg 2: shop windows with shallow, dark rooms behind clear glass, and the flower
// baskets of the summer. Names and goods are made up. A shop is drawn like a front: its glass lies in y = 0, x runs from left to
// right, the room goes back to positive y, v = 0 is z 59.63.
import { Part } from '../../../../../kit/landmark.ts'
import { rgb } from '../../../../../kit/materials.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube, type Random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shine } from './markt-laden.ts'
import { F } from './markt-parts.ts'

const paint = (tint: string, k = 1): Paint => ({ mat: 'paint', tint, k }),
  FRAME: Paint = { mat: 'metal', tint: '#26272a' }
export type Kind = 'herren' | 'papier' | 'buero' | 'haus'
export type Shop = {
  L: number
  /** One entry for every pane, from the left. */ kinds: Kind[]
  /** Panes that are doors. */ doors: number[]
  /** Height of the floor and of the ceiling of the passage. */ floor: number
  top: number
  seed: number
}

/** Skin over oval rings: height, half width, half depth. */
function loft(m: Mesh, rings: readonly (readonly [number, number, number])[], sides: number, p: Paint) {
  m.paint(p)
  m.sheet(rings.length, sides + 1, (i, c) => {
    const [z, a, b] = rings[i],
      [z0, a0] = rings[Math.max(0, i - 1)],
      [z2, a2] = rings[Math.min(rings.length - 1, i + 1)],
      t = (c / sides) * Math.PI * 2,
      [x, y, lean] = [Math.cos(t), Math.sin(t), (a0 - a2) / Math.max(0.02, z2 - z0)],
      l = Math.hypot(x, y, lean)
    return { p: [x * a, y * b, z], n: [x / l, y / l, lean / l], u: c / sides, v: z }
  })
}
/** Tailor's dummy with a jacket, a shirt and a tie, on a wooden pole. */
function dummy(coat: string, tie: string): Part {
  const p = new Part(),
    m = p.m
  loft(
    m,
    [
      [0.82, 0.175, 0.115],
      [1.04, 0.16, 0.108],
      [1.28, 0.215, 0.125],
      [1.43, 0.2, 0.09],
      [1.49, 0.07, 0.06],
    ],
    6,
    paint(coat),
  )
  for (const s of [-1, 1])
    tube(
      m,
      [
        [s * 0.185, 0, 1.42],
        [s * 0.25, 0.01, 1.14],
        [s * 0.24, -0.03, 0.84],
      ],
      i => [0.064, 0.062, 0.05][i],
      3,
      paint(coat, 0.9),
    )
  m.face(
    [
      [-0.06, -0.118, 1.44],
      [0, -0.136, 1.14],
      [0.06, -0.118, 1.44],
      [0, -0.09, 1.5],
    ],
    paint('#dcd8cd'),
  )
  m.face(
    [
      [-0.014, -0.132, 1.4],
      [0, -0.142, 1.15],
      [0.014, -0.132, 1.4],
    ],
    paint(tie),
  )
  lathe(
    m,
    [0, 0, 1.46],
    [
      [0.052, 0],
      [0.042, 0.11],
    ],
    6,
    paint('#b09a78'),
  )
  tube(
    m,
    [
      [0, 0, 0],
      [0, 0, 0.84],
    ],
    0.016,
    3,
    paint('#6e5238'),
  )
  m.face(
    [0, 1, 2, 3, 4, 5].map((k): V3 => [Math.cos((k / 3) * Math.PI) * 0.15, Math.sin((k / 3) * Math.PI) * 0.15, 0.02]),
    paint('#5a4430'),
  )
  return shine(p)
}
/** Table with folded pullovers. */
function table(r: Random, tints: readonly string[]): Part {
  const p = new Part(),
    m = p.m
  box(m, [0, 0, 0], 1.0, 0.5, 0.62, 0, paint('#5d4632'))
  for (let i = 0; i < 3; i++)
    box(m, [-0.32 + i * 0.32, r.range(-0.05, 0.05), 0.62], 0.25, 0.3, r.range(0.06, 0.22), 0, paint(r.pick(tints)))
  return shine(p)
}
const CLOTH = ['#2e3a4f', '#5b5f66', '#3d3a38', '#7a6a55', '#35424a', '#6d3532', '#8d8f93', '#b9ae9a'],
  PAPER = ['#8f4038', '#34556c', '#c2a25c', '#5f7560', '#d3cdbf', '#d3cdbf', '#b5673c', '#3f4a52', '#7e9aa2'],
  HOME = ['#c9c2b4', '#7f9a93', '#b0805a', '#5c6a72', '#d8d2c4', '#8a5a4a']
/** Boards along the back wall with things in a row on them: piles of cloth, boxes, files. */
function shelf(
  m: Mesh,
  x0: number,
  x1: number,
  y: number,
  z0: number,
  z1: number,
  rows: number,
  step: number,
  tints: readonly string[],
  r: Random,
) {
  const h = (z1 - z0) / rows
  for (let i = 0; i < rows; i++) {
    const z = z0 + i * h
    m.face(
      [
        [x0, y - 0.26, z - 0.015],
        [x1, y - 0.26, z - 0.015],
        [x1, y - 0.26, z + 0.025],
        [x0, y - 0.26, z + 0.025],
      ],
      paint('#a88f6c'),
    )
    m.face(
      [
        [x0, y - 0.26, z + 0.025],
        [x1, y - 0.26, z + 0.025],
        [x1, y, z + 0.025],
        [x0, y, z + 0.025],
      ],
      paint('#7a6449'),
    )
    // neighbours often belong together: same colour, same height
    let [tint, tall] = [r.pick(tints), r.range(0.45, 0.8)]
    for (let x = x0 + 0.02; x < x1 - step * 0.7; x += step) {
      if (r() < 0.55) [tint, tall] = [r.pick(tints), r.range(0.4, 0.82)]
      if (r() < 0.08) continue
      const e = x + step * 0.93,
        t = z + 0.025 + h * tall
      m.face(
        [
          [x, y - 0.18, z + 0.025],
          [e, y - 0.18, z + 0.025],
          [e, y - 0.18, t],
          [x, y - 0.18, t],
        ],
        paint(tint, r.range(0.9, 1.05)),
      )
    }
  }
}

/** The glass wall behind the arcade and the rooms behind it. */
export function shopOf(s: Shop, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    { L, floor, top } = s,
    n = s.kinds.length,
    w = L / n,
    head = 2.84,
    foot = -0.65,
    r = random(`laden ${s.seed}`)
  out.hit.face([F.at(0, foot), F.at(L, foot), F.at(L, top), F.at(0, top)])
  if (!fine) {
    F.panel(m, 0, foot, L, top, 0, paint('#2c2b2a'))
    const look: WindowLook = {
      w,
      h: 2.4,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: '#26272a',
      fw: 0.07,
      deep: 0.1,
      arch: 0,
      room: 'shop',
    }
    s.kinds.forEach((_, i) => out.panes.add(F, i * w + 0.08, floor + 0.05, (i + 1) * w - 0.08, head, 0.04, look, r()))
    return out
  }
  F.panel(m, 0, head, L, top, 0, paint('#2b2a29'))
  F.panel(m, 0, foot, L, floor, 0, { mat: 'stone', tint: '#6b655c' })
  m.face([F.at(0, floor, 0), F.at(L, floor, 0), F.at(L, floor, -0.12), F.at(0, floor, -0.12)], { mat: 'stone', tint: '#6b655c' })
  m.face([F.at(0, head, -0.12), F.at(L, head, -0.12), F.at(L, head, 0), F.at(0, head, 0)], paint('#1d1d1c'))
  const post = (u0: number, v0: number, u1: number, v1: number, d = 0.03) => {
    m.paint(FRAME)
    F.panel(m, u0, v0, u1, v1, d)
    m.face([F.at(u0, v0, -0.05), F.at(u0, v0, d), F.at(u0, v1, d), F.at(u0, v1, -0.05)])
    m.face([F.at(u1, v0, d), F.at(u1, v0, -0.05), F.at(u1, v1, -0.05), F.at(u1, v1, d)])
  }
  for (let i = 0; i <= n; i++) post(Math.max(0, i * w - 0.035), floor, Math.min(L, i * w + 0.035), head)
  F.panel(m, 0, head - 0.05, L, head, 0.025, FRAME)
  F.panel(m, 0, floor, L, floor + 0.06, 0.025, FRAME)
  for (const i of s.doors) {
    // two leaves of glass between posts, with long steel grips
    const c = (i + 0.5) * w
    for (const u of [-0.95, 0.95]) post(c + u - 0.03, floor, c + u + 0.03, head)
    post(c - 0.045, floor, c + 0.045, 2.3, 0.02)
    F.panel(m, c - 0.95, 2.26, c + 0.95, 2.33, 0.034, FRAME)
    for (const u of [-0.12, 0.12])
      tube(m, [F.at(c + u, floor + 0.75, 0.07), F.at(c + u, floor + 1.55, 0.07)], 0.014, 4, { mat: 'metal', tint: '#b5b3ac' })
  }
  for (let i = 0; i < n; i++)
    out.clear.face(
      [F.at(i * w, floor, -0.02), F.at((i + 1) * w, floor, -0.02), F.at((i + 1) * w, head, -0.02), F.at(i * w, head, -0.02)],
      'plain',
    )

  // ---- the rooms: dark, with points of light at the ceiling, as one sees them from the sunny street
  const deep = 1.75,
    room = new Part(),
    q = room.m,
    high = head + 0.12
  q.face(
    [
      [0, 0.02, floor + 0.01],
      [L, 0.02, floor + 0.01],
      [L, deep, floor + 0.01],
      [0, deep, floor + 0.01],
    ],
    paint('#6b5541'),
    [],
    z => (z[1] > 1 ? 0.7 : 1),
  )
  q.face(
    [
      [0, deep, high],
      [L, deep, high],
      [L, 0.02, high],
      [0, 0.02, high],
    ],
    paint('#35322f'),
  )
  q.face(
    [
      [0, 0.02, floor],
      [0, deep, floor],
      [0, deep, high],
      [0, 0.02, high],
    ],
    paint('#5a5048'),
  )
  q.face(
    [
      [L, deep, floor],
      [L, 0.02, floor],
      [L, 0.02, high],
      [L, deep, high],
    ],
    paint('#5a5048'),
  )
  s.kinds.forEach((kind, i) => {
    const [a, b, c] = [i * w, (i + 1) * w, (i + 0.5) * w],
      wall = { herren: '#584a3e', papier: '#8f8370', buero: '#5d5b57', haus: '#736b5e' }[kind]
    q.face(
      [
        [a, deep, floor],
        [b, deep, floor],
        [b, deep, high],
        [a, deep, high],
      ],
      paint(wall, r.range(0.94, 1.04)),
      [],
      z => (z[2] > 1.5 ? 1 : 0.72),
    )
    for (let k = 0; k < 4; k++) {
      // small lamps that shine down and a little to the street
      const [x, y, e] = [a + (w * (k + 0.5)) / 4, k % 2 ? 0.55 : 1.15, 0.04]
      m.face(
        [
          [x - e, y + 0.02, high - 0.22],
          [x + e, y + 0.02, high - 0.22],
          [x + e, y - 0.05, high - 0.16],
          [x - e, y - 0.05, high - 0.16],
        ],
        { mat: 'glow', tint: '#ffe9c0' },
      )
    }
    const at = (x: number, y: number): V3 => [x, y, floor + 0.01],
      door = s.doors.includes(i)
    if (kind === 'herren') {
      // a pale screen behind one figure, coats on a rail or shelves behind the other
      const side = i % 2 ? 1 : -1,
        x = c + side * w * 0.22
      if (!door) {
        q.face(
          [
            [x - 0.45, deep - 0.5, floor],
            [x + 0.45, deep - 0.5, floor],
            [x + 0.45, deep - 0.5, floor + 2.1],
            [x - 0.45, deep - 0.5, floor + 2.1],
          ],
          paint('#b9ae9d'),
        )
        room.put(dummy(r.pick(CLOTH), r.pick(PAPER)), at(x, 0.62), r.range(-0.4, 0.4))
        room.put(table(r, CLOTH), at(c - side * w * 0.2, 0.75), 0)
      }
      shelf(q, c - side * w * 0.22 - 0.5, c - side * w * 0.22 + 0.5, deep, floor + 0.9, floor + 2.3, 3, 0.25, CLOTH, r)
    } else if (kind === 'papier') {
      shelf(q, a + 0.1, b - 0.1, deep, floor + 0.35, floor + 2.45, 4, 0.29, PAPER, r)
      if (!door) room.put(table(r, PAPER), at(c - 0.5, 0.6), 0)
      if (!door) room.put(table(r, PAPER), at(c + 0.62, 0.7), 0)
    } else if (kind === 'haus') {
      shelf(q, a + 0.1, b - 0.1, deep, floor + 0.5, floor + 2.3, 4, 0.3, HOME, r)
      if (!door) room.put(table(r, HOME), at(c, 0.65), 0)
    } else {
      // an office: upright blinds, half closed
      const k = 13
      for (let j = 0; j < k; j++) {
        const x = a + 0.12 + ((w - 0.24) * (j + 0.5)) / k
        q.face(
          [
            [x - 0.055, 0.2, floor + 0.05],
            [x + 0.055, 0.26, floor + 0.05],
            [x + 0.055, 0.26, head],
            [x - 0.055, 0.2, head],
          ],
          paint('#cfccc3', r.range(0.94, 1.04)),
        )
      }
    }
  })
  out.put(shine(room, 0, 0.95), [0, 0, 0])
  // hidden skins that face away from the sun, or it would draw bright lines along the edges of the rooms
  const skin = (l: V3[]) => m.face(l, { mat: 'plaster', tint: '#6f6a62' })
  skin([
    [-0.1, deep + 0.2, high + 0.12],
    [L + 0.1, deep + 0.2, high + 0.12],
    [L + 0.1, 0.05, high + 0.12],
    [-0.1, 0.05, high + 0.12],
  ])
  // … and their twins that look up, or the light of the sky takes the house for something that floats over the shop
  for (const z of [high + 0.14, high + 0.03])
    skin([
      [0, 0.05, z],
      [L, 0.05, z],
      [L, deep + 0.1, z],
      [0, deep + 0.1, z],
    ])
  skin([
    [-0.1, deep + 0.15, foot],
    [-0.1, deep + 0.15, high + 0.2],
    [L + 0.1, deep + 0.15, high + 0.2],
    [L + 0.1, deep + 0.15, foot],
  ])
  return out
}

/** Hanging basket of geraniums on three cords. Origin where the cords meet, under the beam. */
export function basketOf(seed: number): Part {
  const p = new Part(),
    m = p.m,
    r = random(`korb ${seed}`),
    sides = 7,
    rings: [number, number, number][] = [
      [-1.2, 0.14, -0.4],
      [-0.98, 0.44, -0.15],
      [-0.68, 0.43, 0.45],
      [-0.54, 0.1, 0.9],
    ],
    wild = rings.map(() => Array.from({ length: sides }, () => r.range(0.8, 1.15))),
    leaves: Paint = { mat: 'foliage', tint: '#4f6a30' }
  m.paint(leaves)
  m.sheet(rings.length, sides + 1, (i, c) => {
    const a = (c / sides) * Math.PI * 2,
      [z, k, up] = rings[i],
      q = k * wild[i][c % sides],
      f = Math.sqrt(1 - up * up)
    return { p: [Math.cos(a) * q, Math.sin(a) * q, z], n: [Math.cos(a) * f, Math.sin(a) * f, up], u: (c / sides) * 2.8, v: z }
  })
  // red and pink run through the leaves: some corners of the skin take the colour of the blossoms, which costs no triangle
  for (let i = 0; i < m.verts; i++) {
    if (r() > 0.3) continue
    const c = rgb(r.pick(['#c62631', '#b8202b', '#c23c62']))
    for (const j of [0, 1, 2]) m.col[i * 4 + j] = c[j]
  }
  /** A spot on the skin, `k` times as far out as it lies. */
  const spot = (k: number): [V3, number] => {
    const a = r.range(0, Math.PI * 2),
      t = r.range(0.25, 2.75),
      i = Math.floor(t),
      R = (rings[i][1] + (rings[i + 1][1] - rings[i][1]) * (t - i)) * k
    return [[Math.cos(a) * R, Math.sin(a) * R, rings[i][0] + (rings[i + 1][0] - rings[i][0]) * (t - i)], a]
  }
  /** Flat, ragged thing at a spot, turned the way it looks. */
  const petal = (q: V3, a: number, n: number, e: number, lift: number) => {
    const turn = r.range(0, 6)
    return Array.from({ length: n }, (_, k): V3 => {
      const b = turn + (k / n) * Math.PI * 2,
        g = e * (n > 3 ? r.range(0.62, 1.1) : 1),
        [x, z] = [Math.cos(b) * g, Math.sin(b) * g]
      return [q[0] - Math.sin(a) * x - Math.cos(a) * z * lift, q[1] + Math.cos(a) * x - Math.sin(a) * z * lift, q[2] + z]
    })
  }
  // sprays that break the outline, then the blossoms: clusters, and single ones in between
  for (let k = 0; k < 10; k++) {
    const [q, a] = spot(r.range(1, 1.16))
    m.face(petal(q, a, 3, r.range(0.12, 0.19), 0.5), { ...(leaves as object), k: r.range(0.8, 1.2) } as Paint)
  }
  for (let k = 0; k < 13; k++) {
    const [q, a] = spot(r.range(1.04, 1.14))
    m.face(petal(q, a, 5, r.range(0.07, 0.115), 0.45), {
      mat: 'foliage',
      tint: r.pick(['#ef2f3a', '#d92431', '#e8386a', '#e65a84']),
      k: 1.4,
    })
  }
  for (let k = 0; k < 10; k++) {
    const [q, a] = spot(r.range(1.08, 1.2))
    m.face(petal(q, a, 3, r.range(0.04, 0.075), 0.4), {
      mat: k % 2 ? 'foliage' : 'paint',
      tint: r.pick(['#c4242c', '#c4242c', '#cf3f68', '#d9728f', '#b51d28']),
      k: k % 2 ? 1.6 : 1,
    })
  }
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.4,
      [c, s, e] = [Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.007],
      cord: V3[] = [
        [c + s * e * 4, s - c * e * 4, -0.6],
        [c - s * e * 4, s + c * e * 4, -0.6],
        [0, 0, 0],
      ]
    m.face(cord, paint('#857a66'))
    m.face(cord.reverse(), paint('#857a66'))
  }
  return p
}
