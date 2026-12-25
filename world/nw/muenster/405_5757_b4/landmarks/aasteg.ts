import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, sweep } from '../../../../../kit/shapes.ts'

const iron: Paint = { mat: 'metal', tint: '#465351' }
const edge: Paint = { mat: 'metal', tint: '#81827a' }
const concrete: Paint = { mat: 'concrete', tint: '#958d7e' }
const length = 26.736

// Both surveyed landings and the line of the Aa path determine the rise.
// The bridge crosses the path at stations 19.1–21.9 m. A straight line
// between landings would leave only 1.4 m of headroom there.
const stations = [
  [0, 0.145],
  [6, 0.65],
  [12, 1.13],
  [16, 1.29],
  [19, 1.38],
  [21, 1.38],
  [22.5, 1.32],
  [length, 0.74],
]
function level(at: number) {
  for (let i = 1; i < stations.length; i++) {
    const [x, z] = stations[i],
      [u, v] = stations[i - 1]
    if (at <= x) return v + ((z - v) * (at - u)) / (x - u)
  }
  return 0.74
}

function member(m: Mesh, y: number, w: number, lo: number, hi: number, finish: Paint) {
  const path = stations.map(([x, z]): V3 => [x, y, z])
  const h = w / 2
  sweep(
    m,
    path,
    [
      [h, lo],
      [h, hi],
      [-h, hi],
      [-h, lo],
      [h, lo],
    ],
    0,
    finish,
  )
}

export default landmark({
  title: 'Fußsteg über die Aa',
  sources: [
    'OSM footbridge and Geobasis NRW terrain in the survey for 405_5757_b4, landings 117.11,85.85 and 133.97,65.10. Rail detailing and the intermediate rise are inferred.',
  ],
  at: [117.11, 85.85],
  bearing: 230.9051,
  z: 54,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    member(m, 0, 2.4, -0.16, 0, 'asphalt')
    member(out.hit, 0, 2.4, -0.16, 0, 'asphalt')
    const upright = new Part()
    box(upright.m, [0, 0, -0.02], 0.065, 0.06, 1.09, 0, iron)
    if (fine) {
      box(upright.m, [0, 0, 0.03], 0.155, 0.115, 0.03, 0, edge)
      box(upright.m, [0, 0, 0.063], 0.09, 0.08, 0.09, 0, iron)
    }
    for (const sign of [-1, 1]) {
      const y = sign * 1.12
      member(out.hit, y, 0.085, 0, 1.1, iron)
      member(m, y, 0.155, -0.19, 0.035, iron)
      member(m, y, 0.087, 1.04, 1.105, edge)
      member(m, y, 0.042, 0.15, 0.19, iron)
      for (let j = 0; j <= 16; j++) {
        const x = 0.1 + ((length - 0.2) * j) / 16
        out.put(upright, [x, y, level(x)])
        if (fine && j < 16)
          for (let k = 1; k < 14; k++) {
            const u = x + ((length - 0.2) * k) / (16 * 14)
            box(m, [u, y, level(u) + 0.175], 0.018, 0.025, 0.88, 0, iron)
          }
      }
      if (fine) {
        member(m, sign * 0.88, 0.075, -0.275, -0.14, iron)
        member(m, sign * 0.88, 0.18, -0.287, -0.265, edge)
      }
    }
    for (const x of [6.9, 22.72]) {
      const z = level(x) - 0.165
      box(m, [x, 0, z - 2.45], 0.55, 2.26, 2.47, 0, concrete)
      box(out.hit, [x, 0, z - 2.45], 0.55, 2.26, 2.47)
      if (fine) box(m, [x, 0, z - 0.31], 0.73, 2.37, 0.17, 0, concrete)
    }
    return out
  },
})
