// Parking deck between Georgskommende and Am Stadtgraben: one open deck on columns, with two ramps along its south-east side.
//
// Outline: survey. Deck at 59.0 m, its ramps down to 56.0 m and 56.2 m: surface model. Posts every 2.5 m, bays, joints, lamps,
// arrows and the hatched stair landing: aerial picture. Height of posts and edge beam: KartaView, January 2025, against the 3 m
// under the deck. ASSUMED: columns inside, every second post apart; they show only as dark shapes in the photos.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube } from '../../../../../kit/shapes.ts'
import { playground } from './spielplatz.ts'

const OX = 135,
  OY = 185,
  DECK = 59,
  LOW = 55.4
const CONCRETE: Paint = { mat: 'concrete', tint: '#9a968a' },
  POST: Paint = { mat: 'concrete', tint: '#bfbcb1' },
  FLOOR: Paint = { mat: 'concrete', tint: '#8d897c' },
  UNDER: Paint = { mat: 'concrete', tint: '#77746b' },
  STEEL: Paint = { mat: 'metal', tint: '#8f9596' },
  WHITE: Paint = { mat: 'paint', tint: '#e8e6de' },
  JOINT: Paint = { mat: 'metal', tint: '#77756d' },
  SHEET: Paint = { mat: 'metal', tint: '#c9cbc6' }
const V = (x: number, y: number): V2 => [x - OX, y - OY]
/** Along the south-east side: a metres from the south corner, p metres into the deck. */
const T: V2 = [0.8093, 0.5874],
  N: V2 = [-0.5874, 0.8093],
  S = V(134.32, 147.68),
  R = (a: number, p: number): V2 => [S[0] + T[0] * a + N[0] * p, S[1] + T[1] * a + N[1] * p]
/** From the west corner: e metres south-east along the street side, d metres into the deck. */
const W0 = V(97.3, 198.61),
  Q = (e: number, d: number): V2 => [W0[0] + 0.588 * e + 0.809 * d, W0[1] - 0.809 * e + 0.588 * d]
const OUTER = { a0: 11.5, a1: 36.1, p0: 0, p1: 3.55, z0: DECK, z1: 56 },
  INNER = { a0: 12, a1: 36.5, p0: 4, p1: 7.8, z0: 56.15, z1: DECK }
const RING: V2[] = [
    S,
    R(OUTER.a0, 0),
    R(OUTER.a0, OUTER.p1),
    R(OUTER.a1, OUTER.p1),
    V(172.26, 179.36),
    V(143.09, 219.51),
    V(129.96, 209.97),
    V(127.01, 214.01),
    V(113.7, 204.33),
    V(110.76, 208.38),
    V(97.3, 198.61),
  ],
  WELL: V2[] = [R(INNER.a0, INNER.p0), R(INNER.a1, INNER.p0), R(INNER.a1, INNER.p1), R(INNER.a0, INNER.p1)]
const up = (p: V2, z: number): V3 => [p[0], p[1], z],
  len = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1]),
  mix = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
  face = (a: V2, b: V2): Face => {
    const l = len(a, b)
    return new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
  }

export default landmark({
  title: 'Parking deck, Georgskommende',
  sources: [
    'Geobasis NRW: building outline, surface model and aerial picture (dl-de/zero-2-0)',
    'KartaView, sequence 10428697 (5 January 2025)',
  ],
  at: [OX, OY],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    const lid = (z: number, p: Paint, over: boolean) => {
      const ring = RING.map(q => up(q, z)),
        hole = WELL.map(q => up(q, z))
      m.face(over ? ring : ring.reverse(), p, fine ? [hole] : [])
    }
    lid(DECK, FLOOR, true)
    if (fine) lid(DECK - 0.32, UNDER, false)
    out.hit.face(
      RING.map(q => up(q, DECK)),
      undefined,
      [WELL.map(q => up(q, DECK))],
    )
    // edge beam all round, and round the well
    for (const [ring, inside] of [
      [RING, false],
      [[...WELL].reverse(), true],
    ] as const)
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length],
          l = len(a, b),
          f = face(a, b)
        if (inside && !fine) return
        f.block(m, 0, DECK - 0.78, l, DECK + 0.12, -0.25, 0.02, CONCRETE)
      })

    // ——— Ramps with their side walls
    for (const g of [OUTER, INNER]) {
      const A = R(g.a0, g.p0),
        B = R(g.a1, g.p0),
        C = R(g.a1, g.p1),
        D = R(g.a0, g.p1)
      const ring = [up(A, g.z0), up(B, g.z1), up(C, g.z1), up(D, g.z0)]
      m.face(ring, FLOOR)
      out.hit.face(ring)
      if (fine) {
        // grooves for grip, seen as darker bands
        const n = 12
        for (let i = 1; i < n; i++) {
          const t = i / n,
            [p, q] = [mix(A, B, t), mix(D, C, t)],
            [p1, q1] = [mix(A, B, t + 0.012), mix(D, C, t + 0.012)],
            z = g.z0 + (g.z1 - g.z0) * t + 0.012,
            z1 = g.z0 + (g.z1 - g.z0) * (t + 0.012) + 0.012
          m.face([up(p, z), up(p1, z1), up(q1, z1), up(q, z)], JOINT)
        }
      }
    }
    /** Upright slab from a to b; its top may fall from z1 to z2. */
    const wall = (a: V2, b: V2, z0: number, z1: number, w = 0.22, z2 = z1) => {
      const l = len(a, b),
        f = face(a, b),
        h = w / 2,
        right = [f.at(0, z0, h), f.at(l, z0, h), f.at(l, z2, h), f.at(0, z1, h)],
        left = [f.at(l, z0, -h), f.at(0, z0, -h), f.at(0, z1, -h), f.at(l, z2, -h)]
      m.paint(CONCRETE)
      for (const r of [right, left]) {
        m.face(r)
        out.hit.face(r)
      }
      m.face([f.at(0, z1, h), f.at(l, z2, h), f.at(l, z2, -h), f.at(0, z1, -h)])
      m.face([f.at(0, z0, -h), f.at(0, z0, h), f.at(0, z1, h), f.at(0, z1, -h)])
      m.face([f.at(l, z0, h), f.at(l, z0, -h), f.at(l, z2, -h), f.at(l, z2, h)])
    }
    // the shadow of the outer wall is as wide at the foot of the ramp as at its head: the wall falls with the ramp
    wall(R(OUTER.a0, 0.1), R(OUTER.a1, 0.1), LOW, 60.05, 0.22, 57.05)
    wall(R(OUTER.a0, 3.78), R(INNER.a1, 3.78), LOW, 60.05, 0.4)
    wall(R(INNER.a0 - 0.1, INNER.p1 + 0.1), R(INNER.a1, INNER.p1 + 0.1), DECK - 0.7, 60.05)
    wall(R(INNER.a0 - 0.1, INNER.p1 + 0.1), R(INNER.a0 - 0.1, INNER.p0), DECK - 0.7, 60.05)

    // ——— Posts on the street and the car park side, a rail behind them
    /** Three steel tubes; `own` puts them on uprights of their own, where there are no concrete posts. */
    const rail = (a: V2, b: V2, own = true) => {
      const l = len(a, b),
        f = face(a, b)
      if (fine) for (const z of [59.4, 59.72, 60.04]) tube(m, [f.at(0, z, -0.18), f.at(l, z, -0.18)], 0.026, 4, STEEL)
      if (fine && own)
        for (let i = 0, n = Math.max(1, Math.round(l / 2)); i <= n; i++)
          tube(
            m,
            [
              f.at(Math.max(0.04, Math.min(l - 0.04, (l * i) / n)), 58.9, -0.18),
              f.at(Math.max(0.04, Math.min(l - 0.04, (l * i) / n)), 60.08, -0.18),
            ],
            0.03,
            5,
            STEEL,
          )
      f.panel(out.hit, 0, DECK, l, 60.05, -0.1)
      out.hit.face([f.at(l, DECK, -0.2), f.at(0, DECK, -0.2), f.at(0, 60.05, -0.2), f.at(l, 60.05, -0.2)])
    }
    /** Posts from a to b with a rail; between `gap` metres along the edge a stair meets the deck. */
    const posts = (a: V2, b: V2, n: number, gap?: V2) => {
      const f = face(a, b),
        l = len(a, b),
        turn = Math.atan2(b[1] - a[1], b[0] - a[0])
      for (let i = 0; i <= n; i++) {
        const u = Math.max(0.2, Math.min(l - 0.2, (l * i) / n)),
          p = f.at(u, LOW, 0.2)
        if (gap && u > gap[0] - 0.1 && u < gap[1] + 0.1) continue
        box(m, p, 0.38, 0.44, 60.55 - LOW, turn, POST)
        box(out.hit, p, 0.38, 0.44, 60.55 - LOW, turn)
      }
      const flat = (u: number): V2 => {
        const q = f.at(u, 0, 0)
        return [q[0], q[1]]
      }
      if (gap) {
        rail(a, flat(gap[0]), false)
        rail(flat(gap[1]), b, false)
        for (const u of gap) tube(m, [f.at(u, 58.9, -0.18), f.at(u, 60.08, -0.18)], 0.03, 5, STEEL)
      } else rail(a, b, false)
    }
    posts(V(97.3, 198.61), S, fine ? 25 : 12)
    posts(V(172.26, 179.36), V(143.09, 219.51), fine ? 20 : 10, [8.75, 14.4])
    rail(S, R(OUTER.a0, 0))
    rail(R(OUTER.a1, OUTER.p1), V(172.26, 179.36))
    rail(V(143.09, 219.51), V(135.1, 213.7))
    rail(V(127.01, 214.01), V(113.7, 204.33))
    rail(V(113.7, 204.33), V(110.76, 208.38))
    rail(V(110.76, 208.38), V(97.3, 198.61))
    playground(out, [OX, OY], fine)
    if (!fine) return out

    // columns below
    for (const d of [0.9, 16.4, 32.9, 47.6])
      for (let e = 3.7; e < 60; e += 5.04) {
        const q = Q(e, d),
          p = 62.9 - e
        if ((d > 33 && e < 11) || (d > 16 && e < 6) || (p < 8.6 && d > 11 && d < 38)) continue
        box(m, up(q, LOW), 0.36, 0.36, DECK - 0.3 - LOW, -0.94, UNDER)
        box(out.hit, up(q, LOW), 0.36, 0.36, DECK - 0.3 - LOW, -0.94)
      }

    // main beams under the slab, over the columns
    for (const [d, e0, e1] of [
      [16.4, 5.4, 53],
      [32.9, 5.4, 53],
      [47.6, 10.4, 60],
    ]) {
      const [a, b] = [Q(e0, d - 0.2), Q(e1, d - 0.2)],
        f = face(a, b)
      f.block(m, 0, DECK - 0.75, len(a, b), DECK - 0.3, -0.4, 0, UNDER)
      const [c, g] = [Q(e1, d + 0.2), Q(e0, d + 0.2)]
      face(c, g).panel(m, 0, DECK - 0.75, len(c, g), DECK - 0.3, 0, UNDER)
    }

    // ——— Lines: bays 2.5 m wide in six rows, a T at the end of each line
    const z = DECK + 0.012,
      stripe = (a: V2, b: V2, w: number, p: Paint = WHITE) => {
        const l = len(a, b),
          n: V2 = [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)]
        m.face(
          [
            up([a[0] - n[0], a[1] - n[1]], z),
            up([b[0] - n[0], b[1] - n[1]], z),
            up([b[0] + n[0], b[1] + n[1]], z),
            up([a[0] + n[0], a[1] + n[1]], z),
          ],
          p,
        )
      },
      free = (e: number, d: number) => {
        const p = 62.9 - e
        return !(p < 9.6 && d > 9.5 && d < 39) && !(d > 31.5 && e < 10.4) && !(d > 15.8 && e < 5.4)
      }
    for (const [d0, d1, tee] of [
      [0.6, 4.9, 1],
      [11.2, 15.8, -1],
      [16.3, 20.9, 1],
      [27.6, 32.2, -1],
      [32.7, 37.3, 1],
      [44.2, 48.6, -1],
    ])
      for (let e = 1.3; e < 62; e += 2.52) {
        if (!free(e, d0) || !free(e, d1)) continue
        stripe(Q(e, d0), Q(e, d1), 0.11)
        const d = tee > 0 ? d1 : d0
        stripe(Q(e - 0.32, d), Q(e + 0.32, d), 0.11)
      }
    // arrows in the aisles
    for (const [e, d, k] of [
      [14, 8, 1],
      [44, 8, 1],
      [20, 24.2, -1],
      [42, 24.2, -1],
      [18, 40.8, 1],
      [46, 41, 1],
    ]) {
      stripe(Q(e - 1.6 * k, d), Q(e + 0.5 * k, d), 0.16)
      const [a, b, c] = [Q(e + 0.45 * k, d - 0.42), Q(e + 0.45 * k, d + 0.42), Q(e + 1.7 * k, d)]
      m.face(
        (k > 0 ? [a, c, b] : [a, b, c]).map(q => up(q, z)),
        WHITE,
      )
    }
    // hatching in front of the east stairs
    for (let i = 0; i < 7; i++) stripe(V(159.7 + i * 0.75, 187.3 + i * 0.52), V(161.1 + i * 0.75, 188.3 + i * 0.52 + 0.9), 0.24)
    // joints across the deck
    stripe(V(113.7, 204.33), V(143.4, 163.6), 0.16, JOINT)
    stripe(V(129.96, 209.97), V(156.2, 174), 0.16, JOINT)

    // ——— Lamps with two heads
    for (const [x, y] of [
      [121, 194],
      [131.3, 180],
      [134.3, 203.8],
      [144.6, 190],
      [142.9, 164.5],
      [156.4, 174.5],
    ]) {
      const [a, b] = V(x, y)
      tube(
        m,
        [
          [a, b, DECK],
          [a, b, 64.6],
        ],
        i => (i ? 0.045 : 0.075),
        7,
        STEEL,
      )
      tube(
        m,
        [
          [a - 0.47, b - 0.34, 64.62],
          [a, b, 64.55],
          [a + 0.47, b + 0.34, 64.62],
        ],
        0.028,
        5,
        STEEL,
      )
      for (const k of [-1, 1]) box(m, [a + 0.66 * k, b + 0.48 * k, 64.58], 0.62, 0.26, 0.1, 0.63, { mat: 'metal', tint: '#5d6263' }, true)
      box(out.hit, [a, b, DECK], 0.2, 0.2, 2.2)
    }

    // ——— Two stairs under corrugated roofs, outside the deck
    const stairs = (corner: V2[], land: number, low: number) => {
      // corner[0]→corner[1] runs along the deck, corner[1]→corner[2] away from it
      const [a, b, , d] = corner,
        L = len(a, b),
        D = len(a, d),
        f = face(a, b), // looks away from the deck
        P = (u: number, v: number, z: number) => f.at(u, z, v)
      const roof = 61.55
      for (const [u, v] of [
        [0.15, 0.15],
        [L - 0.15, 0.15],
        [L - 0.15, D - 0.15],
        [0.15, D - 0.15],
      ])
        tube(m, [P(u, v, LOW), P(u, v, roof)], 0.055, 6, STEEL)
      const n = 14
      for (let i = 0; i < n; i++) {
        const u0 = (L * i) / n,
          u1 = (L * (i + 1)) / n,
          h = (k: number) => roof + 0.12 + (k % 2 ? 0.07 : 0)
        m.face([P(u0, D + 0.2, h(i)), P(u1, D + 0.2, h(i + 1)), P(u1, -0.2, h(i + 1) + 0.1), P(u0, -0.2, h(i) + 0.1)], SHEET)
        m.face(
          [P(u0, D + 0.2, h(i) - 0.03), P(u1, D + 0.2, h(i + 1) - 0.03), P(u1, -0.2, h(i + 1) + 0.07), P(u0, -0.2, h(i) + 0.07)].reverse(),
          STEEL,
        )
      }
      // landing level with the deck, then one flight down along the outer side
      const steps = 20,
        run = L - 1.35,
        u0 = land > 0 ? L - 1.35 : 1.35
      const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
        const [s, e] = [Math.min(x0, x1), Math.max(x0, x1)]
        prism(
          m,
          [P(s, y1, 0), P(e, y1, 0), P(e, y0, 0), P(s, y0, 0)].map(q => [q[0], q[1]] as V2),
          z0,
          z1,
          CONCRETE,
        )
      }
      slab(land > 0 ? u0 : 0, land > 0 ? L : u0, 0, D, DECK - 0.2, DECK)
      out.hit.face(
        [
          P(land > 0 ? u0 : 0, 0, DECK),
          P(land > 0 ? L : u0, 0, DECK),
          P(land > 0 ? L : u0, D, DECK),
          P(land > 0 ? u0 : 0, D, DECK),
        ].reverse(),
      )
      for (let i = 0; i < steps; i++) {
        const u = u0 - (land * (run * i)) / steps,
          z1 = DECK - ((DECK - low) * (i + 1)) / steps
        slab(u, u - (land * run) / steps, D - 1.6, D - 0.15, z1 - 0.2, z1)
      }
      const [p, q] = [u0, u0 - land * run]
      // what you walk on goes on into the ground, or a gap at the foot would let you walk below the flight
      const foot = q - land * 0.7,
        under = low - (0.7 * (DECK - low)) / run,
        flight = [P(p, D - 1.6, DECK), P(foot, D - 1.6, under), P(foot, D - 0.1, under), P(p, D - 0.1, DECK)]
      out.hit.face(flight)
      out.hit.face([...flight].reverse())
      // the slab that carries the steps, and rails on posts along the flight and round the landing
      const [v0, v1] = [D - 1.56, D - 0.19],
        soffit = (u: number, z: number, d: number) => [P(u, v0, z - d), P(u, v1, z - d)] as const,
        [a0, a1] = soffit(p, DECK, 0.12),
        [b0, b1] = soffit(p, DECK, 0.42),
        [c0, c1] = soffit(q, low, 0.42),
        [d0, d1] = soffit(q, low, 0.12)
      for (const ring of [
        [b0, c0, c1, b1],
        [a0, d0, c0, b0],
        [a1, b1, c1, d1],
      ]) {
        m.face(ring, CONCRETE)
        m.face([...ring].reverse(), CONCRETE)
      }
      const outer = land > 0 ? L - 0.08 : 0.08,
        post = (u: number, v: number, z: number) => tube(m, [P(u, v, z), P(u, v, z + 1)], 0.022, 5, STEEL)
      for (const v of [D - 1.65, D - 0.1]) {
        for (const h of [0.55, 1]) tube(m, [P(p, v, DECK + h), P(q, v, low + h)], 0.022, 5, STEEL)
        for (let i = 0; i <= 3; i++) post(p + ((q - p) * i) / 3, v, DECK + ((low - DECK) * i) / 3 - 0.1)
      }
      for (const h of [0.55, 1]) {
        tube(m, [P(outer, 0.1, DECK + h), P(outer, D - 0.1, DECK + h), P(p, D - 0.1, DECK + h)], 0.022, 5, STEEL)
        tube(m, [P(p, 0.1, DECK + h), P(p, D - 1.65, DECK + h)], 0.022, 5, STEEL)
      }
      for (const [u, v] of [
        [outer, 0.1],
        [outer, D / 2],
        [outer, D - 0.1],
        [p, 0.1],
        [p, D - 1.65],
      ])
        post(u, v, DECK)
      for (const [e, g] of [
        [P(outer, 0, 0), P(outer, D, 0)],
        [P(outer, D, 0), P(p, D, 0)],
        [P(p, 0.1, 0), P(p, D - 1.65, 0)],
      ]) {
        const w = [
          [e[0], e[1], DECK],
          [g[0], g[1], DECK],
          [g[0], g[1], DECK + 1],
          [e[0], e[1], DECK + 1],
        ] as V3[]
        out.hit.face(w)
        out.hit.face([...w].reverse())
      }
    }
    stairs([V(134.48, 213.26), V(129.96, 209.97), V(127.85, 212.87), V(132.38, 216.16)], 1, 55.62)
    stairs([V(167.13, 186.41), V(163.77, 191.04), V(166.67, 193.15), V(169.96, 188.46)], 1, 55.72)
    return out
  },
})
