// Handwerkskammer, Bismarckallee 1: the survey runs one slope from the eaves of the north-west wing up over the main wing. In the
// aerial picture both have a hipped roof of their own. Both are raised by the kit; stone ground zone, canopy and steps are added.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import { raise, settle, type Nachbar, type Strasse } from './haus.ts'

const AT: [number, number] = [92, 38],
  Z = 58.6,
  BRICK: Paint = { mat: 'brick-fine', tint: '#66443a' },
  SAND: Paint = { mat: 'dressed', tint: '#cbbd9d' },
  TILE: Paint = { mat: 'roof-tile', tint: '#6b4a3c' },
  streets: Strasse[] = [
    {
      name: 'Bismarckallee',
      line: [
        [60, 66],
        [115, 66],
      ],
    },
    {
      name: 'Weseler Straße',
      line: [
        [130, 60],
        [140, 0],
      ],
    },
  ],
  main: V3[] = [
    [74.89, 36.04, 73.66],
    [78.77, 23.46, 73.66],
    [87.07, 26.33, 73.66],
    // the round bay on the yard side
    [88.18, 25.92, 73.4],
    [89.4, 25.76, 73.3],
    [90.74, 25.94, 73.3],
    [92.01, 26.46, 73.35],
    [92.99, 27.2, 73.45],
    [93.94, 28.42, 73.66],
    [108.85, 32.49, 73.7],
    [121.99, 35.32, 73.66],
    [119.35, 48.09, 73.66],
    [90.97, 40.62, 73.7],
    [86.34, 39.4, 73.7],
  ],
  MW: V3 = [82.7, 31.5, 76.54],
  ME: V3 = [114.53, 40.14, 76.54],
  // north-west wing: 11 m wide, two tall storeys
  E = 67.92,
  wing: V3[] = [
    [80.93, 57.5, E],
    [70.34, 54.34, E],
    [75.71, 36.29, E],
    [86.34, 39.4, E],
    [85.66, 41.66, E],
  ],
  N0: V3 = [77.0, 51.4, 73.3],
  N1: V3 = [79.4, 43.1, 73.3],
  flat = (r: V3[]): V2[] => r.map(q => [q[0], q[1]]),
  stair: V2[] = [
    [90.25, 43.03],
    [85.66, 41.66],
    [86.34, 39.4],
    [90.97, 40.62],
  ],
  east: V2[] = [
    [121.1, 35.13],
    [108.85, 32.49],
    [113.75, 8.1],
    [125.92, 10.46],
  ]

const look: BuildingEdit = {
  style: 'town-brick',
  wall: BRICK,
  base: SAND,
  trim: SAND,
  roof: TILE,
  surround: 'frame',
  dormers: 'none',
  skylights: 0,
  chimneys: 0,
  gutter: '#6d655c',
  eave: 0.45,
}

export default landmark({
  title: 'Handwerkskammer Münster',
  sources: [
    'survey of Geobasis NRW (LoD2): outline and eaves; aerial picture (dl-de/zero-2-0): ridges and hips, glass canopy',
    'https://www.mapillary.com/app/?pKey=843565120620528 (VIA_KK, CC BY-SA 4.0): brick, stone frames, number of storeys',
    'Mapillary pictures by Morina and sunufatarungo (CC BY-SA 4.0): Weseler Straße front and west yard',
  ],
  at: AT,
  bearing: 180,
  z: Z,
  build({ fine }) {
    const p = new Part(),
      m = p.m,
      nearMain: Nachbar[] = [
        { ring: flat(wing), top: 68 },
        { ring: stair, top: 73 },
        { ring: east, top: 70.2 },
      ],
      nearWing: Nachbar[] = [
        { ring: flat(main), top: 76 },
        { ring: stair, top: 73 },
      ]
    raise(
      {
        id: 'hwk-main',
        z: 58,
        ring: main,
        roofs: [
          [main[0], main[1], MW],
          [main[1], main[2], ...main.slice(3, 9), main[9], main[10], ME, MW],
          [main[10], main[11], ME],
          [main[11], main[12], main[13], main[0], MW, ME],
        ],
        edit: {
          ...look,
          floors: 4,
          ground: 4,
          storey: 3.55,
          lift: 0.5,
          baseH: 1.1,
          bay: 2.95,
          win: { w: 1.75, h: 1.95, sill: 0.8, sashes: 2, transom: 0, bars: [1, 1], frame: '#f1efe9', fw: 0.09, room: 'office' },
          door: 'none',
        },
      },
      58.7,
      nearMain,
      streets,
      p,
      fine,
    )
    raise(
      {
        id: 'hwk-wing',
        z: 58,
        ring: wing,
        roofs: [
          [wing[0], wing[1], N0],
          [wing[1], wing[2], N1, N0],
          [wing[2], wing[3], N1],
          [wing[3], wing[4], wing[0], N0, N1],
        ],
        edit: {
          ...look,
          floors: 2,
          ground: 4.6,
          storey: 4.2,
          lift: 0.5,
          baseH: 1.1,
          bay: 3.5,
          win: { w: 1.9, h: 2.6, sill: 0.8, sashes: 2, transom: 0.72, bars: [1, 1], frame: '#f1efe9', fw: 0.09, room: 'office' },
          door: 'none',
        },
      },
      58.6,
      nearWing,
      streets,
      p,
      fine,
    )
    // entrance in the inner corner: low steps and a fan of glass on thin steel beams
    const c: V2 = [86.6, 42.0],
      r = 5.4,
      zc = 62.2,
      a0 = 0.27,
      a1 = 1.87,
      n = fine ? 8 : 4,
      P = (a: number, rr: number, z: number): V3 => [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr, z]
    for (let k = 0; k < 2; k++) {
      const rr = 4.2 - k * 0.4,
        ring = Array.from({ length: n + 1 }, (_, i) => P(a0 + ((a1 - a0) * i) / n, rr, 58.75 + k * 0.15))
      m.face([[c[0], c[1], 58.75 + k * 0.15], ...ring], { mat: 'stone', tint: '#a59d8e' })
      for (let i = 0; i < n; i++) {
        const [q, s] = [ring[i], ring[i + 1]]
        m.face([[q[0], q[1], 58.2], [s[0], s[1], 58.2], s, q], { mat: 'stone', tint: '#989080' })
      }
    }
    for (let i = 0; i < n; i++) {
      const [q, s] = [P(a0 + ((a1 - a0) * i) / n, r, zc + 0.5), P(a0 + ((a1 - a0) * (i + 1)) / n, r, zc + 0.5)]
      p.clear.face([[c[0], c[1], zc], q, s], 'plain')
      p.clear.face([[c[0], c[1], zc], s, q], 'plain')
    }
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n
      tube(m, [[c[0], c[1], zc - 0.05], P(a, r, zc + 0.45)], 0.035, 5, { mat: 'metal', tint: '#c9ced1' })
    }
    for (const a of [a0 + 0.12, (a0 + a1) / 2, a1 - 0.12])
      tube(m, [P(a, r - 0.5, 58.6), P(a, r - 0.5, zc + 0.4)], 0.05, 6, { mat: 'metal', tint: '#c9ced1' })
    // glazed entrance under it, on the wall of the stair tower
    const f = new Face([90.25, 43.03, 58.95], [-0.286, 0.958, 0])
    if (fine) {
      f.block(m, 0.9, 0, 3.6, 2.75, 0, 0.07, { mat: 'metal', tint: '#5f5f5c' })
      p.panes.add(
        f,
        1.0,
        0.05,
        2.2,
        2.65,
        0.08,
        {
          w: 1.2,
          h: 2.6,
          sashes: 1,
          transom: 0,
          bars: [1, 1],
          frame: '#6a6b68',
          fw: 0.06,
          deep: 0.02,
          arch: 0,
          room: 'hall',
          sill: 0,
        } as never,
        0.4,
      )
      p.panes.add(
        f,
        2.3,
        0.05,
        3.5,
        2.65,
        0.08,
        {
          w: 1.2,
          h: 2.6,
          sashes: 1,
          transom: 0,
          bars: [1, 1],
          frame: '#6a6b68',
          fw: 0.06,
          deep: 0.02,
          arch: 0,
          room: 'hall',
          sill: 0,
        } as never,
        0.7,
      )
    }
    box(p.hit, [88.2, 43.9, 58.2], 3, 2, 0.5, 0.28)
    return settle(p, AT, Z)
  },
})
