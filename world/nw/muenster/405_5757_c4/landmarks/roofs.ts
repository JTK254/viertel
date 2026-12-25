// Spiekerhof 2 and 6–8. The LoD2 solids here stop at flat plates, one of
// them only 2.28 m tall. Both OSM records give three storeys and two roof
// levels. On the DOP the long ridge runs through no. 4 between them.
import { building, outOf } from '../../../../../kit/building.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { V3 } from '../../../../../kit/mesh.ts'
import type { BuildingEdit, SurveyBuilding } from '../../../../../kit/types.ts'

// Heights in survey centimetres. Looking down, the wall heads run clockwise
// from the back left, over the west gable, along the street and down the east
// gable. The two measured ends of the ridge of no. 4 are at 71.67 m.
function row(
  out: Part,
  fine: boolean,
  id: string,
  number: string,
  z: number,
  heads: V3[],
  rear: V3[],
  shops: SurveyBuilding['shops'],
  edit: BuildingEdit,
  side?: V3,
) {
  const [sw, west, nw, ne, east, se] = heads
  const bend = side ? [side] : []
  const foot = [sw, west, nw, ne, east, ...bend, se, ...rear]
  const walls = foot.map(([x, y, h], i) => {
    const [u, v, k] = foot[(i + 1) % foot.length]
    return [x, y, h, u, v, k, u, v, z, x, y, z]
  })
  const offset = (x: number, y: number) => 181.23 - (x - 72.84) * 0.101 - y
  building(
    {
      id,
      cls: 31001,
      use: 1100,
      rt: 3100,
      h: west[2] - z,
      z,
      t: { building: 'apartments', 'addr:street': 'Spiekerhof', 'addr:housenumber': number, 'building:levels': '3', 'roof:levels': '2' },
      shops,
      foot: [foot.flatMap(([x, y]) => [x, y])],
      walls,
      roofs: [[[west, east, ne, nw].flat()], [[sw, se, ...bend, east, west].flat()], [[sw, ...rear.slice().reverse(), se].flat()]],
    },
    {
      floors: 3,
      ground: 4,
      storey: 3.1,
      surround: 'frame',
      win: { w: 1.15, h: 1.6, sashes: 2, bars: [2, 3], transom: 0, frame: '#efece4', fw: 0.055 },
      ...edit,
    },
    {
      dense: true,
      // Pavement rises gently eastward, more sharply to the yards behind.
      ground: (x, y) => 54.94 + (x - 73) * 0.0048 + Math.max(0, offset(x, y)) * 0.27,
      street: (x, y) => ({ d: Math.abs(5 + offset(x, y)), name: 'Spiekerhof' }),
      taken: (x, y, height) => {
        const depth = offset(x, y)
        const along = x + depth * 0.101
        if (depth < 0 || depth > 13 || height > 71.67) return false
        return number === '2' ? along < 96 || along > 110.19 : along < 72.84 || along > 89.77
      },
    },
    outOf(out, fine),
  )
}

export function roofs(fine: boolean) {
  const out = new Part()
  row(
    out,
    fine,
    'DENW49AL00009NAL',
    '6-8',
    5481,
    [
      [7159, 16835, 6608],
      [7227, 17534, 7167],
      [7284, 18123, 6610],
      [8977, 17948, 6610],
      [8938, 17362, 7167],
      [8891, 16647, 6608],
    ],
    [
      [8907, 16228, 6608],
      [8427, 16107, 6608],
      [8085, 16022, 6608],
      [7101, 16233, 6608],
    ],
    [
      ['furniture', 8132, 17908],
      ['watches', 7380, 17997],
    ],
    {
      style: 'town-brick',
      wall: { mat: 'brick', tint: '#835d4b' },
      trim: { mat: 'stone', tint: '#c8b893' },
      roof: { mat: 'roof-tile', tint: '#a05f45' },
      parapet: 0.12,
      bay: 2.35,
      edge: 1,
      course: 'ground',
      cornice: 'simple',
      win: { w: 1.25, h: 1.6, sashes: 2, bars: [2, 3], transom: 0, frame: '#efece4', fw: 0.055 },
      dormers: 'flat',
    },
  )
  row(
    out,
    fine,
    'DENW49AL00009NAW',
    '2',
    5498,
    [
      [9495, 16873, 6613],
      [9541, 17316, 7167],
      [9600, 17894, 6616],
      [11019, 17749, 6616],
      [10933, 17173, 7167],
      [10824, 16737, 6613],
    ],
    [
      [9775, 16840, 6613],
      [9740, 16507, 6613],
      [9461, 16536, 6613],
    ],
    [['books', 10611, 17644]],
    {
      style: 'gable-arcade',
      wall: { mat: 'plaster', tint: '#d3c8b0' },
      trim: { mat: 'stone', tint: '#c2b08a' },
      roof: { mat: 'roof-tile', tint: '#aa6241' },
      gable: 'none',
      arcade: { depth: 1.8, arch: 'round', pier: 0.8, n: 4 },
      dormers: 'none',
      skylights: 0.8,
    },
    [10891, 16900, 6824],
  )
  return out
}
