// Center for Information Technology, Einsteinstraße 60: two storeys of washed concrete with bands of grey metal, in which some panels are red, green,
// yellow and blue. With the bridge to the maths tower, the entrance of steel and glass, its stairs and ramp, and the server wing behind.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import {
  ALU,
  coping,
  course,
  courses,
  DARK,
  far,
  FOOT,
  RECESS,
  groove,
  inset,
  lid,
  mirror,
  night,
  type Opposite,
  PANE,
  quad,
  railing,
  SEAM,
  side,
  SLAB,
  soffit,
  STEEL,
  steps,
} from './bauteile.ts'
import { groundAt } from './boden.ts'
import { EDGING, WELLS } from './deckel.ts'
import { afar } from './ferne.ts'
import { slabs } from './platten.ts'
import { hem } from './saum.ts'
import { court } from './rueckseiten.ts'

const O: V2 = [80, 180],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  p3 = (x: number, y: number, z: number): V3 => [x - O[0], y - O[1], z],
  MAIN = [at(68.54, 173.06), at(92.75, 172.86), at(92.97, 194.59), at(68.77, 194.77)],
  SERVER = [at(70.1, 199.78), at(91.73, 199.61), at(91.81, 212.0), at(70.17, 212.17)],
  /** Distance of the windows. */ BAY = 1.277,
  /** Metal beside a pane, so that one metre of glass is left. */ RIM = 0.11,
  LAND = 0.46
/** The same slabs as on the tower, but older looking: two storeys under tall trees. Measured on a photo in the sun of April and on one under the clouds of
 *  February, against the tower's south wall: 0.8 of its brightness, the bare slabs a little less, and 0.6 under the roof, where the water runs down. */
const STONE = { ...SLAB, tint: '#8e8b84' },
  WORN = { ...SLAB, tint: '#75736d' },
  BARE = { ...SLAB, tint: '#83807a' },
  METAL: Paint = { mat: 'paint', tint: '#42454a' },
  SASH: Paint = { mat: 'paint', tint: '#40464a' },
  HUE = { r: '#662c2a', g: '#588663', y: '#c87f0c', b: '#284676', n: '#4f5259' },
  /** Felt, on the air photo of 2014 a third as bright as concrete in the sun. */ ROOF: Paint = { mat: 'copper', tint: '#434b4a' },
  EDGE: Paint = { mat: 'metal', tint: '#3c4346' },
  GALVANISED: Paint = { mat: 'metal', tint: '#9aa3a5' },
  /** Steel of the porch, and the lighter zinc of deck and rails. */ PORCH: Paint = { mat: 'paint', tint: '#3a4143' },
  ZINC: Paint = { mat: 'paint', tint: '#666d6f' },
  BOARD: Paint = { mat: 'paint', tint: '#1f272c' }
/** What the panes mirror on the photo of April 2025: above the crowns across the street with sky between them, below their shade; on the bridge the pale
 *  tower; and one window stands ajar and shows nothing but sky. */
const TREES: Opposite = { dark: [26, 30, 26], leaf: [51, 58, 50], sky: [96, 107, 115], gaps: 0.32 },
  SHADE: Opposite = { dark: [19, 22, 19], leaf: [38, 44, 37], sky: [66, 75, 78], gaps: 0.05 },
  PALE: Opposite = { dark: [44, 47, 45], leaf: [88, 92, 86], sky: [126, 131, 128], gaps: 0.35 },
  AJAR: Opposite = { dark: [112, 125, 141], leaf: [132, 143, 156], sky: [152, 159, 167], gaps: 0.6 }

/** A band of windows over panels, 2.9 m high. One letter for every bay: r, g, y, b, or n for the grey of the frame. */
function band(colours: string, w: number, fine: boolean, seed: string, opposite: Opposite): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    n = colours.length,
    L = n * w,
    shift = random(seed)() * 40
  if (!fine) {
    p.panes.add(f, 0, 1.12, L, 2.64, 0, { ...PANE, sashes: n, fw: 0.2, frame: '#494c51' }, 0.4)
    m.face(quad(f, 0, 2.64, L, 2.9), METAL)
    m.face(quad(f, 0, 0, L, 0.14), METAL)
    for (let i = 0; i < n; i++) {
      let k = i
      while (k + 1 < n && colours[k + 1] === colours[i]) k++
      m.face(quad(f, i * w, 0.14, (k + 1) * w, 1.12), { mat: 'paint', tint: HUE[colours[i] as keyof typeof HUE] })
      i = k
    }
    return p
  }
  // the sheet of metal with its windows cut out, set back a little; panels sit on it
  const holes = Array.from({ length: n }, (_, i) => quad(f, i * w + RIM, 1.16, (i + 1) * w - RIM, 2.6, -0.04))
  m.face(quad(f, 0, 0, L, 2.9, -0.04), METAL, holes)
  for (const [u, s] of [
    [0, 1],
    [L, -1],
  ]) {
    const e = [f.at(u, 0, 0), f.at(u, 0, -0.04), f.at(u, 2.9, -0.04), f.at(u, 2.9, 0)]
    m.face(s > 0 ? e : [...e].reverse(), SEAM)
  }
  m.face([f.at(0, 2.9, -0.04), f.at(L, 2.9, -0.04), f.at(L, 2.9, 0), f.at(0, 2.9, 0)], SEAM)
  f.block(m, 0, 0, L, 0.05, -0.04, 0.05, METAL)
  for (let i = 0; i < n; i++) {
    const [a, b] = [i * w + RIM, (i + 1) * w - RIM],
      grey = colours[i] === 'n'
    for (const e of [
      [f.at(a, 1.16, -0.04), f.at(a, 1.16, -0.13), f.at(a, 2.6, -0.13), f.at(a, 2.6, -0.04)],
      [f.at(b, 1.16, -0.13), f.at(b, 1.16, -0.04), f.at(b, 2.6, -0.04), f.at(b, 2.6, -0.13)],
      [f.at(a, 2.6, -0.13), f.at(b, 2.6, -0.13), f.at(b, 2.6, -0.04), f.at(a, 2.6, -0.04)],
      [f.at(a, 1.16, -0.04), f.at(b, 1.16, -0.04), f.at(b, 1.16, -0.13), f.at(a, 1.16, -0.13)],
    ])
      m.face(e, METAL)
    mirror(
      p,
      f,
      a,
      1.16,
      b,
      2.6,
      -0.13,
      fine,
      seed === 'up0' && i === 2 ? AJAR : opposite,
      shift,
      0.03,
      METAL,
      /^(up0|low0|linkg)$/.test(seed) ? 0.085 : 0.16,
    )
    f.block(m, i * w + 0.12, 0.15, (i + 1) * w - 0.12, 1.02, -0.04, grey ? -0.028 : -0.018, {
      mat: 'paint',
      tint: HUE[colours[i] as keyof typeof HUE],
    })
    if (i) f.block(m, i * w - 0.035, 0.05, i * w + 0.035, 2.86, -0.04, 0.0, METAL)
  }
  return p
}

export default landmark({
  title: 'Center for Information Technology, Einsteinstraße 60',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Hauptgeb%C3%A4ude_des_Fachbereichs_f%C3%BCr_Mathematik_und_Informatik_der_Universit%C3%A4t_M%C3%BCnster.jpg',
    'https://www.mapillary.com/app/?pKey=1211121374460209',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'Geobasis NRW: LoD2, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: 61.83,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('cit')
    m.wear = 1.25
    // ---- the four fronts. South: fifteen bays, then bare slabs. The others are seen from nowhere on a free photo and repeat the bay in grey.
    const n15 = 'nnnnnnnnnnnnnnn'
    const fronts: [f: Face, L: number, from: number, up: string, low: string][] = [
      [side(MAIN[0], MAIN[1]), far(MAIN[0], MAIN[1]), 0.28, 'rrrngnnnnyyynbn', 'nynngggnnnnrnnn'],
      [side(MAIN[1], MAIN[2]), far(MAIN[1], MAIN[2]), 1.28, n15, n15],
      [side(MAIN[2], MAIN[3]), far(MAIN[2], MAIN[3]), 2.5, n15, n15],
      [side(MAIN[3], MAIN[0]), far(MAIN[3], MAIN[0]), 1.28, n15, n15],
    ]
    for (const [i, [f, L, from, up, low]] of fronts.entries()) {
      const to = from + 15 * BAY,
        us = [
          ...new Set([
            0,
            ...Array.from({ length: 16 }, (_, k) => +(from + k * BAY).toFixed(4)),
            ...(L - to > 1.6 ? steps(to, L, Math.round((L - to) / 1.2)).slice(1) : [L]),
          ]),
        ]
      course(m, f, us, 0.8, 1.6, STONE, r, fine)
      course(m, f, us, 4.5, 5.5, STONE, r, fine)
      course(m, f, us, 8.6, 9.2, WORN, r, fine)
      course(m, f, us, 9.3, 10.2, WORN, r, fine)
      for (const [a, b] of [
        [0, from],
        [to, L],
      ]) {
        const cut = b - a > 1.6 ? steps(a, b, Math.round((b - a) / 1.2)) : [a, b]
        courses(m, f, cut, [1.6, 3.4, 4.5], BARE, r, fine)
        courses(m, f, cut, [5.6, 6.8, 8.6], BARE, r, fine)
      }
      if (fine) m.face(quad(f, from, 5.6, to, 5.7), SEAM)
      else m.face(quad(f, 0, 5.5, L, 5.7), DARK)
      out.on(f, band(up, BAY, fine, `up${i}`, TREES), from, 5.7)
      out.on(f, band(low, BAY, fine, `low${i}`, SHADE), from, 1.6)
      if (fine) {
        out.stain('ledge', f, 0, 9.3, L, 10.2, 1.4)
        out.stain('ledge', f, 0, 8.65, L, 9.2, 0.8)
        out.stain('ledge', f, 0, 4.7, L, 5.5, 0.4)
      }
    }
    if (fine) {
      groove(m, MAIN, 9.2, 0.1, 0.05)
      groove(m, MAIN, 5.5, 0.1, 0.05)
      // a core that nobody sees keeps the sun off the ledges on the shaded side
      prism(m, inset(MAIN, 0.6), 0.8, 10.1, SEAM, false)
    } else prism(m, inset(MAIN, 0.12), 0.8, 10.2, SEAM, false) // from afar one dark box keeps the sky out of the joints
    soffit(m, MAIN, 0.8, RECESS)
    prism(m, inset(MAIN, 0.5), -1.2, 0.8, RECESS, false)
    coping(m, MAIN, 10.2, 10.42, EDGE, 0.07, 0.2, 10.28)
    lid(m, inset(MAIN, 0.2), 10.28, ROOF)
    if (fine) {
      // the seams of the roof end in little humps along its edge
      for (const [f, L] of fronts) for (let u = 0.3; u < L; u += 0.6) f.block(m, u - 0.05, 10.38, u + 0.05, 10.47, -0.2, 0.09, EDGE)
      for (const [x, y] of [
        [79.2, 185.4],
        [82.4, 185.4],
        [79.2, 181.6],
        [82.4, 181.6],
        [82.6, 187.4],
      ]) {
        const [a, b] = at(x, y)
        box(m, [a, b, 10.28], 1.75, 1.75, 0.35, 0, GALVANISED)
        lathe(
          m,
          [a, b, 10.63],
          [
            [0.95, 0],
            [0.7, 0.18],
            [0, 0.26],
          ],
          4,
          { mat: 'paint', tint: '#d9dcd8' },
          Math.PI / 4,
          Math.PI * 2.25,
        )
      }
      for (const [x, y] of [
        [86.4, 183.7],
        [91, 176.2],
        [73.3, 178.8],
        [88.2, 187.5],
      ]) {
        const [a, b] = at(x, y)
        lathe(
          m,
          [a, b, 10.28],
          [
            [0.16, 0],
            [0.16, 0.6],
            [0.26, 0.62],
            [0, 0.8],
          ],
          8,
          GALVANISED,
        )
      }
    }
    prism(out.hit, MAIN, -1.2, 10.4)

    link(out, fine)
    porch(out, fine)
    server(out, fine)
    court(out, (x, y, up = 0) => p3(x, y, groundAt(x, y) - 61.83 + up), fine)
    if (fine) well(out)
    shafts(out, fine)
    if (fine) slabs(out.m, out.hit, (x, y, z) => p3(x, y, z - 61.83), 'court')
    if (fine) hem(out, (x, y, up = 0) => p3(x, y, groundAt(x, y) - 61.77 + up))
    return fine ? out : afar(out)
  },
})

/** Before the eastern front a grating lies over a light well, sixteen metres long; a rail guards its northern end (orthophoto, no photo from the ground). */
function well(out: Part) {
  const m = out.m,
    [x0, x1, y0, y1] = [92.42, 94.06, 176.9, 193.2],
    DARK: Paint = { mat: 'paint', tint: '#131412' },
    IRON: Paint = { mat: 'metal', tint: '#4b4e4d' },
    RIM: Paint = { mat: 'asphalt', tint: '#a5a197' },
    /** The finished ground at each joint, in millimetres, where it is highest across the shaft: nothing must come through the bars. */
    HIGH = [467, 465, 461, 458, 454, 449, 436, 406, 373, 341, 306],
    z = (y: number) => {
      const f = Math.max(0, Math.min(9.999, (y - y0) / 1.63)),
        i = Math.floor(f)
      return (HIGH[i] + (HIGH[i + 1] - HIGH[i]) * (f - i)) / 1000 + 0.006
    },
    lid = (a: number, b: number, c: number, d: number, up: number, paint: Paint) =>
      m.face([p3(a, b, z(b) + up), p3(c, b, z(b) + up), p3(c, d, z(d) + up), p3(a, d, z(d) + up)], paint)
  for (let y = y0; y < y1 - 0.01; y += 1.63) {
    const e = Math.min(y1, y + 1.63)
    lid(x0, y, x1, e, 0.012, DARK)
    // bars along the wall, a flat iron across at every joint
    for (let i = 0; i < 14; i++) lid(x0 + 0.05 + i * 0.115, y, x0 + 0.075 + i * 0.115, e, 0.018, IRON)
    lid(x0, y - 0.03, x1, y + 0.03, 0.022, IRON)
  }
  // its rim of concrete. The shaft lies level across while the ground falls away from the wall, so the rim shows a side there
  const joints = Array.from({ length: 11 }, (_, i) => y0 + i * 1.63),
    out3: V2[] = [[x0, y0 - 0.1], [x1 + 0.1, y0 - 0.1], ...joints.map((y): V2 => [x1 + 0.1, y]), [x1 + 0.1, y1 + 0.1], [x0, y1 + 0.1]] // prettier-ignore
  lid(x0, y0 - 0.1, x1 + 0.1, y0, 0.026, RIM)
  lid(x0, y1, x1 + 0.1, y1 + 0.1, 0.026, RIM)
  for (let i = 0; i < 10; i++) lid(x1, joints[i], x1 + 0.1, joints[i + 1], 0.026, RIM)
  for (let i = 0; i + 1 < out3.length; i++) {
    const [[a, b], [c, d]] = [out3[i], out3[i + 1]]
    m.face([p3(a, b, z(b) - 0.25), p3(c, d, z(d) - 0.25), p3(c, d, z(d) + 0.026), p3(a, b, z(b) + 0.026)], RIM)
  }
  // the rail: posts, two bars and an end that turns to the wall
  const ZINC: Paint = { mat: 'metal', tint: '#50534f' },
    at3 = (x: number, y: number, up: number): V3 => p3(x, y, groundAt(x, y) - 61.83 + up)
  for (const up of [0.5, 0.95]) tube(m, [at3(94.35, 192, up), at3(94.95, 192, up), at3(94.97, 195, up), at3(95, 198.2, up)], 0.021, 6, ZINC)
  for (const [x, y] of [[94.35, 192], [94.95, 192], [94.96, 193.55], [94.97, 195.1], [94.98, 196.65], [95, 198.2]]) tube(m, [at3(x, y, -0.2), at3(x, y, 0.95)], 0.021, 6, ZINC) // prettier-ignore
  prism(out.hit, [at(94.75, 191.9), at(95.2, 191.9), at(95.2, 198.3), at(94.75, 198.3)], 0, 1.05)
}

/** Two more light wells beside the porch, under gratings that lie level with the bed (orthophoto and April photo), and the edging stone before them. */
function shafts(out: Part, fine: boolean) {
  const m = out.m,
    DARK: Paint = { mat: 'paint', tint: '#131412' },
    IRON: Paint = { mat: 'metal', tint: '#4b4e4d' },
    RIM: Paint = { mat: 'concrete', tint: '#8f8b80' }
  for (const [a, b, c, d] of WELLS) {
    const on = (u: number, v: number, up: number): V3 => {
        const w = (i: 0 | 1 | 2) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v
        return p3(w(0), w(1), w(2) - 61.83 + up)
      },
      flat = (u0: number, v0: number, u1: number, v1: number, up: number, p: Paint) =>
        m.face([on(u0, v0, up), on(u1, v0, up), on(u1, v1, up), on(u0, v1, up)], p),
      L = b[0] - a[0],
      W = d[1] - a[1],
      n = Math.round(W / 0.1),
      k = Math.round(L / 0.95)
    flat(0, 0, 1, 1, 0.01, DARK)
    if (!fine) continue
    for (let i = 0; i < n; i++) flat(0, (i + 0.3) / n, 1, (i + 0.55) / n, 0.016, IRON)
    for (let i = 0; i <= k; i++) flat(Math.max(0, i / k - 0.02 / L), 0, Math.min(1, i / k + 0.02 / L), 1, 0.02, IRON)
    // a rim of concrete at the end that turns away from the porch, and a narrow one in front
    const out1 = a[0] > 80
    flat(out1 ? 1 : -0.13 / L, -0.06 / W, out1 ? 1 + 0.13 / L : 0, 1, 0.022, RIM)
    flat(0, -0.06 / W, 1, 0, 0.022, RIM)
  }
  if (!fine) return
  // the edging stone stands two fingers over the paving
  EDGING.slice(1).forEach(([x1, y1, z1], i) => {
    const [x0, y0, z0] = EDGING[i],
      q = (x: number, y: number, z: number, d: number, up: number): V3 => p3(x, y + d, z - 61.83 + up),
      [s, h] = [0.04, 0.028]
    m.face([q(x0, y0, z0, -s, h), q(x1 - 0.012, y1, z1, -s, h), q(x1 - 0.012, y1, z1, s, h), q(x0, y0, z0, s, h)], RIM)
    m.face([q(x0, y0, z0, -s, -0.1), q(x1 - 0.012, y1, z1, -s, -0.1), q(x1 - 0.012, y1, z1, -s, h), q(x0, y0, z0, -s, h)], RIM)
    m.face([q(x1 - 0.012, y1, z1, s, -0.1), q(x0, y0, z0, s, -0.1), q(x0, y0, z0, s, h), q(x1 - 0.012, y1, z1, s, h)], RIM)
  })
}

/** The bridge to the tower. The light path to the courtyard runs through under it. */
function link(out: Part, fine: boolean) {
  const m = out.m,
    r = random('link'),
    [a, b, c, d] = [at(56.05, 173.46), at(68.54, 173.31), at(68.61, 179.42), at(56.12, 179.62)],
    ring = [a, b, c, d]
  for (const [p, q, hue] of [
    [a, b, 'gnnyynbbbn'],
    [c, d, 'nnnnnnnnnn'],
  ] as [V2, V2, string][]) {
    const f = side(p, q),
      L = far(p, q),
      us = steps(0, L, 10)
    course(m, f, us, 4.93, 5.55, STONE, r, fine)
    course(m, f, us, 8.6, 9.2, WORN, r, fine)
    f.block(m, 0, 5.55, L, 5.7, -0.1, -0.03, DARK)
    out.on(f, band(hue, L / 10, fine, `link${hue[0]}`, PALE), 0, 5.7)
    if (fine) out.stain('ledge', f, 0, 8.6, L, 9.2, 1.1)
  }
  coping(m, ring, 9.2, 9.36, ALU, 0.05, 0.25, 9.05)
  lid(m, inset(ring, 0.25), 9.05, { mat: 'roof-flat', tint: '#766e61' })
  soffit(m, ring, 4.93, { mat: 'concrete', tint: '#8c8981' })
  prism(out.hit, ring, 4.93, 9.3)
}

/** Entrance: an open frame of steel with a glass roof on a steel deck, five free treads in front with darkness behind them, and a ramp that goes round a bed
 *  of evergreens. Its details come from the April photo, 35 m away: 109 pixels to the metre. */
function porch(out: Part, fine: boolean) {
  const m = out.m,
    DECK = 1.62,
    /** The paving at the foot of the steps. */ FOOTING = 0.59,
    f = side(at(78.75, 172.97), at(82.75, 172.94)),
    W = 4
  // the portal in the front: frames as grey as those of the windows, a dark panel with the number, and a navy board with the name over the doors
  m.face(quad(f, 0, 1.6, W, 4.75, 0.03), fine ? METAL : BOARD)
  m.face([f.at(0, 4.75, 0.03), f.at(W, 4.75, 0.03), f.at(W, 4.75, -0.05), f.at(0, 4.75, -0.05)], METAL)
  if (fine) {
    m.face(quad(f, 0.42, 3.74, 1.28, 4.5, 0.04), { mat: 'paint', tint: '#33363c' })
    f.block(m, 1.34, 3.86, 3.68, 4.52, 0.03, 0.06, BOARD)
    mirror(out, f, 0.5, DECK + 0.04, 1.18, 3.7, 0.045, fine, SHADE, 3, 0.05, SASH)
    // the leaf one goes through is wider than the other
    for (const [u0, u1] of [
      [1.4, 2.4],
      [2.4, 3.6],
    ]) {
      mirror(out, f, u0, DECK + 0.06, u1, 3.82, 0.045, fine, SHADE, 3, 0.09, SASH)
      m.face(quad(f, u0 + 0.09, DECK + 0.98, u1 - 0.09, DECK + 1.06, 0.06), SASH)
      m.face(quad(f, u0 + 0.09, DECK + 0.15, u1 - 0.09, DECK + 0.24, 0.06), SASH)
    }
    f.block(m, 3.36, 3.74, 3.56, 3.82, 0.05, 0.11, { mat: 'paint', tint: '#8f9596' })
    // a loop to pull at the leaf that opens, and three hinges on either side
    tube(m, [[2.46, 0.145, 0.06], [2.53, 0.145, 0.12], [2.62, 0.12, 0.12], [2.68, 0.06, 0.12], [2.695, 0, 0.12], [2.68, -0.06, 0.12], [2.62, -0.12, 0.12], [2.53, -0.145, 0.12], [2.46, -0.145, 0.06]].map(([u, v, d]) => f.at(u, DECK + 1.02 + v, d)), 0.013, 5, { mat: 'metal', tint: '#c3c8cb' }) // prettier-ignore
    for (const u of [1.4, 3.6]) for (const v of [0.22, 1.02, 1.82]) f.block(m, u - 0.016, DECK + v, u + 0.016, DECK + v + 0.17, 0.05, 0.085, { mat: 'paint', tint: '#aeb2b3' }) // prettier-ignore
    // a small plate on the door, and the post with the button that opens it
    m.face(quad(f, 2.51, 2.82, 2.76, 2.92, 0.06), { mat: 'paint', tint: '#b9bcb8' })
    for (const o of [m, out.hit])
      box(o, f.at(1.24, DECK, 0.45), 0.17, 0.11, 1.2, 0, o === m ? { mat: 'paint', tint: '#53585b' } : undefined)
    const [x, y] = f.at(0.8, 0, 0.06),
      [p, q] = f.at(2.36, 0, 0.08)
    out.signs.push({ text: '60', at: [x, y, 4.13], bearing: 180.5, w: 0.59, h: 0.4, kind: 'letters', fg: '#d9dcda', bg: '#1f272c' })
    out.signs.push({ text: 'CIT', at: [p, q, 4.22], bearing: 180.5, w: 0.5, h: 0.26, kind: 'letters', fg: '#d9dcda', bg: '#1f272c' })
    out.signs.push({
      text: 'Service und Beratung',
      at: [p, q, 4.05],
      bearing: 180.5,
      w: 0.83,
      h: 0.09,
      kind: 'letters',
      fg: '#c9cdcb',
      bg: '#1f272c',
    })
  }
  // steel frame and glass roof
  const x0 = 78.72,
    x1 = 82.82,
    y0 = 171.28,
    H = 4.86,
    /** The columns end a hand below the deck, on a beam that sticks out of the wall. */ FOOT = DECK - 0.27
  for (const [x, y] of [
    [x0, y0],
    [x1, y0],
    [x0, 172.75],
    [x1, 172.75],
  ]) {
    const [a, b] = at(x, y)
    box(m, [a, b, FOOT], 0.1, 0.1, H - FOOT, 0, PORCH)
  }
  for (const x of [x0, x1]) box(m, [...at(x, 172.06), FOOT - 0.09], 0.12, 1.78, 0.09, 0, SASH, true)
  const bar = (a: V2, b: V2, z: number, h: number) => {
    const [cx, cy] = at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2),
      dx = b[0] - a[0],
      dy = b[1] - a[1]
    box(m, [cx, cy, z], Math.hypot(dx, dy) + 0.1, 0.09, h, Math.atan2(dy, dx), PORCH, true)
  }
  for (const y of [y0, 172.75]) bar([x0, y], [x1, y], H - 0.16, 0.16)
  for (const x of steps(x0, x1, fine ? 4 : 1)) bar([x, y0 - 0.25], [x, 172.9], H, 0.07)
  out.clear.face(
    [p3(x0 - 0.2, y0 - 0.35, H + 0.09), p3(x1 + 0.2, y0 - 0.35, H + 0.09), p3(x1 + 0.2, 172.9, H + 0.13), p3(x0 - 0.2, 172.9, H + 0.13)],
    'plain',
  )
  // there is no glass at the sides, only two crossed cables that hold the frame upright
  if (fine)
    for (const x of [x0, x1])
      for (const [ya, yb] of [
        [y0, 172.75],
        [172.75, y0],
      ])
        tube(m, [p3(x, ya, DECK + 0.05), p3(x, yb, H - 0.2)], 0.009, 4, SASH)

  // the deck, a grid of steel one can see through at its edge only
  const slab = (xa: number, ya: number, xb: number, yb: number, z: number, t = 0.09) => {
      const [a, b] = at((xa + xb) / 2, (ya + yb) / 2)
      box(m, [a, b, z - t], xb - xa, yb - ya, t, 0, ZINC, true)
    },
    [sx0, sx1] = [78.75, 82.6]
  slab(x0 - 0.05, 169.1, x1 + 0.05, 172.95, DECK, 0.08)
  const n = 6,
    down = (i: number) => DECK - ((DECK - FOOTING) * (i + 1)) / n
  // the sixth step down is the paving
  for (let i = 0; i < n - 1; i++) slab(sx0, 169.1 - 0.29 * (i + 1), sx1, 169.1 - 0.29 * i + 0.02, down(i), 0.07)
  // one looks through between them, on dark stringers that stand well inside the ends, and on the foot of the wall
  const TARRED: Paint = { mat: 'paint', tint: '#26282a' }
  for (const x of fine ? [sx0 + 0.65, sx0 + 2.1, sx0 + 3.2] : []) {
    const e: V2[] = [[167.72, FOOTING - 0.14], [168.04, FOOTING - 0.14], [169.35, DECK - 0.5], [169.35, DECK - 0.17]] // prettier-ignore
    m.face(e.map(([y, z]) => p3(x + 0.03, y, z)), TARRED) // prettier-ignore
    m.face([...e].reverse().map(([y, z]) => p3(x - 0.03, y, z)), TARRED) // prettier-ignore
    m.face([p3(x - 0.03, ...e[0]), p3(x + 0.03, ...e[0]), p3(x + 0.03, ...e[3]), p3(x - 0.03, ...e[3])], TARRED)
  }
  if (fine) {
    // below the free edge hangs a stained sheet with three ribs; a dark post carries the corner, and rain water runs down a thin pipe beside the column
    box(m, [...at(x1 + 0.03, 170.2), DECK - 0.3], 0.02, 2, 0.22, 0, { mat: 'metal', tint: '#565b5d' }, true)
    for (const y of [169.24, 170.2, 171.12]) box(m, [...at(x1 + 0.045, y), DECK - 0.3], 0.03, 0.05, 0.22, 0, TARRED, true)
    box(m, [...at(x1 - 0.4, 169.35), 0.2], 0.1, 0.1, DECK - 0.28, 0, TARRED)
    // the light grid of the game does not know how dark it is under there: the wall is black behind the steps and turns grey towards the open side
    for (const [a, b, tint] of [[78.68, 81.8, '#1b1a18'], [81.8, 82.3, '#2b2927'], [82.3, 82.8, '#413e3a']] as const) box(m, [...at((a + b) / 2, 172.92), 0.2], b - a, 0.03, DECK - 0.29, 0, { mat: 'paint', tint }) // prettier-ignore
    for (const x of [x0, x1]) railing(m, [p3(x, 171.34, DECK), p3(x, 172.7, DECK)], 0.95, 2, ZINC, true, 0.7)
    tube(m, [p3(x1 + 0.1, 171.47, H - 0.05), p3(x1 + 0.1, 171.47, 0.45)], 0.024, 6, { mat: 'paint', tint: '#5d6466' })
    box(out.hit, [...at(x1 + 0.1, 171.47), 0.2], 0.3, 0.3, 2)
    // a dark plate at the foot of the rail
    box(m, [...at(sx1 - 0.14, 167.53), FOOTING - 0.03], 0.2, 0.025, 1.04, 0, { mat: 'paint', tint: '#232a30' })
  }
  if (fine) box(m, [...at(sx0 - 0.2, 169.72), DECK - 0.72], 0.3, 0.05, 0.56, 0, ZINC)
  // the ramp: along the front to the west, round the corner, back east to the yard
  const Z = [DECK, 1.19, 0.95, LAND + 0.02],
    legs: [V2, V2, V2, V2, number, number][] = [
      // corners counter-clockwise from above: outer/inner at the start, then at the end
      [[78.7, 169.62], [78.7, 171.1], [72.55, 171.1], [72.55, 169.62], Z[0], Z[1]],
      [[72.55, 169.62], [72.55, 171.1], [71.1, 171.1], [71.1, 169.62], Z[1], Z[1]],
      [[72.55, 166.12], [72.55, 169.62], [71.1, 169.62], [71.1, 166.12], Z[2], Z[2]],
      [[71.1, 164.68], [72.55, 164.68], [72.55, 166.12], [71.1, 166.12], Z[2], Z[2]],
      [[72.55, 164.68], [78.75, 164.68], [78.75, 166.12], [72.55, 166.12], Z[2], Z[3]],
    ]
  const plate = (q: V3[]) => {
    m.face(q, ZINC)
    m.face(
      [...q].reverse().map(([x, y, z]) => [x, y, z - 0.1] as V3),
      ZINC,
    )
    for (let i = 0; i < 4; i++) {
      const [a, b] = [q[i], q[(i + 1) % 4]]
      m.face([[a[0], a[1], a[2] - 0.1], [b[0], b[1], b[2] - 0.1], b, a], ZINC)
    }
    out.hit.face(q)
  }
  const [l0, l1, l2, l3, l4] = legs
  plate([p3(...l0[3], l0[5]), p3(...l0[0], l0[4]), p3(...l0[1], l0[4]), p3(...l0[2], l0[5])])
  plate([p3(...l1[3], Z[1]), p3(...l1[0], Z[1]), p3(...l1[1], Z[1]), p3(...l1[2], Z[1])])
  plate([p3(...l2[3], Z[2]), p3(...l2[0], Z[2]), p3(...l2[1], Z[1]), p3(...l2[2], Z[1])])
  plate([p3(...l3[0], Z[2]), p3(...l3[1], Z[2]), p3(...l3[2], Z[2]), p3(...l3[3], Z[2])])
  plate([p3(...l4[0], l4[4]), p3(...l4[1], l4[5]), p3(...l4[2], l4[5]), p3(...l4[3], l4[4])])
  if (fine)
    for (const [x, y, z] of [
      [77.2, 169.7, 1.47],
      [77.2, 171, 1.47],
      [74.9, 169.7, 1.33],
      [74.9, 171, 1.33],
      [72.6, 171, 1.17],
      [71.2, 171, 1.17],
      [71.2, 169.7, 1.17],
      [72.5, 168, 1.05],
      [71.2, 168, 1.05],
      [71.2, 164.8, 0.93],
      [72.6, 166.05, 0.93],
      [72.6, 164.8, 0.93],
      [75.2, 166.05, 0.82],
      [75.2, 164.8, 0.82],
    ])
      box(m, [...at(x, y), LAND - 0.35], 0.07, 0.07, z - LAND + 0.27, 0, ZINC)
  const outer = [
      p3(78.7, 171.05, Z[0]),
      p3(72.55, 171.05, Z[1]),
      p3(71.15, 171.05, Z[1]),
      p3(71.15, 169.62, Z[1]),
      p3(71.15, 166.12, Z[2]),
      p3(71.15, 164.73, Z[2]),
      p3(72.55, 164.73, Z[2]),
      p3(78.7, 164.73, Z[3]),
    ],
    inner = [p3(78.7, 169.67, Z[0]), p3(72.5, 169.67, Z[1]), p3(72.5, 166.07, Z[2]), p3(78.7, 166.07, Z[3])],
    stair = [
      [p3(sx0, 167.6, FOOTING + 0.1), p3(sx0, 169.12, DECK), p3(sx0, 169.6, DECK)],
      [p3(sx1, 167.6, FOOTING + 0.1), p3(sx1, 169.12, DECK), p3(sx1 + 0.15, 171.2, DECK)],
    ]
  for (const path of [outer, inner, ...stair]) {
    railing(m, path, 0.95, 2, ZINC, fine, 1.25)
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, b] = [path[i], path[i + 1]],
        e = [a, b, [b[0], b[1], b[2] + 0.95] as V3, [a[0], a[1], a[2] + 0.95] as V3]
      out.hit.face(e)
      out.hit.face([...e].reverse())
    }
  }
  // steps and deck as one walks on them; the frame is open to the south
  for (let i = 0; i < n - 1; i++) {
    const y = 169.1 - 0.29 * (i + 1)
    box(out.hit, [...at((sx0 + sx1) / 2, (y + 169.1) / 2), 0.1], sx1 - sx0, 169.1 - y, down(i) - 0.1, 0)
  }
  out.hit.face([p3(x0 - 0.05, 169.1, DECK), p3(x1 + 0.05, 169.1, DECK), p3(x1 + 0.05, 172.95, DECK), p3(x0 - 0.05, 172.95, DECK)])
  for (const x of [x0, x1]) {
    const e = [p3(x, 171.25, -0.5), p3(x, 172.95, -0.5), p3(x, 172.95, H), p3(x, 171.25, H)]
    out.hit.face(e)
    out.hit.face([...e].reverse())
  }
}

/** The server wing. No free photo shows its walls: slabs and grooves as next door, louvres where the machines breathe. */
function server(out: Part, fine: boolean) {
  const m = out.m,
    r = random('server')
  for (let i = 0; i < 4; i++) {
    const [p, q] = [SERVER[i], SERVER[(i + 1) % 4]],
      f = side(p, q),
      L = far(p, q),
      n = Math.round(L / 1.25),
      us = steps(0, L, n)
    course(m, f, us, -0.8, 0.9, STONE, r, fine)
    courses(m, f, us, [1.0, 2.9, 4.6], STONE, r, fine)
    courses(m, f, us, [4.7, 6.6, 8.3], STONE, r, fine)
    course(m, f, us, 8.4, 9.2, STONE, r, fine)
    if (fine && i % 2 === 0)
      for (let k = 2; k + 2 < n; k += 4) {
        const [a, b] = [us[k] + 0.1, us[k + 2] - 0.1]
        f.block(m, a, 5.3, b, 7.6, 0, 0.05, ALU)
        for (let v = 5.42; v < 7.5; v += 0.17) f.block(m, a + 0.08, v, b - 0.08, v + 0.05, 0.05, 0.09, DARK)
      }
    if (fine) out.stain('ledge', f, 0, 8.4, L, 9.2, 0.9)
  }
  if (fine) for (const z of [0.9, 4.6, 8.3]) groove(m, SERVER, z, 0.1, 0.05)
  else prism(m, inset(SERVER, 0.12), -0.8, 9.1, SEAM, false)
  coping(m, SERVER, 9.2, 9.4, { mat: 'paint', tint: '#737b7d' }, 0.05, 0.55, 9.1)
  lid(m, inset(SERVER, 0.55), 9.1, { mat: 'copper', tint: '#5f6860' })
  const [a, b] = at(90, 205.8)
  if (fine) box(m, [a, b, 9.1], 1.7, 1.2, 0.8, 0, { mat: 'paint', tint: '#d5d7d2' })
  prism(out.hit, SERVER, -1.2, 9.3)
  passage(out, fine)
}

/** What joins the two houses. By the official height model it is as high as both floors and its roof falls from 8.6 m in the west to 8.3 m in the east; on the
 *  aerial picture that roof is white and has a rib every third of a metre, as panels of sheet with foam between them have. It is two bays of the main house wide.
 *  Its walls are on no free photo: the same panels a metre wide with a window in every second one are a guess. */
function passage(out: Part, fine: boolean) {
  const m = out.m,
    [W, E, S, N] = [85.24, 87.98, 194.5, 199.72],
    top = (x: number) => 8.6 - ((x - W) * 0.3) / (E - W),
    SKIN: Paint = { mat: 'paint', tint: '#a4a8a6' },
    WHITE: Paint = { mat: 'paint', tint: '#dfe3e2' }
  for (const [x, a, b] of [
    [W, N, S],
    [E, S, N],
  ]) {
    const f = side(at(x, a), at(x, b)),
      L = Math.abs(b - a),
      H = top(x),
      w = L / 5,
      panes = fine ? [2.62, 6.4].flatMap(v => [0, 2, 4].map(i => [i * w + 0.1, v, (i + 1) * w - 0.1, v + 1.3])) : []
    m.face(
      quad(f, 0, 0.62, L, H),
      SKIN,
      panes.map(([a, b, c, d]) => quad(f, a, b, c, d)),
    )
    m.face(quad(f, 0, -0.8, L, 0.62, -0.04), FOOT)
    if (!fine) continue
    for (let i = 0; i <= 5; i++) m.face(quad(f, Math.max(0, i * w - 0.007), 0.62, Math.min(L, i * w + 0.007), H, 0.008), SEAM)
    m.face(quad(f, 0, 5.05, L, 5.07, 0.008), SEAM)
    f.block(m, 0, 0.58, L, 0.63, -0.04, 0.03, SKIN)
    for (const [a, b, c, d] of panes) {
      for (const e of [
        [f.at(a, b, 0), f.at(a, b, -0.07), f.at(a, d, -0.07), f.at(a, d, 0)],
        [f.at(c, b, -0.07), f.at(c, b, 0), f.at(c, d, 0), f.at(c, d, -0.07)],
        [f.at(a, d, -0.07), f.at(c, d, -0.07), f.at(c, d, 0), f.at(a, d, 0)],
        [f.at(a, b, 0), f.at(c, b, 0), f.at(c, b, -0.07), f.at(a, b, -0.07)],
      ])
        m.face(e, SASH)
      mirror(out, f, a, b, c, d, -0.07, fine, SHADE, b * 3, 0.06, SASH, 0.16)
      f.block(m, a - 0.03, b - 0.03, c + 0.03, b, -0.02, 0.04, SKIN)
    }
  }
  // the roof: panels across, a cap along the high edge, a gutter along the low one with its pipe in the corner
  const [x0, x1] = [W - 0.1, E + 0.08],
    z = (x: number, up = 0) => top(x) + 0.08 + up,
    row = (ya: number, yb: number, up: number, a = x0, b = x1) =>
      m.face([p3(a, ya, z(a, up)), p3(b, ya, z(b, up)), p3(b, yb, z(b, up)), p3(a, yb, z(a, up))], WHITE)
  row(S, N, 0)
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const e = [p3(x, S, z(x, -0.12)), p3(x, N, z(x, -0.12)), p3(x, N, z(x)), p3(x, S, z(x))]
    m.face(s > 0 ? e : e.reverse(), WHITE)
    const under = [p3(x, S, z(x, -0.12)), p3(x, N, z(x, -0.12)), p3(s > 0 ? E : W, N, z(x, -0.12)), p3(s > 0 ? E : W, S, z(x, -0.12))]
    m.face(s > 0 ? under : under.reverse(), SKIN)
  }
  if (fine) {
    for (let y = S + 0.2; y < N - 0.1; y += 1 / 3) {
      row(y, y + 0.05, 0.035, x0 + 0.24)
      for (const [ya, yb] of [
        [y - 0.03, y],
        [y + 0.05, y + 0.08],
      ]) {
        const [a, b] = [x0 + 0.24, x1],
          up = [ya < y ? 0 : 0.035, ya < y ? 0.035 : 0]
        m.face([p3(a, ya, z(a, up[0])), p3(b, ya, z(b, up[0])), p3(b, yb, z(b, up[1])), p3(a, yb, z(a, up[1]))], WHITE)
      }
    }
    row(S, N, 0.045, x0 - 0.01, x0 + 0.26)
    m.face([p3(x0 + 0.26, S, z(x0 + 0.26)), p3(x0 + 0.26, N, z(x0 + 0.26)), p3(x0 + 0.26, N, z(x0 + 0.26, 0.045)), p3(x0 + 0.26, S, z(x0 + 0.26, 0.045))], WHITE) // prettier-ignore
    box(m, [...at(x1 + 0.06, (S + N) / 2), z(x1, -0.13)], 0.11, N - S - 0.3, 0.1, 0, GALVANISED, true)
    tube(m, [p3(x1 + 0.05, N - 0.3, z(x1, -0.1)), p3(x1 + 0.05, N - 0.3, z(x1, -0.4)), p3(E + 0.07, N - 0.3, z(x1, -0.6)), p3(E + 0.07, N - 0.3, 0.1)], 0.045, 7, GALVANISED) // prettier-ignore
  } else prism(m, [at(W + 0.05, S), at(E - 0.05, S), at(E - 0.05, N), at(W + 0.05, N)], -0.8, 8.2, SEAM, false)
  prism(out.hit, [at(W, S), at(E, S), at(E, N), at(W, N)], -1, 8.4)
}
