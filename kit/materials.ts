// The one list of surface materials. Everything opaque in the world is drawn with a single GPU material that
// samples these as layers of a texture array, so a block with forty materials is still one draw call.
//
// Colours are free: every texture is stored relative to its own average, and `tint` supplies the real colour.
// `size` is the edge length in metres that one texture repeat covers.
export type MatDef = { size: number; tint: string; metal?: number; rough?: number; bump?: number; src?: string; gen?: string }

export const MATERIALS = {
  plain: { size: 2.0, tint: '#d9d4c8', src: 'beige_wall_001', bump: 0.5 },
  asphalt: { size: 3.0, tint: '#55565a', src: 'clean_asphalt', bump: 1.2 },
  'asphalt-old': { size: 4.0, tint: '#66666a', src: 'asphalt_02' },
  paving: { size: 1.8, tint: '#9d978c', gen: 'slabs' },
  'paving-red': { size: 1.6, tint: '#8f4a3c', gen: 'clinker' },
  'paving-small': { size: 2.4, tint: '#857f78', src: 'brick_pavement_02' },
  sett: { size: 2.4, tint: '#8b857b', src: 'cobblestone_square' },
  'sett-small': { size: 2.2, tint: '#7d766d', src: 'cobblestone_pavement' },
  /** The big stones of Münster's lanes and squares, in rows of 17 cm. They lie on the ground: walls of rough stone take `sett-small`. */
  cobbles: { size: 1.7, tint: '#7d766d', gen: 'setts' },
  mosaic: { size: 1.6, tint: '#7f7164', src: 'patterned_paving_02' },
  gravel: { size: 1.8, tint: '#b3a78f', src: 'gravel_floor_02' },
  compacted: { size: 3.2, tint: '#b09d7c', src: 'sandy_gravel' },
  grass: { size: 2.4, tint: '#445329', gen: 'lawn', bump: 0.8 },
  forest: { size: 3.4, tint: '#55492f', src: 'forest_leaves_02' },
  soil: { size: 2.6, tint: '#5a4632', src: 'brown_mud_leaves_01' },
  brick: { size: 1.17, tint: '#7a4a3f', src: 'red_brick_03' },
  'brick-fine': { size: 3.0, tint: '#8a5545', src: 'brick_wall_006' },
  ashlar: { size: 2.6, tint: '#cdbd9d', src: 'white_sandstone_blocks_02' },
  rustic: { size: 2.2, tint: '#c4b08c', src: 'sandstone_blocks_05' },
  stone: { size: 2.4, tint: '#cfc09f', src: 'plastered_wall_02', bump: 0.7 },
  plaster: { size: 3.4, tint: '#e0d8c6', src: 'painted_plaster_wall', bump: 0.7 },
  concrete: { size: 3.6, tint: '#a5a39b', src: 'concrete_wall_008' },
  metal: { size: 2.0, tint: '#6d7278', gen: 'coat', metal: 0.75, rough: 0.75, bump: 0.6 },
  /** Painted iron and wood: brush marks run along v, `turn` for a board that lies. Clean, unless a recipe asks for a `wear` of 1.5 or more. */
  paint: { size: 2.0, tint: '#3d4a44', gen: 'coat', rough: 0.8 },
  'roof-tile': { size: 1.76, tint: '#8c4d3a', gen: 'pantile', bump: 1.1 },
  'roof-slate': { size: 2.4, tint: '#4b5058', src: 'grey_roof_tiles_02', rough: 1.35 },
  'roof-shingle': { size: 3.0, tint: '#5b5a55', src: 'roof_slates_02' },
  'roof-flat': { size: 3.0, tint: '#7f7b74', src: 'gravel_concrete' },
  copper: { size: 2.0, tint: '#7fa893', gen: 'seam', rough: 0.9 },
  wood: { size: 1.8, tint: '#7b5638', src: 'wood_planks' },
  bark: { size: 1.4, tint: '#5b5043', src: 'bark_brown_02' },
  'bark-smooth': { size: 1.6, tint: '#6a6258', src: 'bark_willow' },
  /** Dense small leaves: clipped hedges, ivy. */
  foliage: { size: 1.6, tint: '#313d1f', gen: 'leaves' },
  /** Glossy car and bicycle paint. Instances may replace its tint with their own colour. */
  lacquer: { size: 1.0, tint: '#ffffff', gen: 'smooth', rough: 0.3 },
  /** Smooth sandstone blocks with fine joints: churches, palaces, town halls. */
  dressed: { size: 2.7, tint: '#c6b087', gen: 'dressed' },
  /** Gives off light: lamp heads, traffic lights, headlights. */
  glow: { size: 1.0, tint: '#fff3d6', gen: 'smooth' },
} as const satisfies Record<string, MatDef>

export type MatName = keyof typeof MATERIALS
export const MAT_NAMES = Object.keys(MATERIALS) as MatName[]
export const LAYER = Object.fromEntries(MAT_NAMES.map((n, i) => [n, i])) as Record<MatName, number>
export const matDef = (n: MatName): MatDef => MATERIALS[n]

/** How the textures drawn in pipeline/textures.ts are divided: pieces across and down one repeat, shift of every other row, and
 *  how much the pieces differ. The engine gives every slab, brick, tile and block in the city a shade of its own. */
export const PIECES: Partial<Record<MatName, [across: number, down: number, shift: number, differ: number]>> = {
  paving: [6, 6, 0, 0.2],
  'paving-red': [8, 16, 0.5, 0.26],
  'roof-tile': [8, 5, 0, 0.26],
  dressed: [3, 6, 0, 0.24],
}
/** The six courses of `dressed`, in parts of the repeat: how far each is shifted, and where its second and third block begin. */
export const COURSES = [
  [0.0117, 0.33142, 0.7389],
  [0.18121, 0.24206, 0.6316],
  [0.02764, 0.27966, 0.61077],
  [0.70964, 0.36651, 0.72604],
  [0.28727, 0.2833, 0.59975],
  [0.11575, 0.36652, 0.70003],
] as const

/** How `cobbles` are divided: ten rows of nine stones in one repeat. The engine takes the rows in any order, each shifted by its own amount,
 *  and gives every stone a colour of its own from a picture of `dots` by `dots` stones, so it has to know where one stone ends: `cuts` says for
 *  every row how far each joint is off its even place, in stones. */
export const SETTS = {
  rows: 10,
  stones: 9,
  dots: 256,
  cuts: Array.from({ length: 90 }, (_, i) => {
    let h = Math.imul(i + 7, 374761393)
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return +(((((h ^ (h >>> 16)) >>> 0) / 4294967296) * 2 - 1) * 0.19).toFixed(3)
  }),
}

/** '#rrggbb' or [r,g,b] in 0–255. */
export type Colour = string | readonly [number, number, number]
const cache = new Map<string, [number, number, number]>()
export function rgb(c: Colour): [number, number, number] {
  if (typeof c !== 'string') return [c[0], c[1], c[2]]
  let v = cache.get(c)
  if (!v) {
    const m = /^#([0-9a-f]{6})$/i.exec(c)
    if (!m) throw new Error(`"${c}" is not a #rrggbb colour`)
    const n = parseInt(m[1], 16)
    cache.set(c, (v = [n >> 16, (n >> 8) & 255, n & 255]))
  }
  return [v[0], v[1], v[2]]
}
/** Lightens (k > 1) or darkens (k < 1). */
export const shade = (c: Colour, k: number): [number, number, number] => {
  const [r, g, b] = rgb(c)
  return [Math.min(255, r * k), Math.min(255, g * k), Math.min(255, b * k)]
}
export const mix = (a: Colour, b: Colour, f: number): [number, number, number] => {
  const p = rgb(a),
    q = rgb(b)
  return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f]
}
