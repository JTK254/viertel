// The portal of Domplatz 9: a small door deep in a moulded niche, an oval window with a shield in scrollwork above it, two stepped
// pillars with carved panels and a hood that swings up in the middle. Everything measured in two photos at once (sideways places
// and depths within 2 cm), u from the axis, z above the zero of the house. The door is lettered nowhere and stays so; the alarm box
// and its lamp on the hood are left out.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { bud, cut, disc, F, flip, globe, LEAD, LOW, ribbon, ringOf, scroll, solidOf } from './domplatz-8-parts.ts'

const WALL: Paint = { mat: 'dressed', tint: '#baa57e' },
  FINE: Paint = { mat: 'plaster', tint: '#b8a37c' },
  ROUGH: Paint = { mat: 'stone', tint: '#a39a7a' },
  WOOD: Paint = { mat: 'wood', tint: '#3a1e17' }
/** The game's pavement lies 18 cm higher at this door than the real one. Everything up to the pillars' slabs moves up by 8 cm, and
 *  the blocks above them give it back, so that the hood meets the string course where it should. */
const up = (z: number) => (z <= 3.2 ? z + 0.08 : z < 3.98 ? 3.28 + ((z - 3.2) * 0.7) / 0.78 : z),
  P = (u: number, z: number): V2 => [u, up(z)],
  lift = (l: readonly V2[]) => l.map(q => P(...q)),
  round = (r: number, z: number, a: number, b: number, n: number): V2[] =>
    Array.from({ length: n + 1 }, (_, i): V2 => {
      const t = ((a + ((b - a) * i) / n) * Math.PI) / 180
      return [r * Math.cos(t), z + r * Math.sin(t)]
    })

/** Upright moulding: its ground plan [u, d] from left to right, drawn from v0 up to v1, here and on the other side of the axis. */
function reed(m: Mesh, plan: readonly V2[], v0: number, v1: number) {
  for (const l of [plan, flip(plan)])
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, b] = [l[i], l[i + 1]]
      m.face([F.at(a[0], v0, a[1]), F.at(b[0], v0, b[1]), F.at(b[0], v1, b[1]), F.at(a[0], v1, a[1])])
    }
}
/** Moulding between two lines that run side by side, `hi` on the left of `lo`: the profile gives its depth on the way across. */
function along(m: Mesh, lo: readonly V2[], hi: readonly V2[], profile: readonly V2[]) {
  const at = (i: number, k: number) => {
    const [t, d] = profile[k]
    return F.at(lo[i][0] + (hi[i][0] - lo[i][0]) * t, lo[i][1] + (hi[i][1] - lo[i][1]) * t, d)
  }
  for (let i = 0; i + 1 < lo.length; i++)
    for (let k = 0; k + 1 < profile.length; k++) m.face([at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)])
}
/** Flat body of a carving with its edges, on which the strokes lie; `half` is its right side from the top down to the bottom. */
function body(m: Mesh, half: readonly V2[], d0: number, d1: number, c = 0, hole?: V2[]) {
  const l = lift(half),
    ring = [...l.map((q): V2 => [-q[0], q[1]]), ...[...l].reverse()].map((q): V2 => [q[0] + c, q[1]])
  m.face(
    ring.map(q => F.at(...q, d1)),
    undefined,
    hole ? [hole.map(q => F.at(...q, d1))] : [],
  )
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]]
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.001) m.face([F.at(...a, d0), F.at(...b, d0), F.at(...b, d1), F.at(...a, d1)])
  }
}
/** A carved stroke that gets thinner, on both sides of the axis `c`. */
function stroke(m: Mesh, l: readonly V2[], w0: number, w1: number, d0: number, d1: number, c = 0) {
  const q = lift(l),
    on = (k: readonly V2[]) => k.map((p): V2 => [p[0] + c, p[1]])
  ribbon(m, F, on(q), t => w0 + (w1 - w0) * t, d0, d1, undefined, 1)
  ribbon(m, F, on(flip(q)), t => w1 + (w0 - w1) * t, d0, d1, undefined, 1)
}

const DOOR = 0.594,
  BACK = -0.2,
  FIELD = -0.083
/** Niche with the door and the oval window. */
function niche(out: Part) {
  const m = out.m,
    inner: V2[] = [[-0.931, LOW], P(-0.925, 3.19), ...lift(round(1.36, 2.26, 135, 45, 8)).slice(1, -1), P(0.925, 3.19), [0.931, LOW]], // prettier-ignore
    outer: V2[] = [[-1.089, LOW], P(-1.089, 3.24), ...lift(round(1.46, 2.26, 138, 42, 8)).slice(1, -1), P(1.089, 3.24), [1.089, LOW]], // prettier-ignore
    top = up(2.08),
    oval = (a: number, b: number, n = 16) => lift(round(1, 0, 0, 360, n).slice(0, n).map((q): V2 => [q[0] * a, 2.905 + q[1] * b])), // prettier-ignore
    glass = oval(0.575, 0.33)
  m.face([[-DOOR, LOW] as V2, [-DOOR, top] as V2, [DOOR, top] as V2, [DOOR, LOW] as V2, ...[...inner].reverse()].map(q => F.at(...q, BACK)), WALL, [glass.map(q => F.at(...q, BACK))]) // prettier-ignore
  along(m, inner, outer, [[0, BACK], [0.45, -0.17], [0.86, -0.095], [0.9, FIELD], [1, FIELD]]) // prettier-ignore
  m.face([...outer, [1.17, LOW] as V2, [1.17, 4.46] as V2, [-1.17, 4.46] as V2, [-1.17, LOW] as V2].map(q => F.at(...q, FIELD))) // prettier-ignore
  // oval: two rolls round it, and the band that ends in scrolls beside the keystone
  cut(m, F, glass, BACK, -0.38, FINE)
  out.panes.add(F, -0.6, up(2.55), 0.6, up(3.26), -0.37, { w: 1.2, h: 0.71, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#321a14', fw: 0.03, deep: 0.3, arch: 0, room: 'dark' }, 0.3) // prettier-ignore
  const roll = oval(0.615, 0.375, 14),
    band = lift(round(1, 0, 218, -38, 12).map((q): V2 => [q[0] * 0.7, 2.9 + q[1] * 0.45])) // prettier-ignore
  ribbon(m, F, [...roll, roll[0]], 0.07, BACK, -0.115, FINE)
  ribbon(m, F, band, 0.1, BACK, -0.145, FINE)
  ribbon(m, F, [...glass, glass[0]], 0.05, -0.38, -0.355, WOOD, 0)
  for (const s of [1, -1]) {
    disc(m, F, s * 0.672, up(2.45), 0.15, BACK, -0.12, FINE, 12)
    const l = scroll(0.672, up(2.45), 0.125, 1.2, -7, 8)
    ribbon(m, F, s > 0 ? l : flip(l), 0.045, -0.12, -0.075, undefined, 1)
  }
  // frame of the door with its ears, and the keystone
  ribbon(m, F, [[-0.625, LOW], [-0.625, top + 0.03], [0.625, top + 0.03], [0.625, LOW]], 0.062, BACK, -0.15) // prettier-ignore
  const ear: V2[] = [[0.77, LOW], P(0.77, 1.87), P(0.825, 1.87), P(0.825, 2.32)] // prettier-ignore
  ribbon(m, F, [...flip(ear).reverse(), ...[...ear].reverse()], 0.04, BACK, -0.145)
  F.block(m, -0.17, top, 0.17, up(2.4), BACK, -0.14)
  const key = [[-0.111, 2.06], [0.111, 2.06], [0.138, 2.41], [-0.138, 2.41]].map(q => P(q[0], q[1])) // prettier-ignore
  m.face(key.map(q => F.at(...q, -0.07)))
  key.forEach((a, i) => m.face([F.at(...a, BACK), F.at(...key[(i + 1) % 4], BACK), F.at(...key[(i + 1) % 4], -0.07), F.at(...a, -0.07)])) // prettier-ignore
  solidOf(m, F, -0.16, 0.16, [[-0.07, up(2.41)], [-0.04, up(2.43)], [-0.04, up(2.48)], [-0.12, up(2.53)]], undefined, BACK) // prettier-ignore
}
/** The door: wooden lining, one leaf with a raised panel, a dark metal strip at its foot. */
function door(out: Part) {
  const m = out.m,
    top = up(2.08),
    hole: V2[] = [[-DOOR, LOW], [DOOR, LOW], [DOOR, top], [-DOOR, top]] // prettier-ignore
  cut(m, F, hole, BACK, -0.36, WALL)
  ribbon(m, F, [[-0.53, LOW], [-0.53, top - 0.05], [0.53, top - 0.05], [0.53, LOW]], 0.13, -0.47, -0.36, WOOD) // prettier-ignore
  F.panel(m, -0.48, LOW, 0.48, top - 0.1, -0.47, WOOD)
  const panel: V2[] = [[-0.21, 0.47], [-0.21, 0.4], [-0.25, 0.4], [-0.25, 0.32], [0.25, 0.32], [0.25, 0.4], [0.21, 0.4], [0.21, 0.47], [0.21, 1.76], [0.25, 1.76], [0.25, 1.84], [-0.25, 1.84], [-0.25, 1.76], [-0.21, 1.76], [-0.21, 0.47]] // prettier-ignore
  ribbon(m, F, lift(panel), 0.045, -0.47, -0.435, WOOD)
  F.block(m, -0.17, up(0.47), 0.17, up(1.76), -0.47, -0.455, WOOD)
  F.panel(m, -0.46, LOW, 0.46, 0.27, -0.462, { mat: 'metal', tint: '#2b2c2a' })
  F.block(m, 0.33, up(1.02), 0.37, up(1.14), -0.47, -0.41, { mat: 'metal', tint: '#3a3a38' })
}
/** Pillars with their slabs, carved panels and lamps, right of the axis and mirrored. */
function pillars(out: Part) {
  const m = out.m,
    foot = up(3)
  m.paint(WALL)
  reed(m, [[1.15, FIELD], [1.15, -0.02], [1.2, -0.02], [1.2, 0.06], [1.248, 0.06], [1.248, 0.13], [1.288, 0.13], [1.288, 0.21], [1.323, 0.21], [1.323, 0.3], [1.813, 0.3], [1.813, 0.2], [1.852, 0.2], [1.852, 0.12], [1.893, 0.12], [1.893, 0.05], [1.98, 0.05], [1.98, 0]], LOW, foot) // prettier-ignore
  reed(m, [[1.13, FIELD], [1.13, 0.1], [1.21, 0.1], [1.21, 0.3], [1.87, 0.3], [1.87, 0.18], [1.94, 0.18], [1.94, 0]], up(3.2), 3.99) // prettier-ignore
  for (const s of [1, -1]) {
    const on = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a])
    solidOf(
      m,
      F,
      ...on(1.19, 1.94),
      [
        [0.31, up(2.9)],
        [0.34, up(2.94)],
        [0.37, foot],
      ],
      WALL,
    )
    solidOf(m, F, ...on(1.155, 1.985), [[0.3, foot], [0.41, foot + 0.01], [0.41, up(3.13)], [0.36, up(3.2)], [0.29, up(3.22)]], WALL) // prettier-ignore
    solidOf(m, F, ...on(1.1, 2), [[0.31, up(3.8)], [0.35, up(3.86)], [0.4, up(3.9)], [0.48, 3.99]], FINE) // prettier-ignore
    // the blocks on which the pilasters stand, left rough
    F.block(m, on(1.176, 1.957)[0], 4.42, on(1.176, 1.957)[1], 4.75, 0, 0.36, ROUGH)
    F.block(m, on(1.22, 1.91)[0], 4.12, on(1.22, 1.91)[1], 4.42, 0, 0.29, ROUGH)
    // carved panel round a plain field
    const c = s * 1.555
    m.paint(FINE)
    const field = lift([[-0.115, 3.36], [0.115, 3.36], [0.13, 3.66], [0.08, 3.75], [-0.08, 3.75], [-0.13, 3.66]]).map((q): V2 => [q[0] + c, q[1]]) // prettier-ignore
    body(m, [[0, 3.9], [0.13, 3.92], [0.225, 3.85], [0.2, 3.72], [0.235, 3.6], [0.2, 3.46], [0.235, 3.32], [0.15, 3.23], [0, 3.24]], 0.3, 0.325, c, field) // prettier-ignore
    stroke(m, scroll(0.135, 3.81, 0.08, 2.4, -5.6, 5), 0.055, 0.03, 0.325, 0.355, c)
    stroke(m, scroll(0.135, 3.31, 0.075, -2.4, 5.6, 5), 0.055, 0.03, 0.325, 0.355, c)
    for (const [u, z, a] of [[0, 3.84, 0.075], [0, 3.29, 0.07]]) bud(m, F, c + u, up(z), a, a * 0.7, 0.32, 0.37) // prettier-ignore
    for (const t of [1, -1]) for (const [z, a] of [[3.68, 0.05], [3.58, 0.055], [3.47, 0.05]]) bud(m, F, c + t * 0.178, up(z), a, 0.055, 0.32, 0.36) // prettier-ignore
  }
  const lamp = globe(true)
  for (const u of [-1.65, 1.65]) out.on(F, lamp, u, up(1.98) - 0.205, 0.3)
}
/** Shield in scrollwork over the oval, and the strings of fruit under the arch. The shield is empty in the photo too. */
function carving(out: Part) {
  const m = out.m
  m.paint(FINE)
  const base = -0.045
  body(m, [[0, 4.33], [0.1, 4.3], [0.2, 4.27], [0.36, 4.27], [0.47, 4.2], [0.52, 4.14], [0.65, 4.12], [0.69, 4.01], [0.9, 3.98], [0.92, 3.8], [0.89, 3.58], [0.75, 3.57], [0.59, 3.63], [0.4, 3.6], [0.3, 3.46], [0.16, 3.38], [0, 3.42]], FIELD, base) // prettier-ignore
  disc(m, F, 0, up(3.8), 0.155, base, 0.03, undefined, 12, 1.42)
  const rim = lift(round(1, 0, 90, 450, 12).map((q): V2 => [q[0] * 0.175, 3.8 + q[1] * 0.255]))
  ribbon(m, F, rim, 0.055, base, 0.075)
  const lines: [l: readonly V2[], w0: number, w1: number, d: number][] = [
    [scroll(0.755, 3.72, 0.14, -2.5, 6.8, 8), 0.065, 0.035, 0.015],
    [
      [
        [0.42, 3.72],
        [0.49, 3.86],
        [0.62, 3.93],
        [0.79, 3.92],
        [0.87, 3.83],
      ],
      0.12,
      0.05,
      0,
    ],
    [
      [
        [0.42, 3.64],
        [0.52, 3.71],
        [0.58, 3.82],
      ],
      0.09,
      0.03,
      0.03,
    ],
    [
      [
        [0.4, 3.93],
        [0.5, 4.01],
        [0.63, 4.02],
      ],
      0.085,
      0.04,
      0.02,
    ],
    [
      [
        [0.04, 3.46],
        [0.15, 3.46],
        [0.27, 3.53],
        [0.33, 3.66],
        [0.26, 3.79],
        [0.24, 3.92],
        [0.3, 4.03],
      ],
      0.1,
      0.075,
      0.06,
    ],
    [scroll(0.31, 3.63, 0.08, -1.2, 5.4, 5), 0.055, 0.03, 0.09],
    [scroll(0.12, 3.46, 0.08, 1.8, -5.4, 5), 0.055, 0.03, 0.09],
    [
      [
        [0.17, 4.05],
        [0.24, 4.17],
        [0.36, 4.2],
        [0.44, 4.13],
        [0.39, 4.06],
      ],
      0.095,
      0.04,
      0.045,
    ],
    [
      [
        [0.45, 4.02],
        [0.53, 4.08],
        [0.61, 4.06],
      ],
      0.085,
      0.04,
      0.01,
    ],
    [
      [
        [0.03, 4.12],
        [0.08, 4.22],
        [0.17, 4.25],
      ],
      0.08,
      0.04,
      0.06,
    ],
  ]
  for (const [l, a, b, d] of lines) stroke(m, l, a, b, base, d)
  bud(m, F, 0, 4.22, 0.075, 0.11, base, 0.09)
  bud(m, F, 0, 3.55, 0.085, 0.05, base, 0.1)
  for (const s of [1, -1]) {
    for (const [u, z, a] of [[0.3, 4.1, 0.055], [0.86, 3.63, 0.055], [0.62, 3.7, 0.05]]) bud(m, F, s * u, up(z), a, a * 0.8, base, 0.04) // prettier-ignore
    // string of fruit: along the arch, over a small scroll, then hanging down
    for (let i = 0; i < 6; i++) {
      const a = ((80 - i * 5.6) * Math.PI) / 180
      bud(m, F, s * 1.265 * Math.cos(a), up(2.26 + 1.265 * Math.sin(a)), 0.07, 0.066, BACK, -0.1)
    }
    const l = lift(scroll(0.81, 3.13, 0.09, 2.6, -5.4, 5))
    ribbon(m, F, s > 0 ? l : flip(l), 0.045, BACK, -0.07, undefined, 1)
    for (let i = 0; i < 5; i++) bud(m, F, s * 0.84, up(3.0 - i * 0.09), 0.088 - i * 0.004, 0.066, BACK, -0.1)
  }
}
/** The hood: level over the pillars, an arch between them, with a dark metal cover. */
function hood(out: Part) {
  const m = out.m,
    lo: V2[] = [[2.257, 3.985], ...round(1.71, 2.687, 49.4, 90, 6)],
    hi: V2[] = [[2.331, 4.155], ...round(1.735, 2.97, 43.2, 90, 6)],
    whole = (l: readonly V2[]) => [...flip(l).reverse(), ...[...l].reverse().slice(1)] // from the left end to the right one
  const [a, b] = [whole(lo), whole(hi)],
    side: V2[] = [[0, FIELD], [0, 0.42], [0.05, 0.47], [0.05, 0.53], [0.6, 0.55], [0.63, 0.575], [0.78, 0.585], [0.81, 0.61], [1, 0.61]] // prettier-ignore
  m.paint(WALL)
  along(m, a, b, side)
  for (const [i, turn] of [
    [0, 0],
    [a.length - 1, 1],
  ] as const) {
    const l = [...side, [1, 0] as V2].map(([t, d]) => F.at(a[i][0] + (b[i][0] - a[i][0]) * t, a[i][1] + (b[i][1] - a[i][1]) * t, d))
    m.face(turn ? l.reverse() : l)
  }
  const edge = b.map((q): V2 => [q[0] * 1.012, q[1] + 0.035])
  m.paint(LEAD)
  along(m, b, edge, [[0, 0.61], [0, 0.645], [1, 0.645], [2.6, 0]]) // prettier-ignore
}

/** Origin: the axis on the pavement, the brick in y = 0. */
export function portal(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  if (fine) {
    niche(out)
    door(out)
    pillars(out)
    carving(out)
    hood(out)
    out.stain('damp', F, -1.8, LOW, -1.33, 0.75, 0.5, 0.31)
    out.stain('damp', F, 1.33, LOW, 1.8, 0.75, 0.5, 0.31)
    return out
  }
  F.panel(m, -1.98, LOW, 1.98, 4.2, 0.06, WALL)
  F.panel(m, -DOOR, LOW, DOOR, 2.16, 0.075, WOOD)
  m.face(
    ringOf(0, 2.65, 1.15, 0.65, 0.3, 4).map(q => F.at(...q, 0.075)),
    { mat: 'lacquer', tint: '#20262a' },
  )
  for (const s of [-1.565, 1.565]) F.panel(m, s - 0.3, LOW, s + 0.3, 4, 0.3, WALL)
  solidOf(
    m,
    F,
    -2.3,
    2.3,
    [
      [0.55, 3.99],
      [0.6, 4.2],
    ],
    WALL,
  )
  m.face(
    [
      [-1.2, 4.18],
      [1.2, 4.18],
      [0.6, 4.56],
      [0, 4.7],
      [-0.6, 4.56],
    ].map(q => F.at(q[0], q[1], 0.6)),
    WALL,
  )
  return out
}
