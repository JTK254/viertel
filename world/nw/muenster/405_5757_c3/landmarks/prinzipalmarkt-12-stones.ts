// The blocks of the front of Prinzipalmarkt 12, every one in the colour it has: cream, ochre and grey side by side are what one sees of
// this wall from across the street. Read off three photos of 2006, 2010 and 2019, which agree about most blocks.
import { COURSES } from '../../../../../kit/materials.ts'
import type { Mesh, Paint } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'

const TINTS: Record<string, string> = {
    a: '#a09683',
    b: '#b49d7d',
    c: '#aea18a',
    d: '#baa688',
    e: '#c2a986',
    g: '#c1ad8e',
    h: '#b7ac96',
    i: '#c1b195',
    j: '#cbb492',
    k: '#bfb5a0',
    l: '#c6b79d',
  },
  UV = 1.7,
  /** The picture of the material 'dressed' comes back after so many metres: six courses with three blocks each. */ WIDE = 2.7 / UV,
  HIGH = WIDE / 6,
  /** Number of the lowest row, counted from the pavement. */ FIRST = 10,
  /** Before the wall, but behind the stones of the arches. */ THIN = 0.004,
  R = 1.45 // the openings of the arches
/** One letter for every block, row by row from below, on the pattern that the material draws. A dot is a block like the wall itself, a blank is an opening or the sky. */
const ROWS: readonly string[] = [
  'i',
  '.                  b',
  'i      d     b     .',
  ' id    ig    bb     c',
  '  .hb  eg.a  ibbi   dc',
  'cheddebbg.ijbgbije.c',
  'hiieiieeagcdcglggggg',
  'dbbdbdblblllbic.geec',
  'ggle            lig.',
  ' lgli           dljbg',
  '  ligb           beela',
  'igeb            geda',
  '.gii            igeb',
  'ebli           .ijbh',
  'eegg            gjea',
  ' dii.           dejec',
  '  iigd           .gebc',
  'idgb            geec',
  'i.ie            igeb',
  'g.ib           gggbc',
  'gdii            ige.',
  ' degb           iggeh',
  '  lgdb           gijec',
  '.dgd            ijja',
  'idgg            ggde',
  'gegd           djgga',
  'igii            igga',
  ' iili           dgdea',
  '  iei.           .iggc',
  'lgih            .gja',
  'agig            .deg',
  'ede.ec       igg.iga',
  'idgebd       leg.iga',
  ' kgigdc       iidg..a',
  '  hdgg.d       lld..gd',
  '.dde.e       cgedi.j',
  'cdheil        eed.cc',
  ' cde.a       ijg.i',
  ' ahdgg       jeghh',
  '  gigiihi   kieghkh',
  '   l.bekgi   deed.hh',
  ' cddb.gi   dggghhh',
  '   ..gbd    gge..',
  '  ghgdj...d.de.h',
  '   kcieg...gg.cdc',
  '   hkhgedcilig..i',
  '    ..d.dic.d.hhklh',
  '    j.dkck.hhkl',
  '    akbihkkhhcc',
  '    hi.hbhh..hc',
  '    hh.dhhc.ch.',
  '     k..hchchhhc',
  '       igkckcch',
  '     k..akkh.a',
  '      ghcachhc',
  '     kikkhkhk',
  '      .kkcclkh',
  '        kcccc',
  '         kkkhh',
  '       hccah',
  '       kcakck',
  '       cakhl',
]
/** Where the wall shows between arches, window field and steps: left, lower, right and upper edge. */
const AREAS: readonly (readonly [number, number, number, number])[] = [
  [0, 2.69, 10.11, 4.785],
  [0, 4.785, 1.674, 10.916],
  [8.335, 4.785, 10.11, 10.916],
  [0, 10.916, 2.788, 12.38],
  [7.238, 10.916, 10.11, 12.38],
  [0.685, 12.38, 2.788, 12.957],
  [7.238, 12.38, 9.217, 12.957],
  [0.685, 12.957, 3.87, 13.658],
  [6.172, 12.957, 9.217, 13.658],
  [1.463, 13.658, 3.87, 14.238],
  [6.172, 13.658, 8.438, 14.238],
  [1.463, 14.238, 8.438, 14.936],
  [2.258, 14.936, 7.64, 16.217],
  [3.09, 16.217, 6.832, 17.51],
  [3.8, 17.51, 6.115, 18.979],
]
/** `mids` are the middles of the arches, `spring` is the height of their centres. */
export function blocks(m: Mesh, f: Face, mids: readonly number[], spring: number) {
  for (const [u0, v0, u1, v1] of AREAS)
    for (let j = Math.floor(v0 / HIGH + 1e-6); j * HIGH < v1 - 0.01; j++) {
      // the picture lies with its first course on top
      const [first, b, c] = COURSES[(((-1 - j) % 6) + 6) % 6],
        cuts = [0, b, c, 1]
      ;[...(ROWS[j - FIRST] ?? '')].forEach((letter, n) => {
        const at = (e: number) => (Math.floor(n / 3) + e - first) * WIDE,
          [a, z, e, g] = [
            Math.max(u0, at(cuts[n % 3])),
            Math.max(v0, j * HIGH),
            Math.min(u1, at(cuts[(n % 3) + 1])),
            Math.min(v1, (j + 1) * HIGH),
          ]
        if (!TINTS[letter] || e - a < 0.03 || g - z < 0.03) return
        // a block that reaches into an arch stays as the wall is
        if (mids.some(q => Math.hypot(Math.max(a, Math.min(q, e)) - q, z - spring) < R)) return
        f.panel(m, a, z, e, g, THIN, { mat: 'dressed', tint: TINTS[letter], uv: UV } satisfies Paint)
      })
    }
}
