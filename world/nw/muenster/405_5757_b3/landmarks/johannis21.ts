// Johannisstraße 21: the old corner house with its half-hipped gable, and the arch of 1935
// that leads through to the Bibelmuseum. One roof covers both. Widths are surveyed; sills,
// lintels and eaves were measured in the photo from the corner of Pferdegasse.
import { band, holeOf, IRON, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, tube } from '../../../../../kit/shapes.ts'

const DATUM = 57.2,
  up = (z: number) => z - DATUM
const old: Paint = { mat: 'brick', tint: '#95624c' },
  dark: Paint = { mat: 'brick', tint: '#784a3f' },
  stone: Paint = { mat: 'stone', tint: '#c9b68f' },
  plinth: Paint = { mat: 'ashlar', tint: '#c0ae8c' },
  tile: Paint = { mat: 'roof-tile', tint: '#a94f2b' },
  zinc: Paint = { mat: 'metal', tint: '#6c7579' },
  white: Paint = { mat: 'paint', tint: '#e2e1da' }

export default landmark({
  title: 'Johannisstraße 21',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OKH, and DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Johannisstraße_21_Wohnhaus_A_IMG_0800.jpg',
    'https://commons.wikimedia.org/wiki/File:Johannisstraße_21_Wohnhaus_B_IMG_0803.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Johannisstraße_21,_Durchgang_zum_Bibelmuseum_--_2020_--_7947.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: DATUM,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    const A: V2 = [157.05, 104.13],
      B: V2 = [161.7, 103.6],
      C: V2 = [172.4, 102.8],
      D: V2 = [174, 107.6],
      E: V2 = [162.5, 111.3],
      F: V2 = [157.7, 111.73]
    const EAVE = up(65.2),
      LOW = up(56.5)
    const type = (w: number, h: number, bars: [number, number] = [1, 2]) => {
      const part = stoneWindow(
        {
          w,
          h,
          sashes: 2,
          bars,
          transom: 0.68,
          frame: '#efeee8',
          fw: 0.07,
          deep: 0.14,
          trim: stone,
          surround: 0.2,
          proud: 0.03,
          room: 'home',
        },
        fine,
      )
      return (u: number, v: number): Opening => ({ u, v, part, ring: holeOf(w, h) })
    }
    const lower = type(1.08, 2.08),
      upper = type(1.04, 1.68),
      small = type(0.62, 1.02, [1, 1])
    // House front. Axes are counted from the east corner: window, window, door, window.
    const L = Math.hypot(C[0] - B[0], C[1] - B[1]),
      axes = [1.52, 4.03, 6.44, 9.02].map(u => L - u)
    const door = new Part()
    {
      const f = new Face([0, 0, 0], [0, -1, 0])
      f.panel(door.m, -0.52, 0, 0.52, 2.12, -0.13, white)
      f.block(door.m, -0.52, 2.12, 0.52, 2.2, -0.16, -0.06, white)
      door.panes.add(
        f,
        -0.52,
        2.2,
        0.52,
        2.82,
        -0.13,
        { w: 1.04, h: 0.62, sill: 0, sashes: 1, transom: 0, bars: [4, 2], frame: '#efeee8', fw: 0.05, deep: 0, arch: 0, room: 'home' },
        0.3,
      )
      if (fine) {
        band(door.m, f, 1.04, 2.82, 0, 0.2, 0.05, stone, -0.16)
        // herring-bone boards
        for (let i = 0; i < 9; i++)
          for (const s of [-1, 1])
            tube(door.m, [f.at(0, 0.32 + i * 0.2, -0.122), f.at(s * 0.46, 0.12 + i * 0.2, -0.122)], 0.008, 4, {
              mat: 'paint',
              tint: '#c3c3bd',
            })
        // five steps up with iron rails, and a lantern in the fanlight
        for (let i = 0; i < 5; i++) box(door.m, [0, -0.2 - i * 0.14, -1.25], 1.5, 0.75 + i * 0.28, 1.25 - i * 0.18, 0, plinth)
        for (const s of [-1, 1]) {
          tube(
            door.m,
            [f.at(s * 0.7, 0.9, 0.06), f.at(s * 0.7, 0.9, 0.5), f.at(s * 0.7, 0.15, 1.6), f.at(s * 0.7, -0.95, 1.6)],
            0.02,
            6,
            IRON,
          )
          tube(door.m, [f.at(s * 0.7, 0, 0.5), f.at(s * 0.7, 0.9, 0.5)], 0.016, 5, IRON)
        }
        lathe(
          door.m,
          [0, -0.2, 2.2],
          [
            [0.06, 0],
            [0.1, 0.28],
          ],
          6,
          { mat: 'glow', tint: '#d9cfae', k: 0.6 },
        )
        lathe(
          door.m,
          [0, -0.2, 2.48],
          [
            [0.13, 0],
            [0.04, 0.1],
            [0, 0.14],
          ],
          6,
          IRON,
        )
        tube(
          door.m,
          [
            [0, 0, 2.62],
            [0, -0.2, 2.62],
          ],
          0.012,
          5,
          IRON,
        )
      }
      box(door.hit, [0, -0.2, -1.25], 1.5, 0.75, 1.25)
      door.hit.face([
        [-0.75, -0.575, 0],
        [-0.75, -2, -1.05],
        [0.75, -2, -1.05],
        [0.75, -0.575, 0],
      ])
    }
    const front = wall(
      out,
      B,
      C,
      LOW,
      EAVE,
      old,
      [
        ...[0, 1, 3].flatMap(i => [lower(axes[i], up(59.38)), upper(axes[i], up(62.98))]),
        upper(axes[2], up(62.98)),
        { u: axes[2], v: up(58.42), part: door, ring: holeOf(1.04, 2.82) },
      ],
      fine,
    )
    const gable = wall(out, C, D, LOW, EAVE, old, [lower(2.42, up(59.32)), upper(2.18, up(62.98))], fine)
    wall(
      out,
      D,
      E,
      LOW,
      EAVE,
      old,
      [2, 5, 8, 11].flatMap(u => [lower(u, up(59.38)), upper(u, up(62.98))]),
      fine,
    )
    // The gable rises to the half hip.
    const gl = Math.hypot(D[0] - C[0], D[1] - C[1]),
      apex: V2 = [173.2, 105.1],
      HIP = up(67.3),
      TOP = up(69.7),
      k = (HIP - EAVE) / (TOP - EAVE),
      G1: V2 = [C[0] + (apex[0] - C[0]) * k, C[1] + (apex[1] - C[1]) * k],
      G2: V2 = [D[0] + (apex[0] - D[0]) * k, D[1] + (apex[1] - D[1]) * k],
      u1 = Math.hypot(G1[0] - C[0], G1[1] - C[1]),
      u2 = gl - Math.hypot(G2[0] - D[0], G2[1] - D[1]),
      attic = small((u1 + u2) / 2, up(65.92))
    m.face(
      [gable.at(0, EAVE), gable.at(gl, EAVE), gable.at(u2, HIP), gable.at(u1, HIP)],
      old,
      fine ? [attic.ring(gable, attic.u, attic.v)] : [],
    )
    out.on(gable, attic.part, attic.u, attic.v)
    if (fine) {
      for (const [f, l] of [
        [front, L],
        [gable, gl],
      ] as const)
        for (const [a, b] of f === front
          ? [
              [0, axes[2] - 0.74],
              [axes[2] + 0.74, l],
            ]
          : [[0, l]])
          f.block(m, a, LOW, b, up(59.18), -0.02, 0.045, plinth)
      // flat brick arches over the openings
      for (const i of [0, 1, 3]) front.block(m, axes[i] - 0.72, up(61.68), axes[i] + 0.72, up(61.9), -0.02, 0.012, dark)
    }

    // The arch: a passage with a round vault right through the house.
    const g = Math.hypot(B[0] - A[0], B[1] - A[1]),
      r = 1.7,
      mid = 2.67,
      spring = up(59.2),
      n = fine ? 20 : 8
    const arch = (f: Face, c: number): V3[] => [
      f.at(c - r, LOW),
      f.at(c + r, LOW),
      ...Array.from({ length: n + 1 }, (_, i) => f.at(c + r * Math.cos((Math.PI * i) / n), spring + r * Math.sin((Math.PI * i) / n))),
    ]
    const top = upper(mid, up(63)),
      street = new Face([A[0], A[1], 0], [(B[1] - A[1]) / g, (A[0] - B[0]) / g, 0]),
      gb = Math.hypot(F[0] - E[0], F[1] - E[1]),
      yard = new Face([E[0], E[1], 0], [(F[1] - E[1]) / gb, (E[0] - F[0]) / gb, 0]),
      far = gb - mid
    m.face([street.at(0, LOW), street.at(g, LOW), street.at(g, EAVE), street.at(0, EAVE)], dark, [
      arch(street, mid),
      ...(fine ? [top.ring(street, mid, up(63))] : []),
    ])
    out.on(street, top.part, mid, up(63))
    m.face([yard.at(0, LOW), yard.at(gb, LOW), yard.at(gb, EAVE), yard.at(0, EAVE)], dark, [arch(yard, far)])
    const a = arch(street, mid),
      b = arch(yard, far),
      mirror = [b[1], b[0], ...b.slice(2).reverse()]
    for (let i = 1; i < a.length; i++) {
      const j = (i + 1) % a.length
      m.face([a[i], mirror[i], mirror[j], a[j]].reverse(), dark)
    }
    if (fine) {
      const line: V2[] = Array.from({ length: 21 }, (_, i) => [
        mid - (r + 0.16) * Math.cos((Math.PI * i) / 20),
        spring + (r + 0.16) * Math.sin((Math.PI * i) / 20),
      ])
      mould(
        m,
        street,
        line,
        [
          [0, -0.16],
          [0.03, -0.16],
          [0.03, 0.16],
          [0, 0.16],
        ],
        { mat: 'brick', tint: '#875143', turn: true },
      )
      for (const s of [-1, 1])
        street.block(m, mid + s * (r + 0.16) - 0.2, spring - 0.16, mid + s * (r + 0.16) + 0.2, spring + 0.02, -0.02, 0.06, plinth)
      street.block(m, mid - 0.17, spring + r + 0.18, mid + 0.17, spring + r + 0.72, 0, 0.07, stone)
      // one leaf of the white gate stands open inside
      const gate = new Face(street.at(mid + r - 0.08, 0, -0.5), [-1, -0.05, 0])
      for (let i = 0; i <= 9; i++) tube(m, [gate.at(-i * 0.15, up(57.35)), gate.at(-i * 0.15, up(59.4))], 0.014, 5, white)
      for (const z of [57.4, 58.2, 59.3]) tube(m, [gate.at(0, up(z)), gate.at(-1.35, up(z))], 0.02, 5, white)
    }
    // What stops you: the narrow piers beside the arch, the house, and everything above.
    const at = (f: Face, u: number): V2 => {
      const q = f.at(u, 0)
      return [q[0], q[1]]
    }
    prism(out.hit, [A, at(street, mid - r), at(yard, far + r), F], LOW, EAVE)
    prism(out.hit, [at(street, mid + r), B, C, D, E, at(yard, far - r)], LOW, EAVE)
    prism(out.hit, [A, B, E, F], spring + r, EAVE)

    // Roof
    const lift = (q: V2, d: V2, z: number): V3 => [q[0] + d[0], q[1] + d[1], z],
      R1: V3 = [156.4, 108.2, TOP],
      R2: V3 = [171.1, 105.55, TOP],
      z0 = EAVE - 0.12,
      a0 = lift(A, [-0.02, -0.38], z0),
      c0 = lift(C, [0.16, -0.38], z0),
      d0 = lift(D, [0.24, 0.32], z0),
      f0 = lift(F, [0, 0.38], z0),
      g1: V3 = [G1[0] + 0.16, G1[1] - 0.05, HIP],
      g2: V3 = [G2[0] + 0.16, G2[1] - 0.05, HIP],
      h1: V3 = [g1[0] + 0.2, g1[1] - 0.12, HIP - 0.1],
      h2: V3 = [g2[0] + 0.2, g2[1] + 0.06, HIP - 0.1]
    m.face([a0, c0, g1, R2, R1], tile)
    m.face([d0, f0, R1, R2, g2], tile)
    m.face([h1, h2, R2], tile)
    const under: V3[] = [c0, [C[0], C[1], z0], [A[0], A[1], z0], a0],
      behind: V3[] = [f0, [F[0], F[1], z0], [D[0], D[1], z0], d0]
    m.face(under, { mat: 'wood', tint: '#4a3a30' })
    m.face(behind, { mat: 'wood', tint: '#4a3a30' })
    if (fine) {
      const bargeboard: Paint = { mat: 'wood', tint: '#3d322b' }
      tube(m, [c0, g1], 0.07, 5, bargeboard)
      tube(m, [d0, g2], 0.07, 5, bargeboard)
      tube(m, [h1, h2], 0.06, 6, zinc)
      for (const [p, q] of [
        [a0, c0],
        [d0, f0],
      ])
        tube(
          m,
          [
            [p[0], p[1], p[2] + 0.02],
            [q[0], q[1], q[2] + 0.02],
          ],
          0.07,
          7,
          zinc,
        )
      tube(m, [R1, R2], 0.1, 7, tile)
      for (const h of [h1, h2]) tube(m, [h, R2], 0.09, 7, tile)
      for (const [f, u] of [
        [front, 0.05],
        [front, L - 0.42],
      ] as const)
        tube(m, [f.at(u, LOW, 0.12), f.at(u, EAVE - 0.35, 0.12), f.at(u, EAVE - 0.08, 0.34)], 0.05, 8, zinc)
      // two roof windows over the arch
      const slope = (x: number, t: number): V3 => [x, 103.65 + t * 4.3, z0 + t * (TOP - z0) + 0.05]
      for (const [x, w, t] of [
        [158.3, 0.6, 0.26],
        [160, 1.1, 0.28],
      ] as const) {
        const q: V3[] = [slope(x - w / 2, t), slope(x + w / 2, t), slope(x + w / 2, t + 0.22), slope(x - w / 2, t + 0.22)]
        m.face(q, { mat: 'paint', tint: '#8fa0a8' })
        for (let i = 0; i < 4; i++) tube(m, [q[i], q[(i + 1) % 4]], 0.04, 5, zinc)
      }
    }
    box(m, [160.6, 107.5, TOP - 0.8], 0.95, 0.62, 1.75, 0, dark)
    box(m, [160.6, 107.5, TOP + 0.95], 1.08, 0.75, 0.1, 0, zinc, true)
    return out
  },
})
