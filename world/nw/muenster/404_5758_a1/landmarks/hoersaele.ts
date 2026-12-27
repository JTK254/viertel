// The lecture halls and the maths library, Einsteinstraße 64: a flat box of washed concrete that stands on round columns, with a band of glass to the
// east and to the west and bare walls at both ends. The three round shafts before its corner bring air to the halls. NOTES.md has the measures.
import { bikeModel, type BikeKind } from '../../../../../kit/bikes.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import {
  ALU,
  BOX,
  coping,
  course,
  courses,
  DARK,
  far,
  RECESS,
  FOOT,
  groove,
  inset,
  lid,
  mirror,
  night,
  type Opposite,
  PANE,
  POST,
  quad,
  railing,
  SEAM,
  side,
  SLAB,
  soffit,
  STEEL,
} from './bauteile.ts'
import { bed } from './beet.ts'
import { groundAt } from './boden.ts'
import { afar } from './ferne.ts'
import { hallsRoof, SHEET } from './hallendach.ts'
import { slabs } from './platten.ts'

const O: V2 = [6, 169],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  SW = at(-9.94, 142.45),
  SE = at(21.53, 142.08),
  NE = at(22.16, 196.29),
  NW = at(-9.31, 196.65),
  HOUSE = [SW, SE, NE, NW],
  /** Glass front and walls of the ground floor stand this far behind the columns' outer edge. */ BACK = 1.35,
  UNDER = 4.88,
  TOP = 12.48,
  /** The ground around the house. */ LAND = 0.72,
  /** Inside, the floor lies 1.2 m over the forecourt. The glass stands on a parapet of that height, and a joint runs on from it in the bare walls. */ SILL = 1.86,
  FLOOR = 2.02
/** The slabs of the tower, but in the photo of April 2025 only 0.73 times as bright. */
const WALL = { ...SLAB, tint: '#87857e' },
  FASCIA: Paint = { mat: 'paint', tint: '#919a9e' },
  /** Louvres over the glass, half as bright as the slabs round them. */ LOUVRES: Paint = { mat: 'paint', tint: '#6a6e6d' },
  COLUMN: Paint = { mat: 'concrete', tint: '#7c7162' },
  SOFFIT: Paint = { mat: 'concrete', tint: '#8f8b83' },
  /** Posts of the glass band: pale caps on dark flanks. */ CAP: Paint = { mat: 'paint', tint: '#878c8e' },
  FLANK: Paint = { mat: 'paint', tint: '#2c3133' },
  STRIP: Paint = { mat: 'paint', tint: '#57544d' },
  DOOR: Paint = { mat: 'paint', tint: '#6c7276' },
  /** The door in the south is of paler metal. */ FRAME: Paint = { mat: 'paint', tint: '#6f6d69' },
  /** Between the louvres it is never quite dark. */ GAP: Paint = { mat: 'paint', tint: '#4d504f' },
  /** Windows and doors of the ground floor: grey blue, always in the shade. */ LOW: Paint = { mat: 'paint', tint: '#3b4348' },
  /** Above their glass a strip of grey board closes the gap to the ceiling. */ LINTEL = UNDER - 0.38,
  /** Along both long sides everything repeats with the columns. */ BAY = 7.566
const area = (p: readonly V2[]) => p.reduce((t, q, i) => t + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0)
/** What fills the three fields between two columns: a pane, a window with two leaves above and two below, two leaves of a glass door at the height of the
 *  floor, or a door in the parapet with a pane above it. */
type Field = 'pane' | 'cross' | 'doors' | 'low'
/** Door and panes of the second bay mirror the crowns before them and, below, the bright forecourt. */
const COURT: Opposite = { dark: [19, 23, 18], leaf: [31, 37, 27], sky: [70, 70, 63], gaps: 0.3 },
  /** Below the crowns: paving in the light. */ PAVED: Opposite = { dark: [50, 49, 44], leaf: [74, 73, 66], sky: [96, 94, 86], gaps: 0.4 }
/** Bicycles at the foot of the glass front: four as in February 2026, the others where the orthophoto shows some. Place, bearing, kind, colour, basket. */
const PARKED: [number, number, number, BikeKind, string, boolean][] = [
  [20.62, 144.12, 176, 'diamond', '#c9ccc9', false],
  [21.0, 144.95, 262, 'trekking', '#4a1416', false],
  [20.98, 146.0, 291, 'holland', '#2f8286', true],
  [20.66, 147.72, 183, 'trekking', '#1b1d1f', true],
  [21.08, 151.75, 273, 'holland', '#17191a', false],
  [21.1, 152.5, 266, 'trekking', '#5c6163', false],
  [21.08, 162.7, 268, 'trekking', '#23324a', false],
  [21.12, 163.75, 277, 'holland', '#17191a', true],
  [21.1, 167.1, 271, 'diamond', '#7d1f1d', false],
  [21.06, 168.0, 264, 'holland', '#17191a', false],
]
/** One of them, leaning on its stand. */
function bicycle(kind: BikeKind, tint: string, basket: boolean, lean: number): Mesh {
  const b = bikeModel(kind, 2, basket),
    m = new Mesh(),
    [white, own] = ['#ffffff', tint].map(t => {
      const p = new Mesh()
      p.paint({ mat: 'lacquer', tint: t })
      p.vert(0, 0, 0, 0, 0, 1, 0, 0)
      return [...p.col.slice(0, 4)]
    }),
    [c, s] = [Math.cos(lean), Math.sin(lean)]
  for (let i = 0; i < b.verts; i++) {
    if (white.every((v, k) => b.col[i * 4 + k] === v)) for (let k = 0; k < 3; k++) b.col[i * 4 + k] = own[k]
    const [x, z, nx, nz] = [b.pos[i * 3], b.pos[i * 3 + 2], b.nor[i * 4], b.nor[i * 4 + 2]]
    b.pos[i * 3] = x * c + z * s
    b.pos[i * 3 + 2] = Math.max(0, z * c - x * s)
    b.nor[i * 4] = Math.round(nx * c + nz * s)
    b.nor[i * 4 + 2] = Math.round(nz * c - nx * s)
  }
  m.append(b)
  return m
}
/** What the panes above mirror, on the photo of April 2025: the dark side of the tower and a little sky. */
const HALL: Opposite = { dark: [9, 11, 11], leaf: [14, 17, 16], sky: [23, 27, 28], gaps: 0.2 },
  CURTAIN: Opposite = { dark: [29, 34, 35], leaf: [36, 42, 43], sky: [43, 50, 51], gaps: 0.3 }
/** Posts of the glass band, narrow and wide panes in turn, from either end. */
const POSTS = (L: number) => {
  const us = [0.33],
    unit = (L - 0.66) / (14 * 3 + 1)
  for (let i = 0; us[us.length - 1] + unit * 0.9 < L - 0.33; i++) us.push(us[us.length - 1] + unit * (i % 2 ? 2 : 1))
  return us
}

export default landmark({
  title: 'Hörsaalgebäude und Bibliothek Mathematik, Einsteinstraße 64',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Parkhaus_am_Coesfelder_Kreuz_--_2019_--_0023.jpg',
    'https://commons.wikimedia.org/wiki/File:Hauptgeb%C3%A4ude_des_Fachbereichs_f%C3%BCr_Mathematik_und_Informatik_der_Universit%C3%A4t_M%C3%BCnster_mit_H%C3%B6rsaalgeb%C3%A4ude_im_Vordergrund.jpg',
    'https://www.mapillary.com/app/?pKey=872413102284497',
    'Geobasis NRW: LoD2, DOM1, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: 61.45,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('halls'),
      south = side(SW, SE),
      east = side(SE, NE),
      north = side(NE, NW),
      west = side(NW, SW)
    m.wear = 1.2
    // ---- the two bare ends
    for (const f of [south, north]) {
      const L = far(SW, SE),
        us = Array.from({ length: 26 }, (_, i) => (L * i) / 25)
      courses(m, f, us, [UNDER, 5.85], WALL, r, fine)
      courses(m, f, us, [5.95, 6.85, 8.9, 10.35, 11.1], WALL, r, fine)
      course(m, f, us, 11.2, 12.12, WALL, r, fine)
      if (fine) {
        out.stain('ledge', f, 0, 10.9, L, 12.1, 0.9)
        out.stain('ledge', f, 0, 9.4, L, 11.05, 0.5)
      }
    }
    // ---- the two long sides: glass over a parapet; louvres above it to the east, a second row of small panes to the west
    for (const f of [east, west]) {
      const L = far(SE, NE),
        posts = POSTS(L),
        [a, b] = [posts[0], posts[posts.length - 1]],
        us = Array.from({ length: 44 }, (_, i) => a + ((b - a) * i) / 43)
      course(m, f, [0, ...us, L], UNDER, 5.85, WALL, r, fine)
      course(m, f, [0, ...us, L], 5.95, 7.0, WALL, r, fine)
      course(m, f, [0, ...us, L], 10.5, 11.1, WALL, r, fine)
      course(m, f, [0, ...us, L], 11.2, 12.12, WALL, r, fine)
      for (const [p, q] of [
        [0, a],
        [b, L],
      ])
        courses(m, f, [p, q], [7.0, 8.9, 10.5], WALL, r, fine)
      if (!fine) {
        out.panes.add(f, a, 7, b, 9.4, 0, { ...PANE, sashes: 29, fw: 0.09, room: 'dark', frame: '#5b6062' }, 0.3)
        m.face(quad(f, a, 9.4, b, 9.66), BOX)
        m.face(quad(f, a, 9.66, b, 10.5), f === east ? { mat: 'paint', tint: '#747978' } : DARK)
        continue
      }
      f.block(m, a, 6.98, b, 7.05, -0.28, 0.05, STEEL)
      m.face(quad(f, a, 9.4, b, 10.5, -0.3), DARK)
      // a sheet close behind the louvres: with deep black slits between them they would flicker from the street
      if (f === east) m.face(quad(f, a, 9.66, b, 10.5, -0.06), GAP)
      m.face([f.at(a, 7, 0), f.at(a, 7, -0.3), f.at(a, 10.5, -0.3), f.at(a, 10.5, 0)], SEAM)
      m.face([f.at(b, 7, -0.3), f.at(b, 7, 0), f.at(b, 10.5, 0), f.at(b, 10.5, -0.3)], SEAM)
      m.face([f.at(a, 10.5, -0.3), f.at(b, 10.5, -0.3), f.at(b, 10.5, 0), f.at(a, 10.5, 0)], SEAM)
      f.block(m, a, 9.38, b, 9.66, -0.28, 0.12, BOX)
      for (const [i, u] of posts.entries()) {
        f.block(m, Math.max(a, u - 0.03), 7.05, Math.min(b, u + 0.03), 9.38, -0.26, 0.02, FLANK)
        f.block(m, Math.max(a, u - 0.03), 7.05, Math.min(b, u + 0.03), 9.38, 0.02, 0.04, CAP)
        if (i + 1 === posts.length) break
        const v = posts[i + 1]
        // by day the panes show little more than the crowns before them, narrow ones have a pale curtain; in the west a light is on behind some
        if (f !== east && r() < 0.12) {
          out.panes.add(f, u + 0.03, 7.05, v - 0.03, 9.38, -0.2, { ...PANE, fw: 0.03, frame: '#33393b', room: 'hall' }, r())
          out.clear.face(quad(f, u + 0.05, 7.08, v - 0.05, 9.35, -0.18), 'plain')
        } else mirror(out, f, u + 0.03, 7.05, v - 0.03, 9.38, -0.2, fine, i % 2 || r() < 0.4 ? HALL : CURTAIN, 7, 0.03, FLANK, 0.2)
        if (f === west) {
          out.panes.add(
            f,
            u + 0.09,
            9.72,
            v - 0.09,
            10.42,
            -0.14,
            { ...PANE, sashes: i % 2 ? 4 : 2, fw: 0.04, frame: '#7d8785', room: 'office' },
            r(),
          )
          f.block(m, u - 0.09, 9.66, u + 0.09, 10.5, -0.28, 0.0, { mat: 'paint', tint: '#6f7876' })
        }
      }
      if (f === east) for (let k = 0; k < 9; k++) f.block(m, a, 9.69 + k * 0.089, b, 9.746 + k * 0.089, -0.06, -0.015, LOUVRES)
      out.stain('ledge', f, 0, 11.3, L, 12.1, 0.8)
      out.stain('sill', f, a, 6.0, b, 6.95, 0.5)
    }
    if (fine) for (const z of [5.85, 11.1]) groove(m, HOUSE, z, 0.1, 0.05)
    // from afar one dark box behind the slabs keeps the sky out of the joints
    else prism(m, inset(HOUSE, 0.12), UNDER, 12.1, SEAM, false)
    // ---- roof: a sheet of aluminium round the edge, grey sheeting, and what stands on it (hallendach.ts)
    coping(m, HOUSE, 12.04, TOP, FASCIA, 0.07, 0.35, 12.2)
    lid(m, inset(HOUSE, 0.35), 12.33, SHEET)
    if (fine) hallsRoof(out, at, 12.33, -0.0116)
    // ---- below: a soffit, eight columns on the long sides and five on the short ones, glass and walls set back behind them
    soffit(m, HOUSE, UNDER, SOFFIT)
    // a second sheet inside the storey, seen by nobody: from far off the ceiling alone lets a strip of sun through on the wall right below it
    soffit(m, inset(HOUSE, 0.14), UNDER + 0.7, RECESS)
    const core = inset(HOUSE, BACK),
      [cs, ce, cn, cw] = core,
      column = new Part()
    lathe(
      column.m,
      [0, 0, -1],
      [
        [0.27, 0],
        [0.27, UNDER + 1],
      ],
      fine ? 18 : 6,
      COLUMN,
    )
    // the row in the east as four photos see it (143.0 + 7.566 k); the others follow from it
    const [o, e, n] = [at(20.75, 143), [-0.99993, 0.01176], [0.01162, 0.99993]],
      stand: { at: V2; out: V2 }[] = []
    for (let i = 0; i <= 4; i++)
      for (let k = 0; k <= 7; k++)
        if (i % 4 === 0 || k % 7 === 0)
          stand.push({
            at: [o[0] + e[0] * i * 7.478 + n[0] * k * BAY, o[1] + e[1] * i * 7.478 + n[1] * k * BAY],
            out: i % 4 ? [0, k ? 1 : -1] : k % 7 ? [i ? -1 : 1, 0] : [0, 0],
          })
    for (const c of stand) out.put(column, [...c.at, 0])
    const LS = far(cs, ce),
      LE = far(ce, cn),
      walls = (f: Face, u0: number, u1: number) => {
        const n = Math.max(1, Math.round((u1 - u0) / 1.25))
        courses(
          m,
          f,
          Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n),
          [-0.9, SILL, UNDER - 0.08],
          { ...SLAB, k: 0.97 },
          r,
          fine,
        )
        m.face(quad(f, u0, UNDER - 0.08, u1, UNDER), RECESS)
      },
      /** A slim post, pale in front and dark at its sides. */
      post = (f: Face, u: number, low: number) => {
        f.block(m, u - 0.035, low, u + 0.035, LINTEL, -0.18, -0.02, FLANK)
        m.face(quad(f, u - 0.035, low, u + 0.035, LINTEL, -0.015), CAP)
      },
      lintel = (f: Face, u0: number, u1: number) => {
        if (fine) f.block(m, u0, LINTEL, u1, UNDER - 0.08, -0.2, -0.03, STRIP)
        else m.face(quad(f, u0, LINTEL, u1, UNDER - 0.08, -0.03), STRIP)
        m.face(quad(f, u0, UNDER - 0.08, u1, UNDER, -0.05), RECESS)
      },
      /** From post to post one pane, or a window with two leaves above and two below in broad frames. */
      pane = (f: Face, u0: number, u1: number, low: number, cross: boolean) => {
        night(out, f, u0, low, u1, LINTEL, -0.14, fine)
        if (!cross || !fine) return
        const F = 0.15,
          mid = (u0 + u1) / 2
        for (const [a, b, c, d] of [
          [u0 + 0.035, low, u0 + 0.035 + F, LINTEL],
          [u1 - 0.035 - F, low, u1 - 0.035, LINTEL],
          [mid - 0.09, low, mid + 0.09, LINTEL],
          [u0 + 0.035, low, u1 - 0.035, low + 0.18],
          [u0 + 0.035, 3.4, u1 - 0.035, 3.56],
          [u0 + 0.035, LINTEL - 0.13, u1 - 0.035, LINTEL],
        ])
          f.block(m, a, b, c, d, -0.14, -0.07, LOW)
      },
      glass = (f: Face, u0: number, u1: number, low: number) => {
        if (low > -0.9) courses(m, f, [u0, u1], [-0.9, low], WALL, r, fine)
        const n = Math.max(1, Math.round((u1 - u0) / 1.35)),
          us = Array.from({ length: n + 1 }, (_, i) => u0 + 0.035 + ((u1 - u0 - 0.07) * i) / n)
        lintel(f, u0, u1)
        for (let i = 0; i < n; i++) pane(f, us[i], us[i + 1], low, i % 4 === 1 && n > 2)
        for (const u of us) post(f, u, low)
        if (fine) f.block(m, u0, low - 0.05, u1, low + 0.03, -0.1, 0.05, STEEL)
      },
      /** One bay between two columns. */
      bay = (f: Face, u0: number, fields: readonly Field[], pier = BAY) => {
        const us = [u0, u0 + 2.52, u0 + 3.78, u0 + 6.27]
        lintel(f, us[0], us[3])
        for (const [i, kind] of fields.entries()) {
          const [a, b] = [us[i], us[i + 1]],
            mid = (a + b) / 2
          if (kind === 'low') {
            // a grey door of two leaves with notices on it, the second one dark, and a pane above
            m.face(quad(f, a, -0.9, b, LAND, -0.14), FOOT)
            m.face(quad(f, a, LAND, b, 3.02, -0.14), DARK)
            night(out, f, a, 3.02, b, LINTEL, -0.14, fine, 0.06, LOW)
            if (!fine) continue
            f.block(m, a + 0.05, LAND, a + 0.77, 2.98, -0.14, -0.08, DOOR)
            f.block(m, a + 0.79, LAND, b - 0.05, 2.98, -0.14, -0.1, LOW)
            m.face(quad(f, a + 0.24, 2.7, a + 0.7, 2.84, -0.075), { mat: 'paint', tint: '#8d7434' })
            m.face(quad(f, a + 0.2, 2.43, a + 0.42, 2.58, -0.075), { mat: 'paint', tint: '#9ba0a3' })
            continue
          }
          courses(m, f, [a, b], [-0.9, SILL], WALL, r, fine)
          if (kind === 'doors') {
            m.face(quad(f, a, SILL, b, LINTEL, -0.16), LOW)
            for (const [c, d] of [
              [a + 0.12, mid - 0.08],
              [mid + 0.08, b - 0.12],
            ])
              for (const [e, g] of [
                [FLOOR + 0.12, 3.24],
                [3.36, LINTEL - 0.13],
              ])
                if (e > 3) mirror(out, f, c, e, d, g, -0.14, fine, COURT, 3)
                else if (f === fe) mirror(out, f, c, e, d, g, -0.14, fine, PAVED, 9)
                else night(out, f, c, e, d, g, -0.14, fine)
            if (fine)
              for (const [c, e, d, g] of [
                [a + 0.035, SILL, a + 0.12, LINTEL],
                [mid - 0.08, SILL, mid + 0.08, LINTEL],
                [b - 0.12, SILL, b - 0.035, LINTEL],
                [a + 0.035, SILL, b - 0.035, FLOOR + 0.12],
                [a + 0.035, 3.24, b - 0.035, 3.36],
                [a + 0.035, LINTEL - 0.13, b - 0.035, LINTEL],
              ])
                f.block(m, c, e, d, g, -0.14, -0.08, LOW)
            if (fine)
              for (const k of [-1, 1])
                f.block(
                  m,
                  mid + k * 0.05 - (k < 0 ? 0.13 : 0),
                  FLOOR + 1.03,
                  mid + k * 0.05 + (k < 0 ? 0 : 0.13),
                  FLOOR + 1.06,
                  -0.05,
                  -0.03,
                  STEEL,
                )
            continue
          }
          if (f === fe && kind === 'pane' && i === 1 && fields[2] === 'doors') mirror(out, f, a, SILL, b, LINTEL, -0.14, fine, COURT, 3)
          else pane(f, a, b, SILL, kind === 'cross')
          if (fine) f.block(m, a, SILL - 0.01, b, SILL + (kind === 'cross' ? 0.02 : 0.11), -0.14, kind === 'cross' ? 0.03 : -0.02, LOW)
        }
        for (const u of us) post(f, u, SILL)
        // the parapet is as thick as the wall: closed at both ends, beside the dark piers
        for (const [u, k] of [
          [us[0], 1],
          [us[3], -1],
        ]) {
          const [p, q] = k > 0 ? [-0.3, 0] : [0, -0.3]
          m.face([f.at(u, -0.9, p), f.at(u, -0.9, q), f.at(u, SILL, q), f.at(u, SILL, p)], WALL)
          m.face(
            [
              f.at(u, SILL, p),
              f.at(u, SILL, q === 0 ? -0.14 : q),
              f.at(u, UNDER, q === 0 ? -0.14 : q),
              f.at(u, UNDER, p === 0 ? -0.14 : p),
            ],
            LOW,
          )
        }
        // behind the column there is only a dark pier
        f.block(m, us[3], -0.9, u0 + pier, UNDER, -0.3, -0.16, RECESS)
      },
      /** Double doors of glass with a plain metal frame, and what is above them. */
      doors = (f: Face, u: number, pairs: number, lamp = true, each = 1.9) => {
        const w = each * pairs
        glassDoor(out, f, u - w / 2, w, pairs, fine)
        if (fine && lamp) f.block(m, u - 0.28, UNDER - 0.12, u + 0.28, UNDER - 0.02, 0.15, 0.45, { mat: 'glow', tint: '#e9e0c6' })
      }
    // south: bare, with a glass door in a pale frame between two narrow panes beside the second column, dark glass above, and a lamp before it
    const fs = side(cs, ce),
      fe = side(ce, cn),
      [p0, p1, p2, p3] = [10.19, 11.09, 12.5, 13.4]
    walls(fs, 0, p0)
    walls(fs, p3, LS)
    lintel(fs, p0, p3)
    m.face(quad(fs, p0, -0.9, p3, LAND + 0.02, -0.1), FOOT)
    for (const [a, b] of [
      [p0, p1],
      [p1, p2],
      [p2, p3],
    ])
      night(out, fs, a, LAND + 0.02, b, 3.42, -0.1, fine)
    night(out, fs, p0, 3.42, p3, LINTEL, -0.1, fine)
    if (fine) {
      for (const [a, b, c, d] of [
        [p0, LAND, p0 + 0.05, LINTEL],
        [p3 - 0.05, LAND, p3, LINTEL],
        [p1, LAND, p1 + 0.12, 3.38],
        [p2 - 0.12, LAND, p2, 3.38],
        [p0, 3.36, p3, 3.48],
        [p0, LAND, p1, LAND + 0.16],
        [p2, LAND, p3, LAND + 0.16],
      ])
        fs.block(m, a, b, c, d, -0.14, -0.04, FRAME)
      // the leaf itself, its kick plate and handle
      for (const [a, b, c, d] of [
        [p1 + 0.14, LAND + 0.03, p1 + 0.25, 3.34],
        [p2 - 0.25, LAND + 0.03, p2 - 0.14, 3.34],
        [p1 + 0.25, 3.24, p2 - 0.25, 3.34],
        [p1 + 0.25, LAND + 0.03, p2 - 0.25, LAND + 0.25],
      ])
        fs.block(m, a, b, c, d, -0.1, -0.05, FRAME)
      tube(m, [fs.at(p2 - 0.29, 1.55, 0), fs.at(p2 - 0.29, 2.15, 0)], 0.015, 5, STEEL)
      // sheets behind the narrow pane
      m.face(quad(fs, p0 + 0.42, 2.27, p0 + 0.7, 2.71, -0.09), { mat: 'paint', tint: '#8b9a95' })
      m.face(quad(fs, p0 + 0.68, 1.86, p0 + 0.88, 2.14, -0.09), { mat: 'paint', tint: '#85807f' })
      fs.block(m, 11.85, UNDER - 0.1, 12.4, UNDER - 0.01, 0.72, 1.02, { mat: 'glow', tint: '#e9e0c6' })
      for (const u of [p0, p3]) fs.block(m, u - 0.001, LAND, u + 0.001, LINTEL, -0.14, 0, SEAM)
    }
    // east: four bays of glass from the corner to the bridge, the main doors under it, then lecture hall M1
    fe.block(m, 0.02, -0.9, 0.41, UNDER, -0.3, -0.02, RECESS)
    const EAST: Field[][] = [
      ['pane', 'pane', 'cross'],
      ['cross', 'pane', 'doors'],
      ['pane', 'pane', 'cross'],
      ['cross', 'low', 'cross'],
    ]
    for (const [i, fields] of EAST.entries()) bay(fe, 0.41 + i * BAY, fields, i < 3 ? BAY : 6.82)
    if (fine) {
      // blinds behind two panes of the last bay
      const u = 0.41 + 3 * BAY
      m.face(quad(fe, u + 0.2, 3.7, u + 1.16, LINTEL - 0.14, -0.13), { mat: 'paint', tint: '#6d7a7a' })
      m.face(quad(fe, u + 1.36, 2.85, u + 2.32, 3.4, -0.13), { mat: 'paint', tint: '#6d7a7a' })
      // a low rail for front wheels along the parapet
      for (const [a, b] of [
        [0.45, 6.6],
        [8.0, 10.6],
        [15.6, 21.7],
      ]) {
        fe.block(m, a, LAND + 0.33, b, LAND + 0.38, 0.17, 0.185, STEEL)
        for (let u = a + 0.15; u < b; u += 1.17) fe.block(m, u, LAND, u + 0.03, LAND + 0.38, 0.14, 0.17, STEEL)
      }
      for (const [i, [x, y, bearing, kind, tint, basket]] of PARKED.entries()) {
        const [a, b] = at(x, y),
          turn = ((180 - bearing) * Math.PI) / 180
        m.append(bicycle(kind, tint, basket, i % 3 ? 0.07 : -0.09), [a, b, LAND + 0.095], turn)
        box(out.hit, [a, b, LAND], 0.4, 1.7, 1.0, turn)
      }
    }
    landing(out, fe, 12.8, 14.13, fine)
    if (fine) slabs(out.m, out.hit, (x, y, z) => [x - 6, y - 169, z - 61.45], 'hall')
    // the bed between the court and the footpath
    bed(out, (x, y, up = 0) => [x - 6, y - 169, groundAt(x, y) - 61.45 + up], 61.45, fine)
    doors(fe, 33.32, 4, true, 1.7)
    walls(fe, 36.72, 44)
    glass(fe, 44, LE - 1.2, 2.9)
    walls(fe, LE - 1.2, LE)
    // north: nobody has photographed it; bare like the southern end
    const fn = side(cn, cw)
    walls(fn, 0, 9.6)
    doors(fn, 10.55, 1)
    // three steps before it, as high as the door needs them
    for (const [i, z] of [0.72, 0.545, 0.37].entries())
      for (const o of fine ? [m, out.hit] : [out.hit])
        fn.block(o, 9.2 - i * 0.32, -0.9, 11.9 + i * 0.32, z, 0, 1.15 + i * 0.32, o === m ? SLAB : undefined)
    walls(fn, 11.5, LS)
    // west: from the photo taken on the car park
    const fw = side(cw, cs)
    glass(fw, 0.2, 6.3, LAND + 0.1)
    walls(fw, 0, 0.2)
    walls(fw, 6.3, 15.1)
    const WEST: Field[][] = [
      ['doors', 'pane', 'pane'],
      ['pane', 'pane', 'pane'],
      ['pane', 'doors', 'pane'],
      ['pane', 'pane', 'pane'],
      ['pane', 'pane', 'pane'],
    ]
    for (const [i, fields] of WEST.entries()) bay(fw, 15.1 + i * BAY, fields, i < 4 ? BAY : LE - 15.1 - 4 * BAY)
    // a platform of steel before the doors
    fw.block(m, 32.15, FLOOR - 0.6, 35.95, FLOOR - 0.03, 0, 1.25, STEEL)
    steelStairs(out, west, fine)

    // ---- three shafts of concrete with ribbed caps
    const shaft = new Part(),
      s = shaft.m
    lathe(
      s,
      [0, 0, 0],
      [
        [0.62, 0.2],
        [0.62, 4.05],
      ],
      fine ? 24 : 8,
      COLUMN,
    )
    if (fine) {
      lathe(
        s,
        [0, 0, 0],
        [
          [0.52, 4.0],
          [0.52, 5.3],
        ],
        24,
        DARK,
      )
      for (let i = 0; i < 8; i++)
        lathe(
          s,
          [0, 0, 4.06 + i * 0.155],
          [
            [0.6, 0],
            [0.74, 0.02],
            [0.74, 0.075],
            [0.6, 0.1],
          ],
          24,
          { mat: 'metal', tint: '#6f7472' },
        )
    } else
      lathe(
        s,
        [0, 0, 0],
        [
          [0.74, 4.05],
          [0.74, 5.27],
        ],
        8,
        POST,
      )
    lathe(
      s,
      [0, 0, 0],
      [
        [0.6, 5.27],
        [0.73, 5.27],
        [0.73, 5.62],
        [0.55, 5.66],
        [0, 5.66],
      ],
      fine ? 24 : 8,
      { mat: 'concrete', tint: '#b9b4a8' },
    )
    prism(
      shaft.hit,
      Array.from({ length: 8 }, (_, i) => [0.66 * Math.cos((i * Math.PI) / 4), 0.66 * Math.sin((i * Math.PI) / 4)] as V2),
      0,
      5.6,
    )
    for (const y of [149.72, 147.1, 144.45]) {
      const [a, b] = at(26.9, y)
      out.put(shaft, [a, b, 0])
    }

    // what one bumps into: the house above, its core below, the columns
    prism(out.hit, HOUSE, UNDER, TOP)
    prism(out.hit, core, -1, UNDER)
    // the gap between a column and the wall behind it is narrower than a body: closed, or somebody gets caught in it
    for (const { at: c, out: w } of stand) {
      const [x, y] = [w[0] || 0, w[1] || 0],
        deep = x || y ? 0.95 : 0.25,
        side: V2 = x ? [0, 0.25] : [0.25, 0],
        [p, q]: V2[] = [
          [c[0] + x * 0.25, c[1] + y * 0.25],
          [c[0] - x * deep, c[1] - y * deep],
        ]
      if (!x && !y) box(out.hit, [c[0], c[1], -1], 0.5, 0.5, UNDER + 1)
      else {
        const ring: V2[] = [
          [p[0] - side[0], p[1] - side[1]],
          [p[0] + side[0], p[1] + side[1]],
          [q[0] + side[0], q[1] + side[1]],
          [q[0] - side[0], q[1] - side[1]],
        ]
        prism(out.hit, area(ring) > 0 ? ring : ring.reverse(), -1, UNDER)
      }
    }
    return fine ? out : afar(out)
  },
})

/** A landing of concrete before a door at the height of the floor, seven steps down to the south along the front and a rail on their outer side. In the
 *  photo of April 2025 only the rail and the door are to be seen over the wall of the terrace; bend, slope and mirror image of the rail give the rest. */
function landing(out: Part, f: Face, u0: number, u1: number, fine: boolean) {
  const TOP = FLOOR - 0.03,
    [rise, tread, wide] = [(TOP - LAND - 0.09) / 7, 0.27, 1.38],
    stone: Paint = { mat: 'concrete', tint: '#7a766c' }
  for (const [i, o] of [out.m, out.hit].entries()) {
    const p = i ? undefined : stone
    f.block(o, u0, -0.9, u1, TOP, 0, wide, p)
    for (let k = 1; k < 7; k++) f.block(o, u0 - k * tread, -0.9, u0 - (k - 1) * tread, TOP - k * rise, 0, wide, p)
  }
  const rail = [
    [u1, TOP],
    [u0, TOP],
    [u0 - 6 * tread, TOP - 6 * rise],
  ].map(([u, v]) => f.at(u, v, wide - 0.07)) as V3[]
  railing(out.m, rail, 0.99, 1, { mat: 'paint', tint: '#6b757b' }, fine, 1.07)
  f.block(out.hit, u0, TOP, u1, TOP + 1, wide - 0.1, wide)
  for (let k = 1; k < 7; k++)
    f.block(out.hit, u0 - k * tread, TOP - k * rise, u0 - (k - 1) * tread, TOP - k * rise + 1.05, wide - 0.1, wide)
}

function glassDoor(out: Part, f: Face, u: number, w: number, pairs: number, fine: boolean) {
  const m = out.m,
    H = 2.35,
    base = LAND + 0.02
  m.face(quad(f, u, -0.9, u + w, base), FOOT)
  for (let i = 0; i < pairs; i++) {
    const a = u + (w * i) / pairs,
      b = u + (w * (i + 1)) / pairs
    for (const [c, d] of [[a, (a + b) / 2], [(a + b) / 2, b]]) night(out, f, c, base, d, base + H, -0.05, fine, 0.09, LOW) // prettier-ignore
    if (fine)
      for (const s of [-0.1, 0.1])
        tube(m, [f.at((a + b) / 2 + s, base + 0.85, 0.05), f.at((a + b) / 2 + s, base + 1.35, 0.05)], 0.014, 5, STEEL)
  }
  for (let i = 0; i < pairs * 2; i++)
    night(out, f, u + (i * w) / pairs / 2, base + H, u + ((i + 1) * w) / pairs / 2, UNDER, -0.05, fine, 0.06, LOW)
  if (fine) for (const a of [u, u + w - 0.07]) f.block(m, a, base, a + 0.07, UNDER, -0.14, 0.012, LOW)
}

/** The steel stairs from the library down to the lawn in the west. */
function steelStairs(out: Part, f: Face, fine: boolean) {
  const m = out.m,
    [d0, d1] = [0.25, 1.35],
    run = [
      [36.6, 1.15],
      [40.2, 4.4],
      [41.3, 4.4],
      [45.6, 6.98],
      [48.6, 6.98],
    ] as const
  for (let i = 0; i + 1 < run.length; i++) {
    const [[u0, v0], [u1, v1]] = [run[i], run[i + 1]]
    for (const d of [d0, d1]) {
      m.face([f.at(u0, v0 - 0.22, d), f.at(u1, v1 - 0.22, d), f.at(u1, v1, d), f.at(u0, v0, d)], STEEL)
      m.face([f.at(u1, v1 - 0.22, d), f.at(u0, v0 - 0.22, d), f.at(u0, v0, d), f.at(u1, v1, d)], STEEL)
    }
    if (v0 === v1) {
      m.face([f.at(u0, v0 - 0.02, d1), f.at(u1, v0 - 0.02, d1), f.at(u1, v0 - 0.02, d0), f.at(u0, v0 - 0.02, d0)], STEEL)
      m.face([f.at(u0, v0 - 0.05, d0), f.at(u1, v0 - 0.05, d0), f.at(u1, v0 - 0.05, d1), f.at(u0, v0 - 0.05, d1)], STEEL)
    } else if (fine) {
      const n = Math.round((v1 - v0) / 0.18)
      for (let k = 0; k < n; k++) {
        const u = u0 + ((u1 - u0) * k) / n,
          v = v0 + ((v1 - v0) * (k + 1)) / n - 0.04
        f.block(m, u, v - 0.03, u + 0.27, v, d0, d1, STEEL)
      }
    }
  }
  if (fine)
    for (const d of [d0, d1])
      railing(
        m,
        run.map(([u, v]) => f.at(u, v, d)),
        1,
        2,
        STEEL,
        true,
        1.4,
      )
  for (const u of [40.75, 46.9]) f.block(m, u - 0.06, -0.6, u + 0.06, u < 42 ? 4.2 : 6.8, d1 - 0.12, d1, STEEL)
}
