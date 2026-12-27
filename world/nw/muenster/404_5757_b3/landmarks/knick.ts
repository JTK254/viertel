// The flats at the corner of Hüfferstraße and Am Schlossgarten. The survey cuts the house into eight parts and calls two of them open
// roofs, which the kit then puts on posts. In reality it is one body: two roof planes that fall towards a gutter in the middle, the
// eastern one ending 2 m behind the street wall, and a corner terrace in the south-east. Outline and gutter from the aerial picture,
// heights from the surface model. Windows and bands are inferred from one slanted street picture of 2016.
import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism, sweep } from '../../../../../kit/shapes.ts'
import { sheet, span } from './dach.ts'

const AT: [number, number] = [62, 163],
  BRICK: Paint = { mat: 'brick-fine', tint: '#6c4437' },
  LIGHT: Paint = { mat: 'plaster', tint: '#b5b0a4' },
  BAND: Paint = { mat: 'wood', tint: '#4a3a30' },
  ROOF: Paint = { mat: 'roof-flat', tint: '#5d544c' },
  FLOOR: Paint = { mat: 'paving', tint: '#77726a' },
  FOOT = -1,
  LEDGE = 7.4,
  // gutter between the two roof planes, and how high it lies
  G0: V2 = [56.4, 170.5],
  G1: V2 = [66.2, 154.6],
  GUTTER = 11.2,
  RISE = 0.25

/** main body, counter-clockwise from the northern corner of the roof */
const BODY: V2[] = [
    [62, 174],
    G0,
    [53.3, 168.6],
    [55.94, 164.21],
    [53.07, 162.43],
    [58.78, 153.23],
    [61.83, 155.12],
    [63.29, 152.77],
    G1,
    [71.8, 158.1],
  ],
  /** the lower strip along the street with the corner terrace */
  STRIP: V2[] = [
    [62, 174],
    [71.8, 158.1],
    [66.2, 154.6],
    [67.47, 152.19],
    [68.82, 150.03],
    [76.26, 154.64],
    [70.81, 163.44],
    [63.63, 175.01],
  ],
  L = span(G0, G1),
  off = (p: V2) => ((p[0] - G0[0]) * (G0[1] - G1[1]) + (p[1] - G0[1]) * (G1[0] - G0[0])) / L,
  roofAt = (p: V2) => GUTTER + RISE * Math.abs(off(p))

export default landmark({
  title: 'Flats at Hüfferstraße and Am Schlossgarten',
  sources: ['aerial picture and surface model, Geobasis NRW (dl-de/zero-2-0)', 'Mapillary, Hüfferstraße, March 2016 (descilla)'],
  at: AT,
  bearing: 180,
  z: 61.5,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      W = 2,
      H = 1.5,
      win = stoneWindow(
        { w: W, h: H, sashes: 2, transom: 0, frame: '#d2cec3', deep: 0.12, surround: 0, sill: 0, trim: BAND, room: 'home' },
        fine,
      ),
      ring = holeOf(W, H),
      row = (l: number, v: number): Opening[] => {
        const n = Math.floor((l - 0.8) / 2.9)
        return Array.from({ length: n }, (_, i) => ({ u: (l * (i + 0.5)) / n, v, part: win, ring }))
      }
    BODY.forEach((a, i) => {
      const b = BODY[(i + 1) % BODY.length],
        street = i === BODY.length - 1 || i === BODY.length - 2,
        [za, zb] = [roofAt(a), roofAt(b)],
        top = Math.min(za, zb),
        l = span(a, b)
      wall(
        P,
        a,
        b,
        street ? LEDGE - 1.2 : FOOT,
        top,
        street ? LIGHT : BRICK,
        (street ? [6.6, 9.3] : [1, 3.8, 6.6, 9.3]).flatMap(v => row(l, v)),
        fine,
      )
      // the triangle between the level top of the wall and the sloping roof, then the dark edge of the roof
      const f = sheet(a, b)
      if (Math.abs(za - zb) > 0.02)
        m.face(za > zb ? [f.at(0, top), f.at(l, top), f.at(0, za)] : [f.at(0, top), f.at(l, top), f.at(l, zb)], street ? LIGHT : BRICK)
      m.face([f.at(0, za - 0.25, 0.12), f.at(l, zb - 0.25, 0.12), f.at(l, zb + 0.12, 0.12), f.at(0, za + 0.12, 0.12)], BAND)
      m.face([f.at(0, za + 0.12, 0.12), f.at(l, zb + 0.12, 0.12), f.at(l, zb + 0.12, -0.1), f.at(0, za + 0.12, -0.1)], BAND)
    })
    for (const side of [1, -1]) {
      const half = BODY.filter(p => p === G0 || p === G1 || off(p) * side > 0)
      m.face(
        half.map((p): V3 => [p[0], p[1], roofAt(p) + 0.12]),
        ROOF,
      )
    }
    prism(P.hit, BODY, FOOT, GUTTER)

    STRIP.forEach((a, i) => {
      if (i < 2) return
      const b = STRIP[(i + 1) % STRIP.length],
        l = span(a, b)
      wall(
        P,
        a,
        b,
        FOOT,
        LEDGE,
        BRICK,
        [1, 3.8].flatMap(v => row(l, v)),
        fine,
      )
      const f = sheet(a, b)
      for (const z of [2.7, 5.5]) f.block(m, 0, z, l, z + 0.85, 0, 0.1, BAND)
    })
    m.face(
      STRIP.map((p): V3 => [p[0], p[1], LEDGE - 1]),
      FLOOR,
    )
    // parapet of the terrace
    sweep(
      m,
      STRIP.slice(2),
      [
        [0, -1],
        [0.05, -1],
        [0.05, 0.05],
        [-0.25, 0.05],
        [-0.25, -1],
      ],
      LEDGE,
      BAND,
    )
    prism(P.hit, STRIP, FOOT, LEDGE)
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
