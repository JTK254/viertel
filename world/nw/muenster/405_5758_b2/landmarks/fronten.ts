// Fronts of the Kreuzviertel: gables, corner towers, oriels and balconies of the houses round Am Kreuztor, and the few buildings
// whose height the survey has wrong. The houses themselves come from the survey, their windows and colours are in the recipe.
//
// Positions are the survey's walls. Heights and widths are read from photographs against the surveyed eaves, about 0.4 m uncertain.
import { building, outOf } from '../../../../../kit/building.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'
import { balcony, gable, on, oriel, paint, turret } from './teile.ts'

/** Zero of all heights here, in metres above sea level. */
const Z = 56
const SLATE = paint('roof-slate', '#3f4247'),
  TILE = paint('roof-tile', '#7d4132'),
  SAND = paint('stone', '#8f7648'),
  WHITE = paint('plaster', '#d2cfc7'),
  CREAM = paint('plaster', '#d0c3a0')
const spot = (x: number, y: number, bearing: number) => on(x - 125, y - 125, bearing)

export default landmark({
  title: 'Fronts of the houses around Am Kreuztor',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Kleimannstra%C3%9Fe_5-6_Doppelvilla_A_IMG_2423.jpg',
    'https://commons.wikimedia.org/wiki/File:Rudolf-von-Langen-Stra%C3%9Fe_42_Wohnhaus_A_IMG_2384.jpg',
    'https://commons.wikimedia.org/wiki/File:Rudolf-von-Langen-Stra%C3%9Fe_49_Wohnhaus_A_IMG_2375.jpg',
    'https://commons.wikimedia.org/wiki/File:Kampstra%C3%9Fe_02_Wohnhaus_B_IMG_2372.jpg',
    'https://commons.wikimedia.org/wiki/File:Heerdestra%C3%9Fe_1_Wohnhaus_A_IMG_1775.jpg',
    'Mapillary, sequences by "Morina", February and April 2026, and "descilla", 2021 and 2022',
  ],
  at: [125, 125],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part()

    // ---- Kleimannstraße 5: two gables that meet at the corner, round oriel with a balcony on top
    const kl = { z1: 13.4, top: 19.9, kind: 'scallop' as const, wall: WHITE, trim: SAND, roof: TILE }
    // The survey carries the bay and the conservatory up to the eaves. Here the house has its true outline, and both stay low.
    {
      const villa = new Part(),
        z5 = 5870,
        ring: [number, number, number][] = [
          [2339, 12974, 6992],
          [2455, 12861, 7120],
          [2490, 12897, 7120],
          [2560, 12829, 7196],
          [2752, 12642, 7197],
          [3406, 12003, 7201],
          [3517, 11896, 7080],
          [3192, 11564, 7081],
          [3122, 11492, 7081],
          [3085, 11528, 7121],
          [2590, 11021, 7122],
          [2094, 11504, 7662],
          [1507, 12076, 7016],
          [1487, 12098, 6992],
        ],
        top = [2518, 11940, 7662],
        pick = (...l: number[]) => l.map(i => (i < 0 ? top : ring[i])).flat()
      building(
        {
          id: 'kleimannstrasse-5',
          cls: 31001,
          use: 1000,
          rt: 5000,
          h: 1792,
          z: z5,
          t: { building: 'house', 'addr:street': 'Kleimannstraße', 'addr:housenumber': '5', 'building:levels': '3' },
          foot: [ring.flatMap(q => [q[0], q[1]])],
          walls: ring.map(([x, y, h], i) => {
            const [u, v, k] = ring[(i + 1) % ring.length]
            return [x, y, h, u, v, k, u, v, z5, x, y, z5]
          }),
          roofs: [[pick(3, 4, 5, -1)], [pick(2, 1, 0, 13, 12, 11, -1, 3)], [pick(6, 5, -1, 11, 10, 9, 8, 7)]],
        },
        {
          style: 'altbau-plaster',
          wall: WHITE,
          trim: SAND,
          base: paint('stone', '#7d6a4c'),
          baseH: 1.5,
          lift: 1.5,
          roof: TILE,
          floors: 3,
          ground: 4,
          storey: 3.8,
          bay: 2.5,
          win: { w: 1.25, h: 2.2, transom: 0.65, bars: [2, 1], arch: 0.25 },
          surround: 'keystone',
          course: 'none',
          cornice: 'rich',
          quoins: true,
          dormers: 'flat',
          sides: { NE: { rows: [] }, '33.55,117.3': { rows: [{ z: 5.8, at: [2.32], w: 1.3, h: 2.5, arch: 0.6 }] } },
        },
        {
          dense: true,
          ground: () => 58.75,
          street: (x, y) => ({ d: Math.abs((x - 48.83) * -0.725 + (y - 118.84) * 0.688), name: 'Kleimannstraße' }),
          // no. 6 leans on the south-west side
          taken: (x, y) => (x - 25.9) * -0.7 + (y - 110.21) * -0.714 > 0,
        },
        outOf(villa, fine),
      )
      out.put(villa, [-125, -125, -Z])
      // conservatory: dark blue frame, much glass, flat roof
      const DARKBLUE = paint('paint', '#27303f'),
        side = spot(31.21, 122.83, 44.3)
      side.block(out.m, -1, 2.4, 5.1, 3.9, 0, 2.9, paint('stone', '#7d6a4c'))
      side.block(out.m, -1, 3.9, 5.1, 7, 0, 2.9, DARKBLUE)
      side.block(out.m, -1.15, 7, 5.25, 7.2, 0, 3.05, paint('metal', '#4b5055'))
      side.block(out.hit, -1, 2.4, 5.1, 7, 0, 2.9)
      if (fine) {
        const glass = (f: typeof side, a: number, b: number) =>
          out.panes.add(
            f,
            a,
            4.05,
            b,
            6.85,
            0,
            {
              w: b - a,
              h: 2.8,
              sill: 0,
              sashes: Math.max(2, Math.round((b - a) / 0.9)),
              transom: 0.7,
              bars: [1, 1],
              frame: '#27303f',
              fw: 0.05,
              deep: 0,
              arch: 0,
              room: 'home',
            },
            0.5,
          )
        glass(spot(31.21 + 2.92 * 0.698, 122.83 + 2.92 * 0.716, 44.3), -0.9, 5)
        for (const [u, turn] of [
          [-1.02, -90],
          [5.12, 90],
        ] as const) {
          const a = side.at(u, 0, 1.45)
          glass(on(a[0], a[1], 44.3 - turn), -1.35, 1.35)
        }
      }
    }
    gable(
      out,
      spot(33.2, 116.94, 134.3),
      {
        ...kl,
        w: 5.65,
        depth: 4.4,
        win: [
          { v: 14, w: 1.1, h: 1.5, arch: 0.5 },
          { v: 17.2, w: 0.45, h: 0.5, arch: 0.22, sashes: 1 },
        ],
      },
      fine,
    )
    gable(
      out,
      spot(33.55, 120.55, 43),
      {
        ...kl,
        w: 4.7,
        depth: 5,
        win: [
          { v: 14, w: 1, h: 1.5, arch: 0.48 },
          { v: 17.2, w: 0.45, h: 0.5, arch: 0.22, sashes: 1 },
        ],
      },
      fine,
    )
    turret(
      out,
      33.2 - 125,
      116.95 - 125,
      {
        r: 1.85,
        n: 12,
        z0: 2.4,
        z1: 8.4,
        wall: SAND,
        trim: SAND,
        rows: [{ v: 4.6, w: 0.62, h: 2.3, sashes: 1 }],
        from: 80,
        to: 200,
        bands: [4.1, 7.5],
      },
      fine,
    )
    turret(out, 33.2 - 125, 116.95 - 125, { r: 1.88, n: 12, z0: 8.4, z1: 9.3, wall: SAND, trim: SAND, rows: [], from: 0, to: 0 }, fine)
    // curved gable over the shared entrance of 5 and 6
    gable(
      out,
      spot(26.4, 110.65, 134),
      {
        z0: 10.2,
        z1: 13.4,
        top: 17,
        kind: 'curved',
        w: 3.6,
        depth: 3.5,
        wall: WHITE,
        trim: SAND,
        roof: TILE,
        win: [{ v: 13.2, w: 1, h: 1.7, arch: 0.5 }],
      },
      fine,
    )
    oriel(
      out,
      spot(26.4, 110.65, 134),
      0,
      6.3,
      11.4,
      { w: 2.2, d: 0.7, wall: SAND, trim: SAND, rows: [{ v: 8.2, w: 1.3, h: 2.1, sashes: 2 }] },
      fine,
    )
    balcony(out, spot(20.4, 104.8, 135), 0, 7, { w: 2.4, d: 0.9, front: SAND, slab: SAND, door: 0 }, fine)

    // ---- Rudolf-von-Langen-Straße 42: round corner oriel with a red cap between two rounded gables
    turret(
      out,
      209.2 - 125,
      136.2 - 125,
      {
        r: 2.15,
        n: 16,
        z0: 4.6,
        z1: 14.9,
        corbel: true,
        wall: WHITE,
        trim: WHITE,
        rows: [
          { v: 5.4, w: 0.62, h: 1.9, sashes: 1 },
          { v: 8.9, w: 0.62, h: 1.9, sashes: 1 },
          { v: 12.6, w: 0.62, h: 1.5, sashes: 1 },
        ],
        from: 60,
        to: 210,
        bands: [4.5, 7.9, 11.5],
        cap: [
          [2.35, 0],
          [2.36, 1],
          [2.2, 1.9],
          [1.7, 2.8],
          [0.9, 3.4],
          [0.2, 3.7],
          [0.06, 4.4],
        ],
        roof: paint('roof-tile', '#8a4438'),
      },
      fine,
    )
    gable(
      out,
      spot(203.4, 133.35, 169),
      {
        w: 6.4,
        z1: 14.7,
        top: 18.3,
        kind: 'curved',
        depth: 4,
        wall: WHITE,
        trim: WHITE,
        roof: SLATE,
        win: [
          { v: 14.8, w: 0.85, h: 1.7, u: -0.65 },
          { v: 14.8, w: 0.85, h: 1.7, u: 0.65 },
        ],
      },
      fine,
    )
    gable(
      out,
      spot(211.35, 141, 95),
      {
        w: 6.8,
        z1: 14.7,
        top: 18.7,
        kind: 'round',
        depth: 4,
        wall: WHITE,
        trim: WHITE,
        roof: SLATE,
        win: [
          { v: 14.8, w: 0.95, h: 1.8, u: -1 },
          { v: 14.8, w: 0.95, h: 1.8, u: 1 },
        ],
      },
      fine,
    )
    for (const z of [4.9, 8.4])
      balcony(out, spot(211.35, 141, 95), 0, z, { w: 3, d: 0.9, look: 'closed', front: WHITE, slab: WHITE, door: 1.5 }, fine)

    // ---- Rudolf-von-Langen-Straße 49: curved gable over an oriel
    const n49 = spot(206.6, 118.7, 352)
    gable(
      out,
      n49,
      {
        w: 5.3,
        z1: 10.7,
        top: 15.2,
        kind: 'curved',
        depth: 4.5,
        wall: paint('plaster', '#bf9f88'),
        trim: paint('plaster', '#b9a692'),
        roof: SLATE,
        win: [{ v: 11.2, w: 1.5, h: 1.5, arch: 0.7 }],
      },
      fine,
    )
    oriel(
      out,
      n49,
      0,
      6.6,
      10.5,
      {
        w: 2.7,
        d: 0.75,
        wall: paint('plaster', '#7f8f95'),
        trim: paint('plaster', '#7f8f95'),
        rows: [{ v: 7.6, w: 2.2, h: 2.2, sashes: 3 }],
      },
      fine,
    )
    // no. 47: a small gable at the west end of the white front
    gable(
      out,
      spot(212, 119.45, 352),
      {
        w: 4,
        z1: 15.7,
        top: 18.4,
        kind: 'point',
        depth: 3.2,
        wall: paint('plaster', '#b9b8b8'),
        trim: WHITE,
        roof: TILE,
        win: [{ v: 16, w: 0.8, h: 1.2 }],
      },
      fine,
    )

    // ---- Kampstraße 2: round corner oriel under a slate cap, arched top over the stairs
    turret(
      out,
      230.5 - 125,
      135.6 - 125,
      {
        r: 1.75,
        n: 16,
        z0: 4.6,
        z1: 17.2,
        corbel: true,
        wall: CREAM,
        trim: CREAM,
        rows: [
          { v: 5.4, w: 0.5, h: 2, sashes: 1 },
          { v: 9.2, w: 0.5, h: 2, sashes: 1 },
          { v: 14.7, w: 0.5, h: 1.5, sashes: 1 },
        ],
        from: 165,
        to: 290,
        bands: [4.5, 8.2, 11.9, 13.4],
        cap: [
          [2, 0],
          [1.8, 0.4],
          [0.9, 1.4],
          [0.08, 2],
          [0.05, 3],
        ],
        roof: SLATE,
      },
      fine,
    )
    gable(
      out,
      spot(229.55, 142.2, 272),
      {
        w: 3,
        z1: 14.1,
        top: 15.8,
        kind: 'round',
        depth: 2,
        wall: CREAM,
        trim: CREAM,
        roof: SLATE,
        win: [{ v: 13.4, w: 1.1, h: 1.6, arch: 0.55 }],
      },
      fine,
    )
    for (const z of [4.9, 8.6]) balcony(out, spot(229.5, 138.9, 270), 0, z, { w: 2.3, d: 0.9, front: CREAM, slab: CREAM, door: 1.2 }, fine)
    // no. 8: pale pink with a curved gable; no. 6: white tiles, long balconies
    gable(
      out,
      spot(232.8, 181.6, 271),
      {
        w: 4.2,
        z1: 11.7,
        top: 16.6,
        kind: 'curved',
        depth: 4,
        wall: paint('plaster', '#c2aea6'),
        trim: WHITE,
        roof: TILE,
        win: [
          { v: 12.2, w: 0.8, h: 1.6, u: -0.6 },
          { v: 12.2, w: 0.8, h: 1.6, u: 0.6 },
        ],
      },
      fine,
    )
    for (const z of [6.2, 9.2])
      balcony(out, spot(233.05, 169.8, 272), 0.6, z, { w: 4.2, d: 1.1, look: 'closed', front: paint('plaster', '#cfcdc6') }, fine)

    // ---- Heerdestraße 1: brick field under a tall curved gable, iron balcony
    gable(
      out,
      spot(49.7, 173.35, 356),
      {
        w: 5.8,
        z1: 14,
        top: 18.7,
        kind: 'curved',
        depth: 4,
        wall: paint('brick-fine', '#8d5c3c'),
        trim: WHITE,
        roof: TILE,
        win: [{ v: 14.2, w: 1.3, h: 2, arch: 0.6 }],
      },
      fine,
    )
    balcony(out, spot(49.7, 173.35, 356), 0, 7.3, { w: 3.4, d: 1, look: 'iron', front: SLATE, slab: WHITE, door: 0 }, fine)

    // ---- Heerdestraße 2: eight-sided tower at the corner of Nordstraße
    turret(
      out,
      76.8 - 125,
      196 - 125,
      {
        r: 2.75,
        n: 8,
        z0: 1.6,
        z1: 16.4,
        wall: paint('plaster', '#c6c4c9'),
        trim: WHITE,
        rows: [
          { v: 3.4, w: 1, h: 2 },
          { v: 7, w: 1, h: 2 },
          { v: 10.6, w: 1, h: 1.8 },
          { v: 14.2, w: 1.3, h: 1.4, sashes: 3 },
        ],
        from: 80,
        to: 185,
        bands: [6, 9.6, 13.2],
        cap: [
          [3.35, 0],
          [0.12, 3],
          [0.05, 3.6],
        ],
        roof: SLATE,
      },
      fine,
    )
    balcony(out, spot(76.8 + 2.75 * 0.707, 196 - 2.75 * 0.707, 135), 0, 6.4, { w: 2.2, d: 0.9, front: WHITE, slab: WHITE, door: 0 }, fine)
    // no. 4: long concrete balconies
    for (const z of [5.6, 8.4, 11.2])
      balcony(out, spot(58.8, 191.95, 175), 0, z, { w: 8.6, d: 1.5, look: 'closed', front: paint('concrete', '#6f6a62'), door: 5 }, fine)

    // ---- Am Kreuztor 8 and 9: a round and a pointed gable above cream fronts, bay with a balcony on top
    const roof89 = paint('roof-slate', '#4d5052')
    gable(
      out,
      spot(124.3, 179.9, 199),
      {
        w: 8.4,
        z1: 15.6,
        top: 19.7,
        kind: 'round',
        depth: 4,
        wall: CREAM,
        trim: CREAM,
        roof: roof89,
        win: [
          { v: 16.1, w: 1, h: 1.5, u: -1.2 },
          { v: 16.1, w: 1, h: 1.5, u: 1.2 },
        ],
      },
      fine,
    )
    gable(
      out,
      spot(131.1, 177.85, 198),
      { w: 5, z1: 17, top: 21, kind: 'point', depth: 5, wall: CREAM, trim: CREAM, roof: roof89, win: [{ v: 17.3, w: 1.2, h: 1.4 }] },
      fine,
    )
    turret(
      out,
      134.9 - 125,
      177.3 - 125,
      {
        r: 1.9,
        n: 8,
        z0: 5.2,
        z1: 14.8,
        wall: CREAM,
        trim: CREAM,
        rows: [
          { v: 6.3, w: 0.95, h: 2.1 },
          { v: 10.4, w: 0.95, h: 2.1 },
        ],
        from: 130,
        to: 230,
        bands: [5, 9.2, 13.6],
      },
      fine,
    )
    for (const [x, y] of [
      [133.4, 176],
      [135.2, 175.2],
    ])
      turret(out, x - 125, y - 125, { r: 0.26, n: 12, z0: 1, z1: 5.2, wall: SAND, trim: SAND, rows: [], from: 0, to: 0 }, false)

    // ---- Am Kreuztor 10: iron balconies on the pink front
    for (const [z, u] of [
      [9, 0],
      [5.4, 0],
    ])
      balcony(out, spot(105.4, 186.13, 198), u, z, { w: 3.2, d: 1, look: 'iron', front: SLATE, slab: WHITE, door: 1.3 }, fine)

    // ---- Am Kreuztor 2 and 3: balconies with turquoise fronts
    const TURQ = paint('paint', '#2f7488')
    for (const [x, y] of [
      [169.7, 96.7],
      [171.4, 89.2],
      [173.35, 80.6],
    ])
      for (const z of [1.75, 4.6, 7.4])
        balcony(
          out,
          spot(x, y, 257),
          0,
          z,
          { w: 3.5, d: 1.25, look: 'closed', front: TURQ, slab: paint('concrete', '#b9b5ac'), door: 2.2 },
          fine,
        )

    // ---- Am Kreuztor 5: dark recessed balconies with rails, light top storey set back behind a rail
    {
      const n = spot(144.1, 158.2, 243.5), // left end of the long front, seen from the street
        s = spot(138.7, 169.1, 243.5),
        DARK = paint('paint', '#2b2826'),
        RAIL = paint('metal', '#a9a7a0')
      for (const [f, a, b] of [
        [n, 21, 27.4],
        [n, 7.6, 14.2],
        [s, 6.6, 12],
      ] as const)
        for (const z of [5.35, 8.35, 11.35]) {
          f.block(out.m, a, z, b, z + 2.55, -0.05, 0.025, DARK)
          if (fine) for (let i = 0; i < 4; i++) f.block(out.m, a, z + 0.08 + i * 0.27, b, z + 0.17 + i * 0.27, 0.12, 0.17, RAIL)
          if (fine)
            out.panes.add(
              f,
              a + 1.2,
              z + 0.1,
              b - 0.8,
              z + 2.2,
              0.03,
              { w: 4, h: 2.1, sill: 0, sashes: 4, transom: 0, bars: [1, 1], frame: '#5c5751', fw: 0.07, deep: 0, arch: 0, room: 'dark' },
              0.5,
            )
        }
      // dark shop base, closed towards the pavement except for the corner
      n.block(out.m, 0, 1.2, 28.5, 5, 0, 0.06, paint('metal', '#3b3e42'))
      for (let u = 2.4; u < 28 && fine; u += 2.4) n.block(out.m, u - 0.03, 1.2, u + 0.03, 4.7, 0.06, 0.1, paint('metal', '#2c2e31'))
    }

    // ---- Kleimannstraße 4: white with glass balconies; Dürerstraße 1: balconies on the cut corner; Dürerstraße 4
    for (const z of [5.8, 8.7])
      balcony(out, spot(52.2, 136.2, 134), 0, z, { w: 3.6, d: 1.2, look: 'closed', front: paint('metal', '#a9b7b8') }, fine)
    for (const z of [5.7, 8.5, 11.3, 14.1])
      balcony(out, spot(103.95, 235.45, 229), 0, z, { w: 4.4, d: 1.3, look: 'boards', front: paint('paint', '#cfccc4') }, fine)
    for (const x of [134.5, 149])
      for (const z of [4.2, 6.9])
        balcony(
          out,
          spot(x, 221.1 - (x - 129.9) * 0.025, 1),
          0,
          z,
          { w: 4.4, d: 1.2, look: 'closed', front: paint('plaster', '#cfccc4') },
          fine,
        )

    // ---- Kleimannstraße 2: the survey stops at 9 m, the house has four storeys and a gabled roof
    const house = new Part(),
      e = 14.1,
      r = 18.4,
      S: V2 = [54.15, 138.12],
      W: V2 = [45.55, 146.58],
      N: V2 = [64.2, 165.42],
      E: V2 = [72.65, 157.17],
      mid = (a: V2, b: V2): V2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      c = (p: V2, z: number) => [Math.round(p[0] * 100), Math.round(p[1] * 100), Math.round((z + Z) * 100)] as [number, number, number],
      heads = [c(S, e), c(mid(S, W), r), c(W, e), c(N, e), c(mid(N, E), r), c(E, e)],
      [s, a, w, n, b, o] = heads,
      z = 5845
    building(
      {
        id: 'kleimannstrasse-2',
        cls: 31001,
        use: 1000,
        rt: 3100,
        h: r * 100,
        z,
        t: { building: 'apartments', 'addr:street': 'Kleimannstraße', 'addr:housenumber': '2', 'building:levels': '4' },
        foot: [heads.flatMap(([x, y]) => [x, y])],
        walls: heads.map(([x, y, h], i) => {
          const [u, v, k] = heads[(i + 1) % heads.length]
          return [x, y, h, u, v, k, u, v, z, x, y, z]
        }),
        roofs: [[[a, b, n, w].flat()], [[s, o, b, a].flat()]],
      },
      {
        style: 'block-60s',
        wall: { mat: 'brick', tint: '#6d4338' },
        roof: { mat: 'roof-tile', tint: '#5d4d45' },
        floors: 4,
        bay: 3.2,
        win: { w: 1.6, h: 1.4 },
        balconies: 0,
        bands: false,
        dormers: 'none',
        chimneys: 3,
      },
      {
        dense: true,
        ground: () => 58.6,
        // the street runs along the south-east front
        street: (x, y) => ({ d: Math.abs((x - 48.83) * -0.725 + (y - 118.84) * 0.688), name: 'Kleimannstraße' }),
        // Kleimannstraße 1 and 4 lean on the two ends
        taken: (x, y, h) => h < 68.7 && ((x - 54.15) * 0.696 + (y - 138.12) * 0.717 < 0 || (x - 72.65) * 0.696 + (y - 157.17) * 0.717 > 0),
      },
      outOf(house, fine),
    )
    out.put(house, [-125, -125, -Z])
    for (const [x, y] of [
      [70, 154.43],
      [58.6, 142.7],
    ])
      for (const h of [3.3, 6.1, 8.8, 11.5])
        balcony(out, spot(x, y, 134), 0, h, { w: 5.6, d: 1.5, look: 'boards', front: paint('paint', '#cfccc4') }, fine)

    // ---- garages and sheds in the yards, where the survey took a tree for the roof
    for (const [x, y, wide, deep, turn, base] of [
      [189.9, 74.6, 5.6, 6, -0.17, 0.85],
      [184.9, 76.2, 4, 3.6, -0.17, 0.85],
      [179.4, 166.2, 7.4, 3, 0, 1.2],
      [180, 157.3, 4, 1.8, 0, 1.3],
      [204.6, 79.9, 4, 3.6, -0.1, 0.4],
    ]) {
      box(out.m, [x - 125, y - 125, base - 0.3], wide, deep, 2.75, turn, paint('plaster', '#b5afa2'))
      box(out.m, [x - 125, y - 125, base + 2.45], wide + 0.2, deep + 0.2, 0.14, turn, paint('metal', '#55585a'), true)
      box(out.hit, [x - 125, y - 125, base - 0.3], wide, deep, 2.75, turn)
    }
    return out
  },
})
