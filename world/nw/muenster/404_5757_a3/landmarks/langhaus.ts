// Hüfferstraße 72, the long new house beside the corner tower. Its western half stands on round columns over an open ground floor,
// and the green top floor steps back behind a terrace. The kit can neither open half a front nor set a storey back.
import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, sweep } from '../../../../../kit/shapes.ts'

const A: [number, number] = [33.88, 19.19], // where the front leaves the corner tower
  L = 51.28,
  D = 15.8,
  Z = 62.46,
  T: V2 = [0.848, 0.53],
  N: V2 = [-0.53, 0.848]
/** u along the front from the tower, v into the house */
const at = (u: number, v: number): V2 => [A[0] + T[0] * u + N[0] * v, A[1] + T[1] * u + N[1] * v]

const BRICK: Paint = { mat: 'brick-fine', tint: '#663a30' },
  PANEL: Paint = { mat: 'metal', tint: '#6b7075' },
  DARK: Paint = { mat: 'metal', tint: '#35383a' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#8d8a83' },
  SHADE: Paint = { mat: 'concrete', tint: '#55534f' },
  GREEN: Paint = { mat: 'paint', tint: '#3d5850' },
  ROOF: Paint = { mat: 'roof-flat', tint: '#a09e96' }

const FOOT = -1,
  LINTEL = 3.15, // underside of the house over the open floor
  TERRACE = 10.9,
  TOP = 16.13,
  OPEN = 24.1, // nine window axes
  DEEP = 7, // how far the open floor reaches in is a guess
  AXIS = 1.6,
  BAY = 2.66,
  COUNT = 19,
  SILLS = [3.8, 6.85]

export default landmark({
  title: 'Hüfferstraße 72',
  sources: [
    'Mapillary, Hüfferstraße, July 2017 (descilla) and August 2023 (VIA_KR)',
    'aerial picture and surface model, Geobasis NRW (dl-de/zero-2-0)',
  ],
  at: A,
  bearing: 180,
  z: Z,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      look = {
        sashes: 2,
        transom: 0,
        bars: [1, 1] as [number, number],
        frame: '#35383a',
        fw: 0.06,
        surround: 0,
        sill: 0,
        room: 'home' as const,
      },
      tall = stoneWindow({ ...look, w: 1.8, h: 2.15, deep: 0.2, trim: DARK }, fine),
      low = stoneWindow({ ...look, w: 1.8, h: 1.9, deep: 0.2, trim: DARK }, fine),
      attic = stoneWindow({ ...look, w: 1.9, h: 2.3, deep: 0.12, trim: GREEN }, fine),
      tallHole = holeOf(1.8, 2.15),
      lowHole = holeOf(1.8, 1.9),
      atticHole = holeOf(1.9, 2.3),
      /** windows of the two brick storeys, and of the ground floor where there is one */
      rows = (axes: number[], ground: boolean): Opening[] =>
        axes.flatMap(u => [
          ...SILLS.map((v): Opening => ({ u, v, part: tall, ring: tallHole })),
          ...(ground ? [{ u, v: 0.75, part: low, ring: lowHole }] : []),
        ]),
      even = (n: number, l: number) => Array.from({ length: n }, (_, i) => (l * (i + 0.5)) / n),
      axes = Array.from({ length: COUNT }, (_, i) => AXIS + BAY * i),
      over = axes.filter(u => u < OPEN),
      closed = axes.filter(u => u > OPEN).map(u => u - OPEN)

    // street front: over the open floor, then down to the ground
    const f = wall(P, at(0, 0), at(OPEN, 0), LINTEL, TERRACE, BRICK, rows(over, false), fine),
      g = wall(P, at(OPEN, 0), at(L, 0), FOOT, TERRACE, BRICK, rows(closed, true), fine)
    wall(P, at(L, 0), at(L, D), FOOT, TERRACE, BRICK, rows(even(5, D), true), fine)
    wall(P, at(L, D), at(0, D), FOOT, TERRACE, BRICK, rows(even(COUNT, L), true), fine)
    if (fine) {
      // metal panels between the two storeys, and one closed leaf in every second window
      const strips = (q: typeof f, list: number[]) =>
        list.forEach((u, i) => {
          q.block(m, u - 0.9, SILLS[0] + 2.17, u + 0.9, SILLS[1] - 0.02, 0, 0.03, PANEL)
          if (i % 2) for (const v of SILLS) q.block(m, u - 0.28, v, u + 0.28, v + 2.15, -0.18, -0.06, PANEL)
        })
      strips(f, over)
      strips(g, closed)
    }
    // the tower's side wall is only surveyed from the roof of this house upwards
    wall(P, at(0, 0), at(0, D), LINTEL, TOP + 0.3, BRICK, [], fine)
    wall(P, at(0, 0), at(0, D), FOOT, LINTEL, SHADE, [], fine)

    // the open ground floor: ceiling, back, end, round columns
    const flat = (u0: number, v0: number, u1: number, v1: number, z: number): V3[] =>
      [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].map((q): V3 => [q[0], q[1], z])
    m.face(flat(0, 0, OPEN, DEEP, LINTEL).reverse(), CONCRETE)
    wall(P, at(0, DEEP), at(OPEN, DEEP), FOOT, LINTEL, SHADE, [], fine)
    wall(P, at(OPEN, DEEP), at(OPEN, 0), FOOT, LINTEL, SHADE, [], fine)
    f.block(m, OPEN - 1.5, FOOT, OPEN, LINTEL, -0.45, -0.35, PANEL)
    for (const u of [8.2, 16.2, 21.5]) {
      const [x, y] = at(u, 0.5)
      lathe(
        m,
        [x, y, FOOT],
        [
          [0.21, 0],
          [0.21, LINTEL - FOOT],
        ],
        fine ? 14 : 6,
        CONCRETE,
      )
      box(P.hit, [x, y, FOOT], 0.36, 0.36, LINTEL - FOOT)
    }

    // terrace with a metal rim, the green floor behind it. Set back 2.2 m in front, 5.6 m at the east end, 1.8 m behind
    m.face(flat(0, 0, L, D, TERRACE - 0.4), ROOF)
    const rim: V2[] = [
      [0, -0.12],
      [0.05, -0.12],
      [0.05, 0.05],
      [-0.35, 0.05],
      [-0.35, -0.4],
    ]
    sweep(m, [at(0, 0), at(L, 0), at(L, D), at(0, D)], rim, TERRACE, DARK)
    const top: V2[] = [at(2.4, 2.2), at(L - 5.6, 2.2), at(L - 5.6, D - 1.8), at(2.4, D - 1.8)],
      from = TERRACE - 0.4
    top.forEach((a, i) => {
      const b = top[(i + 1) % 4],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.floor(l / 2.9),
        w = wall(
          P,
          a,
          b,
          from,
          TOP,
          GREEN,
          i === 3 ? [] : even(n, l).map((u): Opening => ({ u, v: from + 0.6, part: attic, ring: atticHole })),
          fine,
        )
      // upright seams of the sheet metal, above the windows
      const s = Math.round(l / 0.6)
      if (fine) for (let k = 0; k < s; k++) w.block(m, (l * k) / s, i === 3 ? from : from + 2.95, (l * k) / s + 0.05, TOP, 0, 0.05, GREEN)
    })
    m.face(
      top.map((q): V3 => [q[0], q[1], TOP - 0.1]),
      ROOF,
    )
    sweep(m, top, rim, TOP, { mat: 'metal', tint: '#a3a49f' }, true)

    prism(P.hit, [at(OPEN, 0), at(L, 0), at(L, D), at(OPEN, D)], FOOT, TERRACE)
    prism(P.hit, [at(0, DEEP), at(OPEN, DEEP), at(OPEN, D), at(0, D)], FOOT, TERRACE)
    prism(P.hit, [at(0, 0), at(OPEN, 0), at(OPEN, DEEP), at(0, DEEP)], LINTEL, TERRACE)
    prism(P.hit, top, from, TOP)
    return new Part().put(P, [-A[0], -A[1], 0])
  },
})
