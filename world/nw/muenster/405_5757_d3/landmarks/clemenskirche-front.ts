// The show side of the church: a swelling middle with door and oval window between bundles of pilasters, hollow bays with saints
// in niches on either side, and a broken, bowed pediment with the arms of the prince-bishop who paid for it.
import { IRON } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, mitres, prism, tube } from '../../../../../kit/shapes.ts'
import { attic, ATTIC, lean, Z } from './clemenskirche-body.ts'
import {
  arched,
  BASE,
  bow,
  type Bow,
  COPPER,
  cornice,
  drape,
  field,
  FRONT,
  line,
  oval,
  PALE,
  skin,
  slab,
  soldiers,
  SOOT,
  spot,
  sunk,
} from './clemenskirche-bow.ts'
import { arms, capital, eye, HEAD, niche, portal } from './clemenskirche-carved.ts'

const D = Math.PI / 180,
  R = 4.5,
  /** Middle of the circle the swelling front belongs to. */ C: V2 = [0, -7.85],
  EDGE: V2 = [R * Math.sin(47 * D), C[1] - R * Math.cos(47 * D)],
  MID = bow([-EDGE[0], EDGE[1]], EDGE, R * (1 - Math.cos(47 * D))),
  /** Place on the swelling front, `deg` to the right of its middle. */ U = (deg: number) => MID.L / 2 + R * deg * D
const RETURN = bow(EDGE, [3.75, -10.05]),
  NICHE = bow([3.75, -10.05], [5.66, -8.66], -0.24),
  BEHIND = bow([5.66, -8.66], spot(60, -4.2, 10.1)),
  /** Narrow pilaster set back beside the bundle, and the great one at the outer end. */ STRIP = bow([3.3, -11.0], [3.86, -10.46]),
  GREAT = bow([5.72, -9.06], [6.63, -8.81])

/** Every shaft has a slightly different stone. */
const SHAFT = ['#cabfaa', '#c2b7a2', '#cdc3b0', '#c6bba5', '#bfb49e']
/** Pilaster on a wall from u0 to u1, standing d1 out of it, from the pavement to the entablature. */
function order(out: Part, b: Bow, u0: number, u1: number, d0: number, d1: number, cap: Part, fine: boolean) {
  const m = out.m,
    [a, c] = [Math.min(u0, u1), Math.max(u0, u1)],
    S = fine ? 5 : 40,
    tier = (z0: number, z1: number, e: number, p?: Paint) => slab(m, b, a - e, z0, c + e, z1, d0, d1 + e, p, S)
  tier(-1, 1.36, 0.09, BASE)
  if (fine) {
    // plinth, two rolls and the start of the shaft, with dark grooves between them
    tier(1.36, 1.5, 0.1, PALE)
    tier(1.5, 1.525, 0.045, SOOT)
    tier(1.525, 1.63, 0.08, PALE)
    tier(1.63, 1.65, 0.03, SOOT)
    tier(1.65, 1.73, 0.05, PALE)
    tier(1.73, 1.78, 0.02)
    // turned on its side the plaster of the kit shows level joints, as between the long stones of the shaft
    tier(1.78, 8.15, 0, { mat: 'stone', tint: SHAFT[Math.round(c * 3) % SHAFT.length], turn: true })
  } else tier(1.36, 8.15, 0, PALE)
  const mid = (a + c) / 2,
    f = b.face(mid, d1)
  out.on(f, cap, 0, 8.15)
}

/** Height of the top edge of the pediment over x: two arms fall from behind the arms of the founder, and where the wide pilasters
 *  step forward the bow starts again higher up and runs down to the corner. Measured in photograph 9812. */
const INNER = (x: number) => 12.93 - 0.53 * x - 0.045 * x * x,
  OUTER = (x: number) => 5.29 + Math.sqrt(Math.max(0, 6.9 ** 2 - x * x))
/** Entablature of the front: how far strip and wide pilasters carry it forward, and its deep cornice. */
const STEP: V2 = [0.22, 0.62],
  LIP = 0.48,
  DEEP: V2[] = [
    [-0.2, Z.wall],
    [0.03, Z.wall],
    [0.03, Z.wall + 0.09],
    [0.08, Z.wall + 0.11],
    [0.1, Z.wall + 0.2],
    [0.16, Z.wall + 0.28],
    [0.36, Z.wall + 0.31],
    [0.37, Z.wall + 0.49],
    [0.41, Z.wall + 0.53],
    [LIP, Z.ledge],
    [-0.02, Z.ledge + 0.03],
  ]

export function facade(out: Part, fine: boolean) {
  const m = out.m,
    S = fine ? 4 : 24
  // ---- brick behind everything
  const u = MID.L / 2,
    door = arched(u, -1, 1.86, 5.2, 0),
    round = oval(u, 7.62, 1.9, 2.18, 36),
    panel = field(MID, u, 0.5, 3.12, 8.95)
  skin(m, MID, { v0: -1, v1: Z.wall + 0.1, holes: fine ? [panel] : [], step: S }, FRONT)
  if (fine) {
    sunk(m, MID, panel, 0.07, FRONT, [{ ...door, lo: () => 0.5 }, round])
    soldiers(m, MID, panel.u0 - 0.12, panel.u1 + 0.12, 9.45, 0, FRONT)
  }
  for (const s of [1, -1]) {
    const side = (b: Bow) => (s > 0 ? b : b.mirror()),
      N = side(NICHE),
      half = N.L / 2,
      open = arched(half, 3.76, 1.0, 2.68, 0.5),
      rect = field(N, half, 1.84, 1.5, 6.05)
    for (const b of [side(RETURN), side(BEHIND)]) {
      skin(m, b, { v0: 1.3, v1: Z.wall + 0.1 }, FRONT)
      skin(m, b, { v0: -1, v1: 1.3, d: 0.02 }, BASE)
    }
    skin(m, N, { v0: 1.36, v1: Z.wall + 0.1, holes: fine ? [rect] : [], step: S }, FRONT)
    slab(m, N, -0.12, -1, N.L + 0.08, 1.36, -0.2, 0.06, BASE, S)
    if (fine) {
      sunk(m, N, rect, 0.06, FRONT, [open])
      soldiers(m, N, rect.u0 - 0.1, rect.u1 + 0.1, 7.89, 0, FRONT)
      soldiers(m, N, 0.1, N.L - 0.1, 8.68, 0, FRONT)
      const f = N.face(half, -0.03)
      f.block(m, -0.46, 7.18, 0.46, 7.5, -0.05, 0.05, PALE)
      // the plate under the bracket has a hollow upper edge
      const plate: V2[] = [
        [-0.46, 2.06],
        [0.46, 2.06],
        [0.46, 3.02],
        ...[0.3, 0.15, 0, -0.15, -0.3].map((x): V2 => [x, 2.86 + x * x * 0.9]),
        [-0.46, 3.02],
      ]
      m.face(
        plate.map(q => f.at(q[0], q[1], 0.05)),
        { mat: 'stone', tint: '#c8bda7', turn: true },
      )
      plate.forEach((q, i) => {
        const r = plate[(i + 1) % plate.length]
        m.face([f.at(q[0], q[1], 0.05), f.at(q[0], q[1], -0.05), f.at(r[0], r[1], -0.05), f.at(r[0], r[1], 0.05)])
      })
    }
    out.on(N.face(half, -0.03), niche(s, fine), 0, 3.76)
  }
  if (fine) {
    // a bow of upright bricks hangs below the window like a cloth
    const v = (q: number) => 6.12 + 0.42 * ((q - u) / 1.2) ** 2,
      qs = MID.cuts(u - 1.2, u + 1.2, 3),
      W: Paint = { mat: 'brick', tint: '#66402f', turn: true }
    for (let i = 0; i + 1 < qs.length; i++) {
      const [a, b] = [qs[i], qs[i + 1]]
      m.face([MID.p(a, v(a), -0.01), MID.p(b, v(b), -0.01), MID.p(b, v(b) + 0.15, -0.01), MID.p(a, v(a) + 0.15, -0.01)], W)
      m.face([MID.p(a, v(a), -0.08), MID.p(b, v(b), -0.08), MID.p(b, v(b), -0.01), MID.p(a, v(a), -0.01)])
    }
  }
  // stone foot behind the pilasters and in the corners beside the door
  for (const s of [1, -1]) {
    const [a, b, c, e] = [U(s * 38), U(s * 47), U(s * 14.6), U(s * 22)]
    slab(m, MID, Math.min(a, b), -1, Math.max(a, b), 1.36, -0.2, 0.2, BASE, S)
    slab(m, MID, Math.min(c, e), -1, Math.max(c, e), 0.92, -0.2, 0.05, BASE, S)
  }
  // the door stands on the flat, the wall bends away behind it
  out.put(portal(fine), [0, C[1] - R + 0.02, 0])
  out.put(eye(fine), [0, C[1] - R + 0.05, 7.62])

  // ---- pilasters: half ones beside the door, the wide ones, the narrow ones set back, the great ones at the ends
  const wide = capital(0.9, fine),
    slim = capital(0.62, fine),
    tiny = capital(0.44, fine)
  for (const s of [1, -1]) {
    order(out, MID, U(s * 21.6), U(s * 27.4), -0.2, 0.14, tiny, fine)
    order(out, MID, U(s * 27), U(s * 38.4), -0.2, 0.54, wide, fine)
    const strip = s > 0 ? STRIP : STRIP.mirror(),
      great = s > 0 ? GREAT : GREAT.mirror()
    order(out, strip, 0.05, strip.L - 0.02, -0.55, 0, slim, fine)
    order(out, great, 0.03, great.L - 0.03, -0.3, 0, wide, fine)
  }

  // ---- entablature: it follows every step of the wall below
  const arc = (a0: number, a1: number, d: number) => MID.cuts(U(a0), U(a1), fine ? 3 : 20).map(q => MID.at(q, d)),
    right: V2[] = [
      ...arc(21.4, 27, STEP[0]),
      ...arc(27, 46.5, STEP[1]),
      ...line([bow([3.72, -10.36], [5.52, -8.98], -0.34)], fine ? 4 : 20),
      GREAT.at(-0.06, 0.09),
      GREAT.at(GREAT.L + 0.06, 0.09),
      GREAT.at(GREAT.L + 0.06, -0.24),
    ],
    left = [...right].reverse().map((q): V2 => [-q[0], q[1]]),
    middle = arc(-21.4, 21.4, 0.08),
    all = [...left, ...middle, ...right],
    frieze: V2[] = fine
      ? [
          [-0.45, HEAD],
          [0, HEAD],
          [0, HEAD + 0.13],
          [0.035, HEAD + 0.135],
          [0.035, HEAD + 0.29],
          [0.07, HEAD + 0.31],
          [0.13, HEAD + 0.36],
          [0.14, HEAD + 0.43],
          [0, HEAD + 0.46],
          [0, Z.wall],
        ]
      : [
          [-0.45, HEAD],
          [0, HEAD],
          [0, Z.wall],
        ]
  for (const q of [left, right]) cornice(m, q, frieze, 0, PALE)
  cornice(m, all, fine ? DEEP : [DEEP[1], [0.36, Z.wall + 0.31], DEEP[9], DEEP[10]], 0, PALE)
  const upper = ATTIC.flatMap(a => line([a.bow], fine ? 5 : 22)),
    cover = (q: V2[], z: (x: number) => number, d: number, back: (x: number) => number) => {
      const o = mitres(q, false),
        low = q.map((a, i): V3 => [a[0] + o[i][0] * d, a[1] + o[i][1] * d, z(a[0])])
      lean(
        out,
        low,
        low.map((a): V3 => {
          const w = attic([a[0], a[1]], upper)
          return [w[0], w[1], back(a[0])]
        }),
      )
    }
  for (const q of [left, right])
    cover(
      q,
      () => Z.ledge + 0.02,
      LIP + 0.02,
      () => Z.foot,
    )

  // ---- pediment. Its layers die away one after the other on the ledge, that gives the pointed ends
  const strip = arc(21.4, 27, STEP[0]),
    bold = arc(27, 46.5, STEP[1]),
    half: { at: V2; crest: (x: number) => number }[] = [
      ...strip.map(at => ({ at, crest: INNER })),
      ...bold.map(at => ({ at, crest: OUTER })),
      { at: [3.72, -10.36], crest: () => Z.ledge },
    ],
    path = [
      ...[...half].reverse().map(q => ({ at: [-q.at[0], q.at[1]] as V2, crest: q.crest })),
      ...middle.slice(1, -1).map(at => ({ at, crest: INNER })),
      ...half,
    ],
    run = path.map(q => q.at),
    off = mitres(run, false),
    // the height belongs to the outer edge, which reaches further round a corner than the wall does
    top = path.map((q, i) => q.crest(Math.abs(run[i][0] + off[i][0] * LIP))),
    rake: V2[] = fine
      ? [
          [-0.1, -0.74],
          [0.03, -0.74],
          [0.03, -0.66],
          [0.08, -0.64],
          [0.1, -0.53],
          [0.16, -0.46],
          [0.17, -0.4],
          [0.34, -0.37],
          [0.35, -0.21],
          [0.38, -0.18],
          [0.4, -0.1],
          [LIP - 0.02, -0.03],
          [LIP - 0.02, 0.01],
          [0.3, 0.03],
        ]
      : [
          [-0.1, -0.74],
          [0.1, -0.6],
          [0.34, -0.37],
          [LIP - 0.02, 0],
          [0.3, 0.03],
        ],
    P = (i: number, [d, h]: V2): V3 => {
      const tilt = 1 + 0.22 * Math.min(1, Math.abs(run[i][0]) / 4) ** 2 // measured upright, a falling moulding is a little taller
      return [run[i][0] + off[i][0] * d, run[i][1] + off[i][1] * d, Math.max(Z.ledge - 0.01, top[i] + h * tilt)]
    }
  drape(
    m,
    run.map((_, i) => rake.map(q => P(i, q))),
    PALE,
    SOOT,
  )
  for (let i = 0; i + 1 < run.length; i++) {
    const [a, b] = [run[i], run[i + 1]],
      z0 = Z.ledge - 0.05,
      [za, zb] = [Math.max(z0, top[i] - 0.68), Math.max(z0, top[i + 1] - 0.68)]
    if (za > z0 || zb > z0)
      m.face(
        [
          [a[0], a[1], z0],
          [b[0], b[1], z0],
          [b[0], b[1], zb],
          [a[0], a[1], za],
        ],
        Math.max(Math.abs(a[0]), Math.abs(b[0])) < 1.75 ? FRONT : PALE,
      )
  }
  // copper on its back, up to the brick wall behind
  const o = run.map((q, i): V3 => [q[0] + off[i][0] * (LIP - 0.03), q[1] + off[i][1] * (LIP - 0.03), top[i] + 0.02])
  lean(
    out,
    o,
    o.map((a, i): V3 => {
      const w = attic([a[0], a[1]], upper)
      return [w[0], w[1], Math.max(Z.foot, top[i] + 0.16)]
    }),
  )
  if (fine) tube(m, o.slice(1, -1), 0.028, 5, COPPER)
  out.put(arms(fine), [0, C[1] - R - 0.56, 11.74])

  // walls of the front for walking into; the door is shut
  const solid: V2[] = [
    ...arc(0, 20, 0.08),
    ...arc(21.4, 27, 0.2),
    ...arc(27, 46.5, 0.6),
    [3.86, -10.46],
    ...line([NICHE], 40),
    GREAT.at(0),
    GREAT.at(GREAT.L),
    BEHIND.b,
  ]
  prism(
    out.hit,
    [
      ...solid
        .slice(1)
        .map((q): V2 => [-q[0], q[1]])
        .reverse(),
      ...solid,
    ],
    -1,
    13,
  )

  // ---- three round steps, and the hand rails with a curl at the end
  const steps: [number, number, number][] = [
    [24.5, 5.95, 0.16],
    [22.5, 5.6, 0.32],
    [19, 5.24, 0.48],
  ]
  for (const [i, [a, r, z]] of steps.entries()) {
    const n = fine ? 12 : 3,
      ring: V2[] = [
        ...Array.from({ length: n + 1 }, (_, j): V2 => {
          const t = (-a + (2 * a * j) / n) * D
          return [Math.sin(t) * r, C[1] - Math.cos(t) * r]
        }),
        [Math.sin(a * D) * 4.2, C[1] - Math.cos(a * D) * 4.2],
        [-Math.sin(a * D) * 4.2, C[1] - Math.cos(a * D) * 4.2],
      ],
      TREAD: Paint = { mat: 'stone', tint: '#7f766a' }
    for (const [mesh, paint] of [
      [m, TREAD],
      [out.hit, undefined],
    ] as const)
      for (let j = 0; j < ring.length; j++) {
        const [q, w] = [ring[j], ring[(j + 1) % ring.length]]
        mesh.face(
          [
            [q[0], q[1], z - (i ? 0.17 : 0.9)],
            [w[0], w[1], z - (i ? 0.17 : 0.9)],
            [w[0], w[1], z],
            [q[0], q[1], z],
          ],
          paint,
        )
      }
    for (const [mesh, paint] of [
      [m, TREAD],
      [out.hit, undefined],
    ] as const)
      mesh.face(
        ring.map((q): V3 => [q[0], q[1], z]),
        paint,
      )
  }
  box(m, [0, C[1] - 4.34, 0.4], 1.74, 0.5, 0.15, 0, { mat: 'stone', tint: '#7f766a' })
  if (fine)
    for (const s of [-1, 1]) {
      const P3 = (x: number, r: number, z: number): V3 => [s * x, C[1] - Math.sqrt(r * r - x * x), z],
        end = P3(2.42, 5.62, 0.98),
        curl = Array.from({ length: 9 }, (_, i): V3 => {
          const t = (i / 8) * 5.2,
            q = 0.1 * (1 - i / 13)
          return [end[0] + s * Math.sin(t) * q, end[1] - 0.02, end[2] - 0.1 + Math.cos(t) * q]
        })
      tube(m, [P3(1.55, 4.5, 1.48), P3(1.92, 5.08, 1.3), P3(2.3, 5.5, 1.04), ...curl], 0.018, 6, IRON)
      tube(m, [P3(2.3, 5.5, 1.04), P3(2.3, 5.5, 0.1)], 0.014, 5, IRON)
    }
}
