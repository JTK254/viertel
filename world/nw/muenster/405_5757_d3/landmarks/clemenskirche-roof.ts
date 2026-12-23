// Slate roof with a break, five stone dormers, and the lantern: a ring of six tall windows you can see the sky through, under a copper dome.
import { front } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, sweep, tube } from '../../../../../kit/shapes.ts'
import { ATTIC, Z } from './clemenskirche-body.ts'
import {
  arched,
  bow,
  COPPER,
  dull,
  GILT,
  LEAD,
  reveal,
  rim,
  SAND,
  skin,
  slab,
  SLATE,
  spot,
  turnOf,
  WHITE,
  type Cut,
} from './clemenskirche-bow.ts'
import { smooth, spiral } from './clemenskirche-ornament.ts'

/** Distance of the break from the middle, measured to a flat side. */
const TOP = 7.85,
  /** From the gutter (0) to the break (1): how far in, how high. A little hollow at the foot. */
  SLOPE: V2[] = [
    [-0.03, Z.eaves + 0.06],
    [0.1, 14.45],
    [0.24, 15.3],
    [0.62, 16.85],
    [1, Z.brk + 0.22],
  ],
  LANTERN = { foot: 20.95, sill: 22.45, head: 28.45, top: 29.5, r: 2.25 }

const twelve = (apo: number): V2[] => Array.from({ length: 12 }, (_, i) => spot(i * 30 - 15, 0, apo / Math.cos(Math.PI / 12)))

/** Cross with rays on a ball. Its origin is the middle of the ball. */
export function cross(r: number, h: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    n = fine ? 14 : 5
  lathe(
    m,
    [0, 0, 0],
    Array.from({ length: fine ? 9 : 5 }, (_, i, l = fine ? 8 : 4): V2 => {
      const a = -Math.PI / 2 + (Math.PI * i) / l
      return [Math.max(0.001, Math.cos(a) * r), Math.sin(a) * r]
    }),
    n,
    COPPER,
  )
  const z = h * 0.72,
    w = h * 0.23
  if (!fine) {
    box(m, [0, 0, r], 0.09, 0.05, h - r, 0, GILT)
    box(m, [0, 0, z], w * 2, 0.05, 0.09, 0, GILT)
    return p
  }
  lathe(
    m,
    [0, 0, 0],
    [
      [r + 0.012, -0.05],
      [r + 0.03, 0],
      [r + 0.012, 0.05],
    ],
    n,
    GILT,
  )
  lathe(
    m,
    [0, 0, r * 0.9],
    [
      [0.1, 0],
      [0.05, 0.1],
      [0.03, 0.2],
    ],
    8,
    COPPER,
  )
  tube(
    m,
    [
      [0, 0, r],
      [0, 0, h],
    ],
    0.028,
    6,
    { mat: 'copper', tint: '#6f9d8b' },
    true,
  )
  tube(
    m,
    [
      [-w, 0, z],
      [w, 0, z],
    ],
    0.026,
    6,
    { mat: 'copper', tint: '#6f9d8b' },
    true,
  )
  for (const q of [
    [-w, z],
    [w, z],
    [0, h],
  ])
    box(m, [q[0], 0, q[1] - 0.05], 0.1, 0.07, 0.1, 0, GILT, true)
  for (let i = 0; i < 12; i++) {
    // gilded rays
    const a = ((i + 0.5) / 12) * Math.PI * 2,
      l = h * (i % 2 ? 0.16 : 0.12),
      c = Math.cos(a),
      s = Math.sin(a)
    for (const d of [-1, 1]) {
      const k: V3[] = [
        [-s * 0.03, d * 0.03, z + c * 0.03],
        [s * 0.03, d * 0.03, z - c * 0.03],
        [c * l, 0, z + s * l],
      ]
      m.face(d < 0 ? k : k.reverse(), GILT)
    }
  }
  return p
}

/** Head of the dormer windows: hollow corners, then a flat bow. `k` widens it for the frame. */
function notched(k: number): Cut {
  const half: V2[] = [
      [0.83, 2.84],
      [0.79, 2.9],
      [0.69, 2.98],
      [0.62, 3.08],
      [0.6, 3.18],
      [0.4, 3.3],
      [0.2, 3.36],
    ],
    r = half.map(([x, z]): V2 => [1.2 + x + k, z + k]),
    l = [...r].reverse().map(([x, z]): V2 => [2.4 - x, z]),
    top = [...r, ...l].sort((a, b) => a[0] - b[0]),
    hi = (u: number) => {
      const i = Math.max(
          1,
          top.findIndex(q => q[0] >= u),
        ),
        [a, b] = [top[i - 1], top[i]]
      return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0] || 1)
    }
  return { ring: [[0.37 - k, -0.1], [2.03 + k, -0.1], ...r, ...l], u0: 0.37 - k, u1: 2.03 + k, lo: () => -0.1, hi, us: top.map(q => q[0]) }
}
/** Stone dormer with a bowed window. Its front is y = 0, its foot z = 0 at the gutter. `rich` adds the scrolls of the one over the door. */
function dormer(fine: boolean, rich: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    b = bow([-1.2, 0], [1.2, 0]),
    H = 3.74,
    deep = 2.9,
    look = {
      w: 1.66,
      h: 3.5,
      sill: 0,
      sashes: 3,
      transom: 0.5,
      bars: [4, 8] as [number, number],
      frame: '#3d4646',
      fw: 0.03,
      deep: 0.3,
      arch: 0,
      room: 'dark' as const,
    }
  const w = notched(0),
    o = notched(0.14)
  skin(m, b, { v0: -0.1, v1: H, holes: fine ? [w] : [] }, SAND)
  p.panes.add(f, -0.83, -0.1, 0.83, fine ? 3.4 : 3.2, fine ? -0.12 : 0.03, look, 0.3)
  dull(p.panes)
  if (fine) {
    reveal(m, b, w.ring, 0, -0.3, SAND)
    // leaded foot of the window: the slates of the main roof end behind it
    f.block(m, -0.83, -0.1, 0.83, 0.45, -0.3, -0.04, LEAD)
    rim(m, b, w.ring, o.ring, 0.05, SAND)
  }
  for (const s of [-1, 1]) {
    const q: V3[] = [
      [s * 1.2, 0, -0.1],
      [s * 1.2, deep, -0.1],
      [s * 1.2, deep, H],
      [s * 1.2, 0, H],
    ]
    m.face(s > 0 ? q : q.reverse(), SLATE)
    if (fine) box(m, [s * 1.17, 0.1, -0.1], 0.08, 0.24, H + 0.1, 0, SAND)
  }
  const path: V2[] = [
    [-1.2, deep],
    [-1.2, 0],
    [1.2, 0],
    [1.2, deep],
  ]
  sweep(
    m,
    path,
    fine
      ? [
          [0, 0],
          [0.04, 0.01],
          [0.04, 0.09],
          [0.1, 0.13],
          [0.1, 0.17],
          [0.19, 0.22],
          [0.19, 0.28],
        ]
      : [
          [0, 0],
          [0.19, 0.28],
        ],
    H,
    WHITE,
  )
  const z = H + 0.28,
    e = 0.23
  m.face(
    [
      [-1.2 - e, -e, z],
      [1.2 + e, -e, z],
      [1.2 + e, deep, z + 0.3],
      [-1.2 - e, deep, z + 0.3],
    ],
    SLATE,
  )
  if (!rich) return p
  // scrolls that lead from the wide foot up to the narrow window
  for (const s of [-1, 1]) {
    const curve: V2[] = smooth(
        [
          [1.76, 0.18],
          [1.8, 0.42],
          [1.7, 0.66],
          [1.5, 0.86],
          [1.36, 1.2],
          [1.27, 1.65],
          [1.2, 2.2],
        ],
        fine ? 3 : 1,
      ),
      ring: V2[] = [[1.2, -0.12], [1.8, -0.12], ...curve],
      at = (q: V2, d: number): V3 => [s * q[0], -d, q[1]]
    const face = ring.map(q => at(q, 0.05))
    m.face(s > 0 ? face : [...face].reverse(), SAND)
    for (let i = 1; i + 1 < ring.length; i++) {
      const g = [at(ring[i], 0.05), at(ring[i], -0.35), at(ring[i + 1], -0.35), at(ring[i + 1], 0.05)]
      m.face(s > 0 ? g : g.reverse())
    }
    if (!fine) continue
    spiral(m, f, s * 1.52, 0.44, 0.23, -s, 0, 0.09, SAND, 90)
    f.block(m, Math.min(s * 1.18, s * 1.84), -0.12, Math.max(s * 1.18, s * 1.84), 0.1, 0, 0.08, SAND)
  }
  return p
}

function lantern(out: Part, fine: boolean) {
  const m = out.m,
    { foot, sill, head, top, r } = LANTERN,
    n = fine ? 48 : 12,
    at: V3 = [0, 0, 0],
    turn = (q: V2[], p: Paint, from = 0) => lathe(m, at, q, n, p, from, from + Math.PI * 2)
  // lead skirt where the drum comes out of the roof
  turn(
    fine
      ? [
          [3.25, foot - 0.15],
          [3.18, foot + 0.12],
          [3.0, foot + 0.3],
          [2.98, foot + 0.62],
          [2.9, foot + 0.66],
          [2.72, foot + 0.72],
          [2.6, foot + 0.98],
          [2.56, sill - 0.22],
        ]
      : [
          [3.25, foot - 0.15],
          [2.98, foot + 0.45],
          [2.56, sill - 0.22],
        ],
    LEAD,
  )
  turn(
    [
      [2.5, sill - 0.24],
      [2.5, sill - 0.1],
      [2.36, sill],
      [r - 0.35, sill + 0.01],
    ],
    SAND,
  )
  if (!fine) {
    turn(
      [
        [r, sill],
        [r, head + 0.45],
        [2.66, head + 0.8],
        [2.66, top],
      ],
      SAND,
    )
    for (let i = 0; i < 6; i++) {
      const q = bow(spot(i * 60, -0.57, r * 0.97), spot(i * 60, 0.57, r * 0.97))
      out.panes.add(q.face(q.L / 2, 0.06), -0.57, sill + 0.1, 0.57, head, 0, GLASS, 0.2)
      dull(out.panes)
    }
  } else {
    const bay = new Part(),
      a = Math.PI / 6,
      c = 2 * r * Math.sin(a),
      b = bow([-c / 2, -r * Math.cos(a)], [c / 2, -r * Math.cos(a)], r * (1 - Math.cos(a))),
      inside = bow([c * 0.42, -r * 0.84 * Math.cos(a)], [-c * 0.42, -r * 0.84 * Math.cos(a)], -r * 0.84 * (1 - Math.cos(a))),
      w = arched(b.L / 2, sill, 1.18, head - sill),
      wi = arched(inside.L / 2, sill, 1.0, head - sill)
    skin(bay.m, b, { v0: sill, v1: head + 0.12, holes: [w], step: 4 }, SAND)
    skin(bay.m, inside, { v0: sill, v1: head + 0.12, holes: [wi], step: 8 }, { mat: 'plaster', tint: '#d6d0c0' })
    // jambs between the outer and the inner wall
    for (const s of [-1, 1]) {
      const o = b.at(b.L / 2 + s * 0.59),
        i = inside.at(inside.L / 2 - s * 0.5),
        q: V3[] = [
          [o[0], o[1], sill],
          [i[0], i[1], sill],
          [i[0], i[1], head],
          [o[0], o[1], head],
        ]
      bay.m.face(s < 0 ? q.reverse() : q, SAND)
      // two flat strips on every pier, with a groove between them
      for (const [x0, x1] of [
        [0.66, 0.98],
        [1.05, 1.178],
      ])
        slab(bay.m, b, s < 0 ? b.L / 2 - x1 : b.L / 2 + x0, sill, s < 0 ? b.L / 2 - x0 : b.L / 2 + x1, head + 0.12, 0, 0.06, SAND, 4)
    }
    bay.m.face(
      [
        [-0.59, -r * 0.965, head],
        [-0.5, -r * 0.815, head],
        [0.5, -r * 0.815, head],
        [0.59, -r * 0.965, head],
      ],
      SAND,
    )
    // leaded glass, clear enough to see the sky on the other side
    const y = -r * 0.9,
      bar = (x: number, z: number, W: number, H: number, d = 0.02) =>
        box(bay.m, [x, y, z], W, d, H, 0, { mat: 'metal', tint: '#59615f' }, true)
    bay.clear.face(
      [
        [-0.56, y, sill],
        [0.56, y, sill],
        [0.56, y, head + 0.1],
        [-0.56, y, head + 0.1],
      ],
      'plain',
    )
    for (let i = 0; i <= 8; i++) bar(-0.56 + i * 0.14, sill, i % 4 ? 0.016 : 0.045, head + 0.1 - sill, i % 4 ? 0.015 : 0.04)
    for (let i = 0; i <= 36; i++) bar(0, sill + (i * (head + 0.08 - sill)) / 36 - 0.01, 1.14, i % 6 ? 0.016 : 0.045, i % 6 ? 0.015 : 0.04)
    for (let i = 0; i < 6; i++) out.put(bay, [0, 0, 0], turnOf(i * 60))
    // floor and ceiling inside
    lathe(
      m,
      at,
      [
        [0, sill + 0.02],
        [r * 0.86, sill + 0.03],
      ].reverse() as unknown as V2[],
      24,
      LEAD,
    )
    lathe(
      m,
      at,
      [
        [0.001, head + 0.1],
        [r * 0.86, head + 0.1],
      ],
      24,
      { mat: 'plaster', tint: '#cfc9b8' },
    )
    turn(
      [
        [r + 0.02, head + 0.1],
        [r + 0.08, head + 0.12],
        [r + 0.08, head + 0.28],
        [r + 0.02, head + 0.32],
        [r + 0.02, head + 0.42],
        [r + 0.17, head + 0.47],
        [r + 0.2, head + 0.6],
        [r + 0.1, head + 0.64],
        [r + 0.13, head + 0.72],
        [r + 0.3, head + 0.82],
        [r + 0.4, head + 0.86],
        [r + 0.42, top - 0.02],
        [r + 0.36, top + 0.02],
      ],
      SAND,
    )
  }
  // the dome: a little bulbous, running up into a hollow neck, a ring, a ball and the cross
  const dome: V2[] = [
    [2.64, 0],
    [2.2, 0.1],
    [2.18, 0.2],
    [2.15, 0.6],
    [2.05, 1.1],
    [1.84, 1.6],
    [1.52, 2.03],
    [1.13, 2.36],
    [0.74, 2.6],
    [0.46, 2.84],
    [0.3, 3.16],
    [0.24, 3.5],
    [0.22, 3.76],
  ]
  turn(
    (fine ? dome : [0, 3, 5, 7, 9, 12].map(i => dome[i])).map(q => [q[0], q[1] + top + 0.03]),
    COPPER,
  )
  turn(
    fine
      ? [
          [0.22, top + 3.74],
          [0.33, top + 3.8],
          [0.35, top + 3.92],
          [0.3, top + 4.03],
          [0.19, top + 4.1],
          [0.16, top + 4.4],
          [0.1, top + 4.7],
          [0.1, top + 5.05],
        ]
      : [
          [0.22, top + 3.74],
          [0.35, top + 3.9],
          [0.18, top + 4.15],
          [0.1, top + 5.05],
        ],
    COPPER,
  )
  if (fine) {
    // standing seams of the copper sheets
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + 0.13
      tube(
        m,
        dome.slice(2, 11).map((q): V3 => [Math.cos(a) * (q[0] + 0.005), Math.sin(a) * (q[0] + 0.005), q[1] + top + 0.03]),
        0.022,
        4,
        { mat: 'copper', tint: '#79ab97' },
      )
    }
  }
  out.put(cross(0.28, 1.78, fine), [0, 0, top + 5.28], 0)
}
const GLASS = {
  w: 1.14,
  h: 6,
  sill: 0,
  sashes: 2,
  transom: 0.5,
  bars: [4, 12] as [number, number],
  frame: '#7b8481',
  fw: 0.06,
  deep: 0.2,
  arch: 0,
  room: 'dark' as const,
}

export function roof(out: Part, fine: boolean) {
  const m = out.m
  // ---- lower slope: flat sides, and over the curved walls a surface that straightens on its way up
  const rows = ATTIC.map(({ bow: b, bent, deg }) => {
    const cos = Math.cos((deg * Math.PI) / 180),
      sin = Math.sin((deg * Math.PI) / 180),
      T = TOP * Math.tan(Math.PI / 12),
      us = b.cuts(0, b.L, fine ? 5 : 22),
      N = us.length - 1,
      side = (j: number, i: number): V3 => {
        // eaves stand out from the wall; corners of the flat sides meet on the ridge lines between them
        const u = us[i],
          q = b.at(u, 0.46),
          t0 = q[0] * cos + q[1] * sin,
          r0 = q[0] * sin - q[1] * cos,
          open =
            !bent && (i ? Math.abs(b.at(b.L)[0] * cos + b.at(b.L)[1] * sin) > 2.5 : Math.abs(b.at(0)[0] * cos + b.at(0)[1] * sin) > 2.5),
          t = open ? Math.sign(t0) * r0 * Math.tan(Math.PI / 12) : t0,
          w = SLOPE[j][0],
          t1 = -T + (2 * T * i) / N,
          p = spot(deg, t + (t1 - t) * w, r0 + (TOP - r0) * w)
        return [p[0], p[1], SLOPE[j][1]]
      }
    for (let j = 0; j + 1 < SLOPE.length; j++)
      for (let i = 0; i < N; i++) {
        const q = [side(j, i), side(j, i + 1), side(j + 1, i + 1), side(j + 1, i)]
        if (bent) {
          m.face([q[0], q[1], q[2]], SLATE)
          m.face([q[0], q[2], q[3]], SLATE)
        } else m.face(q, SLATE)
      }
    return [SLOPE.map((_, j) => side(j, 0)), SLOPE.map((_, j) => side(j, N))]
  })
  // cheeks where a curved piece stands out beside its flat neighbour
  rows.forEach(([, end], i) => {
    const next = rows[(i + 1) % 12][0]
    if (i % 4 && (i + 1) % 4) return
    for (let j = 0; j + 1 < SLOPE.length; j++) {
      m.face([end[j], next[j], next[j + 1]], SLATE)
      m.face([end[j], next[j + 1], end[j + 1]], SLATE)
    }
  })
  // ---- white cornice at the break, and the flat cone up to the lantern
  const ring = twelve(TOP - 0.02)
  sweep(
    m,
    ring,
    fine
      ? [
          [-0.1, 0],
          [0.04, 0.01],
          [0.04, 0.09],
          [0.1, 0.13],
          [0.1, 0.17],
          [0.21, 0.22],
          [0.21, 0.28],
        ]
      : [
          [0, 0],
          [0.21, 0.28],
        ],
    Z.brk + 0.16,
    WHITE,
    true,
  )
  const low = twelve(TOP + 0.24),
    high = twelve(3.0)
  low.forEach((a, i) => {
    const j = (i + 1) % 12
    m.face(
      [
        [...a, Z.brk + 0.44] as unknown as V3,
        [...low[j], Z.brk + 0.44] as unknown as V3,
        [...high[j], LANTERN.foot + 0.1] as unknown as V3,
        [...high[i], LANTERN.foot + 0.1] as unknown as V3,
      ],
      SLATE,
    )
  })
  const plain = dormer(fine, false)
  for (const deg of [60, 120, 240, 300])
    out.put(plain, [...spot(deg, 0, deg === 60 || deg === 300 ? 10.02 : 10.6), Z.eaves + 0.12] as unknown as V3, turnOf(deg))
  out.put(dormer(fine, true), [0, -10.53, Z.eaves + 0.12])
  lantern(out, fine)
}
