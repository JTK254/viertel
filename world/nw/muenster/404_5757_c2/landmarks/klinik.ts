// The clinic on Annette-Allee. The survey has a plain block and its curve on the wrong side. The surface heights show what stands there:
// three glazed storeys with a terrace on top, and a fourth one behind it whose front is a curve bending inwards.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const STEEL: Paint = { mat: 'metal', tint: '#2c2e30' },
  SKIN: Paint = { mat: 'metal', tint: '#34373a' },
  COPE: Paint = { mat: 'metal', tint: '#a9a8a2' },
  CREAM: Paint = { mat: 'plaster', tint: '#94896f' },
  COLUMN: Paint = { mat: 'plaster', tint: '#a9a8a3' },
  BRICK: Paint = { mat: 'brick', tint: '#4a2f28' },
  ROOF: Paint = { mat: 'roof-flat', tint: '#7a7466' },
  SLABS: Paint = { mat: 'paving', tint: '#8a8068' },
  GLASS: Paint = { mat: 'lacquer', tint: '#3d555b' },
  GROUND = 58.62,
  LEVELS = [GROUND, 62, 65.35, 68.7],
  TOP = 72.02
const look = (w: number, h: number): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#26282a',
  fw: 0.05,
  deep: 0,
  arch: 0,
  room: 'office',
})

// corners in block metres, counter-clockwise
const A: V2 = [185.46, 22.11],
  B: V2 = [197.69, 29.67],
  C: V2 = [194.55, 34.75],
  D: V2 = [180.46, 57.58],
  E: V2 = [168.22, 50.01],
  F: V2 = [180.9, 29.5]
/** The curved front of the top storey from F to C: a circle through three points read from the aerial picture. */
const ARC: V2[] = (() => {
  const M: V2 = [186.1, 34.2],
    k = 2 * (F[0] * (M[1] - C[1]) + M[0] * (C[1] - F[1]) + C[0] * (F[1] - M[1])),
    q = (p: V2) => p[0] * p[0] + p[1] * p[1],
    x = (q(F) * (M[1] - C[1]) + q(M) * (C[1] - F[1]) + q(C) * (F[1] - M[1])) / k,
    y = (q(F) * (C[0] - M[0]) + q(M) * (F[0] - C[0]) + q(C) * (M[0] - F[0])) / k,
    r = Math.hypot(F[0] - x, F[1] - y),
    a = Math.atan2(F[1] - y, F[0] - x)
  let b = Math.atan2(C[1] - y, C[0] - x)
  if (b > a) b -= Math.PI * 2
  const n = 9
  return Array.from({ length: n + 1 }, (_, i): V2 => [x + r * Math.cos(a + ((b - a) * i) / n), y + r * Math.sin(a + ((b - a) * i) / n)])
})()

/** Glazed wall in a dark steel frame from a to b, floor by floor. `open` leaves out the ground floor between these two places. */
function glazed(out: Part, a: V2, b: V2, zs: number[], fine: boolean, o: { bay?: number; columns?: boolean; open?: V2 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
    n = Math.max(1, Math.round(L / (o.bay ?? 2))),
    w = L / n
  for (let k = 0; k + 1 < zs.length; k++) {
    const [z0, z1] = [zs[k], zs[k + 1]],
      cut = k === 0 ? o.open : undefined
    for (const [u0, u1] of cut
      ? [
          [0, cut[0]],
          [cut[1], L],
        ]
      : [[0, L]])
      if (u1 - u0 > 0.05) f.panel(out.m, u0, k ? z0 : z0 - 0.5, u1, z1, 0, SKIN)
    for (let i = 0; i < n; i++) {
      const u = i * w
      if (cut && u + w / 2 > cut[0] && u + w / 2 < cut[1]) continue
      out.panes.add(f, u + 0.06, z0 + 0.14, u + w - 0.06, z1 - 0.16, 0.02, look(w - 0.12, z1 - z0 - 0.3), ((i * 7 + k * 3 + L) * 0.137) % 1)
      if (!fine) continue
      f.block(out.m, u - 0.05, z0, u + 0.05, z1, 0, 0.11, STEEL)
      if (o.columns && i % 2 === 0 && k > 0) f.block(out.m, u + 0.09, z0 + 0.14, u + 0.33, z1 - 0.16, 0.02, 0.05, COLUMN)
    }
    if (fine && !(cut && cut[0] < 0.1 && cut[1] > L - 0.1))
      f.block(out.m, cut?.[0] ? 0 : (cut?.[1] ?? 0), z1 - 0.16, cut?.[0] ? cut[0] : L, z1 + 0.05, 0, 0.13, STEEL)
  }
}

export default landmark({
  title: 'Clinic on Annette-Allee',
  sources: [
    'Mapillary, sequence by "ramap", 11 April 2020 (pictures 484538182751230, 492553688656644, 2565746597063400, 1141372526274700): glazing, columns, recessed ground floor, curved edge',
    'Geobasis NRW: aerial picture (curve, round glass roof, terrace), surface heights nDOM50 and DOM1 of 2024 (terrace 68.7 m, roof 72.0 m, glass roof up to 72.7 m), LoD2 (outline)',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    // the ground floor steps back under the corner towards the garden; how far it does on the long side is hidden by the hedge
    const front = Math.hypot(B[0] - A[0], B[1] - A[1]),
      long = Math.hypot(D[0] - B[0], D[1] - B[1]),
      deep = 1.8,
      e: V2 = [(B[0] - A[0]) / front, (B[1] - A[1]) / front],
      g: V2 = [(D[0] - B[0]) / long, (D[1] - B[1]) / long],
      at = (u: number, v: number): V2 => [B[0] + e[0] * u + g[0] * v, B[1] + e[1] * u + g[1] * v],
      [CUT, RUN] = [4.12, 12]
    glazed(out, A, B, LEVELS, fine, { columns: true, open: [front - CUT, front] })
    glazed(out, B, D, LEVELS, fine, { columns: true, open: [0, RUN] })
    glazed(out, D, E, [...LEVELS, TOP], fine)
    glazed(out, E, F, [...LEVELS, TOP], fine)
    glazed(out, F, A, LEVELS, fine)
    // recess: brick walls with a glazed strip, a cream slab over it
    const inner: V2[] = [at(-CUT, 0), at(-CUT, deep), at(-deep, deep), at(-deep, RUN), at(0, RUN)]
    for (let i = 0; i + 1 < inner.length; i++) {
      const [a, b] = [inner[i], inner[i + 1]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0])
      f.panel(m, 0, GROUND - 0.5, L, LEVELS[1], 0, BRICK)
      if (L > 5)
        for (let k = 0; k < 4; k++) {
          const u = 0.7 + (k * (L - 0.6)) / 4
          out.panes.add(f, u, GROUND + 0.7, u + 1.7, LEVELS[1] - 0.5, 0.02, look(1.7, 2.2), (k * 0.31) % 1)
        }
    }
    m.face(
      [at(-CUT, 0), at(0, 0), at(0, RUN), at(-deep, RUN), at(-deep, deep), at(-CUT, deep)]
        .reverse()
        .map((q): V3 => [q[0], q[1], LEVELS[1] - 0.02]),
      CREAM,
    )
    sweep(
      m,
      [at(-CUT, 0), at(0, 0), at(0, RUN)],
      [
        [0, -0.32],
        [0.16, -0.32],
        [0.16, 0.06],
        [0, 0.06],
      ],
      LEVELS[1],
      CREAM,
    )
    // the top storey towards the terrace
    for (let i = 0; i + 1 < ARC.length; i++) glazed(out, ARC[i], ARC[i + 1], [LEVELS[3], TOP], fine, { bay: 1.8 })
    glazed(out, C, D, [LEVELS[3], TOP], fine, { columns: true })
    // roofs
    m.face(
      [A, B, C, ...ARC.slice(1, -1).reverse(), F].map((q): V3 => [q[0], q[1], LEVELS[3] + 0.04]),
      SLABS,
    )
    m.face(
      [...ARC, D, E].map((q): V3 => [q[0], q[1], TOP]),
      ROOF,
    )
    sweep(
      m,
      [...ARC, D, E],
      [
        [0, -0.12],
        [0.14, -0.12],
        [0.14, 0.2],
        [-0.3, 0.2],
        [-0.3, 0],
      ],
      TOP,
      COPE,
      true,
    )
    // edge of the terrace with a thin rail
    const edge: V2[] = [F, A, B, C]
    sweep(
      m,
      edge,
      [
        [0, -0.1],
        [0.14, -0.1],
        [0.14, 0.16],
        [-0.16, 0.16],
        [-0.16, 0.04],
      ],
      LEVELS[3],
      STEEL,
    )
    if (fine) {
      const rail = (h: number, r: number) =>
        tube(
          m,
          edge.map((q): V3 => [q[0], q[1], LEVELS[3] + h]),
          r,
          5,
          STEEL,
        )
      rail(1.05, 0.025)
      rail(0.62, 0.012)
      for (let i = 0; i + 1 < edge.length; i++) {
        const [a, b] = [edge[i], edge[i + 1]],
          n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2))
        for (let k = 0; k <= n; k++)
          box(m, [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, LEVELS[3]], 0.04, 0.04, 1.05, 0, STEEL)
      }
    }
    // round glass roof, 6.5 m wide, with the bars that the aerial picture shows
    const S: V3 = [184.1, 44.4, TOP],
      sides = fine ? 32 : 14
    lathe(
      m,
      S,
      [
        [3.4, 0],
        [3.4, 0.38],
        [3.02, 0.38],
      ],
      sides,
      COPE,
    )
    lathe(
      m,
      S,
      [
        [3.02, 0.36],
        [2, 0.56],
        [1, 0.66],
        [0, 0.69],
      ],
      sides,
      GLASS,
    )
    if (fine) {
      const d: V2 = [g[1] * -1, g[0]],
        line = (p: V2, q: V2) => {
          const n = 8
          tube(
            m,
            Array.from({ length: n + 1 }, (_, i): V3 => {
              const [x, y] = [p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n],
                r = Math.min(3, Math.hypot(x, y))
              return [S[0] + g[0] * x + d[0] * y, S[1] + g[1] * x + d[1] * y, TOP + 0.71 - 0.035 * r * r]
            }),
            0.05,
            4,
            COPE,
          )
        }
      for (const y of [-0.55, 0.55]) line([-2.94, y], [2.94, y])
      line([0, -3], [0, -0.55])
      line([0, 0.55], [0, 3])
      line([-1.9, -0.55], [-1.9, 0.55])
    }
    // what one bumps into: the ground floor with its recess, and everything above it
    prism(out.hit, [A, ...inner, D, E], GROUND - 0.5, LEVELS[1])
    prism(out.hit, [A, B, D, E], LEVELS[1], LEVELS[3])
    return out
  },
})
