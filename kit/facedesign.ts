// What the front and the rear of each kind of car look like: lamps, grille, air intakes, plates, reflectors, pipes. Outlines are drawn as in
// kit/cardesign.ts; lamps and what else sits at the corners in `nose` and `heel`. Where the trims differ, the plain car comes first.
import type { Drawn, Outline } from './cardesign.ts'
import type { CarKind } from './cars.ts'

/** A light unit: a silver `bowl` around a cap, the same squarish as a `box`, a `lens` of glass in a ring, or a small squarish `cell`; its
 *  middle, half its width, and its height as a share of that. */
export type Light = readonly [what: 'bowl' | 'box' | 'lens' | 'cell', u: number, z: number, r: number, flat?: number]
/** A line of light with half its width; `far`: the same at walking distance, where a narrow slit had better be one tone. */
export type Guide = readonly [line: Outline, half: number, far?: number]
/** Level bars: height, half their thickness, and where they begin if not in the middle. */
export type Bars = readonly (readonly [z: number, half: number, from?: number])[]
/** Which trim has a part; the other one has paint in its place. Left out: both have it. */
export type Only = { only?: 0 | 1 }
type Trims<T> = readonly [plain: T, dressed: T]
type Spot = readonly [number, number]
/** A small rectangle: the middle of its two ends and half its height. */
export type Field = readonly [from: Spot, to: Spot, half: number]
export type Face = {
  /** `second`: a further part of the lamp elsewhere. */
  lamp: { outline: Outline; second?: Outline; inside: Trims<{ lights: Light[]; guides: Guide[] }> }
  /** `second`: its part beyond the gap of the tailgate. `clear`: the window for the white light. `guides` shine when braking. */
  tail: { outline: Outline; second?: Outline; clear: Field; guides: Trims<Guide[]> }
  /** Gloss black field that joins the lamps to the grille (`nose`). */ mask?: { outline: Outline } & Only
  /** `ring`: width of the frame around it, bright on the dressed-up car. */ grille: { outline: Outline; bars: Bars; ring?: number }
  intake?: { outline: Outline; bars: Bars }
  /** Air slots at the corners. */ duct?: { outline: Outline; bars: Bars } & Only
  /** Bezel with a fog lamp in it. */ fog?: { outline: Outline; lens: readonly [u: number, z: number, r: number] } & Only
  /** Height of the middle of the number plates. `within`: the front one hangs in the grille, on black plastic. */
  plates: { front: number; rear: number; within?: true }
  /** The place pressed in for the rear plate, and how deep it is at its highest point. */ recess: Outline
  sunk: number
  /** Strip over the rear plate: half its length, height. */ grip?: Spot
  /** Ribbed field low in the rear bumper. */ ribs?: { outline: Outline; bars: Bars }
  reflector: Field
  /** Rear fog lamp, on the left only. */ mist?: Field
  /** Badge: its height in front and at the rear, half its width, its height as a share of that. `square` above 2: squarish. `tint` #ffffff is
   *  the paint of the car. A coloured oval would look like the sign of a real maker. */
  badge: { front: number; rear: number; r: number; flat?: number; square?: number; sides?: number; tint?: string }
  /** Rear wiper from its tip to the pivot, on the right half only. */ wiper?: Outline
  /** Pipes of the dressed-up car: x and z, and the upper edge of the black around them. */
  exhaust?: readonly [shape: 'round' | 'oval', x: number, z: number, top: number]
  /** Lids over the threads for the tow hook, on the right: x and z. */ tow?: { front?: Spot; rear?: Spot }
  /** Thin strips with half their width, and what they are made of on each trim. */
  accents: readonly (readonly [...Drawn, half: number, plain: Trim, dressed: Trim])[]
  /** Third brake lamp in the rear window, at this height; otherwise it sits in the spoiler. */ third?: number
}
type Trim = 'satin' | 'gloss' | 'plastic' | null

export const FACES = {
  // slim swept lamps that run into a narrow slot; the dressed-up car breathes through upright slots at the corners
  hatch: {
    lamp: {
      outline: [
        [0.47, 0.66, 0.01],
        [0.7, 0.65, 0.1],
        [0.95, 0.652, 0.06],
        [1.07, 0.682, 0.05],
        [1.17, 0.792, 0.012],
        [1.0, 0.774, 0.08],
        [0.8, 0.744, 0.08],
        [0.6, 0.727, 0.06],
        [0.474, 0.722, 0.01],
      ],
      inside: [
        {
          lights: [
            ['lens', 0.79, 0.698, 0.036],
            ['bowl', 0.655, 0.69, 0.025],
          ],
          guides: [
            [
              [
                [0.87, 0.67],
                [0.98, 0.678, 0.05],
                [1.06, 0.72, 0.03],
                [1.115, 0.774],
              ],
              0.005,
            ],
          ],
        },
        {
          lights: [
            ['cell', 0.7, 0.697, 0.024, 0.85],
            ['cell', 0.775, 0.702, 0.025, 0.85],
            ['cell', 0.855, 0.709, 0.026, 0.85],
          ],
          guides: [
            [
              [
                [0.5, 0.67],
                [0.7, 0.662, 0.08],
                [0.94, 0.665, 0.06],
                [1.055, 0.693, 0.05],
                [1.135, 0.778],
              ],
              0.0065,
            ],
          ],
        },
      ],
    },
    tail: {
      outline: [
        [0.6, 0.836, 0.012],
        [0.84, 0.822, 0.03],
        [0.935, 0.752, 0.03],
        [1.15, 0.742, 0.05],
        [1.235, 0.79, 0.05],
        [1.3, 0.872, 0.01],
        [1.285, 0.889, 0.008],
        [1.0, 0.9, 0.1],
        [0.6, 0.902, 0.012],
      ],
      clear: [[0.635, 0.8595], [0.79, 0.853], 0.0143],
      guides: [
        [
          [
            [
              [0.835, 0.862],
              [1.13, 0.854],
            ],
            0.022,
          ],
        ],
        [
          [
            [
              [0.63, 0.885],
              [0.95, 0.884, 0.1],
              [1.255, 0.872, 0.02],
              [1.17, 0.764, 0.03],
              [0.965, 0.77],
            ],
            0.0065,
          ],
        ],
      ],
    },
    mask: {
      outline: [
        [-0.1, 0.65],
        [0.475, 0.652],
        [0.475, 0.728],
        [-0.1, 0.732],
      ],
      only: 1,
    },
    grille: {
      outline: [
        [-0.1, 0.662],
        [0.452, 0.662, 0.006],
        [0.452, 0.716, 0.006],
        [-0.1, 0.722],
      ],
      bars: [[0.692, 0.007]],
    },
    intake: {
      outline: [
        [-0.1, 0.232],
        [0.68, 0.232, 0.03],
        [0.58, 0.392, 0.05],
        [-0.1, 0.392],
      ],
      bars: [
        [0.285, 0.0075],
        [0.34, 0.0075],
      ],
    },
    duct: {
      outline: [
        [0.925, 0.28, 0.02],
        [1.0, 0.275, 0.02],
        [1.05, 0.47, 0.02],
        [0.99, 0.51, 0.02],
      ],
      bars: [],
      only: 1,
    },
    fog: {
      outline: [
        [0.73, 0.325, 0.03],
        [0.9, 0.325, 0.03],
        [0.92, 0.43, 0.03],
        [0.76, 0.425, 0.03],
      ],
      lens: [0.83, 0.377, 0.037],
      only: 0,
    },
    plates: { front: 0.468, rear: 0.505 },
    recess: [
      [-0.1, 0.434],
      [0.285, 0.434, 0.02],
      [0.292, 0.576, 0.02],
      [-0.1, 0.576],
    ],
    sunk: 0.016,
    ribs: {
      outline: [
        [-0.1, 0.215],
        [0.36, 0.215, 0.02],
        [0.33, 0.325, 0.02],
        [-0.1, 0.325],
      ],
      bars: [
        [0.243, 0.008],
        [0.27, 0.008],
        [0.297, 0.008],
      ],
    },
    reflector: [[0.66, 0.452], [0.8, 0.452], 0.016],
    wiper: [
      [0.43, 1.062],
      [0.05, 1.05],
    ],
    exhaust: ['oval', 0.53, 0.27, 0.331],
    tow: { front: [0.4, 0.45], rear: [0.42, 0.5] },
    accents: [
      [
        'nose',
        [
          [0, 0.657],
          [0.468, 0.66],
        ],
        0.0045,
        null,
        'satin',
      ],
      [
        'heel',
        [
          [0, 0.872],
          [0.598, 0.87],
        ],
        0.009,
        null,
        'gloss',
      ],
    ],
    badge: { front: 0.775, rear: 0.795, r: 0.038 },
  },
  // flat lamps with a step in the lower edge and two rods of light, a wide low grille, a thin line of light from lamp to lamp at the rear
  saloon: {
    lamp: {
      outline: [
        [0.5, 0.668, 0.008],
        [0.715, 0.662, 0.03],
        [0.775, 0.608, 0.025],
        [0.98, 0.606, 0.05],
        [1.08, 0.642, 0.05],
        [1.19, 0.778, 0.012],
        [1.0, 0.757, 0.1],
        [0.8, 0.729, 0.1],
        [0.505, 0.704, 0.01],
      ],
      inside: [
        {
          lights: [
            ['lens', 0.85, 0.676, 0.036],
            ['lens', 0.952, 0.682, 0.036],
          ],
          guides: [
            [
              [
                [0.79, 0.6225],
                [0.97, 0.6205, 0.06],
                [1.06, 0.654, 0.05],
                [1.13, 0.744],
              ],
              0.0055,
            ],
          ],
        },
        {
          lights: [
            ['cell', 0.83, 0.671, 0.025, 0.85],
            ['cell', 0.912, 0.673, 0.025, 0.85],
            ['cell', 0.994, 0.68, 0.025, 0.85],
          ],
          guides: [
            [
              [
                [0.525, 0.6925],
                [0.62, 0.7, 0.04],
                [0.8, 0.718, 0.08],
                [1.0, 0.746, 0.08],
                [1.145, 0.765],
              ],
              0.0045,
            ],
            [
              [
                [0.79, 0.6235],
                [0.97, 0.6215, 0.05],
                [1.06, 0.654, 0.05],
                [1.125, 0.737],
              ],
              0.0055,
            ],
          ],
        },
      ],
    },
    tail: {
      outline: [
        [-0.1, 0.908],
        [0.54, 0.904, 0.05],
        [0.66, 0.838, 0.04],
        [1.1, 0.82, 0.08],
        [1.24, 0.842, 0.05],
        [1.345, 0.918, 0.01],
        [1.1, 0.932, 0.1],
        [0.8, 0.942, 0.1],
        [-0.1, 0.95],
      ],
      clear: [[0.7, 0.867], [0.855, 0.86], 0.0155],
      guides: [
        [
          [
            [
              [0, 0.93],
              [0.5, 0.927],
              [0.85, 0.92, 0.1],
              [1.1, 0.912, 0.1],
              [1.3, 0.904],
            ],
            0.0075,
          ],
        ],
        [
          [
            [
              [0, 0.93],
              [0.5, 0.927],
              [0.85, 0.92, 0.1],
              [1.1, 0.912, 0.1],
              [1.3, 0.904],
            ],
            0.006,
          ],
          [
            [
              [0.92, 0.842],
              [1.1, 0.836, 0.08],
              [1.2, 0.85, 0.05],
              [1.275, 0.892],
            ],
            0.006,
          ],
        ],
      ],
    },
    grille: {
      outline: [
        [-0.1, 0.25],
        [0.585, 0.25, 0.04],
        [0.665, 0.318, 0.04],
        [0.545, 0.588, 0.035],
        [-0.1, 0.598],
      ],
      bars: [
        [0.336, 0.009],
        [0.43, 0.009, 0.27],
        [0.522, 0.009],
      ],
      ring: 0.008,
    },
    duct: {
      outline: [
        [0.76, 0.25, 0.02],
        [1.035, 0.25, 0.03],
        [1.08, 0.42, 0.02],
        [1.035, 0.45, 0.02],
        [0.93, 0.32, 0.06],
      ],
      bars: [],
    },
    plates: { front: 0.43, rear: 0.79, within: true },
    recess: [
      [-0.1, 0.719],
      [0.285, 0.719, 0.02],
      [0.292, 0.861, 0.02],
      [-0.1, 0.861],
    ],
    sunk: 0.016,
    grip: [0.285, 0.876],
    ribs: {
      outline: [
        [-0.1, 0.215],
        [0.4, 0.215, 0.02],
        [0.37, 0.32, 0.02],
        [-0.1, 0.32],
      ],
      bars: [
        [0.25, 0.009],
        [0.285, 0.009],
      ],
    },
    reflector: [[0.7, 0.435], [0.88, 0.435], 0.015],
    exhaust: ['oval', 0.58, 0.275, 0.337],
    tow: { front: [0.69, 0.5], rear: [0.45, 0.45] },
    accents: [
      [
        'nose',
        [
          [0, 0.682],
          [0.51, 0.686],
        ],
        0.006,
        'gloss',
        'satin',
      ],
      [
        'nose',
        [
          [0.785, 0.262],
          [1.01, 0.262, 0.03],
          [1.052, 0.4],
        ],
        0.005,
        'gloss',
        'satin',
      ],
    ],
    third: 1.296,
    badge: { front: 0.682, rear: 0.929, r: 0.05, flat: 0.34, square: 3, sides: 12, tint: '#c4cace' },
  },
  van: {
    lamp: {
      outline: [
        [0.545, 0.732, 0.03],
        [0.8, 0.716, 0.1],
        [1.0, 0.726, 0.06],
        [1.09, 0.8, 0.05],
        [1.13, 0.968, 0.015],
        [0.95, 0.946, 0.1],
        [0.75, 0.926, 0.1],
        [0.535, 0.918, 0.015],
      ],
      inside: [
        {
          lights: [
            ['box', 0.945, 0.843, 0.092, 0.86],
            ['box', 0.7, 0.831, 0.078, 0.95],
          ],
          guides: [],
        },
        {
          lights: [
            ['lens', 0.895, 0.838, 0.058],
            ['lens', 0.72, 0.832, 0.054],
          ],
          guides: [
            [
              [
                [0.568, 0.898],
                [0.568, 0.756, 0.03],
                [0.8, 0.738, 0.08],
                [0.985, 0.748, 0.04],
                [1.055, 0.815, 0.03],
                [1.095, 0.94],
              ],
              0.0065,
            ],
          ],
        },
      ],
    },
    tail: {
      outline: [
        [0.813, 0.925, 0.03],
        [1.09, 0.918, 0.04],
        [1.13, 1.0, 0.1],
        [1.12, 1.3, 0.1],
        [1.085, 1.44, 0.03],
        [0.873, 1.452, 0.03],
        [0.843, 1.25, 0.2],
      ],
      clear: [[0.8565, 1.1425], [1.0375, 1.1375], 0.0325],
      guides: [
        [
          [
            [
              [0.94, 1.225],
              [0.953, 1.41],
            ],
            0.036,
          ],
        ],
        [
          [
            [
              [0.905, 1.422],
              [1.06, 1.414, 0.03],
              [1.083, 1.25, 0.1],
              [1.09, 1.0, 0.06],
              [1.055, 0.95, 0.03],
              [0.85, 0.955],
            ],
            0.008,
          ],
        ],
      ],
    },
    grille: {
      outline: [
        [-0.1, 0.72],
        [0.43, 0.72, 0.03],
        [0.5, 0.775, 0.04],
        [0.5, 0.9, 0.02],
        [-0.1, 0.912],
      ],
      bars: [
        [0.782, 0.012],
        [0.845, 0.012],
      ],
      ring: 0.008,
    },
    intake: {
      outline: [
        [-0.1, 0.268],
        [0.66, 0.268, 0.04],
        [0.6, 0.45, 0.05],
        [-0.1, 0.45],
      ],
      bars: [
        [0.33, 0.009],
        [0.39, 0.009],
      ],
    },
    fog: {
      outline: [
        [0.8, 0.35, 0.03],
        [0.97, 0.35, 0.03],
        [0.985, 0.46, 0.03],
        [0.82, 0.46, 0.03],
      ],
      lens: [0.89, 0.405, 0.042],
      only: 1,
    },
    plates: { front: 0.56, rear: 0.93 },
    recess: [
      [-0.1, 0.859],
      [0.285, 0.859, 0.02],
      [0.292, 1.001, 0.02],
      [-0.1, 1.001],
    ],
    sunk: 0.016,
    grip: [0.4, 1.018],
    ribs: {
      outline: [
        [-0.1, 0.225],
        [0.42, 0.225, 0.02],
        [0.4, 0.32, 0.02],
        [-0.1, 0.32],
      ],
      bars: [
        [0.255, 0.009],
        [0.29, 0.009],
      ],
    },
    reflector: [[0.78, 0.5075], [0.92, 0.5075], 0.0175],
    wiper: [
      [0.46, 1.268],
      [0.05, 1.25],
    ],
    tow: { front: [0.45, 0.6], rear: [0.5, 0.55] },
    accents: [],
    badge: { front: 0.814, rear: 1.1, r: 0.055, flat: 0.7, square: 4, sides: 16, tint: '#4a1010' },
  },
  // level lamps with blunt ends beside a broad six-cornered grille
  estate: {
    lamp: {
      outline: [
        [0.592, 0.618, 0.014],
        [0.8, 0.618, 0.1],
        [1.0, 0.63, 0.05],
        [1.098, 0.664, 0.04],
        [1.145, 0.79, 0.015],
        [0.95, 0.757, 0.1],
        [0.75, 0.736, 0.08],
        [0.546, 0.722, 0.012],
      ],
      inside: [
        {
          lights: [
            ['box', 0.88, 0.681, 0.055, 0.74],
            ['box', 0.7, 0.671, 0.055, 0.7],
            ['bowl', 1.032, 0.696, 0.028],
          ],
          guides: [
            [
              [
                [0.585, 0.711],
                [0.75, 0.7225, 0.06],
                [0.95, 0.7435, 0.06],
                [1.105, 0.77],
              ],
              0.0045,
            ],
          ],
        },
        {
          lights: [
            ['cell', 0.725, 0.673, 0.029, 0.9],
            ['cell', 0.82, 0.676, 0.029, 0.9],
            ['cell', 0.915, 0.683, 0.029, 0.9],
          ],
          guides: [
            [
              [
                [0.66, 0.632],
                [0.602, 0.632, 0.012],
                [0.57, 0.709, 0.012],
                [0.75, 0.722, 0.06],
                [0.95, 0.742, 0.06],
                [1.1, 0.768],
              ],
              0.0055,
            ],
          ],
        },
      ],
    },
    tail: {
      outline: [
        [0.572, 0.818, 0.01],
        [0.9, 0.802, 0.08],
        [1.14, 0.792, 0.06],
        [1.27, 0.808, 0.04],
        [1.335, 0.892, 0.01],
        [1.32, 0.906, 0.008],
        [1.0, 0.917, 0.1],
        [0.568, 0.922, 0.01],
      ],
      clear: [[0.605, 0.8455], [0.77, 0.8385], 0.016],
      guides: [
        [
          [
            [
              [0.83, 0.862],
              [1.15, 0.854],
            ],
            0.022,
          ],
        ],
        [
          [
            [
              [0.6, 0.902],
              [0.95, 0.9, 0.1],
              [1.29, 0.888],
            ],
            0.0055,
          ],
          [
            [
              [0.82, 0.822],
              [1.12, 0.81, 0.06],
              [1.24, 0.822],
            ],
            0.0055,
          ],
        ],
      ],
    },
    grille: {
      outline: [
        [-0.1, 0.556],
        [0.46, 0.556, 0.025],
        [0.54, 0.645, 0.015],
        [0.505, 0.712, 0.015],
        [-0.1, 0.72],
      ],
      bars: [
        [0.597, 0.0075],
        [0.638, 0.0075],
        [0.679, 0.0075],
      ],
      ring: 0.009,
    },
    intake: {
      outline: [
        [-0.1, 0.236],
        [0.76, 0.236, 0.03],
        [0.8, 0.29, 0.03],
        [0.72, 0.352, 0.03],
        [-0.1, 0.352],
      ],
      bars: [[0.294, 0.008]],
    },
    fog: {
      outline: [
        [0.86, 0.3, 0.03],
        [1.02, 0.3, 0.03],
        [1.04, 0.4, 0.03],
        [0.875, 0.395, 0.03],
      ],
      lens: [0.95, 0.349, 0.037],
      only: 1,
    },
    plates: { front: 0.47, rear: 0.8 },
    recess: [
      [-0.1, 0.729],
      [0.285, 0.729, 0.02],
      [0.292, 0.871, 0.02],
      [-0.1, 0.871],
    ],
    sunk: 0.016,
    grip: [0.44, 0.889],
    ribs: {
      outline: [
        [-0.1, 0.215],
        [0.4, 0.215, 0.02],
        [0.37, 0.325, 0.02],
        [-0.1, 0.325],
      ],
      bars: [
        [0.25, 0.009],
        [0.288, 0.009],
      ],
    },
    reflector: [[0.68, 0.446], [0.86, 0.446], 0.016],
    wiper: [
      [0.44, 1.078],
      [0.05, 1.066],
    ],
    exhaust: ['round', 0.56, 0.272, 0.331],
    tow: { front: [0.4, 0.44], rear: [0.45, 0.45] },
    accents: [
      [
        'side',
        [
          [0.76, 0.262],
          [-0.88, 0.268],
        ],
        0.0055,
        null,
        'satin',
      ],
    ],
    badge: { front: 0.765, rear: 0.947, r: 0.031, square: 4, sides: 12 },
  },
  // lamps in two parts: a slit for daylight under the bonnet, the headlamp below it in a black corner of the bumper
  suv: {
    lamp: {
      outline: [
        [0.515, 0.881, 0.008],
        [0.8, 0.887, 0.1],
        [1.02, 0.9, 0.06],
        [1.22, 0.936, 0.015],
        [1.24, 0.966, 0.012],
        [1.02, 0.946, 0.08],
        [0.8, 0.926, 0.1],
        [0.518, 0.917, 0.008],
      ],
      second: [
        [0.745, 0.52, 0.02],
        [0.975, 0.512, 0.03],
        [1.01, 0.555, 0.02],
        [0.997, 0.642, 0.02],
        [0.77, 0.626, 0.02],
      ],
      inside: [
        {
          lights: [
            ['bowl', 0.84, 0.573, 0.042],
            ['bowl', 0.95, 0.576, 0.026],
          ],
          guides: [
            [
              [
                [0.54, 0.9],
                [0.8, 0.9065, 0.1],
                [1.02, 0.923, 0.06],
                [1.19, 0.947],
              ],
              0.0075,
              0.013,
            ],
          ],
        },
        {
          lights: [
            ['lens', 0.825, 0.572, 0.036],
            ['lens', 0.935, 0.577, 0.034],
          ],
          guides: [
            [
              [
                [0.54, 0.9],
                [0.8, 0.9065, 0.1],
                [1.02, 0.923, 0.06],
                [1.19, 0.947],
              ],
              0.0095,
              0.013,
            ],
          ],
        },
      ],
    },
    tail: {
      outline: [
        [0.89, 0.812, 0.03],
        [1.14, 0.802, 0.06],
        [1.215, 0.85, 0.06],
        [1.262, 1.0, 0.02],
        [1.235, 1.028, 0.012],
        [1.0, 1.038, 0.1],
        [0.765, 1.042, 0.02],
        [0.775, 0.972, 0.02],
        [0.855, 0.955, 0.03],
      ],
      clear: [[0.8, 1.0025], [0.925, 0.9965], 0.018],
      guides: [
        [
          [
            [
              [0.93, 0.9],
              [1.15, 0.9],
            ],
            0.034,
          ],
        ],
        [
          [
            [
              [0.98, 1.02],
              [1.215, 1.005, 0.03],
              [1.165, 0.835, 0.05],
              [0.93, 0.838],
            ],
            0.008,
          ],
        ],
      ],
    },
    mask: {
      outline: [
        [0.7, 0.48, 0.03],
        [1.01, 0.47, 0.04],
        [1.05, 0.53, 0.03],
        [1.035, 0.668, 0.03],
        [0.75, 0.65, 0.03],
      ],
    },
    grille: {
      outline: [
        [-0.1, 0.7],
        [0.425, 0.7, 0.03],
        [0.485, 0.765, 0.04],
        [0.49, 0.9, 0.02],
        [-0.1, 0.908],
      ],
      bars: [
        [0.768, 0.014],
        [0.838, 0.014],
      ],
      ring: 0.009,
    },
    intake: {
      outline: [
        [-0.1, 0.372],
        [0.68, 0.372, 0.03],
        [0.62, 0.488, 0.04],
        [-0.1, 0.488],
      ],
      bars: [[0.43, 0.009]],
    },
    plates: { front: 0.587, rear: 0.895 },
    recess: [
      [-0.1, 0.824],
      [0.285, 0.824, 0.02],
      [0.292, 0.966, 0.02],
      [-0.1, 0.966],
    ],
    sunk: 0.016,
    grip: [0.4, 0.984],
    ribs: {
      outline: [
        [-0.1, 0.385],
        [0.42, 0.385, 0.02],
        [0.44, 0.485, 0.02],
        [-0.1, 0.485],
      ],
      bars: [
        [0.418, 0.01],
        [0.452, 0.01],
      ],
    },
    reflector: [[0.72, 0.5625], [0.88, 0.5625], 0.0175],
    wiper: [
      [0.44, 1.214],
      [0.05, 1.2],
    ],
    tow: { front: [0.44, 0.55], rear: [0.52, 0.56] },
    accents: [],
    badge: { front: 0.803, rear: 1.055, r: 0.052, flat: 0.95, sides: 6 },
    mist: [[0.545, 0.435], [0.66, 0.435], 0.018],
  },
  // round high lamps and a smile; nothing above it but a slim slot
  small: {
    lamp: {
      outline: [
        [0.535, 0.705, 0.2],
        [0.56, 0.622, 0.2],
        [0.72, 0.6, 0.2],
        [0.885, 0.63, 0.2],
        [0.92, 0.735, 0.2],
        [0.87, 0.812, 0.2],
        [0.7, 0.815, 0.2],
        [0.565, 0.79, 0.2],
      ],
      inside: [
        {
          lights: [
            ['bowl', 0.698, 0.706, 0.068],
            ['bowl', 0.848, 0.742, 0.026],
          ],
          guides: [],
        },
        {
          lights: [['lens', 0.735, 0.708, 0.05]],
          guides: [
            [
              [
                [0.85, 0.785],
                [0.66, 0.782, 0.08],
                [0.572, 0.71, 0.06],
                [0.62, 0.645, 0.05],
                [0.8, 0.637],
              ],
              0.0065,
            ],
          ],
        },
      ],
    },
    tail: {
      outline: [
        [0.722, 0.765, 0.05],
        [0.98, 0.748, 0.05],
        [1.055, 0.795, 0.05],
        [1.062, 0.915, 0.03],
        [0.93, 0.92, 0.06],
        [0.715, 0.892, 0.035],
      ],
      clear: [[0.8, 0.825], [0.91, 0.826], 0.033],
      guides: [
        [
          [
            [
              [0.76, 0.87],
              [0.76, 0.79, 0.03],
              [0.95, 0.773, 0.03],
              [0.965, 0.885],
            ],
            0.009,
          ],
        ],
        [
          [
            [
              [1.03, 0.892],
              [0.9, 0.896, 0.08],
              [0.752, 0.872, 0.02],
              [0.755, 0.79, 0.03],
              [0.965, 0.773, 0.03],
              [1.02, 0.815],
            ],
            0.0065,
          ],
        ],
      ],
    },
    grille: {
      outline: [
        [-0.1, 0.69],
        [0.3, 0.694, 0.02],
        [0.36, 0.712, 0.01],
        [0.3, 0.722, 0.02],
        [-0.1, 0.722],
      ],
      bars: [],
    },
    intake: {
      outline: [
        [-0.1, 0.235],
        [0.36, 0.238, 0.08],
        [0.58, 0.31, 0.06],
        [0.6, 0.392, 0.02],
        [0.4, 0.4, 0.06],
        [-0.1, 0.4],
      ],
      bars: [
        [0.29, 0.0075],
        [0.345, 0.0075],
      ],
    },
    plates: { front: 0.476, rear: 0.785 },
    recess: [
      [-0.1, 0.714],
      [0.285, 0.714, 0.02],
      [0.292, 0.856, 0.02],
      [-0.1, 0.856],
    ],
    sunk: 0.016,
    grip: [0.2, 0.874],
    ribs: {
      outline: [
        [-0.1, 0.215],
        [0.34, 0.215, 0.02],
        [0.32, 0.32, 0.02],
        [-0.1, 0.32],
      ],
      bars: [
        [0.25, 0.009],
        [0.285, 0.009],
      ],
    },
    reflector: [[0.6, 0.452], [0.72, 0.452], 0.016],
    wiper: [
      [0.4, 1.078],
      [0.05, 1.064],
    ],
    tow: { front: [0.4, 0.46], rear: [0.42, 0.45] },
    accents: [],
    badge: { front: 0.773, rear: 0.937, r: 0.034, tint: '#ffffff' },
    mist: [[0.43, 0.283], [0.53, 0.283], 0.016],
  },
} satisfies Record<CarKind, Face>
