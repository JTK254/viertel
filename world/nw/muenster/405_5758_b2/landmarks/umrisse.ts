// Two buildings whose shape the survey has wrong. Am Kreuztor 5 is one 25 m deep block with a single roof there; in truth two
// slim wings stand around a low shop. The hall at Heerdestraße 6 got one tilted roof over parts of three different heights.
// Outlines are the survey's walls, depths and heights come from the official surface model (1 m grid, about 0.3 m uncertain).
import { building, outOf } from '../../../../../kit/building.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import { prism } from '../../../../../kit/shapes.ts'
import { paint } from './teile.ts'

const Z = 56
type P3 = [number, number, number]
const cm = (p: P3) => p.map(v => Math.round(v * 100)) as P3
const wallsOf = (ring: P3[], z: number) =>
  ring.map((p, i) => {
    const [x, y, h] = cm(p),
      [u, v, k] = cm(ring[(i + 1) % ring.length])
    return [x, y, h, u, v, k, u, v, z, x, y, z]
  })
const footOf = (ring: P3[]) => [ring.flatMap(p => cm(p).slice(0, 2))]
const face = (...l: P3[]) => [l.flatMap(cm)]

export default landmark({
  title: 'Am Kreuztor 5 and the hall at Heerdestraße 6',
  sources: ['Geobasis NRW: surface model nw_dom and aerial picture (dl-de/zero-2-0)'],
  at: [125, 125],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part()

    // ---- Am Kreuztor 5: wing along the street, wing along Rudolf-von-Langen-Straße, eaves at 73.3 m, ridge at 77.3 m
    const E = 73.3,
      R = 77.3,
      a: P3 = [144.09, 158.24, E],
      r1: P3 = [149.55, 163.42, R],
      p: P3 = [155.24, 168.79, E],
      k: P3 = [169.13, 140.26, E],
      d: P3 = [178.87, 142.01, E],
      e: P3 = [181.87, 135.97, R],
      c: P3 = [184.86, 129.92, E],
      b: P3 = [160.42, 125.45, E],
      rc: P3 = [164.78, 132.85, R],
      ring = [r1, p, k, d, e, c, b, a],
      house = new Part(),
      row = (z: number, at: number[], w: number, h: number) => ({ z, at, w, h, sashes: 2 }),
      west = [1.6, 4.4, 16.2, 19, 29, 31.8, 34.6],
      south = [2.4, 5.8, 10.2, 13.6, 17, 20.2, 23.2]
    building(
      {
        id: 'am-kreuztor-5',
        cls: 31001,
        use: 1100,
        rt: 3100,
        h: 2063,
        z: 5667,
        t: { building: 'apartments', 'building:levels': '4', 'addr:street': 'Am Kreuztor', 'addr:housenumber': '5' },
        shops: [
          ['supermarket', 16053, 13474],
          ['bakery', 15841, 13932],
        ],
        foot: footOf(ring),
        walls: wallsOf(ring, 5667),
        roofs: [face(r1, a, b, rc), face(rc, b, c, e), face(p, r1, rc, k), face(k, rc, e, d)],
      },
      {
        style: 'block-60s',
        wall: { mat: 'brick-fine', tint: '#98623f' },
        roof: { mat: 'roof-tile', tint: '#4b4b49' },
        floors: 5,
        ground: 4.2,
        storey: 3,
        lift: 0.1,
        bay: 3,
        balconies: 0,
        bands: false,
        dormers: 'none',
        base: null,
        win: { w: 2.3, h: 1.5, sill: 0.85, frame: '#dcdad4' },
        winGround: { w: 2.5, h: 2.6, sill: 0.3, room: 'shop' },
        trim: { mat: 'metal', tint: '#6b6f72' },
        course: 'ground',
        shop: [{ name: 'Markt am Kreuztor' }, { name: 'Backstube Kreuzviertel' }],
        sides: {
          '152.2,141.9': {
            rows: [
              row(5.15, west, 2.3, 1.5),
              row(8.15, west, 2.3, 1.5),
              row(11.15, west, 2.3, 1.5),
              row(14.3, [2, 6, 10, 14, 18, 22, 26, 30, 34], 1.6, 1.3),
              { ...row(0.2, [30.4, 34], 3, 2.7), room: 'shop' },
            ],
          },
          '172.6,127.7': {
            rows: [
              row(5.15, south, 1.5, 1.5),
              row(8.15, south, 1.5, 1.5),
              row(11.15, south, 1.5, 1.5),
              row(14.3, south, 1.6, 1.3),
              { ...row(0.2, [2, 6], 2.8, 2.7), room: 'shop' },
              { ...row(2.4, [11.2, 14.6, 18, 21.4], 3, 0.8), room: 'shop' },
            ],
          },
        },
      },
      {
        dense: true,
        ground: () => 57,
        street: (x, y) => {
          const w = Math.abs((x - a[0]) * 0.8952 + (y - a[1]) * 0.4457),
            s = Math.abs((x - b[0]) * -0.1799 + (y - b[1]) * 0.9837)
          return w < s ? { d: w + 4, name: 'Am Kreuztor' } : { d: s + 4, name: 'Rudolf-von-Langen-Straße' }
        },
        // no. 6 leans on the north end, the next house on the east end, the low shop on the yard side
        taken: (x, y, h) =>
          (x - a[0]) * -0.6877 + (y - a[1]) * 0.726 > 0 ||
          (x - c[0]) * 0.896 + (y - c[1]) * 0.444 > 0 ||
          (h < 61.6 && (x - a[0]) * 0.8952 + (y - a[1]) * 0.4457 > 14 && (x - b[0]) * -0.1799 + (y - b[1]) * 0.9837 > 12.6),
      },
      outOf(house, fine),
    )
    out.put(house, [-125, -125, -Z])
    // the low shop in the yard
    const shop: V2[] = [
      [169.13, 140.26],
      [178.87, 142.01],
      [175.1, 149.63],
      [162.31, 175.47],
      [155.24, 168.79],
    ].map(([x, y]) => [x - 125, y - 125])
    prism(out.m, shop, 0.3, 5.75, paint('brick-fine', '#98623f'), paint('concrete', '#6f6b62'))
    prism(out.hit, shop, 0.3, 5.75)

    // ---- Heerdestraße 6: tall flat hall with lower parts on three sides
    const hall = new Part(),
      flat = (id: string, foot: V2[], top: number, taken: (x: number, y: number, h: number) => boolean) => {
        const ring = foot.map(([x, y]): P3 => [x, y, top])
        building(
          {
            id,
            cls: 31001,
            use: 3211,
            rt: 1000,
            h: Math.round((top - 58.46) * 100),
            z: 5846,
            t: { building: 'yes', 'addr:street': 'Heerdestraße', 'addr:housenumber': '6' },
            foot: footOf(ring),
            walls: wallsOf(ring, 5846),
            roofs: [face(...[...ring].reverse())],
          },
          { style: 'hall', wall: { mat: 'brick-fine', tint: '#7b6a55' }, roof: { mat: 'roof-flat', tint: '#8d969a' }, parapet: 0.3 },
          { dense: true, ground: () => 59.3, street: (_x, y) => ({ d: Math.abs(y - 184), name: 'Heerdestraße' }), taken },
          outOf(hall, fine),
        )
      },
      core = (x: number, y: number) => x > 31.1 && x < 47.1 && y > 196.6 && y < 225.2
    flat(
      'heerdestrasse-6',
      [
        [46.98, 224.76],
        [46.29, 196.67],
        [31.18, 197.03],
        [31.93, 225.15],
      ],
      68.1,
      (x, y, h) => h < 64.7 && ((x < 32 && y > 202.6) || (y > 224.6 && x < 39.7) || (x > 46 && y > 199.4 && y < 213.6)),
    )
    flat(
      'heerdestrasse-6-west',
      [
        [31.93, 225.15],
        [31.33, 202.57],
        [23.94, 202.75],
        [24.24, 214.24],
        [26.53, 214.18],
        [26.61, 216.78],
        [24.31, 216.84],
        [24.59, 227.48],
        [24.63, 229.16],
        [39.75, 227.71],
        [39.67, 224.95],
      ],
      64.4,
      (x, y) => core(x, y) || (x > 24 && x < 27 && y > 214 && y < 217) || y > 227.6,
    )
    flat(
      'heerdestrasse-6-east',
      [
        [46.71, 213.66],
        [51.09, 213.55],
        [50.76, 199.35],
        [46.36, 199.44],
      ],
      64.4,
      core,
    )
    out.put(hall, [-125, -125, -Z])
    return out
  },
})
