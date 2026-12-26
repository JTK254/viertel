// The bicycles of Frauenstraße. The kit has three good models, but each stands dead straight and as new, with one brown box or none. In the
// photos no two are alike: front wheels turned aside, saddles at all heights, black mudguards with a white end and a red lamp above it, baskets
// of wicker and of wire, crates, a plastic bag over a saddle. So the kit's model is bent and dressed here. Which bicycles stand there changes by
// the hour; kinds, colours and how they stand are those of two rides past them.
import { bikeModel, WHEEL, type BikeKind } from '../../../../../kit/bikes.ts'
import { lump } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { Mesh, unit, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, facing, random, tube } from '../../../../../kit/shapes.ts'
import { floor } from './fahrbahn.ts'

type Load = 'wicker' | 'wire' | 'crate' | 'bag'
export type Rad = {
  kind: BikeKind
  /** Colour of the frame. */ tint: string
  /** Mudguards, where they are not black on a roadster and bare metal on a tourer. */ guard?: string
  /** Degrees the front wheel is turned aside. */ turn?: number
  /** Metres that saddle and handlebar stand higher than the kit's. */ seat?: number
  bar?: number
  /** On the handlebar and on the carrier. */ front?: Load
  rear?: Load
  /** Colour of what is loaded. */ load?: string
  /** Colour of saddle and grips. */ saddle?: string
  /** A plastic bag over the saddle, in its colour. */ hood?: string
  /** The rear mudguard has no white end. */ plain?: boolean
  tyre?: string
}

const { R, F, B } = WHEEL,
  /** Ahead of the middle of the frame, up, to the left. */
  at = (f: number, z: number, x = 0): V3 => [x, -f, z],
  // the axis the front wheel turns about, from its lower end up
  HEAD = at(0.36, 0.66),
  AXIS = unit([0, 0.05, 0.2]),
  WIRE: Paint = { mat: 'paint', tint: '#26282a' },
  dip = (p: Paint) => {
    const m = new Mesh().paint(p)
    m.vert(0, 0, 0, 0, 0, 1, 0, 0)
    return m.col.slice(0, 4)
  },
  same = (a: Uint8Array, i: number, b: Uint8Array) => [0, 1, 2, 3].every(k => a[i * 4 + k] === b[k])

/** A ring with cut corners, `w` and `d` to each side of the middle, counter-clockwise from above. */
const pan = (w: number, d: number, c: number): V2[] => [
  [w - c, -d],
  [w, c - d],
  [w, d - c],
  [w - c, d],
  [c - w, d],
  [-w, d - c],
  [-w, c - d],
  [c - w, -d],
]

/** What hangs on a handlebar or stands on a carrier, its floor in the middle at `f` ahead and `z` up. */
function loaded(m: Mesh, what: Load, f: number, z: number, tint: string) {
  const put = (r: readonly V2[], h: number, k: number): V3[] => r.map(q => [q[0] * k, q[1] * k - f, z + h])
  if (what === 'wicker') {
    const r = pan(0.19, 0.135, 0.055),
      H = 0.21,
      n = 5
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map(k => put(r, (H * k) / n, 0.84 + (0.16 * k) / n))
      a.forEach((q, k) => m.face([q, a[(k + 1) % 8], b[(k + 1) % 8], b[k]], { mat: 'wood', tint, k: i % 2 ? 0.78 : 1.06 }))
    }
    const [low, top] = [put(r, 0.02, 0.84), put(r, H, 0.97)]
    top.forEach((q, k) => m.face([top[(k + 1) % 8], q, low[k], low[(k + 1) % 8]], { mat: 'wood', tint, k: 0.42 }))
    m.face(low, { mat: 'wood', tint, k: 0.35 })
    tube(m, [...put(r, H, 1), put(r, H, 1)[0]], 0.011, 4, { mat: 'wood', tint, k: 1.12 })
  } else if (what === 'wire') {
    const r = pan(0.185, 0.14, 0.04)
    for (const [h, k, t] of [
      [0.2, 1, 0.005],
      [0.1, 0.93, 0.0025],
      [0, 0.86, 0.0035],
    ])
      tube(m, [...put(r, h, k), put(r, h, k)[0]], t, 3, WIRE)
    const [low, top] = [put(r, 0, 0.86), put(r, 0.2, 1)]
    for (let k = 0; k < 8; k++)
      for (const t of k % 2 ? [0.2, 0.5, 0.8] : [0.5]) {
        const mix = (l: V3[]) => l[k].map((v, i) => v + (l[(k + 1) % 8][i] - v) * t) as unknown as V3
        tube(m, [mix(low), mix(top)], 0.002, 3, WIRE)
      }
    for (const x of [-0.1, -0.03, 0.04, 0.11])
      tube(
        m,
        [
          [x, -0.115 - f, z],
          [x, 0.115 - f, z],
        ],
        0.002,
        3,
        WIRE,
      )
  } else if (what === 'crate') {
    const side: Paint = { mat: 'plain', tint }
    for (const [x, y, w, d] of [
      [0, -0.145, 0.38, 0.014],
      [0, 0.145, 0.38, 0.014],
      [-0.183, 0, 0.014, 0.276],
      [0.183, 0, 0.014, 0.276],
    ])
      box(m, [x, y - f, z], w, d, 0.2, 0, side, true)
    m.face(
      [
        [-0.18, -0.14 - f, z + 0.012],
        [0.18, -0.14 - f, z + 0.012],
        [0.18, 0.14 - f, z + 0.012],
        [-0.18, 0.14 - f, z + 0.012],
      ],
      { mat: 'plain', tint, k: 0.5 },
    )
  } else {
    // panniers hang beside the wheel, the lid a little wider than the bag
    box(m, [0.125, -f, z - 0.33], 0.11, 0.3, 0.3, 0, { mat: 'plain', tint }, true)
    box(m, [0.12, -f, z - 0.05], 0.14, 0.32, 0.035, 0, { mat: 'plain', tint, k: 0.8 }, true)
  }
}

/** One bicycle: leans over by `lean` (radians, to the right). */
export function rad(o: Rad, lean = 0): Part {
  const out = new Part(),
    b = bikeModel(o.kind, 2),
    front = new Mesh(),
    rear = new Mesh(),
    tourer = o.kind === 'trekking',
    seat = o.seat ?? 0,
    bar = o.bar ?? 0,
    FRAME = dip({ mat: 'lacquer', tint: '#ffffff' }),
    swap: [Uint8Array, Uint8Array][] = [
      [FRAME, dip({ mat: 'lacquer', tint: o.tint })],
      [
        dip({ mat: 'lacquer', tint: tourer ? '#767c7e' : '#17191a' }),
        dip({ mat: 'lacquer', tint: o.guard ?? (tourer ? '#8b9092' : '#191b1c') }),
      ],
      [dip({ mat: 'plain', tint: '#33261d' }), dip({ mat: 'plain', tint: o.saddle ?? '#1b1b1c' })],
    ],
    [rubber, tyre] = ['#191a1a', o.tyre ?? '#191a1a'].map(tint => dip({ mat: 'paint', tint }))
  // the white end of the rear mudguard and the lamp on the carrier: what one sees of a row of bicycles from the road
  if (o.kind !== 'diamond') {
    if (!o.plain) {
      rear.paint({ mat: 'lacquer', tint: '#d8d8d2' })
      rear.sheet(4, 2, (i, c) => {
        const a = 2.6 + i * 0.16,
          r = R + 0.0245
        return {
          p: at(B + Math.cos(a) * r, R + Math.sin(a) * r, c ? 0.029 : -0.029),
          n: [0, -Math.cos(a), Math.sin(a)],
          u: i * 0.05,
          v: c * 0.05,
        }
      })
    }
    box(rear, at(-0.765, 0.7), 0.12, 0.03, 0.045, 0, { mat: 'lacquer', tint: '#861815' }, true)
  }
  if (o.front) loaded(front, o.front, 0.53, 0.8, o.load ?? '#8a7049')
  if (o.rear) loaded(rear, o.rear, -0.54, 0.75, o.load ?? '#23282b')
  if (o.hood)
    lump(
      rear,
      at(-0.27, 0.965 + seat),
      0.14,
      { mat: 'plain', tint: o.hood, k: 0.86 },
      0.5,
      Math.round(o.tint.length + seat * 100 + bar * 1000),
      8,
    )

  const s = ((o.turn ?? 0) * Math.PI) / 180,
    [cs, sn] = [Math.cos(s), Math.sin(s)],
    [cl, sl] = [Math.cos(lean), Math.sin(lean)],
    // about the head tube
    steer = (v: V3): V3 => {
      const d = AXIS[0] * v[0] + AXIS[1] * v[1] + AXIS[2] * v[2],
        x: V3 = [AXIS[1] * v[2] - AXIS[2] * v[1], AXIS[2] * v[0] - AXIS[0] * v[2], AXIS[0] * v[1] - AXIS[1] * v[0]]
      return [0, 1, 2].map(k => v[k] * cs + x[k] * sn + AXIS[k] * d * (1 - cs)) as unknown as V3
    }
  for (const m of [b, front, rear])
    for (let i = 0; i < m.verts; i++) {
      let p: V3 = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]],
        n: V3 = [m.nor[i * 4], m.nor[i * 4 + 1], m.nor[i * 4 + 2]]
      const f = -p[1]
      let ahead = m === front
      if (m === b) {
        const hub = Math.hypot(f - F, p[2] - R),
          tubes = Math.abs(p[0]) < 0.024 && p[2] > 0.58 && f < 0.42 && same(b.col, i, FRAME)
        // what turns with the handlebar: wheel, mudguard and fork, bar and stem, the lamp
        ahead = (hub < 0.374 && !tubes) || (p[2] > 0.872 && f > -0.06) || (f > 0.33 && p[2] > 0.7 && !tubes)
        if (
          same(b.col, i, rubber) &&
          (hub > 0.28 || Math.hypot(f - B, p[2] - R) > 0.28) &&
          Math.min(hub, Math.hypot(f - B, p[2] - R)) < 0.36
        )
          b.col.set(tyre, i * 4)
        else
          for (const [from, to] of swap)
            if (same(b.col, i, from)) {
              b.col.set(to, i * 4)
              break
            }
        if (p[2] > 0.9 && f < -0.08) p = [p[0], p[1], p[2] + seat]
        else if (p[2] > 0.98) p = [p[0], p[1], p[2] + bar]
      }
      if (ahead) {
        const q = steer([p[0] - HEAD[0], p[1] - HEAD[1], p[2] - HEAD[2]])
        p = [q[0] + HEAD[0], q[1] + HEAD[1], q[2] + HEAD[2]]
        n = steer(n)
      }
      m.pos.set([p[0] * cl + p[2] * sl, p[1], p[2] * cl - p[0] * sl], i * 3)
      m.nor.set(
        [n[0] * cl + n[2] * sl, n[1], n[2] * cl - n[0] * sl].map(v => Math.max(-127, Math.min(127, Math.round(v)))),
        i * 4,
      )
    }
  for (const m of [b, front, rear]) if (m.verts) out.m.append(m)
  return out
}

/** One of the many: what is not said is thrown. From afar only wheels and frame are left. */
export function cycle(kind: BikeKind, tint: string, basket: boolean, lean: number, fine: boolean): Part {
  if (fine) {
    const q = random(`${kind}${tint}${lean}`)
    return rad(
      {
        kind,
        tint,
        turn: q.range(-26, 26),
        seat: q.range(-0.05, 0.07),
        bar: q.range(-0.03, 0.06),
        front: basket ? q.pick(['wicker', 'wire', 'crate'] as const) : undefined,
        load: q.pick(['#8a7049', '#6d5638', '#a08a62']),
        guard: kind === 'trekking' && q.chance(0.5) ? tint : undefined,
        plain: q.chance(0.35),
      },
      lean,
    )
  }
  const out = new Part(),
    b = bikeModel(kind, 0, basket),
    [from, to] = ['#ffffff', tint].map(t => dip({ mat: 'lacquer', tint: t })),
    [c, s] = [Math.cos(lean), Math.sin(lean)]
  for (let i = 0; i < b.verts; i++) {
    if (same(b.col, i, from)) b.col.set(to, i * 4)
    for (const [a, w] of [
      [b.pos, 3],
      [b.nor, 4],
    ] as const) {
      const [x, z] = [a[i * w], a[i * w + 2]]
      a[i * w] = x * c + z * s
      a[i * w + 2] = z * c - x * s
    }
  }
  out.m.append(b)
  return out
}

/** Along a row from its middle, across it (to the left), where the front wheel points, lean, and what it is. */
type Stand = [u: number, d: number, bearing: number, lean: number, r: Rad]
type Row = { at: V2; along: number; list: Stand[] }
const H = 'holland',
  T = 'trekking',
  D = 'diamond'

const SOUTH: Row[] = [
  // before no. 21, on slabs and on bare earth, no two the same way round; the blue one lies nearest to the road
  {
    at: [104.6, 115.9],
    along: 91,
    list: [
      [-5.3, 0.15, 172, 0.08, { kind: T, tint: '#1d2023', turn: 24, seat: 0.04, rear: 'wire' }],
      [-3.15, 0.1, 158, -0.07, { kind: H, tint: '#22262a', turn: -20, front: 'wire' }],
      [-1.05, 0.3, 190, 0.1, { kind: T, tint: '#6f2326', turn: 14, bar: 0.05 }],
      [1.2, 0.05, 162, 0.07, { kind: H, tint: '#1b1d1f', turn: 31, seat: -0.04, front: 'wicker', load: '#6d5638' }],
      [3.5, 0.22, 183, -0.09, { kind: T, tint: '#30363c', turn: -12, guard: '#30363c', hood: '#c2ccd0' }],
      [5.5, 0.35, 150, 0.09, { kind: D, tint: '#54606a', turn: 18, seat: 0.05 }],
    ],
  },
  {
    at: [119, 119.05],
    along: 92,
    list: [
      [-5.6, 0.1, 176, -0.08, { kind: H, tint: '#1d1f21', turn: 22, bar: 0.04 }],
      [-3.35, 0.25, 196, 0.07, { kind: T, tint: '#27374f', turn: -18, seat: 0.05 }],
      [-0.75, 0.2, 165, 0.09, { kind: H, tint: '#202224', turn: 28, rear: 'crate', load: '#3c5a86' }],
      [-0.25, 0.05, 171, 0.1, { kind: T, tint: '#1e2124', turn: 12, seat: -0.03, front: 'wire' }],
      [2.05, 0.3, 188, -0.06, { kind: T, tint: '#454b85', turn: -25, guard: '#454b85' }],
      [5.35, 0.45, 200, 0.08, { kind: H, tint: '#191b1d', turn: 20 }],
      [6.2, 0.95, 222, 0.1, { kind: D, tint: '#2c3a80', turn: -16, seat: 0.06 }],
    ],
  },
  // along the wall of no. 19
  {
    at: [143, 116.9],
    along: 98,
    list: [
      [-7.9, 0.1, 150, 0.07, { kind: T, tint: '#c4cec6', guard: '#c4cec6', turn: 26, bar: 0.08, saddle: '#5b4030' }],
      [-4.25, 0.15, 172, -0.08, { kind: H, tint: '#1f2224', turn: -14, front: 'wicker', load: '#8a7049' }],
      [-1.1, 0.05, 158, 0.08, { kind: T, tint: '#752a2b', turn: 19 }],
      [4.05, 0.1, 168, 0.09, { kind: H, tint: '#23323a', turn: 23, seat: 0.04 }],
      [7.9, 0.1, 176, -0.07, { kind: T, tint: '#2a2d31', turn: -21, rear: 'bag', load: '#a83a2c' }],
    ],
  },
  // between the planters before no. 9 they stand on the road, slanting, every one a neighbour's handlebar apart. The nearest to the church last
  {
    at: [240.05, 136.18],
    along: 66.8,
    list: (
      [
        { kind: H, tint: '#1f2224', turn: 14 },
        { kind: T, tint: '#5a2329', turn: -10, seat: 0.05 },
        { kind: H, tint: '#26323a', turn: 22, front: 'wire' },
        { kind: T, tint: '#3a4047', turn: 8, bar: 0.05 },
        { kind: D, tint: '#7c868c', turn: -17, seat: 0.06 },
        { kind: H, tint: '#1c1e20', turn: 19, seat: -0.04, rear: 'crate', load: '#4a4f52' },
        { kind: T, tint: '#86aebc', guard: '#86aebc', turn: 12, bar: 0.04 },
        { kind: T, tint: '#24427a', turn: -8, seat: 0.05 },
        { kind: H, tint: '#1a1c1e', turn: 25, bar: 0.06 },
        { kind: T, tint: '#2b3034', turn: 10, front: 'wicker', load: '#a08a62' },
        { kind: H, tint: '#b28427', turn: -14 },
        { kind: T, tint: '#1f4650', turn: 16, seat: 0.04 },
        { kind: H, tint: '#1d1f21', turn: 9, rear: 'bag', load: '#2b3a4a' },
        { kind: T, tint: '#6fbd22', guard: '#6fbd22', turn: 20, bar: 0.05 },
        { kind: H, tint: '#20343a', turn: -12, seat: 0.06, saddle: '#2f8f3c' },
        { kind: T, tint: '#25282b', turn: 17, bar: 0.03 },
        { kind: H, tint: '#191b1c', turn: 11, seat: 0.03 },
      ] as Rad[]
    ).map((r, i): Stand => [
      1.35 + i * 0.45 + ((i * 7) % 5) * 0.02,
      0.8 + ((i * 3) % 4) * 0.05,
      195 + ((i * 5) % 7) * 2.6 - 8,
      (i % 3 ? 0.07 : -0.05) + (i % 4) * 0.01,
      r,
    ]),
  },
]

const NORTH: Row[] = [
  // before no. 31, square to the road with the rear wheels on it
  {
    at: [80.5, 127.95],
    along: 89.7,
    list: [
      [-8.75, -0.15, 352, 0.08, { kind: T, tint: '#c3c8ca', turn: 18, bar: 0.05, front: 'wire' }],
      [-6.2, 0.05, 8, -0.08, { kind: H, tint: '#1c1e20', turn: -15 }],
      [-5.8, -0.1, 2, -0.09, { kind: T, tint: '#2d3338', turn: 21, seat: 0.06 }],
      [-5.35, 0.1, 356, 0.07, { kind: H, tint: '#23262a', turn: 12, front: 'wicker', load: '#8a7049' }],
      [-2.95, -0.12, 5, 0.09, { kind: T, tint: '#1f2326', turn: -23, guard: '#1f2326' }],
      [-2.45, 0.08, 358, 0.08, { kind: D, tint: '#3a3f45', turn: 15, seat: 0.05 }],
      [-2, -0.05, 11, -0.06, { kind: T, tint: '#2e86c4', guard: '#2e86c4', turn: 24, bar: 0.04 }],
      [0.4, 0.06, 354, 0.08, { kind: H, tint: '#1a1c1d', turn: 10, seat: -0.03 }],
      [0.85, -0.14, 3, 0.09, { kind: T, tint: '#26323f', turn: -12 }],
      [1.3, 0.04, 9, -0.07, { kind: H, tint: '#2a2d2f', turn: 27, rear: 'crate', load: '#5a4a36' }],
      [3.85, -0.08, 357, 0.07, { kind: T, tint: '#6b3a63', turn: 16, bar: 0.05 }],
      [4.3, 0.1, 4, 0.1, { kind: H, tint: '#1d1f21', turn: -19, front: 'wire' }],
      [7, -0.1, 350, -0.08, { kind: D, tint: '#8a9298', turn: 13, seat: 0.06 }],
      [7.45, 0.05, 1, 0.08, { kind: H, tint: '#202325', turn: 20 }],
      [8, -0.05, 7, 0.09, { kind: T, tint: '#344a3a', turn: -14, seat: 0.04 }],
    ],
  },
  // before no. 39
  {
    at: [192.73, 122.42],
    along: 82,
    list: [
      [-6.1, -0.1, 346, 0.09, { kind: D, tint: '#24304e', turn: 19, seat: 0.05 }],
      [-3.3, 0.08, 358, -0.08, { kind: T, tint: '#1e2124', turn: -16 }],
      [-2.85, -0.12, 350, 0.07, { kind: H, tint: '#23272b', turn: 22, front: 'wicker', load: '#6d5638' }],
      [-0.25, 0.05, 354, 0.09, { kind: T, tint: '#59636a', turn: 13, bar: 0.05 }],
      [0.2, -0.1, 345, 0.08, { kind: H, tint: '#1b1d1e', turn: -20, seat: 0.03 }],
      [2.85, 0.06, 352, -0.07, { kind: T, tint: '#8c2b30', turn: 17 }],
      [3.3, -0.06, 0, 0.08, { kind: H, tint: '#1f2224', turn: 25, rear: 'bag', load: '#22262a' }],
      [6.05, 0.1, 348, 0.09, { kind: T, tint: '#2b3f55', turn: -11, seat: 0.05 }],
    ],
  },
  // on the setts before no. 42, slanting like those across the road: the strongest colours of the street
  {
    at: [240.04, 143.28],
    along: 66.5,
    list: [
      [-6.6, 0, 306, 0.08, { kind: H, tint: '#1c1e20', turn: 16, front: 'wicker', load: '#b09468' }],
      [-4.4, 0.1, 298, -0.07, { kind: T, tint: '#8fae8c', turn: -13 }],
      [-1.95, -0.05, 303, 0.08, { kind: H, tint: '#7b1f2c', turn: 21, guard: '#7b1f2c' }],
      [0.35, 0.08, 296, 0.09, { kind: T, tint: '#1f2225', turn: 12, seat: 0.05 }],
      [2.75, -0.08, 300, 0.07, { kind: H, tint: '#1a1c1d', turn: -18, front: 'wire' }],
      [5, 0.05, 297, 0.08, { kind: T, tint: '#c23a8a', guard: '#c23a8a', turn: 24, bar: 0.05, saddle: '#2a4f8e' }],
      [5.5, -0.1, 304, 0.09, { kind: H, tint: '#1e2022', turn: 9, seat: 0.06 }],
      [6, 0.05, 299, -0.06, { kind: T, tint: '#8a1b30', guard: '#8a1b30', turn: 15 }],
      [6.5, -0.05, 302, 0.08, { kind: T, tint: '#22262a', turn: -10, bar: 0.06, hood: '#cdd7da' }],
      [7, 0.08, 295, 0.07, { kind: T, tint: '#72c024', guard: '#72c024', turn: 22, front: 'wicker', load: '#4b3a2b' }],
      [7.5, -0.08, 301, 0.09, { kind: H, tint: '#1b1d1f', turn: 13, front: 'wire', hood: '#9aa1a3' }],
      [8.05, 0.04, 298, 0.08, { kind: D, tint: '#a9b2b8', turn: -20, seat: 0.05 }],
      [8.6, -0.06, 303, 0.07, { kind: T, tint: '#7a1b34', turn: 18, rear: 'wire' }],
    ],
  },
]

const rows = (title: string, mid: V2, z: number, list: readonly Row[]) =>
  landmark({
    title,
    sources: [
      'Mapillary, rides by Morina through Frauenstraße, 29 August 2025 and 27 February 2026, CC BY-SA 4.0: https://www.mapillary.com/app/?pKey=1478215313874018',
    ],
    at: [mid[0], mid[1]],
    bearing: 180, // the block's own axes
    z,
    build({ fine }) {
      const out = new Part()
      // too thin to be seen from afar
      if (!fine) return out
      for (const { at: o, along, list: l } of list) {
        const [dx, dy] = [Math.sin((along * Math.PI) / 180), Math.cos((along * Math.PI) / 180)]
        for (const [u, d, bearing, lean, r] of l) {
          const [x, y] = [o[0] + dx * u - dy * d, o[1] + dy * u + dx * d]
          out.put(rad(r, lean), [x - mid[0], y - mid[1], floor(x, y) - z], facing(bearing))
        }
      }
      return out
    },
  })
/** Those on the southern side of the street, and those on the northern. */
export const south = rows('Bicycles on the southern side', [150, 114], 57, SOUTH),
  north = rows('Bicycles on the northern side', [150, 134], 57, NORTH)
