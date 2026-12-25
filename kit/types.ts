// The two files that describe a block.
//   survey.json  what the land survey, OpenStreetMap and the city know. Generated, never edited by hand.
//   recipe.json  what a contributor adds on top. See spec/RECIPE.md.
import type { Bed } from './beds.ts'
import type { Paint } from './mesh.ts'

// ---- survey: whole centimetres from the block's south-west corner; z in centimetres above sea level; bearings in compass degrees
export type Surface =
  | 'asphalt'
  | 'concrete'
  | 'paving'
  | 'paving-red'
  | 'sett'
  | 'gravel'
  | 'compacted'
  | 'dirt'
  | 'grass'
  | 'grass-paver'
  | 'wood'
  | 'metal'
  | 'sand'
  | 'tartan'
  | 'water'
  | 'forest'
  | 'scrub'
  | 'soil'
  | 'steps'
export type Role = 'road' | 'lane' | 'walk' | 'path' | 'green' | 'yard' | 'water'
export type SurveyBuilding = {
  id: string
  parent?: string
  name?: string
  cls: number
  use?: number
  rt: number
  h: number
  z: number
  t?: Record<string, string>
  shops?: [string, number, number][]
  foot: number[][]
  walls: number[][]
  roofs: number[][][]
}
export type Survey = {
  v: number
  id: string
  e: number
  n: number
  cover: number
  terrain: { step: number; size: number; lo: number; z: string }
  paint: { s: Surface; r: Role; p: number[][]; lvl?: number }[]
  drops: [number, number, number][]
  marks: { k: 'dash' | 'solid' | 'zebra' | 'furt' | 'stop'; w: number; p: number[] }[]
  buildings: SurveyBuilding[]
  near: { h: number; z: number; foot: number[][] }[]
  trees: [number, number, number, number, string | 0][]
  props: [string, number, number, number, (number | string)?][]
  lines: { k: 'hedge' | 'fence' | 'wall' | 'guard_rail'; h: number; w: number; p: number[] }[]
  cars: [number, number, number, number][]
  bridges: { w: number; k: string; s: string; p: number[] }[]
  roads: { n: string; c: string; p: number[] }[]
  places: [string, number, number, string][]
  /** Works of art in public space, with name or artist. Nothing is built there by itself: see spec/RULES.md. */
  art?: [number, number, string][]
}

// ---- recipe: metres from the block's south-west corner; heights in metres above the ground at that spot
export type Stage = 'raw' | 'draft' | 'finished'
export type Compass = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'
export type WindowLook = {
  /** Clear opening in metres. */ w: number
  h: number
  /** Height of the opening's lower edge above that storey's floor. */ sill: number
  /** Sashes side by side, and a transom that splits off the top part (0–1 of the height, 0 = none). */ sashes: number
  transom: number
  /** Glazing bars inside each sash: [columns, rows]; [1, 1] is plain glass. */ bars: [number, number]
  /** Frame colour and visible frame width in metres. */ frame: string
  fw: number
  /** How deep the window sits in the wall. */ deep: number
  /** Rise of the arch over the opening; 0 is a straight top, w/2 a half circle. */ arch: number
  /** What is behind the glass. */ room: 'home' | 'office' | 'shop' | 'hall' | 'dark'
}
/** The ground floor steps back behind piers and arches, and people walk through. */
export type Arcade = {
  /** From the street front to the shop windows. Where the survey has the front part of the house as a building of its own,
   *  the passage ends with it. */ depth: number
  arch: 'round' | 'pointed' | 'flat'
  /** Width of a pier. */ pier: number
  /** Number of openings; otherwise worked out from the width of the house. */ n?: number
  /** Height of the openings in the middle, above the pavement. */ h?: number
  /** Round columns between the openings instead of square piers. */ column?: boolean
  /** Groin vaults instead of a flat ceiling. */ vault?: boolean
}
export type Look = {
  wall: Paint
  base: Paint | null
  baseH: number
  trim: Paint
  /** Storey heights: ground floor, the ones above, and how far the ground floor lies over the street. */ ground: number
  storey: number
  lift: number
  /** Forces the number of full storeys; otherwise worked out from the height. */ floors?: number
  /** Distance between window axes, and how close a window may come to a corner. */ bay: number
  edge: number
  win: WindowLook
  winGround?: Partial<WindowLook>
  winTop?: Partial<WindowLook>
  surround: 'none' | 'sill' | 'lintel' | 'frame' | 'arch' | 'keystone'
  quoins: boolean
  course: 'none' | 'ground' | 'all'
  cornice: 'none' | 'simple' | 'rich'
  pilasters: number
  roof: Paint
  eave: number
  verge: number
  gutter: string | null
  chimneys: number
  dormers: 'none' | 'shed' | 'gable' | 'flat'
  skylights: number
  parapet: number
  balconies: number
  shutters: string | null
  bands: boolean
  door: 'panel' | 'glass' | 'grand' | 'garage' | 'gate' | 'none'
  doorPaint: Paint
  /** Glasshouse: the walls and roof are glazing on a thin frame of this colour. */ glazed?: string
  /** On the building itself these two mean its street front, on a side all fronts that look that way. */ arcade?: Arcade | null
  gable?: 'none' | 'stepped' | 'curved' | 'triangular'
  /** Height of the gable's top above the street; otherwise just over the ridge. */ gableH?: number
  /** Where along the front its top stands, seen from the street: 0 left edge, 1 right edge; otherwise over the ridge. */ gableAt?: number
  /** Dirt, rain streaks and moss: 0 like new, 1 as usual, 2 run down. Left out, every house gets its own. */ wear?: number
}
export type DeepLook = Partial<Omit<Look, 'win' | 'arcade'>> & { win?: Partial<WindowLook>; arcade?: Partial<Arcade> | null }
export type FacadeRow = Partial<WindowLook> & {
  /** Lower edge above the ground floor. */ z: number
  /** Even spacing … */ n?: number
  from?: number
  to?: number
  /** … or exact window axes in metres from the left corner. */ at?: number[]
}
export type SideLook = DeepLook & { rows?: FacadeRow[]; doors?: { at: number; w?: number; h?: number; kind?: Look['door'] }[] }
export type BuildingEdit = DeepLook & {
  style?: string
  /** By compass side, or by a point on one wall: "44.5,12". */ sides?: Record<string, SideLook>
  shop?: { name: string; side?: Compass }[]
}
export type Sign = {
  text: string
  at: readonly [number, number, number]
  bearing: number
  w: number
  h: number
  kind: 'street' | 'number' | 'shop' | 'board' | 'plate' | /** letters straight on the wall */ 'letters'
  fg?: string
  bg?: string
}
/** A camera in a block: x, y, compass bearing, then if needed pitch, field of view, eye height. */
export type BlockView = [number, number, number, number?, number?, number?]
/** The rows of the table in spec/REALISM.md, worst first. */
export const PROBLEMS = ['light', 'ground', 'outline', 'green', 'near', 'life'] as const
export type Problem = [x: number, y: number, kind: (typeof PROBLEMS)[number], text: string]
/** One finished round of polishing: an accepted pull request that made an Ultra block visibly better. */
export type Pass = {
  /** The day it was done: "2027-01-09". */ date: string
  /** GitHub name of who did it. */ by: string
  /** The model that did the work, or "by hand". */ agent: string
  /** Number of the pull request. */ pr: number
  /** What got better, in a few words. */ what: string
}
export type Recipe = {
  title: string
  stage: Stage
  /** GitHub names, first builder first. */ by?: string[]
  /** The models that did the work, first one first: "Claude Opus 5.6". Whoever worked without one writes "by hand". */ agents?: string[]
  /** Every round of polishing since the block reached Ultra, oldest first. Entries are only ever added (spec/QUALITY.md#polished). */ polished?: Pass[]
  about?: string
  /** Where the block's postcard is taken from. */
  view?: BlockView
  /** Real photos that somebody has put beside the game from the same camera. "finished" needs two (spec/REALISM.md). */
  compared?: {
    view: BlockView
    /** A link to a free photo, or "own photo …" or "aerial picture …". */ photo: string
    /** Who took it, and its licence. */ by?: string
    /** What still tells the two apart. */ differs: string
  }[]
  /** What is known to be wrong or missing, at its exact spot. Shown as pins on the start page. */ problems?: Problem[]
  buildings?: Record<string, BuildingEdit>
  hide?: string[]
  /** New surfaces, painted over the survey in this order. */
  paint?: {
    s: Surface
    r: Role
    p: [number, number][]
    holes?: [number, number][][]
    tint?: string
    /** Lie below everything surveyed: fills the gaps the map leaves. */ under?: boolean
    /** Compass bearing along which rows of cobbles, slabs or boards run. Without it cobbles lie across the lane, and on a square with its edges. */ rows?: number
  }[]
  /** Planted beds, with soil under them. */
  beds?: Bed[]
  /** The surveyed area under this point is really made of something else, or its rows run along another bearing. */
  repaint?: [x: number, y: number, s: Surface, rows?: number][]
  marks?: { k: 'dash' | 'solid' | 'zebra' | 'furt' | 'stop' | 'bay'; w: number; p: [number, number][] }[]
  props?: [string, number, number, number, (number | string)?][]
  removeProps?: [number, number, number][]
  /** Takes away every surveyed bridge whose middle line passes within a radius: x, y, radius. */
  removeBridges?: [number, number, number][]
  trees?: { add?: [number, number, number, number, string?][]; remove?: [number, number, number][]; set?: Record<string, string> }
  lines?: {
    k: 'hedge' | 'fence' | 'wall' | 'guard_rail' | 'rail' | 'chain' | 'reeds' | 'lilies'
    h: number
    w?: number
    look?: 'brick' | 'stone'
    p: [number, number][]
  }[]
  /** Changes surveyed hedges, walls and fences that pass within `r` metres of `at`; h 0 removes them. */
  lineEdits?: { at: [number, number]; r: number; k?: string; h?: number; w?: number; look?: 'brick' | 'stone' }[]
  cars?: [number, number, number][]
  noCars?: [number, number, number][]
  /** Like Sign, but the height is above the ground at that spot. */
  signs?: Sign[]
  /** Hand-modelled buildings: a file in this block's landmarks folder, and the surveyed buildings it stands in for. */
  landmarks?: { src: string; replaces?: string[]; /** 0 like new, 1 as usual, 2 run down. */ wear?: number }[]
}
