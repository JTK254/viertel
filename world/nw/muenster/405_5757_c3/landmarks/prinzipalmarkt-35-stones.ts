// Every flush stone in the front of Prinzipalmarkt 35, row by row. Joints and colours are read off two photos of different years,
// which agree to a few steps for nearly every stone. The patchwork of ochre, grey and cream blocks is what one knows this house by.

/** Where the wall ends above the ground floor. */
export const END = 8.36

/** Colours of the stones. In the tables below every stone has one of these letters, a blank is an opening. */
export const STONES: Record<string, string> = {
  a: '#7d6e5a',
  b: '#8a7960',
  c: '#998061',
  d: '#94856d',
  e: '#9f8767',
  f: '#a58c69',
  g: '#a09178',
  h: '#ad946f',
  i: '#a99b86',
  j: '#b29c7b',
  k: '#b8a789',
  l: '#b0a899',
  m: '#bdb099',
  n: '#bfb5a6',
}

const // upright stones between the windows, and the row half way up whose stones run on to the edges of the house
  POSTS = [0.845, 1.0625, 2.5175, 2.7345, 4.1895, 4.4035, 5.8585, 6.0805, 7.5355, 7.74],
  MIDDLE = [0, 0.697, 1.0625, 2.5175, 2.7345, 4.1895, 4.4035, 5.8585, 6.0805, 7.5355, 7.99, END],
  SILLS = [0, 0.93, 1.76, 2.6, 3.42, 4.275, 5.106, 5.944, 6.783, 7.628, END],
  LINTELS = [0, 0.608, 0.936, 2.603, 4.277, 5.957, 7.635, END],
  PAIR = [2.742, 2.9375, 4.2025, 4.4175, 5.6825, 5.873],
  CORNERS = [0, 0.91, 7.71, END]

/** Rows of stones: lower edge, upper edge, upright joints, colours. */
export const ROWS: readonly (readonly [v0: number, v1: number, us: readonly number[], tints: string])[] = [
  // round the first row of windows
  [4.72, 4.93, SILLS, 'dbbdaaabbg'],
  [4.93, 5.765, POSTS, 'f j f f f'],
  [5.765, 6.05, MIDDLE, 'dh f e e hg'],
  [6.05, 6.9, POSTS, 'k h f h h'],
  [6.9, 7.115, LINTELS, 'dhhhhjj'],
  // round the second one
  [7.98, 8.18, SILLS, 'gecccbabak'],
  [8.18, 9.04, POSTS, 'h f f f h'],
  [9.04, 9.345, MIDDLE, 'gj j h h jj'],
  [9.345, 10.2, POSTS, 'h j g j f'],
  [10.2, 10.403, LINTELS, 'gkjjjjj'],
  // gable: the corners up to the kneelers, and round the pair of windows
  [11.21, 11.47, [0, 0.91, 1.61, 2.3, 2.82, 4.31, 5.81, 6.9, 7.71, END], 'dkhkggkmk'],
  [11.47, 11.72, CORNERS, 'b h'],
  [11.72, 12.02, CORNERS, 'g k'],
  [12.02, 12.27, CORNERS, 'g j'],
  [11.47, 12.26, PAIR, 'k m k'],
  [12.26, 12.48, [1.07, 1.63, 2.576, 2.9375, 4.2025, 4.4175, 5.6825, 6.65, 7.5], 'mmn n mk'],
  [12.48, 13.267, PAIR, 'n m m'],
  [13.267, 13.46, [2.6, 6.04], 'n'],
  // round the small window
  [14.579, 14.79, [3.822, 4.86], 'i'],
  [14.79, 15.655, [3.912, 4.06, 4.612, 4.767], 'm l'],
  [15.655, 15.867, [3.818, 4.858], 'l'],
  // the block on top; its first two rows run on behind the mouldings at the shoulders
  [16.65, 16.82, [3.07, 3.5, 5.13, 5.588], 'mim'],
  [16.82, 17.12, [3.07, 3.97, 4.7, 5.588], 'lml'],
  [17.12, 17.53, [3.07, 3.26, 3.54, 3.836, 4.825, 5.108, 5.588], 'lnnnnn'],
  [17.53, 17.89, [3.07, 3.378, 3.86, 4.83, 5.289, 5.588], 'lmmll'],
  [17.89, 18.33, [3.07, 3.378, 3.86, 4.83, 5.289, 5.588], 'lnnll'],
  [18.33, 18.7, [3.07, 3.608, 5.053, 5.588], 'mll'],
]

/** Dark lines where the lower edge of a stone stands before the plaster: height, from, to. */
export const LINES: readonly (readonly [v: number, u0: number, u1: number])[] = [
  [5.765, 0, 0.845],
  [5.765, 7.74, END],
  [6.9, 0, 0.845],
  [6.9, 7.74, END],
  [7.98, 0, END],
  [9.04, 0, 0.845],
  [9.04, 7.74, END],
  [10.2, 0, 0.845],
  [10.2, 7.74, END],
  [12.26, 1.07, 2.742],
  [12.26, 5.873, 7.5],
  [13.267, 2.6, 2.742],
  [13.267, 5.873, 6.04],
  [14.579, 3.822, 4.86],
  [15.655, 3.818, 3.912],
  [15.655, 4.767, 4.858],
  [16.65, 3.5, 5.13],
]

/** The teeth along the slopes, left and right: stones with an upright inner edge and a level lower one, whose third side is the moulding of the slope. */
export const TEETH: readonly (readonly (readonly [inner: number, v0: number, v1: number, tint: string])[])[] = [
  [
    [1.06, 12.41, 12.98, 'd'],
    [1.645, 13.478, 14.05, 'm'],
    [2.247, 14.564, 15.11, 'm'],
    [2.836, 15.63, 16.2, 'm'],
  ],
  [
    [7.58, 12.41, 12.98, 'j'],
    [7, 13.47, 14.04, 'k'],
    [6.4, 14.567, 15.11, 'n'],
    [5.81, 15.635, 16.19, 'm'],
  ],
]

/** Joints of the three arches in degrees, counted from the right foot, and the stones between them. What lies below the first and above the last joint belongs to the large stones at the feet. */
export const ARCHES: readonly { joints: readonly number[]; tints: string }[] = [
  { joints: [11, 33, 57, 79, 99, 122, 146, 168.5], tints: 'efeeecb' },
  { joints: [11, 40.5, 57.5, 90, 112.5, 134.5, 151, 169], tints: 'eefcccc' },
  { joints: [10, 32, 50.5, 69, 85, 102, 118.5, 136.5, 169.5], tints: 'bcfccfcc' },
]
/** The stones at the feet of the arches, one over each column. */
export const FEET = 'ehhc'
