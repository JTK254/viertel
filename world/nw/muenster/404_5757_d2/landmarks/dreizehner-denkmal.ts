// The regimental monument on the Promenade: a sandstone pyramid on two stone balls and a slab. The surface model gives its place and height.
// Its reliefs, cross and inscriptions stay out: the sculptor could not be established (spec/RULES.md). Two plain recessed fields mark the place.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe } from '../../../../../kit/shapes.ts'

const STONE: Paint = { mat: 'stone', tint: '#b39c78' },
  STEP: Paint = { mat: 'stone', tint: '#9a8a72' }

export default landmark({
  title: 'Dreizehner-Denkmal',
  sources: [
    'Geobasis NRW: DOM1, DOP',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Promenade,_Kriegerehrenmal_%22Dreizehner-Denkmal%22_--_2020_--_7638.jpg',
    'https://commons.wikimedia.org/wiki/File:Promenade_Dreizehnerdenkmal_A_IMG_0394.jpg',
  ],
  at: [184.5, 27.3],
  bearing: 45,
  z: 62.82,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    box(m, [0, 0, -0.5], 3.6, 2.7, 0.72, 0, STEP)
    box(m, [0, 0, 0.22], 1.75, 1.15, 0.5, 0, STONE)
    for (const x of [-0.98, 0.98])
      lathe(
        m,
        [x, 0, 0.22],
        Array.from(
          { length: 9 },
          (_, i) => [Math.max(0.001, 0.27 * Math.sin((i * Math.PI) / 8)), 0.27 - 0.27 * Math.cos((i * Math.PI) / 8)] as const,
        ),
        fine ? 18 : 6,
        STEP,
      )
    // the body tapers: 2.5 × 1.75 m at the foot, 0.42 × 0.36 m at the top
    const z0 = 0.72,
      z1 = 4.35,
      at = (x: number, y: number, k: number): V3 => {
        const w = 1.25 + (0.21 - 1.25) * k,
          d = 0.875 + (0.18 - 0.875) * k
        return [x * w, y * d, z0 + (z1 - z0) * k]
      },
      sides = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]
    const cuts = fine ? 9 : 1
    // a darker body behind the joints, so that no light falls through them
    if (fine)
      for (let i = 0; i < 4; i++) {
        const [a, b] = [sides[i], sides[(i + 1) % 4]].map(q => [q[0] * 0.985, q[1] * 0.98])
        m.face([at(a[0], a[1], 0), at(b[0], b[1], 0), at(b[0], b[1], 1), at(a[0], a[1], 1)], STEP)
      }
    for (let c = 0; c < cuts; c++)
      for (let i = 0; i < 4; i++) {
        const a = sides[i],
          b = sides[(i + 1) % 4],
          k0 = c / cuts + (fine && c ? 0.0025 : 0),
          k1 = (c + 1) / cuts
        m.face([at(a[0], a[1], k0), at(b[0], b[1], k0), at(b[0], b[1], k1), at(a[0], a[1], k1)], STONE)
      }
    m.face(sides.map(q => at(q[0], q[1], 0)).reverse(), STONE)
    m.face(
      sides.map(q => at(q[0], q[1], 1)),
      STONE,
    )
    if (fine)
      for (const s of [-1, 1]) {
        // sunk field, framed by four thin strips, where a relief sits in reality
        const k = 0.115,
          a = at(-0.78, s, k),
          b = at(0.78, s, k),
          c = at(0.74, s, k + 0.2),
          d = at(-0.74, s, k + 0.2),
          n = s * 0.045,
          o = (q: V3): V3 => [q[0], q[1] + n, q[2]]
        const f = new Face([0, s * 0.8, 0], [0, s, 0])
        for (const [p, q] of [
          [a, b],
          [b, c],
          [c, d],
          [d, a],
        ]) {
          const r = s < 0 ? [p, q, o(q), o(p)] : [q, p, o(p), o(q)]
          m.face(r, STEP)
        }
        f.block(m, -1.05, z0 + 0.22, 1.05, z0 + 0.32, -0.1, 0.12, STEP)
      }
    box(out.hit, [0, 0, -0.5], 3.6, 2.7, 0.72)
    box(out.hit, [0, 0, 0.2], 2.3, 1.6, 2.6)
    return out
  },
})
