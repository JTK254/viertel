// Domplatz 8, the Borromaeum: a neo-baroque seminary round a court of honour, dark red brick with sandstone.
// Middle: the bowed bay (domplatz-8-bay.ts) between two long wings; to the east a wing with a broader head towards the square.
// The west wing with its head and portal is Domplatz 9.
//
// Measured in free photos from the yard and from the square (see sources) and in the aerial picture. The survey was put right in
// three places: its eaves of 17.3 m are the upper edge of the steep slate storey (the gutter lies at 14.7 m), the ridges are
// 0.3 m lower, and the corner behind the west wing is missing in it altogether. The back of the house, its low annexes and the
// head of the east wing are on no free photo: outlines and heights from the survey, roofs from the aerial picture, windows guessed.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism, tube } from '../../../../../kit/shapes.ts'
import { bay } from './domplatz-8-bay.ts'
import { at, bend, BRICK, course, dark, dormerOf, FLAT, FOOTZ, GREEN, headFront, HEADAXES, LEAD, lidOf, plain, RIDGE, rounded, runs, slope, TOP, wing } from './domplatz-8-parts.ts' // prettier-ignore
import { SITE } from './domplatz-8-plan.ts'
import { site } from './markt-parts.ts'
import { sheet } from './rothenburg-plan.ts'

// ---- outline, counter-clockwise --------------------------------------------------------------------------------
const WEST: [V2, V2] = [[15.17, 3.51], [38.05, 3.68]], // prettier-ignore
  EAST: [V2, V2] = [[-22.59, 3.33], [0.31, 3.42]], // prettier-ignore
  SIDE: [V2, V2] = [[-21.3, -18.77], [-22.59, 3.33]], // prettier-ignore
  /** Head of the east wing: towards the yard, and its corners. */ HEAD: [V2, V2] = [[-19.23, -29.76], [-19.7, -18.72]], // prettier-ignore
  BACK: V2[] = [[-31.45, 11.84], [-31.12, 4.4], [-33.28, 4.29], [-32.74, -6.7], [-30.63, -6.59], [-30.04, -19.64], [-29.54, -30.8]] // prettier-ignore
const axes = (first: number, step: number, n: number) => Array.from({ length: n }, (_, i) => first + step * i)
const green = (n: number): Paint[] => Array.from({ length: n }, () => GREEN)

/** The long fronts round the yard. */
function wings(out: Part, fine: boolean) {
  wing(out, ...WEST, axes(1.22, 2.908, 8), fine, { dormers: green(8) })
  wing(out, ...EAST, axes(1.33, 2.908, 8), fine, { dormers: green(8) })
  wing(out, ...SIDE, axes(1.37, 2.79, 8), fine, { dormers: green(8) })
  // head of the east wing, as a plainer twin of the measured one opposite
  const { f, L } = sheet(...HEAD, 0),
    turn = rounded(HEAD[0], HEAD[1], SIDE[0], 0.7, fine ? 4 : 1)
  headFront(out, f, L / 2, L / 2 - 0.35, fine, { low: HEADAXES, bare: true })
  f.panel(out.m, 0, -1.2, 0.36, TOP, 0, BRICK)
  bend(out, [...turn, SIDE[0]], fine)
  for (const u of HEADAXES) out.on(f, dormerOf(GREEN, fine), L / 2 + u, 0, -0.28)
  course(out, [HEAD[0], ...turn, ...SIDE, [0.3, 3.42]], fine)
  runs(out, [HEAD[0], ...turn, [-21.32, -18.86]], fine, [...HEAD, [-21.32, -18.86]]) // prettier-ignore
  runs(out, [...SIDE, [0.3, 3.42]], fine)
  const west: V2[] = [[15.19, 3.51], WEST[1], [38.05, 2.98]]
  course(out, west, fine)
  runs(out, west, fine)
  if (!fine) return
  dark(out.m, [-4, 3.4], [19, 3.4], TOP + 1, 1)
  for (const [a, b] of [WEST, EAST, SIDE, HEAD]) dark(out.m, a, b, TOP + 0.6)
}

/** Outer side and back: plain windows, the same cornice and slates. */
function rear(out: Part, fine: boolean) {
  const rows = [[0.9, 1.06, 2.02], [4.5, 1.06, 1.9], [8.12, 1.06, 1.9], [11.57, 1.06, 1.6]] as const, // prettier-ignore
    none = { n: 0, rows: [] }
  const n = [2, 0, 4, 0, 5, 4]
  const seen = fine ? rows : rows.slice(1)
  BACK.slice(1).forEach((b, i) => plain(out, BACK[i], b, TOP + 0.03, n[i] ? { n: n[i], rows: seen } : none, fine))
  if (fine) course(out, BACK, fine)
  runs(out, BACK, fine)
  // north end: a gable up to the ridge
  plain(out, BACK[6], HEAD[0], TOP, { n: 3, rows }, fine)
  const a = BACK[6],
    on = (t: number, z: number): V3 => [a[0] + 0.995 * t, a[1] + 0.1004 * t, z]
  out.m.face([on(0, TOP), on(10.36, TOP), on(10.42, 14.7), on(9.8, FOOTZ), on(4.3, 21.24), on(0.6, FOOTZ), on(-0.06, 14.7)], BRICK)
  // corner behind the west wing, which the survey has not got
  const corner: V2[] = [[46.85, 3.0], [46.9, 13.4], [31.6, 13.02], [19.2, 12.78]] // prettier-ignore
  plain(out, corner[0], corner[1], TOP + 0.03, { n: 3, rows: seen, flat: true }, fine)
  plain(out, corner[1], corner[2], TOP + 0.03, { n: 5, rows: seen, flat: true }, fine)
  plain(out, corner[2], corner[3], TOP + 0.03, none, fine)
  runs(out, corner, fine)
  const mid: V2[] = [[0.32, 12.43], [-21.8, 12.02]] // prettier-ignore
  plain(out, mid[0], mid[1], TOP + 0.03, fine ? { n: 6, rows: rows.slice(2), flat: true } : none, fine)
  runs(out, mid, fine)
}

const Z = FOOTZ,
  R = RIDGE
/** Upper roofs of all wings, shallow slates between the copper edge and the ridge. */
function roofs(out: Part, fine: boolean) {
  const m = out.m,
    [W, E, N]: V3[] = [[42.45, 8.1, R], [-26.9, 7.75, R], [-25.92, -18.5, R]], // prettier-ignore
    [i, w]: V3[] = [[-23.19, 3.93, Z], [38.65, 4.28, Z]] // prettier-ignore
  slope(m, i, w, W, E)
  slope(m, i, E, N, [-21.92, -18.4, Z])
  slope(m, [46.27, 12.78, Z], [-30.85, 11.24, Z], E, W)
  slope(m, [46.25, 3.0, Z], [46.27, 12.78, Z], W, [42.45, 3.0, R])
  slope(m, w, [38.65, 3.0, Z], [42.45, 3.0, R], W)
  slope(m, [-30.85, 11.24, Z], [-30.46, 3.2, Z], [-29.44, -19.6, Z], N, E)
  // head of the east wing
  const [t, s]: V3[] = [[-25.92, -18, 21.24], [-25.24, -30.4, 21.24]] // prettier-ignore
  slope(m, [-19.88, -29.85, Z], [-20.32, -19.34, Z], t, s)
  slope(m, [-20.32, -19.34, Z], [-22.2, -19.4, Z], t)
  slope(m, [-29.44, -19.6, Z], [-28.93, -30.74, Z], s, t)
  // broad bay on the outer side
  const [p, q]: V3[] = [[-31.4, -1.15, 21], [-26.4, -0.71, 21]] // prettier-ignore
  slope(m, [-30.5, 3.72, Z], [-32.64, 3.7, Z], p, q)
  slope(m, [-32.15, -6.05, Z], [-30.02, -5.95, Z], q, p)
  slope(m, [-32.64, 3.7, Z], [-32.15, -6.05, Z], p)
  if (!fine) return
  lidOf(m, -30, 4.05, 46, 12.2, 17.4)
  lidOf(m, 2, 1.7, 13.5, 4.05, 17.4)
  lidOf(m, -29.4, -19, -22.9, 4.05, 17.4)
  lidOf(m, -28.9, -30, -20.4, -19, 17.1)
  tube(m, [W, E, N], 0.07, 5, LEAD)
  tube(m, [t, s], 0.07, 5, LEAD)
  tube(m, [w, W], 0.05, 4, LEAD)
}

// ---- annexes at the back ------------------------------------------------------------------------------------------
const TILE: Paint = { mat: 'roof-tile', tint: '#8f5a3e' },
  EDGE: Paint = { mat: 'plaster', tint: '#c9c6bc' },
  SHEET: Paint = { mat: 'metal', tint: '#a9b0aa' },
  DIM: Paint = { mat: 'metal', tint: '#6f8482' },
  /** Dark covering of the hall. */ DUSK: Paint = { mat: 'roof-slate', tint: '#474c52' },
  PANEL: Paint = { mat: 'lacquer', tint: '#1d2433' },
  GLASSY: Paint = { mat: 'lacquer', tint: '#33424f' }
/** Flat-roofed or low body: these edges get windows, the others stand against their neighbours or are plain. */
function low(
  out: Part,
  ring: V2[],
  top: number,
  holes: Record<number, readonly [n: number, rows: readonly (readonly [number, number, number])[]]>,
  fine: boolean,
  lid = true,
) {
  // prettier-ignore
  ring.forEach((a, i) => plain(out, a, ring[(i + 1) % ring.length], top, holes[i] ? { n: holes[i][0], rows: holes[i][1], flat: true } : { n: 0, rows: [] }, fine)) // prettier-ignore
  if (lid)
    out.m.face(
      ring.map(q => at(q, top - 0.12)),
      FLAT,
    )
}
/** Tent roof over four corners that run counter-clockwise, each face with its own paint. */
function tent(m: Mesh, feet: readonly V2[], z: number, tip: V3, paints: readonly Paint[]) {
  feet.forEach((a, i) => m.face([at(a, z), at(feet[(i + 1) % feet.length], z), tip], paints[i % paints.length]))
}
/** Bodies and heights from the survey, everything on the roofs from the aerial picture. */
function annexes(out: Part, fine: boolean) {
  const m = out.m,
    r4 = [[0.9, 1.1, 1.9], [4.6, 1.1, 1.9], [8.2, 1.1, 1.9], [11.8, 1.1, 1.9], [15.4, 1.1, 1.7]] as const, // prettier-ignore
    few = fine ? r4 : []
  low(out, [[0.32, 12.51], [19.18, 12.9], [19.39, 26], [0.3, 25.95]], 20.49, { 2: [6, few.slice(0, 5)] }, fine) // prettier-ignore
  low(
    out,
    [
      [7.64, 25.97],
      [18.81, 25.99],
      [18.85, 32.07],
      [7.58, 32.36],
    ],
    20.49,
    { 1: [2, few], 2: [4, few] },
    fine,
  )
  low(out, [[-31.45, 11.95], [-21.8, 12.02], [-21.89, 15.48], [-27.7, 15.4], [-27.76, 17.75], [-33.73, 17.7], [-33.64, 11.93]], 18.96, { 5: [2, few] }, fine) // prettier-ignore
  low(out, [[-27.59, 17.77], [-27.86, 25.91], [-33.64, 25.86], [-33.83, 25.54], [-33.73, 17.7]], 7.3, { 1: [2, few.slice(0, 2)], 3: [3, few.slice(0, 2)] }, fine) // prettier-ignore
  // flat tower beside the tent roof of pale sheet metal over the stairs
  prism(
    m,
    [
      [13.3, 10.7],
      [17.9, 10.7],
      [17.9, 15],
      [13.3, 15],
    ],
    20.4,
    22.55,
    EDGE,
    FLAT,
  )
  tent(m, [[3.18, 12.4], [12.65, 12.2], [12.8, 21.7], [3.05, 21.75]], 20.38, [7.82, 16.4, 23.9], [DIM, SHEET, SHEET, SHEET]) // prettier-ignore
  // hall with a steep dark roof whose sunny side is all solar panels
  const hall: V2[] = [[-27.41, 11.91], [0.32, 12.51], [0.3, 25.95], [-27.86, 25.91]] // prettier-ignore
  low(out, hall, 7.3, { 2: [7, [[1.2, 1.4, 4.4]]] }, fine, false)
  const [g, h]: V3[] = [[-27.53, 18.86, 15.8], [0.4, 19.17, 15.8]] // prettier-ignore
  m.paint(DUSK)
  m.face([at(hall[0], 7.3), at(hall[1], 7.3), h, g])
  m.face([at(hall[2], 7.3), at(hall[3], 7.3), g, h])
  m.face([at(hall[3], 7.3), at(hall[0], 7.3), g], BRICK)
  m.face([at(hall[1], 7.3), at(hall[2], 7.3), h], BRICK)
  // small house with a hipped tile roof
  const house: V2[] = [[19.18, 12.9], [31.6, 13.16], [31.76, 26.03], [19.39, 26]], // prettier-ignore
    [k, l]: V3[] = [[24.69, 17.77, 18.51], [24.96, 21.2, 18.51]] // prettier-ignore
  low(out, house, 9.82, { 1: [4, few.slice(0, 2)], 2: [4, few.slice(0, 2)] }, fine, false)
  m.paint(TILE)
  m.face([at(house[0], 9.8), at(house[1], 9.8), k])
  m.face([at(house[1], 9.8), at(house[2], 9.8), l, k])
  m.face([at(house[2], 9.8), at(house[3], 9.8), l])
  m.face([at(house[3], 9.8), at(house[0], 9.8), k, l])
  if (!fine) return
  // a place on the sunny side of the hall: s from its east to its west end, t from the eaves up to the ridge
  const on = (s: number, t: number, lift = 0.07): V3 =>
      [0, 1, 2].map(i => {
        const [a, b] = [at(hall[3], 7.3), at(hall[2], 7.3)]
        return (a[i] + (b[i] - a[i]) * s) * (1 - t) + (g[i] + (h[i] - g[i]) * s) * t + (i ? lift : 0)
      }) as readonly number[] as V3,
    field = (s0: number, s1: number, t0: number, t1: number, p: Paint, lift?: number) =>
      m.face([on(s1, t0, lift), on(s0, t0, lift), on(s0, t1, lift), on(s1, t1, lift)], p)
  field(0.13, 0.46, 0.05, 0.97, PANEL)
  field(0.468, 0.95, 0.05, 0.97, PANEL)
  field(0.425, 0.47, 0.5, 0.66, EDGE, 0.1)
  tube(m, [g, h], 0.09, 4, EDGE)
  // roof windows and white hips of the tent, the small glass tent beside it, more panels on the flat roofs
  const tip: V3 = [7.82, 16.4, 23.95]
  for (const q of [
    [3.05, 21.75],
    [12.8, 21.7],
  ] as V2[])
    tube(m, [at(q, 20.4), tip], 0.05, 3, EDGE)
  for (const u of [6.75, 9]) m.face([[u + 0.35, 20.2, 21.46], [u - 0.35, 20.2, 21.46], [u - 0.35, 18.7, 22.45], [u + 0.35, 18.7, 22.45]], GLASSY) // prettier-ignore
  tent(
    m,
    [
      [14.6, 17.4],
      [18.2, 17.2],
      [18.3, 20.4],
      [14.9, 20.6],
    ],
    20.42,
    [16.5, 18.9, 21.7],
    [GLASSY],
  )
  for (let i = 0; i < 4; i++) m.face([[10.55 + i * 2.55, 31.6, 20.46], [8.2 + i * 2.55, 31.6, 20.46], [8.2 + i * 2.55, 24.6, 20.6], [10.55 + i * 2.55, 24.6, 20.6]], PANEL) // prettier-ignore
  for (const x of [-30.1, -33.1]) m.face([[x + 2.7, 17.3, 18.92], [x, 17.3, 18.92], [x, 12.2, 19.05], [x + 2.7, 12.2, 19.05]], PANEL) // prettier-ignore
  // fan-shaped roof on the low corner building
  const fan = Array.from({ length: 7 }, (_, i): V2 => [-27.7 - 6.6 * Math.sin((i * Math.PI) / 12), 17.9 + 6.4 * Math.cos((i * Math.PI) / 12)]) // prettier-ignore
  m.face([[-27.7, 17.9, 7.95] as V3, ...fan.map(q => at(q, 7.6)).reverse()].reverse(), SHEET)
  fan.slice(1).forEach((b, i) => m.face([at(fan[i], 7.1), at(fan[i], 7.6), at(b, 7.6), at(b, 7.1)]))
}

export function build(fine: boolean): Part {
  const out = new Part()
  wings(out, fine)
  bay(out, fine)
  rear(out, fine)
  roofs(out, fine)
  annexes(out, fine)
  return out
}
export default landmark({
  title: 'Borromaeum, Domplatz 8',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_A_IMG_0747.jpg',
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_B_IMG_0736.jpg',
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_C_IMG_0740.jpg',
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_D_IMG_0741.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster2018_(70).JPG',
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_F_IMG_0742.jpg',
    'Geobasis NRW: building models, aerial picture and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
