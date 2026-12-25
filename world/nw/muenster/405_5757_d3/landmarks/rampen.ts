import garden from './clemensgarten.ts'
import { plantBed } from '../../../../../kit/beds.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { random } from '../../../../../kit/shapes.ts'

// Two ramps that lead under the ground: into the car park at Loerstrasse, and to the goods yard of the department store beside the
// Clemens garden, where concrete beams span it. The terrain knows both only as soft hollows. Here they get upright walls, parapets,
// a gate at the lower end, and a cover over the slopes behind the walls.
const ASHLAR: Paint = { mat: 'ashlar', tint: '#b9ab8e' },
  COPING: Paint = { mat: 'stone', tint: '#aaa08c' },
  SLABS: Paint = { mat: 'paving', tint: '#9d978c' },
  SOIL: Paint = { mat: 'soil', tint: '#4c4634' },
  LEAVES: Paint = { mat: 'foliage', tint: '#4a6430' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#b4b0a5' },
  GATE: Paint = { mat: 'metal', tint: '#4b5052' },
  DARK: Paint = { mat: 'metal', tint: '#2f3335' }

type ST = [number, number]
/** Height over the length of the ramp: a straight line, so that every lid stays flat. */
type Rise = [at0: number, perMetre: number]

/** Works along a ramp: s runs from its lower to its upper end (or the other way), t to the right of that. */
function along(e: ST, d: ST, n: ST) {
  const to = ([s, t]: ST): ST => [e[0] + d[0] * s + n[0] * t, e[1] + d[1] * s + n[1] * t]
  const left = d[0] * n[1] - d[1] * n[0] < 0
  /** An upright block over an outline in s and t, from z0 up to a lid that may rise with s. */
  const block = (m: Mesh, ring: ST[], z0: number, [a, b]: Rise, side?: Paint, lid: Paint | undefined = side, under = false) => {
    let area = 0
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i],
        q = ring[(i + 1) % ring.length]
      area += p[0] * q[1] - q[0] * p[1]
    }
    const r = area > 0 === left ? [...ring].reverse() : ring,
      low = r.map((q): V3 => [...to(q), z0]),
      top = r.map((q): V3 => [...to(q), a + b * q[0]])
    for (let i = 0; i < r.length; i++) {
      const j = (i + 1) % r.length
      m.face([low[i], low[j], top[j], top[i]], side)
    }
    m.face(top, lid)
    if (under) m.face([...low].reverse(), side)
  }
  const strip = (s0: number, s1: number, t0: number, t1: number): ST[] => [
    [s0, t0],
    [s1, t0],
    [s1, t1],
    [s0, t1],
  ]
  return { to, block, strip }
}

export default landmark({
  title: 'Clemensgarten and the Loerstraße ramps',
  sources: [
    ...garden.sources,
    'Geobasis NRW: aerial picture and terrain model DGM1 (dl-de/zero-2-0)',
    'the walls of the neighbouring ramps in the survey',
  ],
  at: [0, 0],
  bearing: 180, // block metres are used as they are
  z: 60,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    // ---- the car park ramp: s = 0 at the gate in the north-west, the street level is reached at s = 17
    {
      const { to, block, strip } = along([138.5, 35.5], [0.618, -0.786], [0.786, 0.618]),
        both = (ring: ST[], z0: number, z: Rise, side: Paint, lid?: Paint) => {
          block(m, ring, z0, z, side, lid)
          block(out.hit, ring, z0, z)
        }
      const IN = 1.8, // half the width between the walls
        OUT = 2.15,
        P: Rise = [1.2, 0.008] // top of the parapet
      // Covers over the slopes. Their outer edge follows the measured ground (s, t, height), so that no step is left there.
      const rims: [V3[], (i: number, n: number) => ST][] = [
        [
          [
            [17, -2.7, 0.421],
            [14.4, -3.3, 0.423],
            [11, -3.6, 0.33],
            [8, -3.8, 0.353],
            [5, -4.2, 0.394],
            [2, -4.35, 0.389],
            [-0.75, -4.6, 0.334],
          ],
          i => [rims[0][0][i][0], -OUT],
        ],
        [
          [
            [-0.75, -4.6, 0.334],
            [-2.8, -4.5, 0.335],
            [-4.8, -3.7, 0.33],
            [-5.1, -1.7, 0.375],
            [-4.6, 0, 0.395],
            [-4.6, 1.6, 0.426],
            [-4, 3.4, 0.404],
            [-2.6, 4.5, 0.405],
            [-0.75, 4.8, 0.358],
          ],
          (i, n) => [-0.75, OUT * ((2 * i) / n - 1)],
        ],
        [
          [
            [-0.75, 4.8, 0.358],
            [2, 4.6, 0.361],
            [5, 4.5, 0.416],
            [8, 4.3, 0.44],
            [11, 3.8, 0.425],
            [14.4, 3.3, 0.464],
            [17, 2.9, 0.448],
          ],
          i => [rims[2][0][i][0], OUT],
        ],
      ]
      for (const [rim, wall] of rims)
        for (let i = 0; i + 1 < rim.length; i++) {
          const [a, b] = [rim[i], rim[i + 1]],
            edge = (q: V3, z = 0): V3 => [...to([q[0], q[1]]), q[2] + z],
            [c, d] = [i + 1, i].map((k): V3 => [...to(wall(k, rim.length - 1)), rim[k][2]])
          for (const x of [m, out.hit]) {
            x.paint(SLABS)
            x.face([edge(b), edge(a), c])
            x.face([edge(a), d, c])
            x.face([edge(a), edge(b), edge(b, -0.4), edge(a, -0.4)])
          }
        }
      // walls, the end one with the gate
      for (const k of [-1, 1]) {
        both(strip(-0.4, 17, k * IN, k * OUT), -3, P, ASHLAR)
        if (fine) block(m, strip(-0.45, 17.05, k * (IN - 0.05), k * (OUT + 0.05)), 1.19, [1.27, 0.008], COPING)
      }
      both(strip(-0.75, -0.4, -OUT, OUT), 0, [1.2, 0], ASHLAR)
      both(strip(-0.75, -0.4, -OUT, -1.35), -3, [0, 0], ASHLAR)
      both(strip(-0.75, -0.4, 1.35, OUT), -3, [0, 0], ASHLAR)
      both(strip(-0.75, -0.62, -1.35, 1.35), -3, [0.02, 0], GATE)
      if (fine) {
        block(m, strip(-0.8, -0.35, -OUT - 0.05, OUT + 0.05), 1.19, [1.27, 0], COPING)
        for (let z = -2.2; z < -0.1; z += 0.3) block(m, strip(-0.63, -0.6, -1.33, 1.33), z, [z + 0.04, 0], DARK)
      }
    }
    // ---- the goods ramp: s = 0 at the first beam, the gate at s = 11 in the north-east
    {
      const { to, block, strip } = along([147.35, 58.4], [0.7, 0.714], [0.714, -0.7]),
        both = (ring: ST[], z0: number, z: Rise, side: Paint, lid?: Paint) => {
          block(m, ring, z0, z, side, lid)
          block(out.hit, ring, z0, z)
        }
      const L = -2.8, // inner faces of the walls
        R = 2,
        T = 0.35,
        RISE: Rise = [0.55, 0.02],
        TOP: Rise = [1.25, 0.02],
        END = 11
      const beds: [ST[], Rise][] = [
        [[[0.4, L - T], [0.4, -4.5], [2.6, -5.7], [END, -6], [END, L - T]], RISE], // prettier-ignore
        [[[0.4, R + T], [END, R + T], [END, 4.3], [0.4, 4.1]], [0.4, 0.04]], // prettier-ignore
        [[[END + T, -6.1], [16, -6.3], [16, 4], [END + T, 4.3]], [0.78, 0]], // prettier-ignore
      ]
      for (const [ring, z] of beds) both(ring, -4, z, ASHLAR, fine ? SOIL : LEAVES)
      both(strip(0.4, END + T, L - T, L), -4, TOP, ASHLAR)
      both(strip(0.4, END + T, R, R + T), -4, TOP, ASHLAR)
      both(strip(END, END + T, L, R), 0, [1.47, 0], ASHLAR)
      both(strip(END, END + T, L, -2.4), -4, [0, 0], ASHLAR)
      both(strip(END, END + T, 1.5, R), -4, [0, 0], ASHLAR)
      both(strip(END + 0.22, END + T, -2.4, 1.5), -4, [0.02, 0], GATE)
      both(strip(16, 16.3, -6.3, 4), 0, [1.3, 0], ASHLAR) // the low wall that closes the bed towards Ringoldsgasse
      if (fine) {
        for (const [a, b] of [[L - T, L], [R, R + T]] as const) block(m, strip(0.35, END + T, a - 0.05, b + 0.05), 1.2, [1.32, 0.02], COPING) // prettier-ignore
        block(m, strip(END - 0.05, END + T + 0.05, L - T, R + T), 1.4, [1.55, 0], COPING)
        block(m, strip(15.95, 16.35, -6.3, 4.05), 1.25, [1.37, 0], COPING)
        for (let z = -3; z < -0.1; z += 0.3) block(m, strip(END + 0.19, END + 0.23, -2.38, 1.48), z, [z + 0.04, 0], DARK)
        const r = random('goods ramp')
        for (const [ring, [a, b]] of beds) {
          const height = (x: number, y: number) => a + b * ((x - 147.35) * 0.7 + (y - 58.4) * 0.714)
          plantBed(m, { of: 'cover', p: ring.map(to), h: 0.5 }, height, r, () => true, () => {}) // prettier-ignore
        }
      }
      // ten beams across, as the aerial picture shows them
      for (let i = 0; i < 9; i++) {
        const s = 0.6 + i * 1.16
        block(m, strip(s, s + 0.24, L - T, R + T), 1.3 + 0.02 * s, [1.72, 0.02], CONCRETE, CONCRETE, true)
        block(out.hit, strip(s, s + 0.24, L - T, R + T), 1.3 + 0.02 * s, [1.72, 0.02])
      }
    }
    out.put(garden.build({ fine }), [...garden.at, garden.z! - 60])
    return out
  },
})
