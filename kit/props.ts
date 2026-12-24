// Street furniture. Every prop is modelled once, standing at the origin and facing south (−y), then placed by bearing.
// To add one: write a function, list it in PROPS with its collision box, and use its name in a recipe.
import { shade } from './materials.ts'
import { Mesh, type Paint, type V3 } from './mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube, type Random } from './shapes.ts'

const STEEL: Paint = { mat: 'metal', tint: '#6a7074' },
  DARK: Paint = { mat: 'paint', tint: '#2c3133' },
  OLD: Paint = { mat: 'paint', tint: '#24322c' },
  SLAT: Paint = { mat: 'wood', tint: '#8a633f' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#a9a59b' },
  STONE: Paint = { mat: 'stone', tint: '#c2b69b' }
const south = new Face([0, 0, 0], [0, -1, 0])
type Prop = {
  make: (m: Mesh, r: Random, extra?: number | string) => void
  /** Collision box: width, depth, height. */ hit?: [number, number, number]
  variants?: number
}

export const PROPS: Record<string, Prop> = {
  bench: {
    hit: [1.8, 0.6, 0.8],
    variants: 2,
    make: (m, r) => {
      const w: Paint = r.chance(0.5) ? SLAT : { mat: 'wood', tint: '#6b4a30' }
      for (let i = 0; i < 4; i++) box(m, [0, -0.2 + i * 0.115, 0.42 + (i === 0 ? -0.012 : 0)], 1.8, 0.095, 0.035, 0, w, true)
      for (let i = 0; i < 3; i++) {
        const f = new Face([-0.9, 0.235 + i * 0.035, 0.56 + i * 0.125], [0, -1, 0.25])
        f.n = [0, -0.97, 0.24]
        f.block(m, 0, 0, 1.8, 0.1, -0.03, 0, w)
      }
      for (const x of [-0.62, 0.62]) {
        tube(
          m,
          [
            [x, -0.22, 0],
            [x, -0.22, 0.4],
            [x, 0.2, 0.4],
            [x, 0.33, 0.92],
          ],
          0.022,
          5,
          DARK,
          true,
        )
        tube(
          m,
          [
            [x, 0.24, 0],
            [x, 0.2, 0.4],
          ],
          0.022,
          5,
          DARK,
        )
        tube(
          m,
          [
            [x, -0.22, 0.4],
            [x, -0.24, 0.62],
            [x, 0.22, 0.64],
          ],
          0.018,
          5,
          DARK,
        )
      }
    },
  },
  /** White slatted garden bench with a wooden planter box at each end. */
  'bench-white': {
    hit: [3.1, 0.75, 0.85],
    make: m => {
      const w: Paint = { mat: 'paint', tint: '#dfddd3' },
        long: Paint = { ...w, turn: true } // brush marks follow the board
      for (let i = 0; i < 6; i++) box(m, [0, -0.24 + i * 0.09, 0.43], 1.9, 0.068, 0.03, 0, long, true)
      for (let i = 0; i < 13; i++) box(m, [-0.86 + i * 0.1433, 0.3, 0.5], 0.055, 0.025, 0.44, 0, w)
      box(m, [0, 0.3, 0.92], 1.95, 0.05, 0.07, 0, long, true)
      box(m, [0, 0.3, 0.47], 1.95, 0.04, 0.05, 0, long, true)
      for (const s of [-1, 1]) {
        box(m, [s * 0.93, -0.26, 0], 0.06, 0.06, 0.68, 0, w)
        box(m, [s * 0.93, 0.3, 0], 0.06, 0.06, 0.99, 0, w)
        box(m, [s * 0.93, 0.02, 0.66], 0.07, 0.66, 0.035, 0, w, true)
        box(m, [s * 0.93, 0.02, 0.36], 0.04, 0.52, 0.06, 0, w, true)
        const x = s * 1.32
        box(m, [x, 0, 0.1], 0.5, 0.58, 0.5, 0, w, true)
        for (const a of [-1, 1]) for (const b of [-1, 1]) box(m, [x + a * 0.24, b * 0.28, 0], 0.06, 0.06, 0.68, 0, w)
        for (let i = 0; i < 5; i++) box(m, [x - 0.19 + i * 0.095, -0.296, 0.14], 0.012, 0.008, 0.42, 0, { mat: 'paint', tint: '#b9b8b0' })
        box(m, [x, 0, 0.59], 0.44, 0.52, 0.02, 0, 'soil')
      }
    },
  },
  'bench-flat': {
    hit: [2, 0.5, 0.45],
    make: m => {
      for (const x of [-0.75, 0.75]) box(m, [x, 0, 0], 0.16, 0.42, 0.4, 0, CONCRETE)
      for (let i = 0; i < 4; i++) box(m, [0, -0.18 + i * 0.12, 0.4], 2, 0.1, 0.05, 0, SLAT, true)
    },
  },
  bin: {
    hit: [0.45, 0.45, 0.95],
    make: m => {
      lathe(
        m,
        [0, 0, 0.12],
        [
          [0.17, 0],
          [0.2, 0.02],
          [0.215, 0.55],
          [0.225, 0.57],
        ],
        14,
        { mat: 'paint', tint: '#3f4a45' },
      )
      lathe(
        m,
        [0, 0, 0.69],
        [
          [0.205, 0],
          [0.205, 0.16],
        ],
        14,
        DARK,
        0.35,
        Math.PI * 2 - 0.9,
      )
      lathe(
        m,
        [0, 0, 0.85],
        [
          [0.23, 0],
          [0.23, 0.03],
          [0.12, 0.08],
          [0, 0.1],
        ],
        14,
        { mat: 'paint', tint: '#3f4a45' },
      )
      tube(
        m,
        [
          [0, 0.2, 0],
          [0, 0.2, 0.95],
        ],
        0.03,
        6,
        DARK,
        true,
      )
    },
  },
  bollard: {
    hit: [0.16, 0.16, 0.9],
    make: m => {
      lathe(
        m,
        [0, 0, 0],
        [
          [0.058, 0],
          [0.058, 0.82],
          [0.05, 0.86],
          [0.03, 0.88],
          [0, 0.885],
        ],
        10,
        { mat: 'paint', tint: '#33393b' },
      )
      lathe(
        m,
        [0, 0, 0.68],
        [
          [0.0605, 0],
          [0.0605, 0.07],
        ],
        10,
        { mat: 'plain', tint: '#e8e6df' },
      )
    },
  },
  /** Old-town lantern on a cast post. */
  'lamp-old': {
    hit: [0.3, 0.3, 4],
    make: m => {
      lathe(
        m,
        [0, 0, 0],
        [
          [0.17, 0],
          [0.17, 0.1],
          [0.13, 0.16],
          [0.12, 0.62],
          [0.085, 0.7],
          [0.07, 0.78],
          [0.05, 1.1],
          [0.042, 3.2],
          [0.06, 3.24],
          [0.06, 3.3],
          [0.035, 3.36],
          [0.035, 3.5],
        ],
        10,
        OLD,
      )
      tube(
        m,
        [
          [-0.28, 0, 3.18],
          [0.28, 0, 3.18],
        ],
        0.014,
        5,
        OLD,
        true,
      )
      const a = 0.13,
        b = 0.2,
        z0 = 3.52,
        z1 = 3.96
      for (let i = 0; i < 4; i++) {
        const s = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ],
          p = s[i],
          q = s[(i + 1) % 4]
        tube(
          m,
          [
            [p[0] * a, p[1] * a, z0],
            [p[0] * b, p[1] * b, z1],
          ],
          0.013,
          4,
          OLD,
        )
        m.face(
          [
            [p[0] * a * 0.94, p[1] * a * 0.94, z0],
            [q[0] * a * 0.94, q[1] * a * 0.94, z0],
            [q[0] * b * 0.94, q[1] * b * 0.94, z1],
            [p[0] * b * 0.94, p[1] * b * 0.94, z1],
          ],
          { mat: 'glow', tint: '#b9b3a0', k: 0.55 },
        )
      }
      lathe(
        m,
        [0, 0, z1],
        [
          [0.3, -0.015],
          [0.3, 0.015],
          [0.13, 0.19],
          [0.07, 0.22],
          [0.07, 0.28],
          [0.03, 0.32],
          [0, 0.36],
        ],
        4,
        OLD,
        Math.PI / 4,
        Math.PI * 2.25,
      )
    },
  },
  /** The candelabra on the forecourt of the palace: a slim post, red with primer and rust, that carries three lanterns, the middle one a step
   *  higher. The arms point left and right of the way it faces. */
  'lamp-crown': {
    hit: [0.34, 0.34, 5],
    make: m => {
      m.wear = 1.55
      lathe(
        m,
        [0, 0, 0],
        [
          [0.145, 0],
          [0.145, 0.05],
          [0.125, 0.09],
          [0.12, 0.2],
          [0.095, 0.78],
          [0.11, 0.81],
          [0.095, 0.86],
          [0.085, 0.95],
          [0.105, 1],
          [0.115, 1.06],
          [0.08, 1.12],
          [0.068, 1.2],
          [0.082, 1.24],
          [0.064, 1.29],
          [0.06, 2.0],
          [0.07, 2.03],
          [0.056, 2.07],
          [0.05, 3.18],
        ],
        12,
        { mat: 'paint', tint: '#54322a' },
      )
      m.wear = 1
      lathe(
        m,
        [0, 0, 3.12],
        [
          [0.05, 0],
          [0.074, 0.03],
          [0.074, 0.07],
          [0.052, 0.1],
          [0.056, 0.3],
          [0.06, 0.5],
          [0.078, 0.55],
          [0.045, 0.6],
          [0.036, 0.72],
          [0.05, 0.75],
          [0.034, 0.78],
          [0.05, 0.86],
        ],
        10,
        OLD,
      )
      /** One lantern; z is where its holder begins. */
      const lantern = (x: number, z: number) => {
        lathe(
          m,
          [x, 0, z],
          [
            [0.022, -0.05],
            [0.05, 0],
            [0.022, 0.03],
          ],
          6,
          OLD,
        )
        const at = (a: number, r: number, h: number): V3 => [x + Math.cos(a) * r, Math.sin(a) * r, z + h]
        for (let k = 0; k < 4; k++) {
          const a = Math.PI / 4 + (k * Math.PI) / 2
          tube(m, [at(a, 0.02, 0.01), at(a, 0.085, 0.05), at(a, 0.07, 0.13), at(a, 0.115, 0.21)], 0.009, 4, OLD)
        }
        lathe(
          m,
          [x, 0, z + 0.2],
          [
            [0.125, 0],
            [0.125, 0.025],
          ],
          6,
          OLD,
        )
        lathe(
          m,
          [x, 0, z + 0.22],
          [
            [0.112, 0],
            [0.182, 0.4],
          ],
          6,
          { mat: 'glow', tint: '#cfcbbd', k: 0.62 },
        )
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * 6.2832
          tube(m, [at(a, 0.116, 0.22), at(a, 0.187, 0.62)], 0.008, 4, OLD)
        }
        lathe(
          m,
          [x, 0, z + 0.61],
          [
            [0.19, -0.01],
            [0.21, 0.01],
            [0.205, 0.035],
            [0.14, 0.1],
            [0.07, 0.145],
          ],
          12,
          { mat: 'paint', tint: '#5d5a49' }, // the lids have lost their paint to sun and rain
        )
        lathe(
          m,
          [x, 0, z + 0.74],
          [
            [0.075, 0],
            [0.05, 0.03],
            [0.05, 0.12],
            [0.075, 0.13],
            [0.045, 0.18],
            [0.012, 0.2],
            [0.02, 0.23],
            [0, 0.27],
          ],
          8,
          OLD,
        )
      }
      lantern(0, 4.0)
      for (const s of [-1, 1]) {
        const curve = (l: [number, number][]) => l.map(([x, z]): V3 => [s * x, 0, z])
        tube(m, curve([[0.04, 3.68], [0.24, 3.66], [0.46, 3.68]]), 0.016, 5, OLD) // prettier-ignore
        tube(m, curve([[0.05, 3.44], [0.13, 3.42], [0.21, 3.47], [0.29, 3.55], [0.4, 3.62], [0.45, 3.67]]), 0.013, 5, OLD) // prettier-ignore
        // a scroll with a rosette in the corner, as the founder's catalogue had it
        const turn = Array.from({ length: 13 }, (_, i): [number, number] => {
          const a = 2.2 - i * 0.62,
            r = 0.078 - i * 0.0048
          return [0.165 + Math.cos(a) * r, 3.57 + Math.sin(a) * r]
        })
        tube(m, curve(turn), 0.009, 4, OLD)
        tube(m, curve([[0.25, 3.65], [0.29, 3.6], [0.34, 3.62], [0.33, 3.65]]), 0.008, 4, OLD) // prettier-ignore
        lantern(s * 0.45, 3.7)
      }
    },
  },
  /** Park light: slim post with a frosted drum. */
  'lamp-park': {
    hit: [0.25, 0.25, 4],
    make: m => {
      lathe(
        m,
        [0, 0, 0],
        [
          [0.075, 0],
          [0.075, 0.9],
          [0.05, 0.95],
          [0.045, 3.7],
        ],
        9,
        { mat: 'paint', tint: '#4a5053' },
      )
      lathe(
        m,
        [0, 0, 3.7],
        [
          [0.09, 0],
          [0.11, 0.02],
          [0.13, 0.38],
        ],
        14,
        { mat: 'glow', tint: '#c9c6ba', k: 0.6 },
      )
      lathe(
        m,
        [0, 0, 4.08],
        [
          [0.26, 0],
          [0.27, 0.02],
          [0.2, 0.06],
          [0, 0.09],
        ],
        16,
        { mat: 'paint', tint: '#4a5053' },
      )
    },
  },
  /** Road light: tall mast, arm over the carriageway. */
  'lamp-road': {
    hit: [0.3, 0.3, 8],
    make: m => {
      tube(
        m,
        [
          [0, 0, 0],
          [0, 0, 1],
          [0, 0, 7.2],
          [0, -0.25, 7.8],
          [0, -1.35, 8.05],
        ],
        i => [0.095, 0.085, 0.055, 0.05, 0.04][i],
        8,
        { mat: 'metal', tint: '#9aa0a2' },
      )
      box(m, [0, -1.62, 7.99], 0.26, 0.72, 0.1, 0, { mat: 'metal', tint: '#7f8587' })
      m.face(
        [
          [-0.1, -1.34, 7.985],
          [-0.1, -1.9, 7.985],
          [0.1, -1.9, 7.985],
          [0.1, -1.34, 7.985],
        ],
        { mat: 'glow', tint: '#d9d6c9', k: 0.6 },
      )
    },
  },
  signal: {
    hit: [0.25, 0.25, 3],
    make: m => {
      tube(
        m,
        [
          [0, 0.12, 0],
          [0, 0.12, 3.5],
        ],
        0.06,
        8,
        { mat: 'metal', tint: '#8d9395' },
        true,
      )
      light(m, 0, 2.35, ['#ff3b22', '#3a3322', '#22352a'], 0.1)
      tube(
        m,
        [
          [0, 0.12, 3.5],
          [0, 0.12, 5.3],
          [0, -0.4, 5.7],
          [0, -3.2, 5.75],
        ],
        0.055,
        8,
        { mat: 'metal', tint: '#8d9395' },
        true,
      )
      const n = new Mesh()
      n.solid = false
      light(n, 0, 0, ['#ff3b22', '#3a3322', '#22352a'], 0.1)
      m.append(n, [0, -3.1, 4.95])
    },
  },
  'signal-ped': {
    hit: [0.2, 0.2, 2.6],
    make: m => {
      tube(
        m,
        [
          [0, 0.1, 0],
          [0, 0.1, 2.95],
        ],
        0.055,
        8,
        { mat: 'metal', tint: '#8d9395' },
        true,
      )
      light(m, 0, 2.2, ['#ff3b22', '#22352a'], 0.1)
      box(m, [0, 0.02, 1], 0.11, 0.08, 0.2, 0, { mat: 'paint', tint: '#d9a514' })
    },
  },
  'lift-gate': {
    hit: [0.4, 0.4, 1.1],
    make: (m, _, w) => {
      const L = Math.max(2.2, +(w ?? 350) / 100)
      box(m, [-L / 2 - 0.2, 0, 0], 0.32, 0.3, 1.05, 0, { mat: 'paint', tint: '#c9cbc6' })
      for (let i = 0; i < 8; i++)
        box(m, [-L / 2 + (L * (i + 0.5)) / 8, 0, 0.9], L / 8, 0.05, 0.1, 0, { mat: 'paint', tint: i % 2 ? '#c2281f' : '#eceae4' }, true)
      box(m, [L / 2 + 0.1, 0, 0], 0.08, 0.08, 0.95, 0, STEEL)
    },
  },
  flagpole: {
    hit: [0.2, 0.2, 7],
    make: (m, r) => {
      lathe(
        m,
        [0, 0, 0],
        [
          [0.14, 0],
          [0.14, 0.05],
          [0.06, 0.08],
          [0.05, 3],
          [0.035, 8.2],
          [0.05, 8.22],
          [0.05, 8.3],
          [0, 8.34],
        ],
        9,
        { mat: 'metal', tint: '#d5d8d8' },
      )
      const c = r.pick([
        ['#e2b21b', '#c8252c', '#f1efe9'],
        ['#f1efe9', '#1f5f9e', '#f1efe9'],
        ['#f1efe9', '#4d8a3c', '#f1efe9'],
      ]) // hanging banner in three stripes, softly folded
      for (const s of [1, -1])
        for (let i = 0; i < 3; i++)
          m.sheet(
            9,
            5,
            (v, u) => {
              const x = 0.06 + (i + u / 4) * 0.4,
                z = 8.05 - v * 0.42,
                w = Math.sin(x * 7 + v * 0.5) * 0.05 * (v / 8 + 0.3)
              return { p: [x * (1 - v * 0.012), w, z], n: [0, -s, 0.05], u: x, v: z }
            },
            (m.paint({ mat: 'plain', tint: c[i] }), s > 0),
          )
    },
  },
  cabinet: {
    hit: [1.25, 0.4, 1.35],
    make: m => {
      box(m, [0, 0, 0], 1.25, 0.38, 0.12, 0, CONCRETE)
      box(m, [0, 0, 0.12], 1.2, 0.34, 1.15, 0, { mat: 'paint', tint: '#9ba19b' })
      box(m, [0, 0, 1.27], 1.26, 0.4, 0.05, 0, { mat: 'paint', tint: '#8a908a' })
      south.block(m, -0.012, 0.16, 0.012, 1.22, 0.165, 0.182, { mat: 'paint', tint: '#7c827c' })
    },
  },
  postbox: {
    hit: [0.5, 0.4, 1.5],
    make: m => {
      tube(
        m,
        [
          [0, 0.05, 0],
          [0, 0.05, 1],
        ],
        0.045,
        7,
        STEEL,
      )
      box(m, [0, 0, 0.85], 0.5, 0.36, 0.62, 0, { mat: 'paint', tint: '#e3b112' }, true)
      prism(
        m,
        [
          [-0.25, -0.18],
          [0.25, -0.18],
          [0.25, 0.18],
          [-0.25, 0.18],
        ],
        1.47,
        1.5,
        { mat: 'paint', tint: '#e3b112' },
      )
      south.block(m, -0.17, 1.3, 0.17, 1.34, 0.18, 0.2, DARK)
      south.block(m, -0.13, 0.98, 0.13, 1.18, 0.18, 0.186, { mat: 'plain', tint: '#efeee8' })
    },
  },
  /** Bus stop: shelter with bench, timetable case and the round green-on-yellow H sign. */
  'bus-stop': {
    hit: [0.2, 0.2, 2.8],
    make: m => {
      tube(
        m,
        [
          [2.4, 0, 0],
          [2.4, 0, 2.95],
        ],
        0.035,
        7,
        STEEL,
        true,
      )
      for (const s of [-1, 1]) {
        const f = new Face([2.4, 0, 2.62], [0, s, 0]),
          ring = (R: number, d: number, p: Paint) =>
            m.face(
              Array.from({ length: 22 }, (_, i) => f.at(Math.cos((i / 22) * Math.PI * 2) * R, Math.sin((i / 22) * Math.PI * 2) * R, d)),
              p,
            )
        ring(0.24, 0.012, { mat: 'plain', tint: '#f0b81a' })
        ring(0.215, 0.014, { mat: 'plain', tint: '#1f7a43' })
        ring(0.18, 0.016, { mat: 'plain', tint: '#f0b81a' })
        for (const q of [
          [-0.09, -0.11, -0.045, 0.11],
          [0.045, -0.11, 0.09, 0.11],
          [-0.05, -0.02, 0.05, 0.025],
        ])
          f.panel(m, q[0], q[1], q[2], q[3], 0.02, { mat: 'plain', tint: '#1f7a43' })
      }
      for (const s of [-1, 1]) new Face([2.4, 0, 1.2], [0, s, 0]).block(m, -0.2, 0, 0.2, 0.6, 0, 0.02, { mat: 'plain', tint: '#e9e8e2' })
      for (const x of [-1.8, 0, 1.8]) box(m, [x, 1.05, 0], 0.07, 0.07, 2.35, 0, STEEL)
      box(m, [0, 0.55, 2.35], 3.9, 1.4, 0.09, 0, { mat: 'metal', tint: '#7d8385' }, true)
      for (let i = 0; i < 3; i++) box(m, [0, 0.72 + i * 0.13, 0.45], 2.6, 0.1, 0.035, 0, SLAT, true)
      for (const x of [-1, 1]) box(m, [x, 0.85, 0], 0.05, 0.3, 0.45, 0, STEEL)
    },
  },
  /** Litfaßsäule. */
  'ad-column': {
    hit: [1.3, 1.3, 3.6],
    variants: 3,
    make: (m, r) => {
      lathe(
        m,
        [0, 0, 0],
        [
          [0.72, 0],
          [0.72, 0.3],
          [0.66, 0.36],
          [0.63, 0.4],
        ],
        20,
        CONCRETE,
      )
      const c = ['#c9402f', '#e8dfc8', '#2f5f86', '#e2b53a', '#5d8a5a', '#d9d4c6', '#8a3f6a', '#274b4a'],
        n = 7
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          k = r.range(1.4, 1.9)
        lathe(
          m,
          [0, 0, 0.4],
          [
            [0.63, 0],
            [0.63, k],
          ],
          4,
          { mat: 'plain', tint: r.pick(c) },
          a,
          a + (Math.PI * 2) / n,
        )
        lathe(
          m,
          [0, 0, 0.4 + k],
          [
            [0.63, 0],
            [0.63, 2.7 - k],
          ],
          4,
          { mat: 'plain', tint: r.pick(c) },
          a,
          a + (Math.PI * 2) / n,
        )
      }
      lathe(
        m,
        [0, 0, 3.1],
        [
          [0.63, 0],
          [0.76, 0.06],
          [0.76, 0.16],
          [0.6, 0.3],
          [0.25, 0.46],
          [0, 0.5],
        ],
        20,
        { mat: 'paint', tint: '#3e4a45' },
      )
    },
  },
  'info-board': {
    hit: [1.3, 0.15, 2],
    variants: 2,
    make: (m, r) => {
      for (const x of [-0.6, 0.6]) box(m, [x, 0, 0], 0.07, 0.07, 2.05, 0, DARK)
      box(m, [0, 0, 0.85], 1.16, 0.06, 1.1, 0, DARK, true)
      south.panel(m, -0.54, 0.9, 0.54, 1.9, 0.035, { mat: 'plain', tint: '#efece1' })
      south.panel(m, -0.48, 1.2, 0.1, 1.72, 0.038, { mat: 'plain', tint: r.pick(['#a9c08a', '#b7c9d4']) })
      for (let i = 0; i < 7; i++)
        south.panel(m, 0.15, 1.68 - i * 0.075, 0.15 + r.range(0.18, 0.34), 1.7 - i * 0.075, 0.038, { mat: 'plain', tint: '#6b6a64' })
      south.panel(m, -0.48, 1.78, 0.3, 1.85, 0.038, { mat: 'plain', tint: '#7d2f2a' })
    },
  },
  memorial: {
    hit: [1, 1, 2],
    make: m => {
      box(m, [0, 0, 0], 1.3, 1.3, 0.22, 0, STONE)
      box(m, [0, 0, 0.22], 0.8, 0.8, 0.12, 0, STONE)
      box(m, [0, 0, 0.34], 0.62, 0.62, 1.25, 0, STONE)
      box(m, [0, 0, 1.59], 0.78, 0.78, 0.12, 0, STONE)
      south.block(m, -0.2, 0.8, 0.2, 1.2, 0.31, 0.325, { mat: 'metal', tint: '#6d5a3a' })
      const b: Paint = { mat: 'copper', tint: '#5f7f6c' }
      lathe(
        m,
        [0, 0, 1.71],
        [
          [0.16, 0],
          [0.14, 0.08],
          [0.08, 0.14],
          [0.24, 0.22],
          [0.27, 0.34],
          [0.2, 0.44],
          [0.08, 0.5],
          [0.075, 0.56],
          [0.12, 0.64],
          [0.135, 0.76],
          [0.1, 0.88],
          [0, 0.94],
        ],
        14,
        b,
      )
    },
  },
  'ticket-machine': {
    hit: [0.4, 0.3, 1.7],
    make: m => {
      box(m, [0, 0, 0], 0.32, 0.24, 1.62, 0, { mat: 'paint', tint: '#5b6b78' })
      south.panel(m, -0.11, 1.1, 0.11, 1.32, 0.125, { mat: 'lacquer', tint: '#1b2422' })
      south.panel(m, -0.12, 0.5, 0.12, 0.9, 0.125, { mat: 'paint', tint: '#c9ccca' })
      box(m, [0, 0, 1.62], 0.42, 0.06, 0.42, 0, { mat: 'plain', tint: '#1f58a5' })
      south.panel(m, -0.06, 1.7, -0.02, 1.96, 0.034, { mat: 'plain', tint: '#f1f1ee' })
      south.panel(m, -0.02, 1.92, 0.07, 1.96, 0.034, { mat: 'plain', tint: '#f1f1ee' })
      south.panel(m, 0.035, 1.82, 0.075, 1.96, 0.034, { mat: 'plain', tint: '#f1f1ee' })
      south.panel(m, -0.02, 1.8, 0.07, 1.84, 0.034, { mat: 'plain', tint: '#f1f1ee' })
    },
  },
  hydrant: {
    make: m => {
      box(m, [0, 0, 0], 0.3, 0.2, 0.02, 0, { mat: 'paint', tint: '#2f5aa0' })
    },
  },
  /** Leaning hoop for bicycles. */
  hoop: {
    hit: [0.8, 0.08, 0.8],
    make: m => {
      tube(
        m,
        [
          [0, -0.4, 0],
          [0, -0.4, 0.68],
          [0, -0.32, 0.78],
          [0, 0.32, 0.78],
          [0, 0.4, 0.68],
          [0, 0.4, 0],
        ],
        0.024,
        6,
        { mat: 'metal', tint: '#a4aaab' },
      )
    },
  },
  /** Large planter with shrubs. */
  planter: {
    hit: [1.2, 1.2, 0.9],
    make: m => {
      box(m, [0, 0, 0], 1.2, 1.2, 0.55, 0, CONCRETE)
      lathe(
        m,
        [0, 0, 0.5],
        [
          [0.55, 0],
          [0.68, 0.25],
          [0.6, 0.55],
          [0.3, 0.75],
          [0, 0.8],
        ],
        10,
        { mat: 'foliage', tint: '#4f6e34' },
      )
    },
  },
  /** Boulder for rock gardens; the extra number is its width in centimetres. */
  rock: {
    hit: [0.8, 0.7, 0.4],
    variants: 9,
    make: (m, r, w) => {
      const R = +(w ?? 90) / 200,
        H = R * r.range(0.7, 1.15),
        N = 7,
        turn = r() * 6.283,
        flat = r.range(0.62, 0.9),
        k = [1.02, 0.96, r.range(0.5, 0.75)].map(q => Array.from({ length: N }, () => q * r.range(0.78, 1.14)))
      const ring = [-0.3, r.range(0.3, 0.5), 1].map((h, i) =>
          Array.from({ length: N }, (_, j): V3 => {
            const a = turn + ((j + r.range(-0.22, 0.22)) / N) * 6.283
            return [Math.cos(a) * R * k[i][j], Math.sin(a) * R * k[i][j] * flat, H * (h + (i ? r.range(-0.13, 0.13) : 0))]
          }),
        ),
        t = r.pick(['#8f8a7d', '#9b9483', '#7f7c72', '#b3a789', '#a89c80', '#c0b596'])
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < N; j++) {
          const q = (j + 1) % N,
            a = ring[i][j],
            b = ring[i][q],
            c = ring[i + 1][q],
            d = ring[i + 1][j]
          m.face([a, b, c], { mat: 'concrete', tint: shade(t, r.range(0.86, 1.08)) })
          m.face([a, c, d])
        } // hard edges: broken stone, not pebbles
      const top: V3 = [0, 0, H * r.range(0.98, 1.12)]
      for (let j = 0; j < N; j++) m.face([ring[2][j], ring[2][(j + 1) % N], top], { mat: 'concrete', tint: shade(t, r.range(0.98, 1.12)) })
    },
  },
  /** Wooden tub for palms and laurels; add the plant itself under "trees". */
  tub: {
    hit: [0.75, 0.75, 0.62],
    make: (m, r) => {
      const w: Paint = { mat: 'wood', tint: '#a8703c' }
      box(m, [0, 0, 0.06], 0.7, 0.7, 0.54, 0, w)
      for (const x of [-0.34, 0.34])
        for (const y of [-0.34, 0.34]) box(m, [x, y, 0], 0.08, 0.08, 0.66, 0, { mat: 'paint', tint: '#4c5a46' }, true)
      box(m, [0, 0, 0.58], 0.62, 0.62, 0.03, 0, 'soil')
      void r
    },
  },
  /** Café table with two chairs. */
  'cafe-table': {
    hit: [0.7, 0.7, 0.75],
    make: m => {
      lathe(
        m,
        [0, 0, 0],
        [
          [0.2, 0],
          [0.2, 0.02],
          [0.025, 0.04],
          [0.025, 0.72],
          [0.35, 0.73],
          [0.35, 0.76],
          [0, 0.761],
        ],
        14,
        { mat: 'metal', tint: '#c9ccca' },
      )
      for (const s of [-1, 1]) {
        const x = s * 0.68
        box(m, [x, 0, 0.43], 0.4, 0.42, 0.03, 0, SLAT, true)
        box(m, [x + s * 0.19, 0, 0.46], 0.03, 0.4, 0.42, 0, SLAT)
        for (const [a, b] of [
          [-0.17, -0.18],
          [0.17, -0.18],
          [-0.17, 0.18],
          [0.17, 0.18],
        ])
          tube(
            m,
            [
              [x + a, b, 0],
              [x + a, b, 0.43],
            ],
            0.012,
            4,
            DARK,
          )
      }
    },
  },
  parasol: {
    make: (m, r) => {
      tube(
        m,
        [
          [0, 0, 0],
          [0, 0, 2.55],
        ],
        0.022,
        6,
        { mat: 'metal', tint: '#c9ccca' },
      )
      lathe(
        m,
        [0, 0, 2.05],
        [
          [1.45, 0],
          [1.42, 0.03],
          [0, 0.5],
        ],
        8,
        { mat: 'plain', tint: r.pick(['#d9cfb8', '#8c2f2b', '#40604f']) },
      )
      lathe(
        m,
        [0, 0, 2.04],
        [
          [0, 0.47],
          [1.4, 0.02],
        ],
        8,
        { mat: 'plain', tint: '#b9b09b' },
      )
      box(m, [0, 0, 0], 0.5, 0.5, 0.07, 0, CONCRETE)
    },
    variants: 3,
  },
}
/** Signal head: a housing with round lenses, listed from the top. */
function light(m: Mesh, y: number, z: number, lamps: string[], r: number) {
  const h = lamps.length * 0.26 + 0.06
  box(m, [0, y, z], 0.28, 0.2, h, 0, { mat: 'paint', tint: '#20282a' }, true)
  lamps.forEach((c, i) => {
    const f = new Face([0, y, z + h - 0.16 - i * 0.26], [0, -1, 0])
    m.face(
      Array.from({ length: 14 }, (_, k): V3 => f.at(Math.cos((k / 14) * Math.PI * 2) * r, Math.sin((k / 14) * Math.PI * 2) * r, 0.105)),
      { mat: i === 0 ? 'glow' : 'lacquer', tint: c },
    )
    m.sheet(
      2,
      9,
      (q, k) => {
        const a = Math.PI * (k / 8),
          n: V3 = [-Math.cos(a), 0, -Math.sin(a)]
        return { p: f.at(Math.cos(a) * (r + 0.012), Math.sin(a) * (r + 0.012), q ? 0.24 : 0.1), n, u: k / 8, v: q * 0.14 }
      },
      (m.paint({ mat: 'paint', tint: '#20282a' }), true),
    )
    m.sheet(
      2,
      9,
      (q, k) => {
        const a = Math.PI * (k / 8),
          n: V3 = [Math.cos(a), 0, Math.sin(a)]
        return { p: f.at(Math.cos(a) * (r + 0.016), Math.sin(a) * (r + 0.016), q ? 0.24 : 0.1), n, u: k / 8, v: q * 0.14 }
      },
      false,
    )
  })
}

const cache = new Map<string, Mesh>()
/** The finished model of a prop; repeated calls share it. */
export function propModel(kind: string, seed: number, extra?: number | string): Mesh {
  const p = PROPS[kind]
  if (!p) throw new Error(`there is no prop "${kind}" (${Object.keys(PROPS).join(', ')})`)
  const v = p.variants ? seed % p.variants : 0,
    key = `${kind}/${v}/${extra ?? ''}`
  let m = cache.get(key)
  if (!m) {
    m = new Mesh()
    m.solid = false
    p.make(m, random(key), extra)
    cache.set(key, m)
  }
  return m
}
void sweep
