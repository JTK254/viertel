// Ready-made looks for ordinary buildings. A recipe picks one by name and overrides whatever differs in reality.
// Every style is a small function, so two neighbours in the same style still come out as two different houses.
import { shade } from './materials.ts'
import type { Random } from './shapes.ts'
import type { Arcade, DeepLook, Look, SurveyBuilding, WindowLook } from './types.ts'

/** What an arcade is when a recipe says no more than that there is one. */
const ARCADE: Arcade = { depth: 3.6, arch: 'round', pier: 0.8 }

const WIN: WindowLook = {
  w: 1.2,
  h: 1.4,
  sill: 0.9,
  sashes: 2,
  transom: 0,
  bars: [1, 1],
  frame: '#eceae4',
  fw: 0.075,
  deep: 0.14,
  arch: 0,
  room: 'home',
}
export const BASE: Look = {
  wall: { mat: 'plaster', tint: '#e4dccb' },
  base: { mat: 'concrete', tint: '#8f8b84' },
  baseH: 0.45,
  trim: { mat: 'stone', tint: '#c9bea6' },
  ground: 3,
  storey: 2.85,
  lift: 0.25,
  bay: 2.9,
  edge: 0.75,
  win: WIN,
  surround: 'sill',
  quoins: false,
  course: 'none',
  cornice: 'none',
  pilasters: 0,
  roof: 'roof-tile',
  eave: 0.38,
  verge: 0.14,
  gutter: '#7d8388',
  chimneys: 1,
  dormers: 'none',
  skylights: 0.15,
  parapet: 0.35,
  balconies: 0,
  shutters: null,
  bands: false,
  door: 'panel',
  doorPaint: { mat: 'wood', tint: '#4b3a2c' },
}
const CREAM = [
  '#e8dfc9',
  '#efe7d6',
  '#e3d3ae',
  '#ddd8cc',
  '#e9e4da',
  '#d9cdb4',
  '#e6d7bd',
  '#cfd2cc',
  '#ead9c4',
  '#dcc9a0',
  '#c9d0d2',
  '#e2c9b4',
]
const BRICK = ['#78493f', '#82503f', '#6e4238', '#8a5a48', '#74463c', '#8f6450', '#694239']
const TILES = ['#8c4d3a', '#824a3a', '#965a44', '#774538', '#8a5443'],
  DARK = ['#4a4744', '#54504c', '#5b4a43', '#45474c']
const DOORS = ['#3d2f25', '#5a3c28', '#2f4a3c', '#30424f', '#6a2b2a', '#4b4f52', '#7b5638']
const roof = (r: Random, dark = 0.4): Look['roof'] => ({ mat: 'roof-tile', tint: r.pick(r.chance(dark) ? DARK : TILES) })

export const STYLES: Record<string, (r: Random, b: SurveyBuilding) => DeepLook> = {
  /** Around 1900: tall plastered fronts, framed windows, a cornice. */
  'altbau-plaster': r => ({
    wall: { mat: 'plaster', tint: r.pick(CREAM) },
    base: { mat: 'ashlar', tint: '#a59a87' },
    baseH: 0.7,
    ground: 3.9,
    storey: 3.55,
    lift: 0.7,
    bay: r.range(2.2, 2.7),
    edge: 0.8,
    win: { w: r.range(1.05, 1.2), h: 2.05, sill: 0.75, transom: 0.7, deep: 0.18, fw: 0.08 },
    surround: r.pick(['frame', 'keystone', 'frame']),
    course: r.pick(['ground', 'all']),
    cornice: 'rich',
    quoins: r.chance(0.3),
    roof: roof(r, 0.5),
    dormers: r.pick(['gable', 'shed', 'gable']),
    chimneys: 2,
    doorPaint: { mat: 'wood', tint: r.pick(DOORS) },
  }),
  /** Around 1900 in brick with sandstone dressings, arched ground-floor windows. */
  'altbau-brick': r => ({
    wall: { mat: 'brick', tint: r.pick(BRICK) },
    base: { mat: 'ashlar', tint: '#a2967f' },
    baseH: 0.7,
    ground: 3.9,
    storey: 3.5,
    lift: 0.7,
    bay: r.range(2.2, 2.6),
    edge: 0.85,
    win: { w: 1.1, h: 2, sill: 0.75, transom: 0.7, deep: 0.18, arch: r.pick([0, 0.16]) },
    surround: r.pick(['keystone', 'arch', 'frame']),
    course: 'ground',
    cornice: 'rich',
    roof: roof(r, 0.5),
    dormers: 'gable',
    chimneys: 2,
    doorPaint: { mat: 'wood', tint: r.pick(DOORS) },
  }),
  /** Old-town house after 1945: brick or plaster, sandstone frames, steep roof. The usual Münster rebuild. */
  'town-brick': r => ({
    wall: { mat: r.pick(['brick', 'brick-fine']), tint: r.pick(BRICK) },
    base: { mat: 'stone', tint: '#a99d86' },
    baseH: 0.55,
    ground: 3.4,
    storey: 2.95,
    lift: 0.25,
    bay: r.range(2.1, 2.8),
    edge: 0.7,
    win: { w: r.range(1.05, 1.3), h: 1.55, sill: 0.8, bars: r.chance(0.35) ? [1, 2] : [1, 1] },
    surround: r.pick(['sill', 'frame', 'lintel']),
    roof: roof(r),
    dormers: r.pick(['shed', 'gable', 'none']),
    doorPaint: { mat: 'wood', tint: r.pick(DOORS) },
  }),
  /** The same house with a plastered front. */
  'town-plaster': r => ({
    wall: { mat: 'plaster', tint: r.pick(CREAM) },
    base: { mat: 'stone', tint: '#a0988a' },
    baseH: 0.5,
    ground: 3.3,
    storey: 2.95,
    lift: 0.2,
    bay: r.range(2.1, 2.9),
    edge: 0.7,
    win: {
      w: r.range(1.05, 1.35),
      h: 1.5,
      sill: 0.82,
      bars: r.chance(0.25) ? [1, 2] : [1, 1],
      frame: r.pick(['#eceae4', '#eceae4', '#e6e6e6', '#5b4a3a']),
    },
    surround: r.pick(['sill', 'sill', 'frame']),
    roof: roof(r),
    dormers: r.pick(['shed', 'none', 'gable']),
    doorPaint: { mat: 'wood', tint: r.pick(DOORS) },
  }),
  /** Stepped-gable merchant house with sandstone front. */
  'gable-sandstone': r => ({
    wall: { mat: 'ashlar', tint: r.pick(['#cbbd9d', '#d2c5a8', '#c2b493']) },
    base: { mat: 'stone', tint: '#a99d86' },
    baseH: 0.5,
    ground: 4,
    storey: 3.1,
    lift: 0.1,
    bay: r.range(1.7, 2.1),
    edge: 0.6,
    win: { w: 1.05, h: 1.75, sill: 0.75, bars: [1, 3], deep: 0.16 },
    surround: 'frame',
    course: 'all',
    roof: roof(r, 0.2),
    doorPaint: { mat: 'wood', tint: r.pick(DOORS) },
  }),
  // Give it to the parts behind the front as well: only the one on the street gets arcade and gable.
  /** Merchant's house on an arcade, with a stepped, curved or triangular gable to the street. Mostly sandstone. */
  'gable-arcade': (r, b) => {
    // house numbers run along the row in steps of one or two, so neighbours never get the same gable or the same colour
    const nr = parseInt(b.t?.['addr:housenumber'] ?? '') || Math.floor(r() * 60),
      turn = <T>(l: readonly T[]) => l[nr % l.length],
      known = b.t?.['building:material'],
      pale = parseInt(b.t?.['building:colour']?.slice(3, 5) ?? '', 16) > 150,
      drawn = turn(['stone', 'plaster', 'stone', 'stone', 'brick', 'stone', 'plaster', 'stone', 'stone', 'plaster', 'stone'] as const),
      stuff =
        known === 'brick' || known === 'plaster' ? known : /stone$/.test(known ?? '') || (pale && drawn === 'brick') ? 'stone' : drawn,
      sand = turn(['#aea189', '#958b77', '#bdb199', '#a3977e', '#8a816f', '#b5a78a', '#9f9683']),
      tall = r.chance(0.6)
    return {
      wall:
        stuff === 'stone'
          ? { mat: 'dressed', tint: sand }
          : stuff === 'plaster'
            ? { mat: 'plaster', tint: turn(['#e4dfd2', '#d8d2c4', '#ebe3d0', '#d3d2cb', '#e2d5bd']) }
            : { mat: 'brick', tint: turn(['#815a4b', '#765144', '#8b6352']) },
      trim: { mat: 'stone', tint: stuff === 'stone' ? shade(sand, r.range(0.9, 1.06)) : r.pick(['#c2b190', '#b5a585', '#cbbc9d']) },
      base: null,
      baseH: 0,
      ground: 4.3,
      storey: r.range(3, 3.35),
      lift: 0.08,
      bay: tall ? r.range(1.42, 1.7) : r.range(1.75, 2.2), // rows of windows with hardly more than a pier of stone between them
      edge: r.range(0.6, 0.85),
      win: {
        w: tall ? r.range(0.98, 1.12) : r.range(1.2, 1.4),
        h: r.range(1.85, 2.15),
        sill: 0.68,
        sashes: 2,
        transom: r.pick([0, 0.7]),
        bars: r.pick([
          [1, 3],
          [2, 4],
          [2, 3],
        ]),
        fw: 0.055,
        deep: 0.17,
        room: r.pick(['home', 'office', 'office']),
      },
      surround: r.pick(['frame', 'frame', 'lintel', 'keystone']),
      course: r.pick(['all', 'all', 'ground']),
      roof: { mat: 'roof-tile', tint: r.pick(['#9a4a35', '#8c4633', '#a3543c', '#874b3c']) },
      gutter: r.pick(['#4d4a46', '#5c5a57', '#6f8f82']),
      chimneys: r.pick([0, 1]),
      skylights: 0.05,
      door: 'glass',
      doorPaint: { mat: 'wood', tint: r.pick(DOORS) },
      arcade: {
        depth: 3.5,
        arch: r.weighted([
          ['round', 9],
          ['pointed', 1],
        ]),
        pier: r.range(0.68, 0.92),
        column: r.chance(0.35),
        vault: r.chance(0.2),
      },
      gable: turn(['stepped', 'triangular', 'curved'] as const),
    }
  },
  /** Detached and terraced homes. */
  'house-brick': r => ({
    wall: { mat: r.pick(['brick', 'brick-fine']), tint: r.pick(BRICK) },
    baseH: 0.35,
    ground: 2.75,
    storey: 2.7,
    bay: 3,
    win: { w: r.range(1.2, 1.7), h: 1.3, sill: 0.9 },
    roof: roof(r, 0.5),
    dormers: r.pick(['none', 'none', 'shed']),
    skylights: 0.3,
    doorPaint: { mat: 'paint', tint: r.pick(DOORS) },
  }),
  /** Detached and terraced homes, plastered. */
  'house-plaster': r => ({
    wall: { mat: 'plaster', tint: r.pick(CREAM) },
    baseH: 0.35,
    ground: 2.75,
    storey: 2.7,
    bay: 3,
    win: { w: r.range(1.2, 1.7), h: 1.3, sill: 0.9 },
    roof: roof(r, 0.45),
    skylights: 0.3,
    doorPaint: { mat: 'paint', tint: r.pick(DOORS) },
  }),
  /** Apartment slabs of the 1960s to 80s. */
  'block-60s': r => ({
    wall: r.chance(0.5)
      ? { mat: 'plaster', tint: r.pick(['#dcd8cf', '#e6e1d4', '#cfd3d2', '#d8cdb6']) }
      : { mat: 'brick-fine', tint: r.pick(BRICK) },
    baseH: 0.5,
    ground: 2.8,
    storey: 2.75,
    bay: 3.3,
    edge: 0.9,
    win: { w: 1.9, h: 1.35, sill: 0.9, sashes: 2 },
    balconies: 0.35,
    cornice: 'none',
    chimneys: 1,
    roof: roof(r, 0.6),
    door: 'glass',
    bands: r.chance(0.3),
    doorPaint: { mat: 'metal', tint: '#5d6266' },
  }),
  /** Institutes and offices of the 1950s and 60s: brick, even rows of large windows. */
  'uni-60s': r => ({
    wall: { mat: 'brick-fine', tint: r.pick(['#845343', '#7a4b3e', '#8f5f4a', '#997058']) },
    trim: { mat: 'concrete', tint: '#b9b4a8' },
    baseH: 0.5,
    ground: 3.5,
    storey: 3.35,
    lift: 0.3,
    bay: r.range(2.4, 3),
    edge: 0.7,
    win: {
      w: r.range(1.7, 2.1),
      h: 1.85,
      sill: 0.85,
      sashes: 2,
      transom: r.pick([0, 0.72]),
      frame: r.pick(['#e8e8e4', '#d9dcdc', '#6b7074']),
      room: 'office',
    },
    surround: r.pick(['sill', 'frame']),
    course: 'none',
    roof: { mat: 'roof-tile', tint: r.pick(DARK) },
    dormers: 'none',
    chimneys: 0,
    door: 'glass',
    doorPaint: { mat: 'metal', tint: '#565c60' },
    skylights: 0,
  }),
  /** Recent university and office buildings: brick piers, storey-high dark windows. */
  'uni-modern': r => ({
    wall: r.chance(0.6)
      ? { mat: 'brick-fine', tint: r.pick(['#8c5443', '#a58a74', '#b09c86', '#74483b']) }
      : { mat: 'concrete', tint: '#c4c0b7' },
    trim: { mat: 'metal', tint: '#55595d' },
    base: null,
    baseH: 0,
    ground: 4,
    storey: 3.6,
    lift: 0.08,
    bay: r.range(2, 2.7),
    edge: 0.6,
    win: { w: 1.45, h: 2.6, sill: 0.25, sashes: r.pick([1, 2]), frame: '#3b3f43', fw: 0.06, deep: 0.24, room: 'office' },
    surround: 'none',
    course: 'none',
    chimneys: 0,
    roof: { mat: 'roof-flat', tint: '#8a8780' },
    door: 'glass',
    doorPaint: { mat: 'metal', tint: '#3b3f43' },
    skylights: 0,
  }),
  /** Glass fronts. */
  'curtain-wall': r => ({
    wall: { mat: 'metal', tint: r.pick(['#8b9296', '#6a7075', '#9ea3a4']) },
    trim: { mat: 'metal', tint: '#6a7075' },
    base: null,
    baseH: 0,
    ground: 4,
    storey: 3.6,
    lift: 0.05,
    bay: 1.62,
    edge: 0.2,
    win: { w: 1.5, h: 3, sill: 0.3, sashes: 1, frame: '#50565a', fw: 0.05, deep: 0.06, room: 'office' },
    surround: 'none',
    chimneys: 0,
    roof: { mat: 'roof-flat', tint: '#8a8780' },
    door: 'glass',
    doorPaint: { mat: 'metal', tint: '#3b3f43' },
    skylights: 0,
  }),
  /** Supermarkets, workshops, sports halls. */
  hall: r => ({
    wall: r.chance(0.5) ? { mat: 'metal', tint: r.pick(['#a9adad', '#8e979c', '#b8b2a4']) } : { mat: 'brick-fine', tint: r.pick(BRICK) },
    ground: 4.5,
    storey: 4,
    lift: 0.05,
    bay: 5,
    edge: 1,
    win: { w: 3.2, h: 1, sill: 2.7, sashes: 3, frame: '#6b7074', room: 'hall' },
    surround: 'none',
    chimneys: 0,
    roof: { mat: 'roof-flat', tint: '#8a8780' },
    skylights: 0.1,
    door: 'gate',
    doorPaint: { mat: 'metal', tint: '#7a8084' },
  }),
  /** Garages and carports with doors. */
  garage: r => ({
    wall: r.chance(0.5) ? { mat: 'plaster', tint: r.pick(CREAM) } : { mat: 'brick', tint: r.pick(BRICK) },
    baseH: 0.2,
    ground: 2.6,
    storey: 2.6,
    lift: 0.02,
    bay: 99,
    win: { room: 'dark', w: 0.6, h: 0.5, sill: 1.5, sashes: 1 },
    eave: 0.2,
    chimneys: 0,
    skylights: 0,
    door: 'garage',
    doorPaint: { mat: 'paint', tint: r.pick(['#d8d6d0', '#8b8f90', '#6d5a48', '#51615a']) },
    roof: r.chance(0.5) ? { mat: 'roof-flat', tint: '#78746d' } : roof(r),
  }),
  /** Wooden sheds and huts. */
  shed: r => ({
    wall: { mat: 'wood', tint: r.pick(['#6d5138', '#5d5a4e', '#7b5638']) },
    base: null,
    baseH: 0,
    ground: 2.4,
    storey: 2.4,
    lift: 0.04,
    bay: 3,
    win: { w: 0.7, h: 0.6, sill: 1.1, sashes: 1, room: 'dark' },
    surround: 'none',
    eave: 0.18,
    chimneys: 0,
    skylights: 0,
    roof: { mat: 'roof-shingle', tint: '#5b5a55' },
    gutter: null,
    doorPaint: { mat: 'wood', tint: '#5a4632' },
  }),
  /** Glasshouse on a low brick base. */
  greenhouse: () => ({
    glazed: '#e9ebe8',
    wall: { mat: 'brick', tint: '#8a5444' },
    baseH: 0.5,
    eave: 0.05,
    verge: 0.03,
    chimneys: 0,
    skylights: 0,
    gutter: null,
    door: 'none',
    surround: 'none',
  }),
  /** Plain stone church with tall arched windows. Great churches deserve a landmark. */
  church: () => ({
    wall: { mat: 'rustic', tint: '#b9ab8e' },
    base: { mat: 'ashlar', tint: '#a4977d' },
    baseH: 1.1,
    ground: 11,
    storey: 11,
    lift: 0.3,
    bay: 5.2,
    edge: 1.4,
    win: { w: 1.7, h: 6.5, sill: 3, sashes: 2, bars: [2, 8], arch: 0.85, deep: 0.45, frame: '#8d8674', fw: 0.07, room: 'dark' },
    surround: 'arch',
    cornice: 'simple',
    roof: { mat: 'roof-slate', tint: '#565a60' },
    chimneys: 0,
    skylights: 0,
    door: 'grand',
    doorPaint: { mat: 'wood', tint: '#4a3526' },
  }),
  /** Outbuildings of the Schloss era: brick, sandstone frames, hipped slate or tile roof, white bars. */
  baroque: r => ({
    wall: { mat: 'brick', tint: '#80503f' },
    base: { mat: 'ashlar', tint: '#b7a888' },
    baseH: 0.8,
    trim: { mat: 'stone', tint: '#cdbf9f' },
    ground: 4,
    storey: 3.5,
    lift: 0.5,
    bay: 2.8,
    edge: 1.1,
    win: { w: 1.25, h: 2.2, sill: 0.8, sashes: 2, transom: 0.66, bars: [2, 4], fw: 0.06, deep: 0.15 },
    surround: 'keystone',
    quoins: true,
    course: 'ground',
    cornice: 'rich',
    roof: { mat: 'roof-tile', tint: r.pick(['#8d4330', '#4f5257']) },
    dormers: 'shed',
    chimneys: 2,
    door: 'grand',
    doorPaint: { mat: 'wood', tint: '#e2dccd' },
    skylights: 0,
  }),
}

/** What a building gets when no recipe says otherwise. Works from size, roof, OpenStreetMap tags and the use written in the official register
 *  (ALKIS Gebäudefunktion, the same numbers all over Germany: 1000 to 1299 homes, 2460 parking, 2740 glasshouses, 3020 schools and universities, 3041 churches …). */
export function autoStyle(b: SurveyBuilding, r: Random, m: { area: number; attached: boolean; dense: boolean }): string {
  const t = b.t ?? {},
    k = t.building ?? '',
    h = b.h / 100,
    flat = b.rt === 1000,
    use = b.use ?? 0,
    home = use >= 1000 && use < 1300
  if (k === 'greenhouse' || use === 2740 || t.amenity === 'greenhouse' || (t['building:material'] === 'glass' && h < 9)) return 'greenhouse'
  if (/church|chapel|cathedral/.test(k) || t.amenity === 'place_of_worship' || use === 3041 || use === 3043) return 'church'
  if (/garage|carport/.test(k) || ((use === 2460 || use === 2463) && h < 4.5) || (h < 3.6 && m.area < 45 && !b.shops))
    return m.area < 14 || /shed|hut/.test(k) ? 'shed' : 'garage'
  if (
    /university|college|school|public|hospital|office|government/.test(k) ||
    /university|school|college|library|courthouse/.test(t.amenity ?? '') ||
    ((use === 2020 || (use >= 3010 && use < 3030) || (use >= 3050 && use < 3080)) && (flat || m.area > 500))
  )
    return +(t.start_date ?? 0) > 1985 || (flat && r.chance(0.35))
      ? 'uni-modern'
      : +(t.start_date ?? 1960) < 1930
        ? 'altbau-brick'
        : 'uni-60s'
  if (
    /warehouse|industrial|supermarket|sports|hangar/.test(k) ||
    (((use >= 2110 && use < 2150) || use === 2055 || use === 3211) && m.area > 350 && h < 14) ||
    (flat && m.area > 900 && h < 9)
  )
    return 'hall'
  if (flat && h > 9 && m.area > 260) return home ? 'block-60s' : r.pick(['block-60s', 'uni-modern', 'uni-60s'])
  const mat = t['building:material']
  if (mat === 'sandstone' || mat === 'limestone') return 'gable-sandstone'
  if (h < 9.5 && !m.attached) return mat === 'brick' || r.chance(0.55) ? 'house-brick' : 'house-plaster'
  if (flat && h > 7) return 'block-60s'
  const old = h > 13.5 && !m.dense
  if (mat === 'brick') return old ? 'altbau-brick' : 'town-brick'
  if (mat === 'plaster') return old ? 'altbau-plaster' : 'town-plaster'
  return old
    ? r.weighted([
        ['altbau-plaster', 4],
        ['altbau-brick', 2],
        ['block-60s', 1],
      ])
    : r.weighted([
        ['town-brick', 5],
        ['town-plaster', 5],
        ['altbau-plaster', m.dense ? 1 : 2],
      ])
}
export const mergeLook = (a: Look, b?: DeepLook): Look =>
  b ? ({ ...a, ...b, win: { ...a.win, ...b.win }, ...(b.arcade ? { arcade: { ...ARCADE, ...a.arcade, ...b.arcade } } : {}) } as Look) : a
