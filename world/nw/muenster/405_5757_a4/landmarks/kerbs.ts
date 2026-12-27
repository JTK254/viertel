// The kerbs of Frauenstraße and the heights beside them. Several landmarks of this block lay stones along a kerb or stand things on the road, so
// the lines and the two heights live here on their own.
import type { Mesh, V2, V3 } from '../../../../../kit/mesh.ts'
import { mitres, type random } from '../../../../../kit/shapes.ts'
import { land } from './plans.ts'

const GRANITE = '#6a6a68'

/** The east kerb of Jüdefelderstraße, from the corner at the hornbeam to the school. The road lies on its left. */
export const NEXT_EAST: readonly V2[] = [
  [232.62, 138.46],
  [232.3, 137.95],
  [231.2, 137.72],
  [229.9, 138],
  [228.7, 138.25],
  [227.15, 139],
  [225.9, 139.25],
  [225.2, 139.85],
  [224.7, 141.1],
  [218.9, 152.1],
  [211.4, 166.2],
  [195, 197.1],
]
/** The road lies on the left. The same points as the carriageway in recipe.json. */
export const KERBS: readonly (readonly V2[])[] = [
  [
    [49.3, 119.6],
    [51, 120.1],
    [53, 120.2],
    [60, 120.5],
    [66, 120.74],
    [68.5, 121],
    [71.5, 121.22],
    [75, 121.36],
    [80, 121.48],
    [84, 121.6],
    [88, 121.8],
    [92, 121.98],
    [96, 122.14],
    [100, 122.3],
    [104, 122.42],
    [108, 122.43],
    [112, 122.32],
    [116, 122.12],
    [120, 121.9],
    [124, 121.45],
    [128, 120.9],
    [132, 120.38],
    [136, 119.8],
    [140, 119.22],
    [144, 118.7],
    [148, 118.13],
    [152, 117.5],
    [156, 117.02],
    [160, 116.6],
    [165, 116.42],
    [170, 116.4],
    [174, 116.46],
    [178, 116.68],
    [182, 116.9],
    [186, 117.24],
    [190, 117.6],
    [194, 118.1],
    [197, 118.6],
    [200, 119.25],
    [204, 120.08],
    [208, 120.93],
    [212, 121.93],
    [216, 123.2],
    [220, 124.55],
    [224, 126],
    [227.7, 127.72],
    [228.62, 128.12],
    [229.63, 128.21],
    [230.61, 127.99],
    [231.47, 127.47],
    [232.13, 126.7],
    [232.52, 125.76],
    [235.34, 113.97],
    [236.18, 109.12],
  ],
  [
    [221.5, 131.7],
    [220.3, 130.75],
    [216, 128.75],
    [212, 127.2],
    [207, 125.85],
    [202, 124.5],
    [197, 123.45],
    [190, 122.25],
    [184, 121.76],
    [176, 121.79],
    [172, 121.87],
    [168, 122],
    [164, 122.25],
    [160, 122.5],
    [156, 122.8],
    [152, 123.15],
    [148, 123.57],
    [145, 123.95],
    [142, 124.47],
    [138, 125.08],
    [134, 125.7],
    [130, 126.27],
    [126, 126.7],
    [123.8, 126.93],
    [122.2, 127.25],
    [121.2, 127.6],
    [120.3, 127.97],
    [119.6, 128.4],
    [119.1, 128.95],
    [118.75, 129.6],
    [118.62, 130.4],
    [118.75, 131.3],
    [119.05, 133],
  ],
  [
    [113.45, 133],
    [113.95, 132],
    [114.05, 131.2],
    [113.95, 130.6],
    [113.65, 130],
    [113.1, 129.35],
    [112.4, 128.85],
    [111.5, 128.5],
    [110.4, 128.33],
    [109, 128.32],
    [104, 128.5],
    [100, 128.65],
    [96, 128.73],
    [92, 128.8],
    [84, 128.86],
    [75, 128.88],
    [66, 128.88],
    [57, 128.87],
    [54.3, 128.97],
    [52.6, 129.6],
    [51.4, 130.9],
    [50.8, 132.5],
    [50.6, 134.5],
  ],
  [
    [250, 146.1],
    [248.3, 145.37],
    [247.9, 146.6],
    [246.98, 147.74],
    [232.96, 141.63],
    [232.85, 140.5],
    [232.75, 139.2],
    [232.62, 138.46],
  ],
  [
    [240.88, 114.86],
    [237.68, 128.24],
    [237.38, 129],
    [236.15, 131.4],
    [236.1, 132.41],
    [236.36, 133.39],
    [236.91, 134.23],
    [237.7, 134.86],
    [240.05, 136.18],
    [250, 140.44],
  ],
  // Schlossplatz, its east side
  [
    [48.3, 134.3],
    [48.05, 137],
    [47.85, 140],
    [47.75, 146],
    [47.72, 152],
    [47.7, 158],
    [47.6, 166],
    [47.4, 174],
    [47.15, 184],
    [46.9, 194],
    [46.7, 204],
    [46.55, 210],
    [46.92, 213.4],
  ],
]
/** Where the survey says that the kerb is lowered: middle and size, as the kit reads them. */
const LOWERED: readonly V3[] = [
  [38.39, 126.41, 6.4],
  [48.82, 126.26, 6.65],
  [149.12, 120.14, 5.2],
  [235.55, 136.63, 4.5],
  [43.83, 113.54, 5.9],
  // both ends of the Bäckergasse
  [41.33, 90.18, 6.8],
  [169.02, 37.35, 6.1],
  // Krummer Timpen: the yards behind its houses
  [165.48, 28.01, 5.2],
  [197.74, 68.41, 5.7],
  [214.66, 81.48, 6.3],
]
export const rise = (x: number, y: number) =>
    LOWERED.reduce((k, [a, b, c]) => Math.min(k, Math.max(0, Math.min(1, (Math.hypot(x - a, y - b) / c - 0.9) / 0.45))), 1),
  /** Heights of the carriageway and of the pavement beside it. */
  road = (x: number, y: number) => land(x, y) - 0.06 * rise(x, y),
  walk = (x: number, y: number) => land(x, y) + 0.06 * rise(x, y),
  /** Frauenstraße has slabs and kerbs of its own (fahrbahn.ts). They keep their height where the survey lets the kerb drop in mid-street. */
  pave = (x: number, y: number) => (x > 56 && y > 112 && y < 146 ? land(x, y) + 0.06 : walk(x, y))
/** A line `d` metres to the right of another. */
export const beside = (l: readonly V2[], d: number): V2[] => {
  const off = mitres(l, false)
  return l.map((q, i): V2 => [q[0] + off[i][0] * d, q[1] + off[i][1] * d])
}
/** At most a metre between two points, as long as a kerbstone. */
export const stones = (l: readonly V2[]) =>
  l.flatMap((q, i): V2[] => {
    if (!i) return [q]
    const a = l[i - 1],
      n = Math.max(1, Math.round(Math.hypot(q[0] - a[0], q[1] - a[1])))
    return Array.from({ length: n }, (_, k): V2 => [a[0] + ((q[0] - a[0]) * (k + 1)) / n, a[1] + ((q[1] - a[1]) * (k + 1)) / n])
  })
/** The kit lays kerbs of light concrete. These lie over them, a hair wider and higher, every stone its own shade. */
export function kerb(m: Mesh, line: readonly V2[], r: ReturnType<typeof random>, tint = GRANITE, walk = pave) {
  const p = stones(line),
    off = mitres(p, false),
    at = (i: number, d: number, z: number): V3 => [p[i][0] + off[i][0] * d, p[i][1] + off[i][1] * d, z]
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [i, i + 1].map(k => ({ k, foot: road(...p[k]) - 0.02, top: walk(...p[k]) + 0.021, slab: walk(...p[k]) }))
    m.paint({ mat: 'concrete', tint, k: r.range(0.86, 1.1) })
    m.face([at(a.k, -0.022, a.foot), at(a.k, -0.02, a.top - 0.014), at(b.k, -0.02, b.top - 0.014), at(b.k, -0.022, b.foot)])
    m.face([at(a.k, -0.02, a.top - 0.014), at(a.k, -0.004, a.top), at(b.k, -0.004, b.top), at(b.k, -0.02, b.top - 0.014)])
    m.face([at(a.k, -0.004, a.top), at(a.k, 0.15, a.top), at(b.k, 0.15, b.top), at(b.k, -0.004, b.top)])
    m.face([at(a.k, 0.15, a.top), at(a.k, 0.172, a.slab - 0.004), at(b.k, 0.172, b.slab - 0.004), at(b.k, 0.15, b.top)])
  }
}
