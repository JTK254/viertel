import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick-fine', tint: '#924f3c' },
  cement: Paint = { mat: 'concrete', tint: '#bdb5a5' },
  light: Paint = { mat: 'paint', tint: '#eeeade' },
  zinc: Paint = { mat: 'metal', tint: '#767775' },
  slate: Paint = { mat: 'roof-slate', tint: '#45464a' }

// Both ridges run along local Y. The courtyard range turns at the joint with the street wing.
function range(street: boolean, fine: boolean) {
  const part = new Part(),
    m = part.m
  const width = street ? 16.02 : 10.66,
    length = street ? 43.8 : 36.91,
    eave = street ? 15.84 : 12.04,
    peak = street ? 19.14 : 15.92
  const mid = width / 2
  box(part.hit, [mid, length / 2, -1], width, length, eave + 1)
  function lightBay(w: number, h: number, sashes: number, transom: number) {
    const part = stoneWindow(
      { w, h, sashes, transom, bars: [1, 1], frame: '#f2f0e9', fw: 0.072, deep: 0.16, trim: cement, surround: 0, sill: 0 },
      fine,
    )
    const ring = holeOf(w, h)
    return (u: number, v: number): Opening => ({ u, v, part, ring })
  }
  const count = street ? 12 : 14,
    bay = length / count
  const strip = lightBay(bay - 0.29, 3.19, 3, 0.78),
    basement = lightBay(2.23, 1.08, 1, 0),
    small = lightBay(1.03, 1.51, 1, 0),
    office = lightBay(bay - 0.48, 2.21, 2, 0.77)
  for (const west of [true, false]) {
    const list: Opening[] = [],
      show = street && west
    for (let i = 0; i < count; i++) {
      const u = bay * (i + 0.5)
      if (show) {
        list.push(basement(u, 2.71), strip(u, 4.99))
        if (i < 4) list.push(small(u, 10.03), small(u, 13.43))
      } else if (street) {
        if (i < 8) list.push(basement(u, 2.71), strip(u, 4.99), office(u, 9.43))
        list.push(office(u, 12.95))
      } else {
        if (west) list.push(office(u, 1.61))
        list.push(office(u, 5.08), office(u, 8.94))
      }
    }
    const a: V2 = west ? [0, length] : [width, 0],
      b: V2 = west ? [0, 0] : [width, length]
    const f = wall(part, a, b, -1, eave, brick, list, fine)
    const beam = (v: number, h: number, d: number, p: Paint) => f.block(m, 0, v, length, v + h, -0.01, d, p)
    beam(eave - 0.29, 0.29, 0.19, cement)
    beam(0.03, 0.94, 0.055, cement)
    if (street) {
      beam(3.96, 0.43, 0.27, cement)
      beam(8.28, 0.27, 0.15, cement)
      if (fine) {
        beam(4.91, 0.08, 0.17, light)
        beam(8.18, 0.08, 0.14, light)
      }
    } else {
      for (const v of [3.91, 7.77]) beam(v, 0.22, 0.12, cement)
    }
    for (let i = 0; i <= count; i++) {
      const x = i * bay,
        l = Math.max(0, x - 0.118),
        r = Math.min(length, x + 0.118)
      f.block(m, l, street ? 4.39 : 0.97, r, eave - 0.29, -0.015, 0.145, cement)
      if (street) f.block(m, Math.max(0, x - 0.45), 0.97, Math.min(length, x + 0.45), 3.96, -0.01, 0.22, cement)
      if (fine && street) {
        f.block(m, l, 0.93, r, 1.04, -0.01, 0.28, zinc)
        if (i < (west ? count : 8)) f.block(m, x + 0.16, 5.64, x + bay - 0.16, 5.703, -0.19, -0.135, light)
      }
    }
    if (fine)
      for (const u of [bay * 4, length - bay]) {
        tube(m, [f.at(u, -0.4, 0.34), f.at(u, 4.6, 0.34), f.at(u, 4.86, 0.24), f.at(u, eave, 0.24)], 0.075, 10, zinc)
        for (const z of [1.32, 3.4, 6.6, 9.2, 12.5, 15.2])
          if (z < eave) f.block(m, u - 0.092, z, u + 0.092, z + 0.052, 0.09, z < 4 ? 0.42 : 0.32, zinc)
      }
  }
  const door = lightBay(2.52, 2.99, 2, 0.78)
  for (const north of [false, true]) {
    const list: Opening[] = []
    if (street && north) {
      list.push(door(4, 1.45))
      for (const v of [5.26, 9.32, 12.95]) for (const x of [3.98, 7.93, 11.88]) list.push(office(x, v))
    }
    const a: V2 = north ? [width, length] : [0, 0],
      b: V2 = north ? [0, length] : [width, 0]
    const f = wall(part, a, b, -1, eave, brick, list, fine)
    m.face([f.at(0, eave), f.at(width, eave), f.at(mid, peak)], brick)
    if (street && north && fine) {
      f.block(m, 2.23, 4.52, 5.77, 4.76, -0.08, 1.53, cement)
      f.block(m, 2.19, 4.75, 5.81, 4.84, -0.1, 1.57, zinc)
      for (const x of [3.93, 4.07]) f.block(m, x - 0.025, 2.22, x + 0.025, 3.08, -0.18, 0.051, zinc)
      f.block(m, 2.63, -0.52, 5.37, 1.45, -0.04, 0.36, cement)
      box(part.hit, [width - 4, length + 0.18, -0.52], 2.74, 0.36, 1.97)
    }
  }
  for (const side of [-1, 1]) {
    const x = mid + side * (mid + 0.36),
      z = eave - (0.36 * (peak - eave)) / mid
    const slope: V3[] = [
      [mid, -0.16, peak],
      [x, -0.16, z],
      [x, length + 0.16, z],
      [mid, length + 0.16, peak],
    ]
    m.face(side > 0 ? slope : slope.reverse(), slate)
    box(m, [x - side * 0.19, length / 2, z - 0.16], 0.48, length + 0.34, 0.16, 0, zinc, true)
    if (fine)
      tube(
        m,
        [
          [x, -0.16, z],
          [x, length + 0.16, z],
        ],
        0.105,
        9,
        zinc,
        true,
      )
  }
  if (fine)
    tube(
      m,
      [
        [mid, -0.16, peak],
        [mid, length + 0.16, peak],
      ],
      0.091,
      8,
      zinc,
      true,
    )
  return part
}

// Paired banks of rooflights on the low hall, with two omitted at the east end.
function rooflights() {
  const bank = new Part(),
    lightwell = new Part(),
    m = lightwell.m
  box(m, [0, 0, -0.14], 3.24, 1.04, 0.38, 0, zinc)
  for (const side of [-1, 1]) {
    const ring: V3[] = [
      [-1.58, 0, 0.42],
      [-1.58, side * 0.48, 0.24],
      [1.58, side * 0.48, 0.24],
      [1.58, 0, 0.42],
    ]
    m.face(side > 0 ? ring.reverse() : ring, light)
  }
  for (const x of [-1.58, 1.58]) {
    const end: V3[] = [
      [x, -0.48, 0.24],
      [x, 0.48, 0.24],
      [x, 0, 0.42],
    ]
    m.face(x > 0 ? end : end.reverse(), zinc)
  }
  for (let col = 0; col < 5; col++)
    for (const y of [3.4, 5.5, 7.72, 8.87, 10.69, 12.84]) {
      if (col === 4 && y > 7 && y < 9) continue
      bank.put(lightwell, [3.2 + col * 5.38, y, 0])
    }
  return bank
}
export default landmark({
  title: 'Vom-Stein-Haus · Schlossplatz',
  sources: [
    'Geobasis NRW DOP and LoD2, Schlossplatz 34, adjoining roofs and court',
    'https://kartaview.org/details/4007709/196',
    'https://kartaview.org/details/4007709/198',
    'https://kartaview.org/details/4007709/200',
  ],
  at: [52.75, 169.15],
  bearing: 177.65,
  z: 57.32,
  build({ fine }) {
    const out = range(true, fine),
      turn = (-2.35 * Math.PI) / 180
    out.put(range(false, fine), [16.41, 41.89, 0], turn - Math.PI / 2)
    if (fine) out.put(rooflights(), [23.55, 6.89, 8.27], turn)
    return out
  },
})
