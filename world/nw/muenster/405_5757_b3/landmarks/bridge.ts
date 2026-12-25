// The stone bridge of Bispinghof over the Aa: one deck of asphalt with a walk on either side between sandstone parapets,
// carried by a single flat arch. The survey splits it into three narrow bridges and lays the road into the river.
// Width and parapets from the aerial picture of NRW, arch and masonry from a photo of March 2021 on Wikimedia Commons
// (File:Münster_2021-03-16_132608.jpg). Heights from the terrain on both banks.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism } from '../../../../../kit/shapes.ts'

const ashlar: Paint = { mat: 'ashlar', tint: '#a8977a' },
  cap: Paint = { mat: 'dressed', tint: '#b5a78d' },
  kerb: Paint = { mat: 'concrete', tint: '#9b9a94' },
  white: Paint = { mat: 'paint', tint: '#dedfda' }
// s runs east along the road from 61.33, 86.93, n to the north across it.
const O: V2 = [61.33, 86.93],
  T: V2 = [0.9535, 0.3014],
  SOUTH = -7.9,
  NORTH = 6.1,
  ROAD: V2 = [-3.9, 3.3],
  S0 = -2.6,
  S1 = 16.6,
  ARCH = { s: 6.6, r: 4.2, foot: 52.1, h: 2.5 }

export function bridge(fine: boolean, Z: number): Part {
  const out = new Part(),
    m = out.m,
    road = (s: number) => 55.36 + ((s - S0) * 0.4) / (S1 - S0) + 0.05 * Math.sin((Math.PI * (s - S0)) / (S1 - S0)),
    at = (s: number, n: number, z: number): V3 => [O[0] + s * T[0] - n * T[1], O[1] + s * T[1] + n * T[0], z - Z],
    steps = fine ? 8 : 2,
    S = (i: number) => S0 + ((S1 - S0) * i) / steps
  const strip = (n0: number, n1: number, up: number, paint: Paint | string) => {
    for (let i = 0; i < steps; i++) {
      const a = S(i),
        b = S(i + 1),
        q = [at(a, n0, road(a) + up), at(b, n0, road(b) + up), at(b, n1, road(b) + up), at(a, n1, road(a) + up)]
      m.face(q, paint as Paint)
      out.hit.face(q, 'plain')
    }
  }
  strip(ROAD[0], ROAD[1], 0, 'asphalt')
  strip(SOUTH, ROAD[0] - 0.14, 0.12, { mat: 'paving', tint: '#a99c8b' })
  strip(ROAD[1] + 0.14, NORTH, 0.12, { mat: 'paving', tint: '#a99c8b' })
  strip(ROAD[0] - 0.14, ROAD[0], 0.12, kerb)
  strip(ROAD[1], ROAD[1] + 0.14, 0.12, kerb)
  for (let i = 0; i < steps; i++) {
    const a = S(i),
      b = S(i + 1)
    m.face(
      [at(a, ROAD[0], road(a) + 0.12), at(a, ROAD[0], road(a)), at(b, ROAD[0], road(b)), at(b, ROAD[0], road(b) + 0.12)].reverse(),
      kerb,
    )
    m.face(
      [at(a, ROAD[1], road(a)), at(a, ROAD[1], road(a) + 0.12), at(b, ROAD[1], road(b) + 0.12), at(b, ROAD[1], road(b))].reverse(),
      kerb,
    )
  }
  // The ground falls away beside the southern walk in the west and rises above it in the east. Slabs lead over, on measured ground heights.
  const apron = (rows: [number, number[]][], ACROSS = [SOUTH, -7, -6, -5, ROAD[0]]) => {
    for (let i = 0; i + 1 < rows.length; i++)
      for (let k = 0; k + 1 < ACROSS.length; k++) {
        const [s, z] = rows[i],
          [e, y] = rows[i + 1],
          q = [at(s, ACROSS[k], z[k]), at(e, ACROSS[k], y[k]), at(e, ACROSS[k + 1], y[k + 1]), at(s, ACROSS[k + 1], z[k + 1])]
        m.face(q, { mat: 'paving', tint: '#a99c8b' })
        out.hit.face(q, 'plain')
      }
  }
  const west: [number, number[]][] = [
    [-5, [55.4, 55.45, 55.48, 55.49, 55.48]],
    [-4, [55.46, 55.47, 55.48, 55.48, 55.48]],
    [S0, [55.48, 55.48, 55.48, 55.48, 55.48]],
  ]
  if (fine) {
    apron(west)
    apron([
      [12.6, [55.825, 55.825, 55.825, 55.825, 55.825]],
      [13, [55.92, 55.9, 55.84, 55.835, 55.835]],
      [14, [56.01, 55.97, 55.9, 55.87, 55.865]],
      [15, [56.03, 55.96, 55.89, 55.88, 55.88]],
      [S1, [56.01, 55.95, 55.9, 55.885, 55.885]],
      [17.5, [55.99, 55.96, 55.91, 55.87, 55.87]],
      [18.2, [55.96, 55.93, 55.88, 55.84, 55.84]],
    ])
    // North-west, between the setts and the deck.
    apron(
      [
        [-3.9, [55.465, 55.45, 55.455, 55.475, 55.5, 55.53]],
        [-2.6, [55.485, 55.485, 55.495, 55.515, 55.535, 55.565]],
        [-2.0, [55.502, 55.502, 55.535, 55.555, 55.575, 55.605]],
        [-1.5, [55.517, 55.517, 55.517, 55.565, 55.605, 55.645]],
        [-1.0, [55.531, 55.531, 55.531, 55.535, 55.595, 55.665]],
        [-0.5, [55.546, 55.546, 55.546, 55.546, 55.595, 55.685]],
        [0.0, [55.56, 55.56, 55.56, 55.56, 55.605, 55.715]],
        [0.5, [55.574, 55.574, 55.574, 55.574, 55.635, 55.755]],
      ],
      [ROAD[1] + 0.14, 4.5, 5.2, 5.7, NORTH, 6.7],
    )
    m.face([at(-3.9, 6.7, 55.3), at(-3.9, ROAD[1] + 0.14, 55.3), at(-3.9, ROAD[1] + 0.14, 55.465), at(-3.9, 6.7, 55.53)], kerb)
    // The same dip in the carriageway: a wedge of asphalt up to the deck.
    const dip = [at(-3.9, ROAD[0], 55.41), at(S0, ROAD[0], road(S0)), at(S0, -1.4, road(S0)), at(-3.9, -1.4, 55.5)]
    m.face(dip, 'asphalt')
    out.hit.face(dip, 'plain')
    for (let i = 0; i < 2; i++) {
      const [s, z] = west[i],
        [e, y] = west[i + 1]
      m.face([at(s, SOUTH, 54.4), at(e, SOUTH, 54.4), at(e, SOUTH, y[0]), at(s, SOUTH, z[0])], ashlar)
      m.face([at(e, ROAD[0], 55.2), at(s, ROAD[0], 55.2), at(s, ROAD[0], z[4]), at(e, ROAD[0], y[4])], kerb)
    }
  }
  // Closed ends: without them one looks under the deck down to the river where the ground is lower.
  for (const [n0, n1, up] of [
    [SOUTH, ROAD[0], 0.12],
    [ROAD[0], ROAD[1], 0],
    [ROAD[1], NORTH, 0.12],
  ]) {
    m.face([at(S0, n1, 54.4), at(S0, n0, 54.4), at(S0, n0, road(S0) + up), at(S0, n1, road(S0) + up)], up ? kerb : 'asphalt')
    m.face([at(S1, n0, 54.4), at(S1, n1, 54.4), at(S1, n1, road(S1) + up), at(S1, n0, road(S1) + up)], up ? kerb : 'asphalt')
  }
  if (fine)
    for (let s = -1; s < 16; s += 5)
      m.face(
        [
          at(s, -0.06, road(s) + 0.012),
          at(s + 2, -0.06, road(s + 2) + 0.012),
          at(s + 2, 0.06, road(s + 2) + 0.012),
          at(s, 0.06, road(s) + 0.012),
        ],
        white,
      )
  // Hidden in the fill: the light grid pairs surfaces from the sky down and would else take the deck for a slab over a dark hall.
  m.face([at(1.5, SOUTH + 0.1, 54.95), at(12, SOUTH + 0.1, 54.95), at(12, NORTH - 0.1, 54.95), at(1.5, NORTH - 0.1, 54.95)], ashlar)
  // The survey paints its centre line down the bank and into the river. A stone ledge along the whole eastern foot covers what shows under the arch; a shorter one leaves kerbs of that road in view.
  {
    const [a, b, z] = [8.85, 11, 53.55],
      s = SOUTH + 1,
      n = NORTH - 1
    m.face([at(a, s, z), at(b, s, z), at(b, n, z), at(a, n, z)], cap)
    m.face([at(a, n, 51.6), at(a, s, 51.6), at(a, s, z), at(a, n, z)], ashlar)
    m.face([at(a, s, 51.6), at(b, s, 51.6), at(b, s, z), at(a, s, z)], ashlar)
    m.face([at(b, n, 51.6), at(a, n, 51.6), at(a, n, z), at(b, n, z)], ashlar)
  }
  // Both faces with the opening of the arch, a ring of wedge stones round it, the parapet on top.
  const N = fine ? 20 : 8,
    arc = (k: number, grow = 0): V2 => [
      ARCH.s - (ARCH.r + grow) * Math.cos((k * Math.PI) / N),
      ARCH.foot + (ARCH.h + grow) * Math.sin((k * Math.PI) / N),
    ]
  for (const e of [-1, 1]) {
    const n = e < 0 ? SOUTH : NORTH,
      o = at(0, n, Z),
      f = new Face([o[0], o[1], -Z], [-e * T[1], e * T[0], 0]),
      u = (s: number) => -e * s,
      flip = (q: V3[]) => (e < 0 ? q : q.reverse()),
      line: V2[] = [
        [S0, 51.9],
        [ARCH.s - ARCH.r, 51.9],
        ...Array.from({ length: N + 1 }, (_, k) => arc(k)),
        [ARCH.s + ARCH.r, 51.9],
        [S1, 51.9],
        [S1, road(S1) + 0.14],
        [S0, road(S0) + 0.14],
      ],
      wall = flip(line.map(q => f.at(u(q[0]), q[1], 0)))
    m.face(wall, ashlar)
    out.hit.face(wall, 'plain')
    if (fine)
      for (let k = 0; k < N; k++)
        m.face(
          flip([arc(k), arc(k, 0.42), arc(k + 1, 0.42), arc(k + 1)].map(q => f.at(u(q[0]), q[1], 0.03 + (k % 2) * 0.015))),
          k % 2 ? cap : ashlar,
        )
    const parapet = (a: number, b: number, h: number, w: number, over: number) => {
      const lo = Math.min(road(a), road(b)) - 0.1,
        ua = Math.min(u(a), u(b)),
        ub = Math.max(u(a), u(b))
      f.block(m, ua, lo, ub, road((a + b) / 2) + h, -w, over, ashlar)
      f.block(m, ua - 0.04, road((a + b) / 2) + h, ub + 0.04, road((a + b) / 2) + h + 0.15, -w - 0.07, over + 0.07, cap)
      const h1 = road((a + b) / 2) + h
      m.face([f.at(ub, lo, -w), f.at(ua, lo, -w), f.at(ua, h1, -w), f.at(ub, h1, -w)], ashlar)
      m.face(
        [
          f.at(ub + 0.04, h1, -w - 0.07),
          f.at(ua - 0.04, h1, -w - 0.07),
          f.at(ua - 0.04, h1 + 0.15, -w - 0.07),
          f.at(ub + 0.04, h1 + 0.15, -w - 0.07),
        ],
        cap,
      )
      const corner = (v: number, d: number): V2 => {
        const c = f.at(v, 0, d)
        return [c[0], c[1]]
      }
      prism(out.hit, [corner(ua, -w), corner(ua, over), corner(ub, over), corner(ub, -w)], lo - Z, h1 + 0.15 - Z)
    }
    if (fine) {
      for (let i = 0; i < 4; i++) parapet(S0 + 0.7 + ((S1 - S0 - 1.4) * i) / 4, S0 + 0.7 + ((S1 - S0 - 1.4) * (i + 1)) / 4, 0.95, 0.4, 0)
      parapet(S0, S0 + 0.7, 1.02, 0.52, 0.08)
      parapet(S1 - 0.7, S1, 1.02, 0.52, 0.08)
    } else parapet(S0, S1, 0.95, 0.4, 0)
    if (fine) f.block(m, Math.min(u(S0), u(S1)), 55.2, Math.max(u(S0), u(S1)), 55.36, 0, 0.09, cap)
  }
  for (let k = 0; k < N; k++) {
    const a = arc(k),
      b = arc(k + 1),
      q = [at(a[0], SOUTH, a[1]), at(a[0], NORTH, a[1]), at(b[0], NORTH, b[1]), at(b[0], SOUTH, b[1])]
    m.face(q, ashlar)
    out.hit.face(q, 'plain')
  }
  return out
}
