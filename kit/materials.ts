// The one list of surface materials. Everything opaque in the world is drawn with a single GPU material that
// samples these as layers of a texture array, so a block with forty materials is still one draw call.
//
// Colours are free: every texture is stored relative to its own average, and `tint` supplies the real colour.
// `size` is the edge length in metres that one texture repeat covers.
export type MatDef = { size: number; tint: string; metal?: number; rough?: number; bump?: number; src?: string; gen?: string }

export const MATERIALS = {
  plain:          { size: 2.0, tint: '#d9d4c8', src: 'beige_wall_001', bump: .5 },
  asphalt:        { size: 3.0, tint: '#55565a', src: 'clean_asphalt', bump: 1.2 },
  'asphalt-old':  { size: 4.0, tint: '#66666a', src: 'asphalt_02' },
  paving:         { size: 1.8, tint: '#9d978c', gen: 'slabs' },
  'paving-red':   { size: 1.6, tint: '#8f4a3c', gen: 'clinker' },
  'paving-small': { size: 2.4, tint: '#857f78', src: 'brick_pavement_02' },
  sett:           { size: 2.4, tint: '#8b857b', src: 'cobblestone_square' },
  'sett-small':   { size: 2.2, tint: '#7d766d', src: 'cobblestone_pavement' },
  mosaic:         { size: 1.6, tint: '#7f7164', src: 'patterned_paving_02' },
  gravel:         { size: 1.8, tint: '#b3a78f', src: 'gravel_floor_02' },
  compacted:      { size: 3.2, tint: '#b09d7c', src: 'sandy_gravel' },
  grass:          { size: 3.0, tint: '#4e6130', src: 'leafy_grass' },
  forest:         { size: 3.4, tint: '#55492f', src: 'forest_leaves_02' },
  soil:           { size: 2.6, tint: '#5a4632', src: 'brown_mud_leaves_01' },
  brick:          { size: 1.17, tint: '#7a4a3f', src: 'red_brick_03' },
  'brick-fine':   { size: 3.0, tint: '#8a5545', src: 'brick_wall_006' },
  ashlar:         { size: 2.6, tint: '#cdbd9d', src: 'white_sandstone_blocks_02' },
  rustic:         { size: 2.2, tint: '#c4b08c', src: 'sandstone_blocks_05' },
  stone:          { size: 2.4, tint: '#cfc09f', src: 'plastered_wall_02', bump: .7 },
  plaster:        { size: 3.4, tint: '#e0d8c6', src: 'painted_plaster_wall', bump: .7 },
  concrete:       { size: 3.6, tint: '#a5a39b', src: 'concrete_wall_008' },
  metal:          { size: 2.0, tint: '#6d7278', src: 'green_metal_rust', metal: .75, rough: .75, bump: .4 },
  paint:          { size: 2.0, tint: '#3d4a44', src: 'green_metal_rust', rough: .8, bump: .5 },
  'roof-tile':    { size: 1.76, tint: '#8c4d3a', gen: 'pantile', bump: 1.1 },
  'roof-slate':   { size: 2.4, tint: '#4b5058', src: 'grey_roof_tiles_02', rough: 1.35 },
  'roof-shingle': { size: 3.0, tint: '#5b5a55', src: 'roof_slates_02' },
  'roof-flat':    { size: 3.0, tint: '#7f7b74', src: 'gravel_concrete' },
  copper:         { size: 2.0, tint: '#7fa893', gen: 'seam', rough: .9 },
  wood:           { size: 1.8, tint: '#7b5638', src: 'wood_planks' },
  bark:           { size: 1.4, tint: '#5b5043', src: 'bark_brown_02' },
  'bark-smooth':  { size: 1.6, tint: '#6a6258', src: 'bark_willow' },
  /** Dense small leaves: clipped hedges, ivy. */
  foliage:        { size: 1.2, tint: '#4a6430', gen: 'leaves' },
  /** Glossy car and bicycle paint. Instances may replace its tint with their own colour. */
  lacquer:        { size: 1.0, tint: '#ffffff', gen: 'smooth', rough: .3 },
  /** Smooth sandstone blocks with fine joints: churches, palaces, town halls. */
  dressed:        { size: 2.7, tint: '#c6b087', gen: 'dressed' },
  /** Gives off light: lamp heads, traffic lights, headlights. */
  glow:           { size: 1.0, tint: '#fff3d6', gen: 'smooth' },
} as const satisfies Record<string, MatDef>

export type MatName = keyof typeof MATERIALS
export const MAT_NAMES = Object.keys(MATERIALS) as MatName[]
export const LAYER = Object.fromEntries(MAT_NAMES.map((n, i) => [n, i])) as Record<MatName, number>
export const matDef = (n: MatName): MatDef => MATERIALS[n]

/** '#rrggbb' or [r,g,b] in 0–255. */
export type Colour = string | readonly [number, number, number]
const cache = new Map<string, [number, number, number]>()
export function rgb(c: Colour): [number, number, number] {
  if (typeof c !== 'string') return [c[0], c[1], c[2]]
  let v = cache.get(c)
  if (!v) {
    const m = /^#([0-9a-f]{6})$/i.exec(c); if (!m) throw new Error(`"${c}" is not a #rrggbb colour`)
    const n = parseInt(m[1], 16); cache.set(c, (v = [n >> 16, (n >> 8) & 255, n & 255]))
  }
  return [v[0], v[1], v[2]]
}
/** Lightens (k > 1) or darkens (k < 1). */
export const shade = (c: Colour, k: number): [number, number, number] => { const [r, g, b] = rgb(c); return [Math.min(255, r * k), Math.min(255, g * k), Math.min(255, b * k)] }
export const mix = (a: Colour, b: Colour, f: number): [number, number, number] => { const p = rgb(a), q = rgb(b); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f] }
