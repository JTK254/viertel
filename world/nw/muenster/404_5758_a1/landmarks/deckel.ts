// Lids of concrete, a round one of iron and the row of narrow stones between footpath and court. The finished ground lies a few centimetres over the plain
// terrain, not everywhere the same, so these heights were read out of the built ground. Whoever changes the paving there has to read them anew.
import type { V3 } from '../../../../../kit/mesh.ts'

/** Four corners of each plate, and whether its frame is red with rust. */
export const PLATES: readonly (readonly [corners: readonly V3[], rusty: boolean])[] = [
  [
    [
      [41.417, 131.627, 62.435],
      [42.147, 131.797, 62.441],
      [42.023, 132.333, 62.44],
      [41.293, 132.163, 62.439],
    ],
    false,
  ],
  [
    [
      [12.326, 126.994, 62.396],
      [13.214, 127.137, 62.394],
      [13.074, 128.006, 62.444],
      [12.186, 127.863, 62.447],
    ],
    false,
  ],
  [
    [
      [60.885, 135.96, 62.35],
      [61.901, 136.224, 62.357],
      [61.715, 136.94, 62.378],
      [60.699, 136.676, 62.37],
    ],
    true,
  ],
]
/** Four corners of each grating: the gully beside the parking strip, red with rust, and three drains in the forecourt of the lecture halls. */
export const GRATES: readonly (readonly [corners: readonly V3[], rusty: boolean])[] = [
  [
    [
      [94.57, 139.493, 61.837],
      [95.087, 139.65, 61.832],
      [94.93, 140.167, 61.854],
      [94.413, 140.01, 61.857],
    ],
    true,
  ],
  [
    [
      [22.5, 172.85, 62.271],
      [23, 172.85, 62.276],
      [23, 173.19, 62.278],
      [22.5, 173.19, 62.271],
    ],
    false,
  ],
  [
    [
      [22.49, 163.09, 62.254],
      [22.95, 163.09, 62.258],
      [22.95, 163.41, 62.259],
      [22.49, 163.41, 62.255],
    ],
    false,
  ],
  [
    [
      [22.44, 154.36, 62.242],
      [22.86, 154.36, 62.249],
      [22.86, 154.78, 62.249],
      [22.44, 154.78, 62.243],
    ],
    false,
  ],
]
/** Corners of the gratings over the two light wells beside the porch of the IT centre, and the line of the edging stone before them. */
export const WELLS: readonly (readonly V3[])[] = [
  [
    [82.95, 171.6, 62.405],
    [88.65, 171.6, 62.369],
    [88.65, 172.9, 62.339],
    [82.95, 172.9, 62.333],
  ],
  [
    [72.705, 171.9, 62.316],
    [78.455, 171.9, 62.318],
    [78.455, 172.9, 62.346],
    [72.705, 172.9, 62.34],
  ],
]
export const EDGING: readonly V3[] = [
  [82.95, 171.17, 62.404],
  [84.35, 171.148, 62.393],
  [85.75, 171.126, 62.379],
  [87.15, 171.104, 62.367],
  [88.55, 171.082, 62.353],
  [89.95, 171.06, 62.34],
  [91.35, 171.038, 62.327],
  [92.75, 171.016, 62.314],
  [94.15, 170.994, 62.312],
  [95.55, 170.972, 62.313],
  [96.95, 170.95, 62.313],
]
/** Middle and height of the round lids in the forecourt. */
export const HATCHES: readonly V3[] = [
  [46.45, 161.95, 62.206],
  [64.1, 161.5, 62.296],
  [80.75, 161.2, 62.396],
  [89.3, 169.7, 62.33],
  [23.5, 171.5, 62.293],
  [23.2, 164.67, 62.263],
]
/** The same for a lid with a broad pale ring in the court of the halls. */
export const PALE: V3 = [32.45, 152.74, 62.36]
/** Corners of three slots across the rows of stones there. */
export const HOLES: readonly (readonly V3[])[] = [
  [
    [30.84, 134.26, 62.427],
    [30.994, 134.457, 62.425],
    [30.937, 134.501, 62.425],
    [30.783, 134.304, 62.427],
  ],
  [
    [32.604, 134.244, 62.432],
    [32.758, 134.441, 62.431],
    [32.701, 134.486, 62.43],
    [32.547, 134.288, 62.431],
  ],
  [
    [34.368, 134.228, 62.448],
    [34.523, 134.426, 62.445],
    [34.466, 134.47, 62.444],
    [34.312, 134.273, 62.446],
  ],
]
/** Middle and height of the cap over a valve in the cycle path. */
export const DISK: V3 = [73.8, 138.2, 62.252]
/** Middle, height, length and direction of each narrow stone. */
export const NARROW: readonly (readonly [x: number, y: number, z: number, long: number, turn: number])[] = [
  [28.313, 131.912, 62.445, 1.125, 0.022],
  [29.438, 131.938, 62.434, 1.125, 0.022],
  [30.5, 132.014, 62.439, 1.008, 0.128],
  [31.5, 132.143, 62.444, 1.008, 0.128],
  [32.5, 132.271, 62.448, 1.008, 0.128],
  [33.5, 132.4, 62.45, 1.008, 0.128],
  [34.5, 132.529, 62.451, 1.008, 0.128],
  [35.5, 132.657, 62.452, 1.008, 0.128],
  [36.5, 132.786, 62.453, 1.008, 0.128],
  [37.469, 132.887, 62.453, 0.94, 0.08],
  [38.406, 132.963, 62.451, 0.94, 0.08],
  [39.344, 133.037, 62.449, 0.94, 0.08],
  [40.281, 133.112, 62.448, 0.94, 0.08],
  [41.219, 133.188, 62.446, 0.94, 0.08],
  [42.156, 133.262, 62.444, 0.94, 0.08],
  [43.094, 133.337, 62.443, 0.94, 0.08],
  [44.031, 133.412, 62.441, 0.94, 0.08],
  [45.013, 133.572, 62.443, 1.054, 0.234],
  [46.037, 133.816, 62.446, 1.054, 0.234],
]
