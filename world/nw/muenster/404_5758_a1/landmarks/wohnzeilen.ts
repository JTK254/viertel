// Three rows of flats from the 1950s between Hittorfstraße and Rottendorffweg, each house in a colour of its own: ochre, pale yellow, orange, rose.
// Entrances and staircases look east, balconies west. The fronts to Hittorfstraße and the southern ends of nos. 42 and 50 were measured in street
// pictures, the balconies and everything on the roofs from the air. The houses are of two kinds: some have their balconies in the wall, the others
// carry them in front of it like shelves.
// With them the clinker house on the corner (eckhaus.ts) and its neighbour (nachbar.ts), its fence, the gable and the garden at the bend of
// Rottendorffweg (knick.ts), the garages in the yards (garagen.ts), and the signs of the cycle street (schilder.ts).
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, facing, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { DARK, far, inset, PANE, quad, side } from './bauteile.ts'
import { groundAt } from './boden.ts'
import { CORNER, corner } from './eckhaus.ts'
import { afar } from './ferne.ts'
import { garages } from './garagen.ts'
import { bend, gable, lights } from './knick.ts'
import { neighbour, row } from './nachbar.ts'
import { slabs } from './platten.ts'
import { gardens } from './rueckseiten.ts'
import {
  cabinet,
  paleCabinet,
  cycleStreet,
  cycleStreetLamp,
  cycleStreetNorth,
  cycleStreetSouth,
  deadEnd,
  giveWay,
  gully,
  info,
  lantern,
  names,
  noStopping,
  notice,
  overBlue,
  priority,
  shortPost,
  whoWasIt,
} from './schilder.ts'
import { dome, sprouts } from './wiese.ts'
import { capAt, CAPS, turning } from './winkel.ts'

const O: V2 = [45, 60],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  BASE = 62.3
const WHITE: Paint = { mat: 'paint', tint: '#d6d6d1' },
  SHUTTER: Paint = { mat: 'paint', tint: '#a8a7a2' },
  PLINTH: Paint = { mat: 'concrete', tint: '#5d5853' },
  STEP: Paint = { mat: 'concrete', tint: '#8d8a83' },
  TILE: Paint = { mat: 'roof-tile', tint: '#33373e' },
  STACK: Paint = { mat: 'brick', tint: '#3a2b28' },
  BOARD: Paint = { mat: 'paint', tint: '#3a3530' },
  EDGE: Paint = { mat: 'paint', tint: '#3c3a39' },
  GUTTER: Paint = { mat: 'metal', tint: '#3b3c3d' },
  PARAPET: Paint = { mat: 'paint', tint: '#c9ccca' },
  LEAD: Paint = { mat: 'metal', tint: '#a3a8aa' },
  SHEET: Paint = { mat: 'paint', tint: '#8a7a4a' }
const FRAME = '#e4e4df',
  /** Thickness of the roof, how far it reaches over walls and gables. */ [THICK, OVER, VERGE] = [0.14, 0.6, 0.12],
  /** The way in: opening, and how deep the door sits in it. */ [DW, DH, DD] = [1.15, 2.01, 0.75]
type Hole = { u: number; v: number; w: number; h: number; part: Part; d?: number; ring?: V3[] }
type House = {
  /** Corners from the south-east, counter-clockwise. */ ring: [V2, V2, V2, V2]
  /** Ground, eaves and ridge above sea level. */ z: number
  eaves: number
  ridge: number
  wall: string
  /** Which gables stand free: south, north. */ ends: string
  /** Sills of the three storeys over the ground, and of the two windows on the stairs. */ sills: number[]
  flights?: number[]
  /** Left edges of the windows to the east from the south end, small and wide ones, and of the stair windows. */ small: number[]
  wide: number[]
  stairs?: number
  /** Left edge of a door that has no staircase over it. */ door?: number
  /** From here on the east front stands out a little. */ step?: number
  /** Balconies in front of the wall, and a round window at the head of the stairs instead of a square one. */ shelf: boolean
  /** To the west, from the north end: windows [from, width] and balconies [from, to]. */ west: [number, number][]
  balconies: [number, number][]
  /** Windows in the southern gable: [from its left end, width]. */ gable?: [number, number][]
  /** Colour behind the round windows, where it is not the pale one. */ pane?: string
  /** The downpipe to the east and its colour. */ pipe: [number, string]
  /** Chimneys: share of the ridge from south to north, width. */ stacks: [number, number][]
  /** A slim flue beside them. */ flue?: number
  /** What lies on the roof: windows, and the pipes of the drains. */ lights: V2[]
  vents: V2[]
}
/** A window deep in its white reveal, with a frame round it, the box of the shutter over it and perhaps a shutter that has come down. `gap` is
 *  what lies between the opening and the box. A window on the stairs has a low sash of its own at the foot. */
function pane(w: number, h: number, shut: number, gap: number | null, fine: boolean, deep = 0.28, foot = 0): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    sashes = w > 1.5 ? 2 : 1,
    look = { ...PANE, sashes, frame: FRAME, fw: 0.07, room: 'home' as const }
  if (!fine) {
    p.panes.add(f, 0, 0, w, h, 0.02, { ...look, fw: 0.12 }, 0.3)
    return p
  }
  m.paint(WHITE)
  m.face([f.at(0, 0, 0), f.at(0, 0, -deep), f.at(0, h, -deep), f.at(0, h, 0)])
  m.face([f.at(w, 0, -deep), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -deep)])
  m.face([f.at(0, h, -deep), f.at(w, h, -deep), f.at(w, h, 0), f.at(0, h, 0)])
  m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0, -deep), f.at(0, 0, -deep)])
  if (foot) {
    p.panes.add(f, 0, 0, w, foot, -deep, look, 0.7)
    p.panes.add(f, 0, foot, w, h, -deep, look, 0.4)
  } else if (shut < 1) p.panes.add(f, 0, 0, w, h * (1 - shut), -deep, look, 0.4)
  if (shut > 0) {
    const v = h * (1 - shut)
    m.face(quad(f, 0, v, w, h, -0.11), SHUTTER)
    m.face([f.at(0, v, -0.11), f.at(0, v, -deep), f.at(w, v, -deep), f.at(w, v, -0.11)], SHUTTER)
  }
  f.block(m, -0.07, 0, 0, h, 0, 0.025, WHITE)
  f.block(m, w, 0, w + 0.07, h, 0, 0.025, WHITE)
  f.block(m, -0.08, -0.08, w + 0.08, 0, -0.02, 0.06, WHITE)
  f.block(m, -0.07, h, w + 0.07, h + (gap || 0.07), 0, 0.025, WHITE)
  if (gap !== null) f.block(m, -0.14, h + gap, w + 0.14, h + gap + 0.12, 0, 0.17, WHITE)
  p.stain('sill', f, -0.1, -0.8, w + 0.1, -0.08, 0.45)
  return p
}
/** A round window in a white ring; its zero is the middle. */
const circle = (f: Face, u: number, v: number, r: number, d = 0) =>
  Array.from({ length: 20 }, (_, i) => f.at(u + r * Math.cos((i * Math.PI) / 10), v + r * Math.sin((i * Math.PI) / 10), d))
function round(r: number, fine: boolean, tint: string): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    glass: Paint = { mat: 'paint', tint }
  if (!fine) {
    p.m.face(circle(f, 0, 0, r + 0.06, 0.02), WHITE)
    p.m.face(circle(f, 0, 0, r, 0.03), glass)
    return p
  }
  const [a, b, c] = [circle(f, 0, 0, r, 0.02), circle(f, 0, 0, r, -0.3), circle(f, 0, 0, r + 0.07, 0.02)]
  p.m.face(c, WHITE, [a])
  for (let i = 0; i < 20; i++) p.m.face([a[i], a[(i + 1) % 20], b[(i + 1) % 20], b[i]], WHITE)
  p.m.face(b, glass)
  return p
}
/** The way in: a recess with a dark door at its back, a sheet of yellowed plastic over it, the number in a box, a lamp, and a white board beside the step. */
function door(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    look = { ...PANE, transom: 0, bars: [3, 1] as [number, number], frame: '#4d4038', fw: 0.1, room: 'dark' as const }
  if (!fine) {
    p.panes.add(f, 0, 0, DW, DH, 0.02, look, 0.6)
    return p
  }
  p.panes.add(f, 0, 0, DW, DH, -DD, look, 0.6)
  m.face([f.at(0, 0, 0), f.at(0, 0, -DD), f.at(0, DH, -DD), f.at(0, DH, 0)], WHITE)
  m.face([f.at(DW, 0, -DD), f.at(DW, 0, 0), f.at(DW, DH, 0), f.at(DW, DH, -DD)], WHITE)
  m.face([f.at(0, DH, -DD), f.at(DW, DH, -DD), f.at(DW, DH, 0), f.at(0, DH, 0)], WHITE)
  m.face([f.at(0, 0, 0), f.at(DW, 0, 0), f.at(DW, 0, -DD), f.at(0, 0, -DD)], STEP)
  f.block(m, -0.08, 0, 0, DH, 0, 0.03, WHITE)
  f.block(m, DW, 0, DW + 0.08, DH, 0, 0.03, WHITE)
  f.block(m, -0.08, DH, DW + 0.08, DH + 0.08, 0, 0.03, WHITE)
  // the sheet slopes to the front and lies on two thin arms
  const [a, b, top, low] = [-0.18, 1.3, 2.48, 2.2],
    slab = (u: number, v: number, d: number) => f.at(u, v, d)
  m.face([slab(a, low, 1.1), slab(b, low, 1.1), slab(b, top, 0), slab(a, top, 0)], SHEET)
  m.face([slab(a, top - 0.035, 0), slab(b, top - 0.035, 0), slab(b, low - 0.035, 1.1), slab(a, low - 0.035, 1.1)], SHEET)
  m.face([slab(a, low - 0.035, 1.1), slab(b, low - 0.035, 1.1), slab(b, low, 1.1), slab(a, low, 1.1)], SHEET)
  m.face([slab(a, top - 0.035, 0), slab(a, low - 0.035, 1.1), slab(a, low, 1.1), slab(a, top, 0)], SHEET)
  m.face([slab(b, low - 0.035, 1.1), slab(b, top - 0.035, 0), slab(b, top, 0), slab(b, low, 1.1)], SHEET)
  for (const u of [a + 0.06, b - 0.06]) {
    tube(m, [f.at(u, low - 0.05, 0), f.at(u, low - 0.05, 1.08)], 0.014, 5, EDGE)
    tube(m, [f.at(u, top - 0.04, 0.02), f.at(u, low - 0.05, 0.02)], 0.014, 5, EDGE)
  }
  f.block(m, -0.52, 1.84, -0.2, 2.02, 0, 0.1, { mat: 'paint', tint: '#dcdcd6' })
  f.block(m, DW + 0.32, 1.86, DW + 0.44, 1.98, 0, 0.14, DARK)
  f.block(m, -0.3, -0.5, DW + 0.3, 0, 0, 0.95, STEP)
  f.block(m, -0.74, -0.5, -0.56, 1.48, 0.6, 1.65, WHITE)
  f.block(p.hit, -0.3, -0.5, DW + 0.3, 0, 0, 0.95)
  f.block(p.hit, -0.74, -0.5, -0.56, 1.48, 0.6, 1.65)
  f.block(p.hit, 0, -0.5, DW, 0, -DD, 0)
  return p
}
/** A balcony in the wall that also stands out a little, with a pale parapet. */
function niche(w: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    [H, D, OUT] = [2.5, 1.05, 0.55],
    back: Paint = { mat: 'plaster', tint: '#9d978a' }
  if (!fine) {
    m.face(quad(f, 0, 0.95, w, H, 0.01), { mat: 'plaster', tint: '#7d786d' })
    p.panes.add(f, 0.25, 0.95, 1.15, 2.2, 0.03, { ...PANE, frame: FRAME, fw: 0.09, room: 'home' }, 0.2)
    p.panes.add(f, 1.35, 0.95, w - 0.3, 2.2, 0.03, { ...PANE, sashes: 2, frame: FRAME, fw: 0.08, room: 'home' }, 0.7)
    f.block(m, -0.05, -0.16, w + 0.05, 0.95, 0, OUT, PARAPET)
    return p
  }
  m.face(quad(f, 0, 0, w, H, -D), back)
  m.face([f.at(0, 0, 0), f.at(0, 0, -D), f.at(0, H, -D), f.at(0, H, 0)], back)
  m.face([f.at(w, 0, -D), f.at(w, 0, 0), f.at(w, H, 0), f.at(w, H, -D)], back)
  m.face([f.at(0, H, -D), f.at(w, H, -D), f.at(w, H, 0), f.at(0, H, 0)], back)
  furnish(p, f, w, -D + 0.02)
  f.block(m, -0.05, -0.16, w + 0.05, 0.0, -D, OUT, PARAPET)
  f.block(m, -0.05, 0.02, w + 0.05, 0.93, OUT - 0.07, OUT, PARAPET)
  f.block(m, -0.05, 0.02, 0, 0.93, 0, OUT - 0.07, PARAPET)
  f.block(m, w, 0.02, w + 0.05, 0.93, 0, OUT - 0.07, PARAPET)
  f.block(m, -0.07, 0.93, w + 0.07, 0.98, OUT - 0.1, OUT + 0.02, LEAD)
  return p
}
/** Door and window at the back of a balcony. */
function furnish(p: Part, f: Face, w: number, d: number) {
  p.panes.add(f, 0.25, 0.05, 1.15, 2.2, d, { ...PANE, frame: FRAME, fw: 0.09, room: 'home' }, 0.2)
  p.panes.add(f, 1.35, 0.85, w - 0.3, 2.2, d, { ...PANE, sashes: 2, frame: FRAME, fw: 0.08, room: 'home' }, 0.7)
}
/** A balcony in front of the wall, 1.75 m deep between white walls; at the top these slope down to the front. */
const REACH = 1.75
function shelf(w: number, top: boolean, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    H = 2.62
  m.face(quad(f, 0, 0, w, top ? 2.25 : H, 0.015), WHITE)
  furnish(p, f, w, 0.03)
  if (fine) {
    f.block(m, 0, -0.16, w, 0, 0, REACH, PARAPET)
    f.block(m, 0.1, 0, w - 0.1, 0.95, REACH - 0.07, REACH, PARAPET)
    f.block(m, 0.1, 0.95, w - 0.1, 0.99, REACH - 0.09, REACH + 0.01, LEAD)
  } else f.block(m, 0.1, -0.16, w - 0.1, 0.99, REACH - 0.07, REACH, PARAPET)
  for (const u of [0, w - 0.1]) {
    if (!top) {
      f.block(m, u, 0, u + 0.1, H, 0, REACH, PARAPET)
      continue
    }
    const line: V2[] = [
        [0, 0],
        [REACH, 0],
        [REACH, 1.45],
        [0.62, 2.18],
        [0, 2.18],
      ],
      [l, r] = [line.map(([d, v]) => f.at(u, v, d)), line.map(([d, v]) => f.at(u + 0.1, v, d))]
    m.face(l, PARAPET)
    m.face([...r].reverse(), PARAPET)
    for (const [i, j] of [
      [1, 2],
      [2, 3],
      [3, 4],
    ])
      m.face([l[i], r[i], r[j], l[j]], PARAPET)
  }
  return p
}

const HOUSES: House[] = [
  // Hittorfstraße 65, 63, 61
  {
    ring: [at(80.48, 66.84), at(79.3, 89.37), at(69.83, 88.87), at(71.01, 66.35)],
    z: 62.32,
    eaves: 71.91,
    ridge: 75.22,
    wall: '#c5803a',
    ends: 'sn',
    shelf: false,
    sills: [2, 4.83, 7.7],
    flights: [3.25, 5.92],
    step: 9.95,
    small: [5.85, 7.85, 13.85, 15.8],
    wide: [2.1, 18.2],
    stairs: 10.9,
    pipe: [21.5, '#6a625c'],
    west: [
      [5.8, 2.2],
      [9.6, 2.2],
      [13.6, 2.2],
      [16.2, 1],
    ],
    balconies: [
      [0.9, 4.4],
      [18.9, 22.3],
    ],
    stacks: [
      [0.19, 1.25],
      [0.66, 0.95],
      [0.835, 1.25],
    ],
    flue: 0.34,
    lights: [
      [77.5, 84.4],
      [72.5, 79],
      [78.3, 68.9],
    ],
    vents: [
      [77.7, 82.6],
      [78.7, 82.6],
      [77.7, 74.2],
      [78.3, 74.2],
      [79.8, 74],
    ],
  },
  {
    ring: [at(82.74, 52.12), at(81.97, 66.92), at(72.57, 66.43), at(73.34, 51.63)],
    z: 62.38,
    eaves: 71.93,
    ridge: 75.21,
    wall: '#cebea2',
    ends: 'n',
    shelf: true,
    sills: [1.9, 4.7, 7.5],
    flights: [3.12, 5.6],
    small: [0.55, 2.55, 7.45, 9.45],
    wide: [11.8],
    stairs: 4.97,
    pipe: [14.35, '#8b8882'],
    west: [
      [1.5, 0.9],
      [8, 1.9],
    ],
    balconies: [
      [3.65, 7.1],
      [11.3, 14.8],
    ],
    stacks: [
      [0.16, 1.25],
      [0.28, 0.9],
      [0.56, 1.25],
      [0.78, 1.25],
    ],
    lights: [
      [80.6, 53.3],
      [75.2, 56.6],
      [79.7, 64.7],
    ],
    vents: [
      [80.35, 60.2],
      [80.6, 54.6],
    ],
  },
  {
    ring: [at(83.53, 36.96), at(82.74, 52.12), at(73.34, 51.63), at(74.22, 36.57)],
    z: 62.38,
    eaves: 71.93,
    ridge: 75.2,
    wall: '#cebea2',
    ends: 's',
    shelf: true,
    sills: [1.9, 4.7, 7.5],
    flights: [3.12, 5.6],
    small: [4.95, 6.98, 11.7, 13.68],
    wide: [1.6],
    stairs: 9.4,
    pipe: [0.95, '#77726e'],
    pane: '#5d666a',
    west: [
      [4.65, 1.9],
      [12.4, 0.9],
    ],
    balconies: [
      [0.05, 3.85],
      [8.15, 11.55],
    ],
    gable: [[2.38, 1.4]],
    stacks: [
      [0.22, 1.25],
      [0.45, 1.25],
      [0.74, 0.9],
      [0.85, 1.25],
    ],
    lights: [
      [81.3, 41.3],
      [75.7, 46.1],
    ],
    vents: [[80.9, 49.2]],
  },
  // Rottendorffweg 46, 44, 42
  {
    ring: [at(42.74, 64.06), at(41.3, 83.19), at(31.9, 82.48), at(33.35, 63.35)],
    z: 62.57,
    eaves: 72.14,
    ridge: 75.47,
    wall: '#c08a76',
    ends: 'sn',
    shelf: false,
    sills: [2, 4.83, 7.7],
    flights: [3.25, 5.92],
    small: [4, 6, 11.8, 13.8],
    wide: [1.1, 15.7],
    stairs: 9,
    pipe: [0.8, '#6a625c'],
    west: [
      [6, 2.7],
      [10.8, 2.7],
    ],
    balconies: [
      [0.8, 4.2],
      [15.1, 18.6],
    ],
    stacks: [
      [0.21, 1.25],
      [0.3, 1],
      [0.7, 1],
      [0.79, 1.25],
    ],
    lights: [
      [39.7, 75.75],
      [34.7, 73.2],
      [40.25, 71],
      [40.5, 66.2],
    ],
    vents: [
      [39.8, 79.6],
      [41.1, 77.6],
    ],
  },
  {
    ring: [at(45.38, 49.44), at(44.21, 64.17), at(34.93, 63.47), at(36.1, 48.71)],
    z: 62.6,
    eaves: 72.17,
    ridge: 75.46,
    wall: '#caa673',
    ends: 'n',
    shelf: true,
    sills: [2.2, 4.98, 7.67],
    flights: [3.4, 5.85],
    small: [0.55, 2.55, 7.45, 9.45],
    wide: [11.8],
    stairs: 5.07,
    pipe: [14.3, '#8b8882'],
    west: [
      [1.15, 0.9],
      [7.65, 1.9],
    ],
    balconies: [
      [3.5, 7],
      [11.5, 14.8],
    ],
    stacks: [
      [0.168, 1.25],
      [0.286, 0.9],
      [0.575, 1.25],
      [0.805, 1.25],
    ],
    lights: [
      [42.4, 61.8],
      [42.7, 57],
      [37.7, 54.35],
      [43.2, 50.65],
    ],
    vents: [[42.9, 52]],
  },
  {
    ring: [at(46.18, 39.32), at(45.38, 49.44), at(36.1, 48.71), at(36.82, 38.55)],
    z: 62.66,
    eaves: 72.14,
    ridge: 75.43,
    wall: '#caa673',
    ends: 's',
    shelf: true,
    sills: [2.15, 4.93, 7.62],
    small: [3.65, 5.8, 8.05],
    wide: [],
    door: 5.7,
    pipe: [0.65, '#8e9394'],
    west: [[0.6, 1.9]],
    balconies: [[4.7, 8.1]],
    gable: [
      [2.6, 1.07],
      [4.8, 1.07],
    ],
    stacks: [
      [0.53, 1.25],
      [0.716, 0.9],
    ],
    lights: [
      [43.5, 46.45],
      [38.5, 43.1],
      [43.7, 43.5],
    ],
    vents: [[43.4, 44.85]],
  },
  // Rottendorffweg 52, 50
  {
    ring: [at(6.39, 62.16), at(4.9, 75.76), at(-4.04, 74.78), at(-2.54, 61.18)],
    z: 62.81,
    eaves: 72.58,
    ridge: 75.72,
    wall: '#b56c64',
    ends: 'sn',
    shelf: false,
    sills: [2.2, 5.03, 7.9],
    flights: [3.45, 6.1],
    small: [3.4, 5.5],
    wide: [10.2],
    stairs: 7.8,
    pipe: [0.8, '#6a625c'],
    west: [
      [6.5, 2.7],
      [10.7, 2.2],
    ],
    balconies: [[1.5, 5]],
    stacks: [
      [0.05, 1.7],
      [0.29, 1.4],
      [0.704, 1.25],
    ],
    lights: [
      [-1, 68.05],
      [3.9, 70.76],
      [4.5, 66],
    ],
    vents: [[5.25, 71.6]],
  },
  {
    ring: [at(10.99, 39.8), at(8.5, 62.39), at(-0.66, 61.39), at(1.85, 38.73)],
    z: 62.83,
    eaves: 72.5,
    ridge: 75.76,
    wall: '#c08a76',
    ends: 'sn',
    shelf: false,
    sills: [2.1, 4.93, 7.78],
    flights: [3.35, 6],
    small: [5.88, 7.88, 14.46, 16.46],
    wide: [2.13, 19.2],
    stairs: 11.26,
    pipe: [0.9, '#6a625c'],
    west: [
      [1.6, 2],
      [8.1, 2.3],
      [12, 2],
    ],
    balconies: [
      [4, 7.7],
      [14.8, 19],
    ],
    gable: [[1.95, 1.45]],
    stacks: [
      [0.18, 1.25],
      [0.35, 2],
      [0.655, 2],
      [0.825, 1.25],
    ],
    lights: [
      [2.4, 50.95],
      [7.5, 53.8],
      [8.6, 43.3],
      [6.65, 60],
    ],
    vents: [[8.4, 53.4]],
  },
]

/** A point on the ground, or `up` metres above it. */
const on = (x: number, y: number, up = 0): V3 => [x - O[0], y - O[1], groundAt(x, y) - BASE + up]
/** One wing of the white garden gate, from its hinge in the direction `turn`. */
function wing(out: Part, hinge: V3, turn: number, L: number, fine: boolean, ball = false) {
  const m = out.m,
    at = (t: number, up: number): V3 => [hinge[0] + Math.cos(turn) * L * t, hinge[1] + Math.sin(turn) * L * t, hinge[2] + up]
  box(m, at(0.5, 0.05), L, 0.035, 0.29, turn, WHITE)
  for (const z of [0.34, 1.02]) box(m, at(0.5, z), L, 0.03, 0.03, turn, WHITE)
  if (fine) {
    for (const t of [0.012, 0.988]) box(m, at(t, 0.05), 0.035, 0.035, 1, turn, WHITE)
    for (let k = 1, n = Math.round(L / 0.113); k < n; k++) tube(m, [at(k / n, 0.34), at(k / n, 1.02)], 0.011, 4, WHITE)
    // a small ball where the wings meet
    if (ball)
      tube(
        m,
        [0, 0.012, 0.035, 0.058, 0.07].map(z => at(0.988, 1.05 + z)),
        (i: number) => [0.012, 0.027, 0.035, 0.027, 0.006][i],
        8,
        WHITE,
        true,
      )
  }
  box(out.hit, at(0.5, -0.3), L, 0.06, 1.35, turn)
}
/** Piers of clinker with a white fence between them, and a gate at the corner. Seen from the air the fence is a white line with a dark gap at every
 *  pier; heights and bars come from a street picture of 2016. */
function fence(out: Part, fine: boolean) {
  const m = out.m,
    line = (y: number): V2 => [82.98 + (y - 3.2) * 0.1307, y],
    PIER: Paint = { mat: 'brick', tint: '#5a4741', uv: 1.27 },
    turn = Math.atan2(1, 0.1307),
    H = 1.13
  const spots: [y: number, w: number][] = [
    [17.3, 0.5],
    [14.4, 0.5],
    [11.45, 0.5],
    [8.6, 0.5],
    [5.55, 0.5],
    [2.6, 0.5],
  ]
  for (const [y, w] of spots) {
    const q = on(...line(y))
    box(m, [q[0], q[1], q[2] - 0.3], w, 0.4, H + 0.3, turn, PIER)
  }
  for (let i = 0; i + 1 < spots.length; i++) {
    const [y1, w1] = spots[i],
      [y0, w0] = spots[i + 1],
      gate = i === 0,
      a = on(...line(y0 + w0 / 2)),
      b = on(...line(y1 - w1 / 2)),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      at = (t: number, up: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + up]
    if (gate) {
      // two wings; the one before the front door stands open, towards the garden
      wing(out, a, turn, L / 2 - 0.01, fine, true)
      wing(out, b, turn + Math.PI - 1.35, L / 2 - 0.01, fine)
      continue
    }
    box(m, [mid[0], mid[1], mid[2] - 0.3], L, 0.24, 0.62, turn, PIER)
    const [lo, hi] = [0.33, 1.02]
    box(m, [mid[0], mid[1], mid[2] + lo], L, 0.03, 0.03, turn, WHITE)
    box(m, [mid[0], mid[1], mid[2] + hi], L, 0.03, 0.03, turn, WHITE)
    if (fine) for (let k = 1, n = Math.round(L / 0.19); k < n; k++) tube(m, [at(k / n, lo), at(k / n, hi)], 0.011, 4, WHITE)
    box(out.hit, [mid[0], mid[1], mid[2] - 0.3], L, 0.3, 1.4, turn)
  }
  // more fence out of sight of the solved picture: the wall runs on to the neighbour
  for (const [y, w] of spots) {
    const q = on(...line(y))
    box(out.hit, [q[0], q[1], q[2] - 0.3], w, 0.4, H + 0.3, turn)
  }
}

/** One house: walls with their openings, balconies, roof, and what stands and lies on it. */
function house(out: Part, o: House, fine: boolean, keep: (key: string, make: () => Part) => Part, shut: () => number) {
  const m = out.m,
    [a, b, c, d] = o.ring,
    g = o.z - BASE,
    E = o.eaves - BASE,
    R = o.ridge - BASE,
    wall: Paint = { mat: 'plaster', tint: o.wall, uv: 1.6 },
    late = o.sills[2] < 7.55 ? 0.15 : 0,
    /** A window; the box of its shutter sits higher where the eaves come down on it. */ window = (
      w: number,
      h: number,
      i: number,
      box = true,
      s = shut(),
    ) => {
      const gap = box ? (i === 2 ? late : 0) : null
      return keep(`${w} ${h} ${s} ${gap}`, () => pane(w, h, s, gap, fine))
    }
  /** A wall between u0 and u1, `d` in front of the survey's line, on a plinth up to `foot`. Doors reach down through both. */
  const front = (f: Face, u0: number, u1: number, e: number, foot: number, list: Hole[], d = 0) => {
    const F = g + foot,
      doors = fine ? list.filter(q => q.v < F).sort((p, q) => p.u - q.u) : [],
      at = (u: number, v: number, k = 0) => f.at(u, v, d + k)
    m.face(
      [
        at(u0, g - 1.3, -0.03),
        at(u1, g - 1.3, -0.03),
        at(u1, F, -0.03),
        ...[...doors].reverse().flatMap(q =>
          [
            [q.u + q.w, F],
            [q.u + q.w, q.v],
            [q.u, q.v],
            [q.u, F],
          ].map(([u, v]) => at(u, v, -0.03)),
        ),
        at(u0, F, -0.03),
      ],
      PLINTH,
    )
    const holes = fine ? list.filter(q => q.v >= F).map(q => q.ring ?? quad(f, q.u, q.v, q.u + q.w, q.v + q.h, d)) : []
    m.face(
      [
        at(u0, F),
        ...doors.flatMap(q =>
          [
            [q.u, F],
            [q.u, q.v + q.h],
            [q.u + q.w, q.v + q.h],
            [q.u + q.w, F],
          ].map(([u, v]) => at(u, v)),
        ),
        at(u1, F),
        at(u1, e),
        at(u0, e),
      ],
      wall,
      holes,
    )
    for (const q of list) out.on(f, q.part, q.ring ? q.u + q.w / 2 : q.u, q.ring ? q.v + q.h / 2 : q.v, d + (q.d ?? 0))
    if (fine) out.stain('ledge', f, u0, e - 0.7, u1, e, 0.35, d + 0.004)
  }
  const hole = (f: Face, u: number, v: number, r: number, d = 0): Hole => ({
      u: u - r,
      v: v - r,
      w: 2 * r,
      h: 2 * r,
      ring: circle(f, u, v, r, d),
      part: keep(`round ${r} ${o.pane}`, () => round(r, fine, o.pane ?? '#b9bfc2')),
    }),
    soffit = E - 0.53

  // ---- east: windows, staircase, door
  const fe = side(a, b),
    LE = far(a, b),
    step = o.step ?? LE,
    out4 = (u: number) => (u >= step ? 0.4 : 0),
    way = o.stairs === undefined ? o.door! : o.stairs - 0.215,
    /** Top of the step: a hand's breadth over the highest ground around it, which rises by itself towards some of the houses. */
    sill = Math.max(
      g + 0.12,
      ...[-0.3, DW / 2, DW + 0.3].flatMap(u =>
        [-DD, 0, 0.95].map(d => {
          const q = fe.at(way + u, 0, out4(way) + d)
          return groundAt(q[0] + O[0], q[1] + O[1]) - BASE + 0.13
        }),
      ),
    ),
    east: Hole[] = [{ u: way, v: sill, w: DW, h: DH, part: keep('door', () => door(fine)) }]
  for (const [i, v] of o.sills.entries()) {
    for (const u of o.small) if (i || u > way + DW || u + 0.9 < way) east.push({ u, v: g + v, w: 0.9, h: 1.25, part: window(0.9, 1.25, i) })
    for (const u of o.wide) east.push({ u, v: g + v - 0.1, w: 1.85, h: 1.35, part: window(1.85, 1.35, i) })
  }
  if (o.stairs !== undefined) {
    for (const v of o.flights!)
      east.push({ u: o.stairs, v: g + v, w: 0.72, h: 1.6, part: keep('stairs', () => pane(0.72, 1.6, 0, null, fine, 0.35, 0.33)) })
    if (o.shelf) east.push(hole(fe, o.stairs + 0.36, E - 1, 0.3))
    else east.push({ u: o.stairs + 0.12, v: E - 0.97, w: 0.48, h: 0.42, part: keep('attic', () => pane(0.48, 0.42, 0, null, fine)) })
  }
  front(
    fe,
    0,
    step,
    soffit + 0.01,
    0.5,
    east.filter(q => q.u < step),
  )
  if (o.step) {
    front(
      fe,
      step,
      LE,
      soffit + 0.01,
      0.5,
      east.filter(q => q.u >= step),
      0.4,
    )
    m.face([fe.at(step, g - 1.3, 0), fe.at(step, g - 1.3, 0.4), fe.at(step, soffit, 0.4), fe.at(step, soffit, 0)], wall)
    m.face([fe.at(LE, g - 1.3, 0.4), fe.at(LE, g - 1.3, 0), fe.at(LE, soffit, 0), fe.at(LE, soffit, 0.4)], wall)
  }
  // ---- west: windows and balconies
  const fw = side(c, d),
    LW = far(c, d),
    west: Hole[] = []
  for (const [i, s] of o.sills.entries()) {
    const v = g + s
    for (const [u, w] of o.west) west.push({ u, v: v - 0.05, w, h: w > 1 ? 1.35 : 1.1, part: window(w, w > 1 ? 1.35 : 1.1, i, false) })
    for (const [p, q] of o.balconies) {
      const w = +(q - p).toFixed(2)
      if (o.shelf)
        out.on(
          fw,
          keep(`shelf ${w} ${i === 2}`, () => shelf(w, i === 2, fine)),
          p,
          v - 0.85,
        )
      else west.push({ u: p, v: v - 0.85, w, h: Math.min(2.5, soffit - v + 0.84), part: keep(`niche ${w}`, () => niche(w, fine)) })
      // the lowest one stands in the way of whoever walks along the house
      if (!i) fw.block(out.hit, p, g - 0.6, q, v + 0.1, 0, o.shelf ? REACH : 0.55)
    }
  }
  front(fw, 0, LW, soffit + 0.01, o.shelf ? 0.75 : 1, west)
  // ---- gables, but not where the next house goes on
  for (const [f, L, south] of [
    [side(d, a), far(d, a), true],
    [side(b, c), far(b, c), false],
  ] as [Face, number, boolean][]) {
    if (!o.ends.includes(south ? 's' : 'n')) continue
    const list: Hole[] = [hole(f, L / 2, R - 2, 0.3)]
    if (south)
      for (const [i, v] of o.sills.entries())
        for (const [u, w] of o.gable ?? []) list.push({ u, v: g + v, w, h: 1.25, part: window(w, 1.25, i, true, 0) })
    m.face(quad(f, 0, g - 1.3, L, g + 0.5, -0.03), PLINTH)
    m.face(
      [f.at(0, g + 0.5), f.at(L, g + 0.5), f.at(L, E - 0.04), f.at(L / 2, R - 0.04), f.at(0, E - 0.04)],
      wall,
      fine ? list.map(q => q.ring ?? quad(f, q.u, q.v, q.u + q.w, q.v + q.h)) : [],
    )
    for (const q of list) out.on(f, q.part, q.ring ? q.u + q.w / 2 : q.u, q.ring ? q.v + q.h / 2 : q.v)
  }

  // a core that nobody sees, behind the loggias, and a sheet behind the northern gable: the sun would shine through the thin walls on the foot of the shaded side
  if (fine) {
    prism(m, inset(o.ring, 1.12), g - 1.3, soffit - 0.2, DARK, false)
    if (o.ends.includes('n')) m.face(quad(side(b, c), 0.3, g - 1.3, far(b, c) - 0.3, E - 0.3, -0.3), DARK)
  }

  // ---- roof: two planes that reach out over boxed eaves
  const mid = (p: V2, q: V2): V2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
    [s, n] = [mid(d, a), mid(b, c)],
    len = far(s, n),
    half = far(s, a),
    k = (R - E) / half,
    along: V2 = [(n[0] - s[0]) / len, (n[1] - s[1]) / len],
    [v0, v1] = [o.ends.includes('s') ? VERGE : 0, o.ends.includes('n') ? VERGE : 0],
    /** A point `l` metres along the ridge from the southern gable, `t` metres east of it, `up` over the tiles. */ p3 = (
      l: number,
      t: number,
      up = 0,
    ): V3 => [s[0] + along[0] * l + along[1] * t, s[1] + along[1] * l - along[0] * t, R + 0.11 - k * Math.abs(t) + up],
    on = (l: number, t: number, z: number): V3 => {
      const q = p3(l, t)
      return [q[0], q[1], z]
    },
    back = (q: V2): V2 => {
      const [x, y] = [q[0] - O[0] - s[0], q[1] - O[1] - s[1]]
      return [x * along[0] + y * along[1], x * along[1] - y * along[0]]
    },
    [l0, l1, T] = [-v0, len + v1, half + OVER],
    rim = E + 0.11 - k * OVER,
    low = soffit - 0.06
  for (const e of [1, -1]) {
    const flip = (q: V3[]) => (e > 0 ? q : q.reverse())
    m.face(flip([p3(l0, e * T), p3(l1, e * T), p3(l1, 0), p3(l0, 0)]), TILE)
    m.face(flip([p3(l1, e * T, -THICK), p3(l0, e * T, -THICK), p3(l0, 0, -THICK), p3(l1, 0, -THICK)]), BOARD)
    // the board along the eaves, and the boards under them
    m.face(flip([on(l0, e * T, low), on(l1, e * T, low), on(l1, e * T, rim), on(l0, e * T, rim)]), BOARD)
    m.face(flip([on(l0, e * half, soffit), on(l1, e * half, soffit), on(l1, e * T, soffit), on(l0, e * T, soffit)]), BOARD)
    for (const [l, free, q] of [
      [l0, v0, -1],
      [l1, v1, 1],
    ] as [number, number, number][]) {
      if (!free) continue
      const turn = (r: V3[]) => (e * q < 0 ? r : r.reverse())
      m.face(turn([p3(l, 0, -THICK), p3(l, e * T, -THICK), p3(l, e * T), p3(l, 0)]), EDGE)
      m.face(turn([on(l, e * half, low), on(l, e * T, low), on(l, e * T, rim - 0.01), on(l, e * half, E - 0.03)]), BOARD)
    }
  }
  if (fine) {
    tube(m, [p3(l0, 0, 0.03), p3(l1, 0, 0.03)], 0.1, 6, TILE)
    for (const e of [1, -1]) {
      const t = e * (T + 0.08)
      tube(m, [on(l0, t, E - 0.46), on(l1, t, E - 0.46)], 0.075, 7, GUTTER, true)
      // little hooks that hold the snow
      for (let i = 0, c = Math.floor((len - 0.6) / 1.25); i <= c; i++)
        box(m, p3((len - c * 1.25) / 2 + i * 1.25, e * (half - 0.3), -0.03), 0.05, 0.1, 0.11, Math.atan2(along[1], along[0]), EDGE)
    }
    // the pipe bends back under the eaves and runs down the wall
    const drop = (f: Face, u: number, paint: Paint, d = 0) =>
      tube(
        m,
        [f.at(u, E - 0.5, OVER + 0.08), f.at(u, E - 0.68, OVER + 0.04), f.at(u, E - 1.12, d + 0.08), f.at(u, g - 0.2, d + 0.08)],
        0.048,
        7,
        paint,
      )
    drop(fe, o.pipe[0], { mat: 'metal', tint: o.pipe[1] }, out4(o.pipe[0]))
    drop(fw, 0.35, { mat: 'metal', tint: '#8a857a' })
    // dark vents between the bathrooms, over the lintels
    for (let i = 0; i + 1 < o.small.length; i++) {
      const [p, q] = [o.small[i] + 0.9, o.small[i + 1]]
      if (q - p < 1.6) for (const v of o.sills) m.face(circle(fe, (p + q) / 2, g + v + 1.37, 0.05, out4(p) + 0.012), DARK)
    }
  }
  for (const [share, w] of o.stacks) {
    const l = share * len,
      D = 0.62,
      turn = Math.atan2(along[1], along[0]) - Math.PI / 2,
      foot = on(l, 0, R - 0.6)
    box(m, foot, w, D, 1.32, turn, STACK)
    if (!fine) continue
    box(m, [foot[0], foot[1], R + 0.72], w - 0.24, D - 0.24, 0.06, turn, DARK)
    // lead round its foot, a broad apron to the south
    for (const e of [1, -1]) {
      const lie = (q: [number, number][]) =>
          m.face(
            (e > 0 ? q : [...q].reverse()).map(([x, t]) => p3(x, e * t, 0.025)),
            LEAD,
          ),
        W = w / 2
      lie(
        [
          [l - D / 2 - 0.34, 0],
          [l - D / 2 - 0.34, W + 0.14],
          [l - D / 2, W + 0.14],
          [l - D / 2, 0],
        ].reverse() as [number, number][],
      )
      lie(
        [
          [l + D / 2, 0],
          [l + D / 2, W + 0.14],
          [l + D / 2 + 0.12, W + 0.14],
          [l + D / 2 + 0.12, 0],
        ].reverse() as [number, number][],
      )
      lie(
        [
          [l - D / 2, W],
          [l - D / 2, W + 0.14],
          [l + D / 2, W + 0.14],
          [l + D / 2, W],
        ].reverse() as [number, number][],
      )
    }
  }
  if (!fine) return
  if (o.flue) tube(m, [on(o.flue * len, 0.1, R - 0.3), on(o.flue * len, 0.1, R + 1.6)], 0.09, 9, { mat: 'metal', tint: '#a9adae' }, true)
  for (const q of o.lights) {
    const [l, t] = back(q),
      e = Math.sign(t),
      h = Math.hypot(1, k),
      f = new Face(p3(l, t), [(e * along[1] * k) / h, (-e * along[0] * k) / h, 1 / h])
    f.block(m, -0.36, -0.42, 0.36, 0.42, 0, 0.07, LEAD)
    out.panes.add(f, -0.28, -0.34, 0.28, 0.34, 0.075, { ...PANE, frame: '#8b9091', fw: 0.03, room: 'dark' }, 0.3)
  }
  for (const q of o.vents) {
    const [l, t] = back(q)
    tube(m, [p3(l, t, -0.1), p3(l, t, 0.45)], 0.055, 7, GUTTER, true)
  }
}

export default landmark({
  title: 'Wohnzeilen an Hittorfstraße und Rottendorffweg',
  sources: [
    'https://www.mapillary.com/app/?pKey=1195043016032686',
    'https://www.mapillary.com/app/?pKey=905301775380242',
    'https://www.mapillary.com/app/?pKey=3601923439945089',
    'https://www.mapillary.com/app/?pKey=1632327557954817',
    'https://www.mapillary.com/app/?pKey=1269789871756163',
    'https://www.mapillary.com/app/?pKey=1255451519856437',
    'https://www.mapillary.com/app/?pKey=1655855655410992',
    'https://www.mapillary.com/app/?pKey=1824395481597235',
    'https://www.mapillary.com/app/?pKey=1694279020766125',
    'https://www.mapillary.com/app/?pKey=471572404965074',
    'https://www.mapillary.com/app/?pKey=470881190848847',
    'https://www.mapillary.com/app/?pKey=1132833654270728',
    'https://www.mapillary.com/app/?pKey=5767036136650925',
    'https://www.mapillary.com/app/?pKey=803582370711934',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'Geobasis NRW: LoD2, DOM1, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: BASE,
  build({ fine }) {
    const out = new Part(),
      r = random('rows'),
      kept = new Map<string, Part>(),
      keep = (key: string, make: () => Part) => kept.get(key) ?? (kept.set(key, make()), kept.get(key)!),
      shut = () =>
        fine
          ? r.weighted([
              [0, 9],
              [0.35, 2],
              [0.7, 1],
              [1, 1.5],
            ] as const)
          : 0
    // insulated and painted not long ago
    out.m.wear = 0.3
    for (const o of HOUSES) {
      house(out, o, fine, keep, shut)
      // what one bumps into; the recess of the door stays open
      const [a, b] = o.ring,
        u = o.stairs === undefined ? o.door! : o.stairs - 0.215,
        f = side(a, b),
        L = far(a, b),
        e = (x: number, d: number): V2 => {
          const q = f.at(x, 0, d)
          return [q[0], q[1]]
        },
        d = o.step ? 0.4 : 0
      prism(
        out.hit,
        [
          a,
          ...(o.step ? [e(o.step, 0), e(o.step, d)] : []),
          e(u, d),
          e(u, d - DD),
          e(u + DW, d - DD),
          e(u + DW, d),
          ...(o.step ? [e(L, d)] : []),
          b,
          o.ring[2],
          o.ring[3],
        ],
        o.z - BASE - 1.3,
        o.eaves - BASE,
      )
    }
    out.put(corner(fine), [CORNER.at[0] - O[0], CORNER.at[1] - O[1], CORNER.z - BASE], CORNER.turn)
    neighbour(out, at, on, BASE, fine)
    row(out, at, BASE, fine)
    gardens(out, on, fine)
    gable(out, at, BASE, fine)
    lights(out, at, BASE, fine)
    bend(out, on, BASE, fine)
    fence(out, fine)
    garages(out, at, on, BASE, fine)
    // before their store room a clipped yew, 3 m high with a round head, and a lower one west of it (street picture of Rottendorffweg, aerial picture)
    for (const [x, y, R, h] of [
      [54.35, 32, 1.14, 3],
      [52.85, 31.95, 0.86, 1.85],
    ] as const) {
      // prettier-ignore
      out.put(dome(`yew ${h}`, R, h, fine), on(x, y, 0.03))
      box(out.hit, on(x, y), R * 1.5, R * 1.5, h * 0.8, 0.4, { mat: 'grass' })
    }
    if (fine) {
      out.put(cycleStreet(), on(101, 39.2), facing(188))
      out.put(priority(), on(88.39, 31.1), facing(8))
      // the post of the kit with the names stands 2.3 m east of the real one
      out.put(giveWay(), on(86.203, 17.377), facing(276))
      out.put(whoWasIt(), on(86.203, 17.377), facing(185.5))
      out.put(notice(), on(103.1, 38.9), facing(222))
      out.put(info(), on(98.98, 6.6), facing(272))
      out.put(paleCabinet(), on(98.17, 7.53), facing(236.5))
      out.put(noStopping(), on(54.05, 29.3), facing(105))
      overBlue(out, at, BASE, 'south')
      out.put(
        names(
          [
            ['Rottendorffweg', 186, 2.86],
            ['Rottendorffweg', 276, 2.6],
          ],
          3.06,
        ),
        on(35.95, 20.45),
      )
      out.put(cycleStreetNorth(), on(86.2, 13.25), facing(8))
      // the lamps, with what hangs on them
      const lamp = lantern(true)
      for (const [x, y] of [[90.72, 68.8], [89, 33.4], [84.86, 2.78], [71.95, 19.9], [44.85, 21.4], [29.9, 31.55]]) out.put(lamp, on(x, y)) // prettier-ignore
      out.put(cycleStreetLamp(), on(90.72, 68.8), facing(3))
      out.put(cycleStreetSouth(), on(84.86, 2.78), facing(6))
      out.put(deadEnd(), on(29.9, 31.55), facing(100))
      out.put(shortPost(), on(87.88, 29.47))
      out.put(cabinet(), on(82.6, 18.15), facing(8))
      // the footpath of Rottendorffweg slab by slab, and what grows in its joints near the kerb
      const place = (x: number, y: number, z: number): V3 => [x - O[0], y - O[1], z - BASE]
      out.put(gully(), place(89.305, 30.59, 62.219), facing(100.7))
      out.put(gully(0.042), place(83.395, 20.1, 62.214), facing(7.05))
      slabs(out.m, out.hit, place, 'corner')
      turning(out.m, place)
      for (const [x, y, z, turn, square, su, sv] of CAPS) capAt(out.m, place(x, y, z), turn, !!square, [su, sv])
      const tufts = ['a', 'b', 'c', 'd'].map(k => sprouts(`corner ${k}`))
      const JOINTS: [number, number, number?][] = [[85.43, 18.83], [85.47, 18.76], [84.51, 19.47, -0.2], [84.7, 19.63, 1.37], [84.01, 19.26, 1.38], [83.01, 19.92, -0.18], [82.02, 19.99, 1.39], [81.73, 20.09, 1.39], [80.39, 20.24, -0.18], [86.66, 16.03], [86.72, 15.9], [86.78, 17.62], [83.72, 19.79, -0.18], [83.82, 19.86, 1.38], [83.78, 19.62, 1.38], [83.76, 19.52, 1.38], [83.01, 19.61, -0.18], [81.3, 19.92, -0.18], [81.13, 20.14, 1.4], [80.98, 20.13, -0.18], [80.76, 19.75, 1.4], [80.47, 19.86, 1.4], [82.54, 20, -0.18]] // prettier-ignore
      for (const [i, [x, y, way]] of JOINTS.entries()) out.put(tufts[i % 4], on(x, y, 0.08), way ?? i * 1.7)
    }
    return fine ? out : afar(out)
  },
})
