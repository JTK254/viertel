// Survey step: official open data → one survey.json per 250 m block.
//   node pipeline/fetch.ts survey nw/muenster 404_5756     downloads the sources for one square kilometre
//   node pipeline/survey.ts nw/muenster 404_5756           writes its 16 blocks, and renews the blocks next door that touch it
//   node pipeline/survey.ts nw/muenster 404_5756_a1        writes just this block
// survey.json is generated. Nobody edits it by hand: contributors work in recipe.json next to it.
import fs from 'node:fs'
import path from 'node:path'
import { BLOCK, blockIdAt, blockOrigin, blocksOfTile, tileOf, utm32 } from './geo.ts'
import { readCityGml, type GmlBuilding } from './citygml.ts'
import { readOsm, type Feature, type Tags, type XY } from './osm.ts'
import { Raster } from './raster.ts'
import { cities, type City } from '../tools/world.ts'
import {
  Clip,
  area,
  areaOf,
  bounds,
  inRing,
  inside,
  lengthOf,
  nearestOn,
  offsetLine,
  simplify,
  simplifyRing,
  trim,
  walk,
  type Rings,
} from './poly.ts'

const root = path.resolve(import.meta.dirname, '..')
const [cityArg, target] = process.argv.slice(2),
  city = cities().find(c => c.path === cityArg) as City
if (!city || !/^\d+_\d+(_[a-d][1-4])?$/.test(target ?? '')) {
  console.error('usage: node pipeline/survey.ts <land/city> <tile or block>')
  process.exit(1)
}
const raw = path.join(root, '.data/raw')
const tile = tileOf(target.split('_').length > 2 ? target : `${target}_a1`),
  [tE, tN] = tile.split('_').map(Number),
  rasterOf = (k: string, t: string) => `${raw}/${k}/${k}_32_${t}.tif`
/** The tile itself and its surveyed neighbours, so nothing changes at the seams. */
const tiles: string[] = [-1, 0, 1]
  .flatMap(a => [-1, 0, 1].map(b => `${tE + a}_${tN + b}`))
  .filter(
    t =>
      t === tile ||
      (city.tiles.includes(t) &&
        (fs.existsSync(rasterOf('dgm1', t)) ||
          (console.error(
            `Without ${t} next door the edge of ${tile} will not match it. Run: node pipeline/fetch.ts survey ${cityArg} ${tile}`,
          ),
          process.exit(1)))),
  )
const wanted: string[] =
  target !== tile
    ? [target]
    : [
        ...blocksOfTile(tile),
        ...tiles
          .filter(t => t !== tile)
          .flatMap(blocksOfTile)
          .filter(b => {
            const [e, n] = blockOrigin(b)
            return e + BLOCK >= tE * 1000 && e <= tE * 1000 + 1000 && n + BLOCK >= tN * 1000 && n <= tN * 1000 + 1000
          }),
      ]

// ---------------------------------------------------------------- load
const T0 = performance.now(),
  lap = (s: string) => process.env.LAP && console.error(`${((performance.now() - T0) / 1000).toFixed(1)}s ${s}`)
const dgm = new Raster(tiles),
  dom = new Raster(tiles)
await Promise.all(tiles.flatMap(t => [dgm.add(rasterOf('dgm1', t)), dom.add(rasterOf('dom1', t))]))
lap('rasters')
const gml: GmlBuilding[] = tiles.flatMap(t => readCityGml(`${raw}/lod2/LoD2_32_${t}_1_NW.gml`))
const osm = readOsm(`${raw}/osm/${tile}.json`)
const register: { at: XY; genus: string }[] = city.trees
  ? JSON.parse(fs.readFileSync(`${raw}/${city.path.replace('/', '-')}/trees.geojson`, 'utf8')).features.map((f: any) => ({
      at: utm32(f.geometry.coordinates[1], f.geometry.coordinates[0]),
      genus: f.properties[city.trees!.genus],
    }))
  : []

lap('vector sources')
// ---------------------------------------------------------------- surfaces
const SURFACE: Record<string, string> = {
  asphalt: 'asphalt',
  paved: 'asphalt',
  chipseal: 'asphalt',
  concrete: 'concrete',
  'concrete:plates': 'concrete',
  'concrete:lanes': 'concrete',
  paving_stones: 'paving',
  sett: 'sett',
  cobblestone: 'sett',
  unhewn_cobblestone: 'sett',
  pebblestone: 'gravel',
  fine_gravel: 'gravel',
  gravel: 'gravel',
  compacted: 'compacted',
  unpaved: 'compacted',
  ground: 'dirt',
  dirt: 'dirt',
  earth: 'dirt',
  grass: 'grass',
  grass_paver: 'grass-paver',
  wood: 'wood',
  metal: 'metal',
  sand: 'sand',
  tartan: 'tartan',
  artificial_turf: 'grass',
}
const CARRIAGE: Record<string, number> = {
  motorway: 11,
  trunk: 9,
  primary: 8,
  secondary: 7,
  tertiary: 6.6,
  unclassified: 6,
  residential: 5.6,
  motorway_link: 5,
  trunk_link: 5,
  primary_link: 5,
  secondary_link: 4.5,
  tertiary_link: 4.5,
  living_street: 5,
  busway: 6.5,
}
const num = (s?: string) => {
  const v = parseFloat(s ?? '')
  return Number.isFinite(v) ? v : undefined
}
const isRoad = (t: Tags) => t.highway in CARRIAGE
const oneWay = (t: Tags) => t.oneway === 'yes' || t.oneway === '-1'
function roadWidth(t: Tags): number {
  const w = num(t.width)
  if (w && w > 2) return w
  const lanes = num(t.lanes),
    base = CARRIAGE[t.highway]
  if (lanes) return lanes * (lanes > 2 ? 3.1 : 3.25) + (t.highway === 'secondary' || t.highway === 'primary' ? 0.5 : 0.2)
  return oneWay(t) && t.highway === 'residential' ? 4.4 : base
}
function pathWidth(t: Tags): number {
  const w = num(t.width)
  if (w) return Math.max(0.8, Math.min(w, 12))
  if (t.highway === 'service') return t.service === 'driveway' ? 3.2 : t.service === 'parking_aisle' ? 5.4 : 4.2
  if (t.highway === 'cycleway') return t.oneway === 'yes' || t.segregated === 'yes' ? 1.8 : 2.4
  if (t.highway === 'pedestrian') return 5
  if (t.highway === 'track') return 3
  return t.surface === 'compacted' || t.surface === 'fine_gravel' ? 2.8 : 2.2
}
type Area = { rings: Rings; tags: Tags; size: number; s: string; r: string }
/** Which surface a mapped area is painted with, and its role (road = lowered carriageway). */
function areaSurface(t: Tags): [string, string] | null {
  const s = SURFACE[t.surface]
  if (t.building || t['building:part']) return null
  if (t.natural === 'water' || t.water) return ['water', 'water']
  if (t.amenity === 'parking' && (t.parking ?? 'surface') !== 'underground' && t.parking !== 'multi-storey' && t.parking !== 'rooftop')
    return [s ?? 'asphalt', 'lane']
  if (t.highway || t['area:highway'] || t.place === 'square') return [s ?? 'paving', 'walk']
  if (t.landuse === 'flowerbed') return ['soil', 'green']
  if (t.landuse === 'construction' || t.landuse === 'brownfield') return ['dirt', 'yard']
  if (t.leisure === 'playground' || t.natural === 'sand') return [s ?? 'sand', 'yard']
  if (t.leisure === 'pitch') return [s ?? 'grass', 'green']
  if (t.landuse === 'forest' || t.natural === 'wood') return ['forest', 'green']
  if (t.natural === 'scrub' || t.natural === 'shrub') return ['scrub', 'green']
  if (
    ['grass', 'meadow', 'village_green', 'recreation_ground', 'cemetery', 'allotments', 'orchard'].includes(t.landuse) ||
    ['park', 'garden'].includes(t.leisure) ||
    ['grassland', 'heath'].includes(t.natural)
  )
    return ['grass', 'green']
  if (t.leisure === 'outdoor_seating') return [s ?? 'paving', 'walk']
  return null
}
const areas: Area[] = [],
  roads: { line: XY[]; tags: Tags; w: number; id: string }[] = [],
  ways: { line: XY[]; tags: Tags; w: number; id: string }[] = []
const bridges: { line: XY[]; tags: Tags; w: number }[] = [],
  nodes = osm.filter(f => f.type === 'node') as Extract<Feature, { type: 'node' }>[]
for (const f of osm) {
  if (f.type === 'area') {
    const s = areaSurface(f.tags)
    if (s) areas.push({ rings: f.rings, tags: f.tags, size: Math.abs(areaOf(f.rings.slice(0, 1))), s: s[0], r: s[1] })
  } else if (f.type === 'line' && f.tags.highway) {
    const t = f.tags,
      line = simplify(f.line, 0.05)
    if (
      t.tunnel === 'yes' ||
      t.highway === 'proposed' ||
      t.highway === 'construction' ||
      t.highway === 'corridor' ||
      num(t.level)! < 0 ||
      t.indoor === 'yes'
    )
      continue
    const w = isRoad(t) ? roadWidth(t) : pathWidth(t)
    if (t.bridge && t.bridge !== 'no') bridges.push({ line, tags: t, w: Math.max(w, 2.4) })
    if (isRoad(t)) roads.push({ line, tags: t, w, id: f.id })
    else if (['footway', 'path', 'cycleway', 'pedestrian', 'service', 'track', 'steps'].includes(t.highway))
      ways.push({ line, tags: t, w, id: f.id })
  }
}
areas.sort((a, b) => (a.s === 'water' ? 1 : 0) - (b.s === 'water' ? 1 : 0) || b.size - a.size)

// ---------------------------------------------------------------- buildings
type B = GmlBuilding & {
  at: XY
  foot: Rings
  box: readonly [number, number, number, number]
  base: number
  tags: Tags
  shops: { at: XY; kind: string }[]
}
const osmB = osm.filter(f => f.type === 'area' && (f.tags.building || f.tags['building:part'])) as Extract<Feature, { type: 'area' }>[]
const osmBox = osmB.map(f => bounds(f.rings))
const blds: B[] = gml.map(b => {
  const g = b.faces.filter(f => f.kind === 'ground'),
    src = g.length ? g : b.faces.filter(f => f.kind === 'roof')
  const foot = src.flatMap(f => f.rings.map(r => r.map(p => [p[0], p[1]] as XY))),
    box = bounds(foot)
  let cx = 0,
    cy = 0,
    n = 0
  for (const p of foot[0]) {
    cx += p[0]
    cy += p[1]
    n++
  }
  const base = Math.min(...b.faces.flatMap(f => f.rings.flatMap(r => r.map(p => p[2]))))
  return { ...b, at: [cx / n, cy / n] as XY, foot, box, base, tags: {}, shops: [] }
})
for (const b of blds) {
  let best = -1,
    score = 0
  const probes: XY[] = []
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const p: XY = [b.box[0] + ((b.box[2] - b.box[0]) * (i + 0.5)) / 5, b.box[1] + ((b.box[3] - b.box[1]) * (j + 0.5)) / 5]
      if (inside(p[0], p[1], b.foot)) probes.push(p)
    }
  osmB.forEach((o, i) => {
    const q = osmBox[i]
    if (q[2] < b.box[0] || q[0] > b.box[2] || q[3] < b.box[1] || q[1] > b.box[3]) return
    const s = probes.filter(p => inside(p[0], p[1], o.rings)).length * (o.tags['building:part'] ? 0.8 : 1)
    if (s > score) {
      score = s
      best = i
    }
  })
  if (best >= 0 && score >= probes.length * 0.4) b.tags = osmB[best].tags
}
const SHOP = ['shop', 'amenity', 'office', 'tourism', 'craft'],
  shopKind = (t: Tags) =>
    t.shop ??
    (['restaurant', 'pub', 'cafe', 'bar', 'fast_food', 'pharmacy', 'bank', 'ice_cream', 'library'].includes(t.amenity)
      ? t.amenity
      : undefined) ??
    (t.tourism === 'hotel' || t.tourism === 'gallery' ? t.tourism : undefined)
for (const n of nodes) {
  if (!SHOP.some(k => n.tags[k])) continue
  const kind = shopKind(n.tags)
  if (!kind) continue
  const b = blds.find(
    b =>
      n.at[0] > b.box[0] - 1 &&
      n.at[0] < b.box[2] + 1 &&
      n.at[1] > b.box[1] - 1 &&
      n.at[1] < b.box[3] + 1 &&
      inside(n.at[0], n.at[1], b.foot),
  )
  b?.shops.push({ at: n.at, kind })
}
const inBuilding = (x: number, y: number, pad = 0) =>
  blds.some(
    b =>
      x > b.box[0] - pad &&
      x < b.box[2] + pad &&
      y > b.box[1] - pad &&
      y < b.box[3] + pad &&
      (inside(x, y, b.foot) || (pad > 0 && b.foot.some(r => nearestOn([x, y], [...r, r[0]]).d < pad))),
  )

// ---------------------------------------------------------------- bridges
/** The survey office lists larger bridges among the buildings. As one, a bridge would get a flat roof with vents, right on the carriageway.
 *  Where a mapped way runs over it, it gives that way its height instead. */
const spans = blds.filter(b => b.useClass === 53001 && bridges.some(r => walk(r.line, 2, 0).some(s => inside(s.p[0], s.p[1], b.foot))))
const topOf = (p: XY): number | undefined => {
  for (const b of spans)
    if (p[0] >= b.box[0] && p[0] <= b.box[2] && p[1] >= b.box[1] && p[1] <= b.box[3])
      for (const f of b.faces)
        if (
          f.kind === 'roof' &&
          inRing(
            p[0],
            p[1],
            f.rings[0].map(q => [q[0], q[1]] as XY),
          )
        ) {
          const [a, u, v] = f.rings[0],
            det = (u[0] - a[0]) * (v[1] - a[1]) - (v[0] - a[0]) * (u[1] - a[1])
          if (Math.abs(det) < 1e-6) return a[2]
          const i = ((p[0] - a[0]) * (v[1] - a[1]) - (v[0] - a[0]) * (p[1] - a[1])) / det,
            j = ((u[0] - a[0]) * (p[1] - a[1]) - (p[0] - a[0]) * (u[1] - a[1])) / det
          return a[2] + i * (u[2] - a[2]) + j * (v[2] - a[2])
        }
}
/** The same up to 4 m beside it, because the pavements of a bridge often reach out over the part that was surveyed. */
const besideTop = (p: XY) => {
  for (const d of [0, 2, 4])
    for (let a = 0; a < (d ? 8 : 1); a++) {
      const z = topOf([p[0] + d * Math.cos((a * Math.PI) / 4), p[1] + d * Math.sin((a * Math.PI) / 4)])
      if (z !== undefined) return z
    }
}
/** Height of every deck. Under a bridge the terrain model shows the river bed, so only the outer ends rest on it. In between counts the
 *  surveyed bridge, or else the straight line, as for a path that passes below it. A bridge mapped in several pieces is one: where they
 *  meet, nothing touches the ground. */
const decks = (() => {
  const key = (p: XY) => `${Math.round(p[0] * 20)},${Math.round(p[1] * 20)}`,
    ends = new Map<string, { p: XY; z: number; to: { k: string; L: number }[] }>()
  for (const { line } of bridges) {
    const a = line[0],
      b = line[line.length - 1],
      L = Math.max(0.1, lengthOf(line))
    for (const [p, o] of [
      [a, b],
      [b, a],
    ]) {
      const e = ends.get(key(p)) ?? { p, z: dgm.at(p[0], p[1]), to: [] }
      e.to.push({ k: key(o), L })
      ends.set(key(p), e)
    }
  }
  // the other side may lie on ground that nobody has surveyed yet
  for (const e of ends.values())
    if (Number.isNaN(e.z)) e.z = topOf(e.p) ?? e.to.map(t => ends.get(t.k)!.z).find(z => !Number.isNaN(z)) ?? NaN
  const joints = [...ends.values()].filter(e => e.to.length > 1).map(e => ({ e, ground: e.z }))
  for (let n = 0; n < 60; n++)
    for (const { e, ground } of joints) {
      const near = e.to.reduce((s, t) => s + 1 / t.L, 0)
      e.z = Math.max(ground, e.to.reduce((s, t) => s + ends.get(t.k)!.z / t.L, 0) / near)
    }
  const level = (p: XY, z: number) => {
    const top = besideTop(p)
    return top !== undefined && Math.abs(top - z) < 3 ? top : z
  }
  for (const { e } of joints) e.z = level(e.p, e.z)
  return bridges.map(b => {
    const z0 = ends.get(key(b.line[0]))!.z,
      z1 = ends.get(key(b.line[b.line.length - 1]))!.z,
      all = Math.max(0.1, lengthOf(b.line)),
      p: [number, number, number][] = []
    let at = 0
    b.line.forEach((q, i) => {
      const a = b.line[i - 1] ?? q,
        L = Math.hypot(q[0] - a[0], q[1] - a[1]),
        n = i && b.line.some(o => besideTop(o) !== undefined) ? Math.max(1, Math.ceil(L / 5)) : 1
      for (let k = i ? 1 : n; k <= n; k++) {
        const x = a[0] + ((q[0] - a[0]) * k) / n,
          y = a[1] + ((q[1] - a[1]) * k) / n,
          t = (at + (L * k) / n) / all,
          last = i === b.line.length - 1 && k === n
        p.push([x, y, !i ? z0 : last ? z1 : level([x, y], Math.max(z0 + (z1 - z0) * t, dgm.at(x, y) || 0))])
      }
      at += L
    })
    return { ...b, p }
  })
})()
/** The parts of a road bridge that hang more than a metre above the ground. What the road brings along is on the deck there, not below it. */
const hanging = decks
  .filter(b => isRoad(b.tags))
  .flatMap(b => {
    const runs: XY[][] = []
    let run: XY[] = []
    for (let i = 1; i < b.p.length; i++) {
      const [a, o] = [b.p[i - 1], b.p[i]],
        n = Math.max(1, Math.ceil(Math.hypot(o[0] - a[0], o[1] - a[1])))
      for (let k = i > 1 ? 1 : 0; k <= n; k++) {
        const [x, y, z] = [0, 1, 2].map(j => a[j] + ((o[j] - a[j]) * k) / n)
        if (z - dgm.at(x, y) > 1) run.push([x, y])
        else if (run.length) {
          runs.push(run)
          run = []
        }
      }
    }
    return [...runs, run].filter(l => l.length > 1).map(line => ({ line, w: b.w, box: bounds([line]) }))
  })
const lakes = areas.filter(a => a.s === 'water').map(a => ({ rings: a.rings, box: bounds(a.rings) }))
/** Under or right beside a bridge, on the water: whatever the maps show here belongs onto the deck, not into the river. */
const afloat = (p: XY) =>
  bridges.some(b => nearestOn(p, b.line).d < b.w / 2 + 3) &&
  lakes.some(l => p[0] > l.box[0] && p[0] < l.box[2] && p[1] > l.box[1] && p[1] < l.box[3] && inside(p[0], p[1], l.rings))

lap('buildings joined')
// ---------------------------------------------------------------- trees
type Tree = { at: XY; genus: string; h: number; r: number; src: string }
const chm = (x: number, y: number) => {
  const a = dom.at(x, y),
    b = dgm.at(x, y)
  return Number.isNaN(a - b) ? 0 : a - b
}
const peak = (x: number, y: number, r: number) => {
  let m = 0
  for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (i * i + j * j <= r * r) m = Math.max(m, chm(x + i, y + j))
  return m
}
const trees: Tree[] = [],
  cell = new Map<string, Tree[]>()
const nearTree = (p: XY, d: number) => {
  const cx = Math.floor(p[0] / 10),
    cy = Math.floor(p[1] / 10)
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (const t of cell.get(`${cx + i},${cy + j}`) ?? []) if (Math.hypot(t.at[0] - p[0], t.at[1] - p[1]) < d) return true
  return false
}
const addTree = (t: Tree) => {
  trees.push(t)
  const k = `${Math.floor(t.at[0] / 10)},${Math.floor(t.at[1] / 10)}`
  cell.get(k)?.push(t) ?? cell.set(k, [t])
}
/** 60 m more than the wanted blocks: which treetop wins must not depend on where the survey happens to stop. */
const wantBox = (() => {
  const o = wanted.map(blockOrigin),
    M = 60
  return [
    Math.min(...o.map(p => p[0])) - M,
    Math.min(...o.map(p => p[1])) - M,
    Math.max(...o.map(p => p[0])) + BLOCK + M,
    Math.max(...o.map(p => p[1])) + BLOCK + M,
  ]
})()
const inWant = (p: XY, m = 0) => p[0] >= wantBox[0] - m && p[0] < wantBox[2] + m && p[1] >= wantBox[1] - m && p[1] < wantBox[3] + m
const crown = (h: number, genus: string) =>
  Math.max(1.1, Math.min(8.5, h * (/Populus|Carpinus fast|Taxus/.test(genus) ? 0.16 : /Pinus|Picea|Abies/.test(genus) ? 0.18 : 0.3)))
const known = (at: XY, genus: string, src: string, tags: Tags = {}) => {
  if (!inWant(at) || nearTree(at, 2.2)) return
  const p = peak(at[0], at[1], 2),
    h = num(tags.height) ?? (p > 3 && p < 42 ? p : 5.5 + Math.abs(Math.sin(at[0] * 12.9 + at[1] * 78.2)) * 3)
  addTree({ at, genus, h, r: num(tags['diameter_crown']) ? num(tags['diameter_crown'])! / 2 : crown(h, genus), src })
}
for (const t of register) known(t.at, t.genus, 'register')
for (const n of nodes)
  if (n.tags.natural === 'tree')
    known(n.at, (n.tags.species ?? n.tags.genus ?? '').split(' ')[0] || (n.tags.leaf_type === 'needleleaved' ? 'Pinus' : ''), 'osm', n.tags)
for (const f of osm)
  if (f.type === 'line' && f.tags.natural === 'tree_row')
    for (const q of walk(f.line, 8, 1)) known(q.p, (f.tags.species ?? f.tags.genus ?? 'Tilia').split(' ')[0], 'row')
// treetops: local maxima of the canopy height model
const roadBoxes = roads.map(r => ({ ...r, box: bounds([r.line]) })),
  onRoad = (x: number, y: number) =>
    roadBoxes.some(
      r =>
        x > r.box[0] - r.w && x < r.box[2] + r.w && y > r.box[1] - r.w && y < r.box[3] + r.w && nearestOn([x, y], r.line).d < r.w / 2 - 0.2,
    )
const canopy = (e: number, n: number) => dom.cell(e, n) - dgm.cell(e, n) || 0
for (let e = wantBox[0]; e < wantBox[2]; e++)
  for (let n = wantBox[1]; n < wantBox[3]; n++) {
    const h = canopy(e, n),
      x = e + 0.5,
      y = n + 0.5
    if (!(h >= 4.5 && h <= 42)) continue
    const r = h > 16 ? 3 : 2
    let top = true
    for (let i = -r; i <= r && top; i++)
      for (let j = -r; j <= r; j++)
        if ((i || j) && i * i + j * j <= r * r + 1) {
          const q = canopy(e + i, n + j)
          if (q > h || (q === h && (i < 0 || (i === 0 && j < 0)))) {
            top = false
            break
          }
        }
    if (!top || nearTree([x, y], Math.max(2.6, h * 0.16)) || onRoad(x, y) || inBuilding(x, y, 0.8) || afloat([x, y])) continue
    addTree({ at: [x, y], genus: '', h, r: crown(h, ''), src: 'lidar' })
  }

lap(`trees ${trees.length}`)
// ---------------------------------------------------------------- per block
const q = (v: number) => Math.round(v * 100)
const stats: string[] = []
const nodeKey = (p: XY) => `${Math.round(p[0] * 20)},${Math.round(p[1] * 20)}`
const degree = new Map<string, number>()
for (const r of roads) for (const e of [r.line[0], r.line[r.line.length - 1]]) degree.set(nodeKey(e), (degree.get(nodeKey(e)) ?? 0) + 1)
const roadNodes = new Map<string, { w: number; t: Tags }>()
for (const r of roads) for (const p of r.line) roadNodes.set(nodeKey(p), { w: Math.max(r.w, roadNodes.get(nodeKey(p))?.w ?? 0), t: r.tags })

for (const id of wanted) {
  lap(id)
  const [E, N] = blockOrigin(id),
    c = new Clip(E, N),
    rect: Rings = [
      [
        [E, N],
        [E + BLOCK, N],
        [E + BLOCK, N + BLOCK],
        [E, N + BLOCK],
      ],
    ]
  const hit = (b: readonly number[], m = 14) => b[2] > E - m && b[0] < E + BLOCK + m && b[3] > N - m && b[1] < N + BLOCK + m
  const within = (p: XY) => p[0] >= E && p[0] < E + BLOCK && p[1] >= N && p[1] < N + BLOCK
  const loc = (rs: Rings) => rs.map(r => r.flatMap(p => [q(p[0] - E), q(p[1] - N)]))
  const R = roads.filter(r => hit(bounds([r.line]))),
    W = ways.filter(r => hit(bounds([r.line])) && !(r.tags.bridge && r.tags.bridge !== 'no')),
    A = areas.filter(a => hit(bounds(a.rings)))
  const paint: { s: string; r: string; p: number[][]; lvl?: number }[] = []
  const put = (s: string, r: string, rs: Rings, extra = {}) => {
    const cut = c
      .and(rs, rect)
      .filter(r => Math.abs(area(r)) > 0.15)
      .map(r => simplifyRing(r, 0.03))
    if (cut.length) paint.push({ s, r, p: loc(cut), ...extra })
  }

  /** Outer rings one way round, holes the other. */
  const wound = (rs: Rings) =>
    c.union(
      rs.map((r, i) =>
        i === 0 || !rs.some((o, j) => j < i && inRing(r[0][0], r[0][1], o))
          ? area(r) < 0
            ? [...r].reverse()
            : r
          : area(r) > 0
            ? [...r].reverse()
            : r,
      ),
    )
  // areas, biggest first; water last so it always wins over lawns
  for (const a of A) {
    let extra = {}
    if (a.s === 'water') {
      const v: number[] = []
      const b = bounds(a.rings)
      for (let i = 0; i < 400; i++) {
        const x = b[0] + (b[2] - b[0]) * ((i * 0.618034) % 1),
          y = b[1] + (b[3] - b[1]) * ((i * 0.754878) % 1)
        if (inside(x, y, a.rings)) {
          const h = dgm.at(x, y)
          if (!Number.isNaN(h)) v.push(h)
        }
      }
      v.sort((x, y) => x - y)
      extra = { lvl: q(v[Math.floor(v.length * 0.3)] ?? dgm.at(a.rings[0][0][0], a.rings[0][0][1])) }
    }
    put(a.s, a.r, wound(a.rings), extra)
  }
  /** The deck carries the road. Painting it on the ground below as well would dam a river and lay kerbs across the paths there. */
  const under = c.union(hanging.filter(b => hit(b.box)).flatMap(b => c.ribbon(b.line, b.w + 6, false))),
    clear = (rs: Rings) => (under.length ? c.diff(rs, under) : rs)
  // pavements beside carriageways
  const roadU = (() => {
    const u = c.union(R.flatMap(r => c.ribbon(r.line, r.w))),
      closed = c.grow(c.grow(u, 3.2), -3.2),
      fil = c.diff(closed, u).filter(r => Math.abs(area(r)) < 28)
    return c.union([...u, ...fil])
  })()
  const flank = R.filter(r => r.tags.sidewalk !== 'no' && r.tags.highway !== 'living_street').flatMap(r => {
    const s = r.tags.sidewalk ?? (r.tags['sidewalk:both'] === 'separate' ? 'separate' : 'both')
    return s === 'separate'
      ? c.ribbon(r.line, r.w + 1.6)
      : s === 'left' || s === 'right'
        ? [...c.ribbon(offsetLine(r.line, (s === 'left' ? 1 : -1) * (r.w / 2 + 1.1)), 2.4), ...c.ribbon(r.line, r.w + 0.5)]
        : c.ribbon(r.line, r.w + 4.4)
  })
  put('paving', 'walk', clear(c.union(flank)))
  // paths, grouped by surface, then service lanes, cycleways, carriageways
  const groups = new Map<string, Rings>(),
    add = (k: string, rs: Rings) => groups.set(k, [...(groups.get(k) ?? []), ...rs])
  for (const w of W) {
    const t = w.tags,
      s = SURFACE[t.surface],
      cyc = t.highway === 'cycleway'
    if (cyc)
      add(
        `4|${s === 'asphalt' && !/red/.test(t['surface:colour'] ?? t.colour ?? 'red') ? 'asphalt' : 'paving-red'}|walk`,
        c.ribbon(w.line, w.w),
      )
    else if (t.highway === 'service') add(`3|${s ?? 'asphalt'}|lane`, c.ribbon(w.line, w.w))
    else if (t.highway === 'steps') add('2|steps|walk', c.ribbon(w.line, w.w, false))
    else
      add(
        `2|${s ?? (t.highway === 'path' || t.highway === 'track' ? 'compacted' : 'paving')}|${s === 'compacted' || s === 'gravel' || s === 'dirt' ? 'path' : 'walk'}`,
        c.ribbon(w.line, w.w),
      )
  }
  for (const k of [...groups.keys()].sort()) {
    const [, s, r] = k.split('|')
    put(s, r, c.union(groups.get(k)!))
  }
  const setts = c.union(R.filter(r => SURFACE[r.tags.surface] === 'sett').flatMap(r => c.ribbon(r.line, r.w))),
    smooth = c.diff(roadU, setts)
  put('asphalt', 'road', clear(smooth))
  put('sett', 'road', clear(setts))
  // The game brakes a car wherever the map says water, even on a bridge above it. Until engine/drive.ts looks at the height as well, a strip
  // of carriageway stays there. It is narrower than the deck, so that from above the deck hides it.
  put(
    'asphalt',
    'road',
    c.and(
      c.union(hanging.filter(b => hit(b.box)).flatMap(b => c.ribbon(b.line, b.w - 1, false))),
      c.union(A.filter(a => a.s === 'water').flatMap(a => wound(a.rings))),
    ),
  )

  // dropped kerbs: where a path, lane or crossing meets a carriageway
  const drops: number[][] = [],
    dropAt = (p: XY, r: number) => {
      if (p[0] > E - 6 && p[0] < E + BLOCK + 6 && p[1] > N - 6 && p[1] < N + BLOCK + 6) drops.push([q(p[0] - E), q(p[1] - N), q(r)])
    }
  for (const w of W)
    w.line.forEach((p, i) => {
      const rn = roadNodes.get(nodeKey(p))
      if (rn) dropAt(p, rn.w / 2 + Math.max(1.6, w.w / 2 + 0.8))
    })
  // lane markings
  const marks: { k: string; w: number; p: number[] }[] = [],
    markCut = (k: string, w: number, l: XY[]) => {
      let run: XY[] = []
      const flush = () => {
        if (run.length > 1) marks.push({ k, w: q(w), p: run.flatMap(p => [q(p[0] - E), q(p[1] - N)]) })
        run = []
      }
      for (const s of walk(l, 1, 0)) within(s.p) && !hanging.some(b => nearestOn(s.p, b.line).d < b.w / 2) ? run.push(s.p) : flush()
      flush()
    }
  for (const r of R) {
    const t = r.tags,
      lanes = num(t.lanes) ?? (['secondary', 'primary', 'tertiary'].includes(t.highway) ? 2 : 0),
      L = lengthOf(r.line)
    if (lanes < 2 || L < 9 || SURFACE[t.surface] === 'sett') continue
    const j0 = (degree.get(nodeKey(r.line[0])) ?? 0) > 2 ? 7 : 0,
      j1 = (degree.get(nodeKey(r.line[r.line.length - 1])) ?? 0) > 2 ? 7 : 0,
      l = trim(r.line, j0, L - j1)
    if (l.length < 2) continue
    for (let i = 1; i < lanes; i++) {
      const off = -r.w / 2 + (r.w * i) / lanes,
        mid = !oneWay(t) && i === Math.round(lanes / 2)
      markCut(mid && lanes > 2 ? 'solid' : 'dash', 0.12, offsetLine(l, off))
    }
  }
  const art: [number, number, string][] = [],
    props: (string | number)[][] = [],
    prop = (k: string, p: XY, deg = 0, ...x: number[]) => {
      if (within(p) && !afloat(p)) props.push([k, q(p[0] - E), q(p[1] - N), Math.round(((deg % 360) + 360) % 360), ...x])
    }
  const roadAt = (p: XY, d = 9) => {
    let b: { d: number; q: XY; t: XY; r: (typeof R)[0] } | null = null
    for (const r of R) {
      const n = nearestOn(p, r.line)
      if (n.d < d && (!b || n.d < b.d)) b = { ...n, r }
    }
    return b
  }
  const deg = (t: XY) => (Math.atan2(t[0], t[1]) * 180) / Math.PI // compass bearing
  for (const n of nodes) {
    if (n.at[0] < E - 8 || n.at[0] > E + BLOCK + 8 || n.at[1] < N - 8 || n.at[1] > N + BLOCK + 8) continue
    const t = n.tags
    if (t.highway === 'crossing') {
      const r = roadAt(n.at, 1.5)
      if (r) {
        dropAt(n.at, r.r.w / 2 + 2.4)
        const half = r.r.w / 2,
          nrm: XY = [-r.t[1], r.t[0]],
          kind =
            t.crossing === 'zebra' || t['crossing:markings'] === 'zebra' || t.crossing_ref === 'zebra'
              ? 'zebra'
              : t.crossing === 'traffic_signals' || t['crossing:markings'] === 'dashes'
                ? 'furt'
                : ''
        if (kind && within(n.at))
          marks.push({
            k: kind,
            w: 350,
            p: [n.at[0] - nrm[0] * half - E, n.at[1] - nrm[1] * half - N, n.at[0] + nrm[0] * half - E, n.at[1] + nrm[1] * half - N].map(q),
          })
        if (t.crossing === 'traffic_signals')
          for (const s of [1, -1])
            prop(
              'signal-ped',
              [n.at[0] + nrm[0] * s * (half + 0.7) + r.t[0] * 1.9, n.at[1] + nrm[1] * s * (half + 0.7) + r.t[1] * 1.9],
              deg([-nrm[0] * s, -nrm[1] * s]),
            )
      }
    } else if (t.highway === 'traffic_signals') {
      const r = roadAt(n.at, 1.5)
      if (r)
        for (const s of oneWay(r.r.tags)
          ? [r.r.tags.oneway === '-1' ? -1 : 1]
          : t['traffic_signals:direction'] === 'backward'
            ? [-1]
            : t['traffic_signals:direction'] === 'forward'
              ? [1]
              : [1, -1]) {
          const f: XY = [r.t[0] * s, r.t[1] * s],
            right: XY = [f[1], -f[0]],
            half = r.r.w / 2
          prop('signal', [n.at[0] + right[0] * (half + 0.6), n.at[1] + right[1] * (half + 0.6)], deg([-f[0], -f[1]]))
          if (within(n.at))
            marks.push({
              k: 'stop',
              w: 50,
              p: [
                n.at[0] + right[0] * (oneWay(r.r.tags) ? -half : 0.1) - f[0] - E,
                n.at[1] + right[1] * (oneWay(r.r.tags) ? -half : 0.1) - f[1] - N,
                n.at[0] + right[0] * half - f[0] - E,
                n.at[1] + right[1] * half - f[1] - N,
              ].map(q),
            })
        }
    } else if (t.highway === 'street_lamp')
      prop(
        /bent/.test(t.lamp_mount ?? '') || roadAt(n.at, 7)?.r.tags.highway === 'secondary' ? 'lamp-road' : 'lamp-park',
        n.at,
        deg((roadAt(n.at, 12) ? [roadAt(n.at, 12)!.q[0] - n.at[0], roadAt(n.at, 12)!.q[1] - n.at[1]] : [0, 1]) as XY),
      )
    else if (t.amenity === 'bench') {
      let d = num(t.direction)
      if (d === undefined) {
        let b = { d: 9, q: [n.at[0], n.at[1] + 1] as XY }
        for (const w of W) {
          const m = nearestOn(n.at, w.line)
          if (m.d < b.d) b = m
        }
        d = deg([b.q[0] - n.at[0], b.q[1] - n.at[1]])
      }
      prop(t.backrest === 'no' ? 'bench-flat' : 'bench', n.at, d)
    } else if (t.amenity === 'waste_basket') prop('bin', n.at)
    else if (t.amenity === 'bicycle_parking') {
      const r = roadAt(n.at, 14)
      prop('bikes', n.at, r ? deg(r.t) : 0, Math.min(40, num(t.capacity) ?? 8))
    } else if (t.barrier === 'bollard') prop('bollard', n.at)
    else if (t.barrier === 'lift_gate') {
      const w = W.find(w => nearestOn(n.at, w.line).d < 1)
      prop('lift-gate', n.at, w ? deg(nearestOn(n.at, w.line).t) : 0, q(w?.w ?? 3.5))
    } else if (t.man_made === 'flagpole') prop('flagpole', n.at)
    else if (t.man_made === 'street_cabinet') prop('cabinet', n.at, deg(roadAt(n.at, 12)?.t ?? [0, 1]))
    else if (t.amenity === 'post_box') prop('postbox', n.at, deg(roadAt(n.at, 14)?.t ?? [0, 1]) + 90)
    else if (t.public_transport === 'platform' || (t.highway === 'bus_stop' && t.public_transport !== 'stop_position')) {
      // where people wait; a stop position is the spot on the carriageway where the bus halts
      const r = roadAt(n.at, 12)
      prop('bus-stop', n.at, r ? deg([r.q[0] - n.at[0], r.q[1] - n.at[1]]) : 0)
    } else if (t.advertising === 'column') prop('ad-column', n.at)
    else if (t.tourism === 'information' && t.information !== 'office') prop('info-board', n.at, num(t.direction) ?? 0)
    else if (t.tourism === 'artwork') {
      if (within(n.at)) art.push([q(n.at[0] - E), q(n.at[1] - N), t.name ?? t.artist_name ?? 'work of art'])
    } // spec/RULES.md: noted, never built by a machine
    else if (t.historic === 'memorial' && !['plaque', 'stolperstein', 'plate', 'tree', 'bench', 'building'].includes(t.memorial))
      prop('memorial', n.at)
    else if (t.amenity === 'vending_machine' && /parking/.test(t.vending ?? '')) prop('ticket-machine', n.at)
    else if (t.emergency === 'fire_hydrant' && t['fire_hydrant:type'] === 'pillar') prop('hydrant', n.at)
  }
  const lines: { k: string; h: number; w: number; p: number[] }[] = []
  for (const f of osm)
    if ((f.type === 'line' || f.type === 'area') && ['hedge', 'fence', 'wall', 'retaining_wall', 'guard_rail'].includes(f.tags.barrier)) {
      const l = f.type === 'line' ? f.line : [...f.rings[0], f.rings[0][0]]
      if (!hit(bounds([l]), 0)) continue
      let run: XY[] = []
      const h = num(f.tags.height) ?? (f.tags.barrier === 'hedge' ? 1.3 : f.tags.barrier === 'fence' ? 1.4 : 1.6),
        flush = () => {
          if (run.length > 1)
            lines.push({
              k: f.tags.barrier === 'retaining_wall' ? 'wall' : f.tags.barrier,
              h: q(h),
              w: q(num(f.tags.width) ?? (f.tags.barrier === 'hedge' ? 0.8 : f.tags.barrier === 'wall' ? 0.3 : 0.06)),
              p: run.flatMap(p => [q(p[0] - E), q(p[1] - N)]),
            })
          run = []
        }
      const dense = l.flatMap((p, i) =>
        i
          ? (() => {
              const a = l[i - 1],
                L = Math.hypot(p[0] - a[0], p[1] - a[1]),
                n = Math.max(1, Math.ceil(L / 4))
              return Array.from({ length: n }, (_, k) => [a[0] + ((p[0] - a[0]) * (k + 1)) / n, a[1] + ((p[1] - a[1]) * (k + 1)) / n] as XY)
            })()
          : [p],
      )
      for (const p of dense) within(p) ? run.push(p) : flush()
      flush()
    }
  // street lamps where nobody mapped any
  for (const r of R)
    if (r.tags.lit !== 'no' && ['residential', 'tertiary', 'secondary', 'living_street'].includes(r.tags.highway))
      walk(r.line, 32, 12).forEach((s, i) => {
        const side = i % 2 ? 1 : -1,
          p: XY = [s.p[0] - s.t[1] * side * (r.w / 2 + 0.7), s.p[1] + s.t[0] * side * (r.w / 2 + 0.7)]
        if (
          !within(p) ||
          nodes.some(n => n.tags.highway === 'street_lamp' && Math.hypot(n.at[0] - p[0], n.at[1] - p[1]) < 22) ||
          R.some(o => o !== r && nearestOn(p, o.line).d < o.w / 2 + 0.3) ||
          inBuilding(p[0], p[1], 0.3)
        )
          return
        prop(
          r.tags.highway === 'secondary' || r.tags.highway === 'tertiary' ? 'lamp-road' : 'lamp-old',
          p,
          deg([s.t[1] * side, -s.t[0] * side]),
        )
      })

  // parked cars: along aisles inside mapped car parks, then street-side bays
  const cars: number[][] = [],
    taken: XY[] = [],
    rnd = (x: number, y: number) => {
      const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
      return v - Math.floor(v)
    }
  const aisles = W.filter(w => w.tags.highway === 'service')
  const park = (p: XY, bearing: number, occ: number) => {
    if (
      !within(p) ||
      rnd(p[0], p[1]) > occ ||
      taken.some(o => Math.hypot(o[0] - p[0], o[1] - p[1]) < 2.35) ||
      inBuilding(p[0], p[1], 1) ||
      trees.some(t => Math.abs(t.at[0] - p[0]) < 1.5 && Math.abs(t.at[1] - p[1]) < 1.5)
    )
      return
    taken.push(p)
    cars.push([
      q(p[0] - E),
      q(p[1] - N),
      Math.round(bearing + (rnd(p[1], p[0]) > 0.75 ? 180 : 0) + (rnd(p[0] * 3, p[1]) - 0.5) * 3),
      Math.floor(rnd(p[0] * 7, p[1] * 3) * 1e4),
    ])
  }
  for (const a of A)
    if (a.tags.amenity === 'parking' && a.r === 'lane') {
      const inside4 = (p: XY, t: XY) =>
        [
          [2.1, 0.8],
          [2.1, -0.8],
          [-2.1, 0.8],
          [-2.1, -0.8],
        ].every(([f, s]) => inside(p[0] + t[0] * f - t[1] * s, p[1] + t[1] * f + t[0] * s, a.rings))
      let used = 0
      for (const w of aisles)
        for (const s of walk(w.line, 2.55, 1.6))
          for (const side of [1, -1]) {
            const t: XY = [-s.t[1] * side, s.t[0] * side],
              p: XY = [s.p[0] + t[0] * 5.2, s.p[1] + t[1] * 5.2]
            if (inside4(p, t) && !aisles.some(o => nearestOn(p, o.line).d < 3.6)) {
              used++
              park(p, deg(t), 0.68)
            }
          }
      if (!used) {
        // no aisles mapped: rows along the longest edge
        const r = a.rings[0]
        let k = 0,
          best = 0
        r.forEach((p, i) => {
          const n = r[(i + 1) % r.length],
            L = Math.hypot(n[0] - p[0], n[1] - p[1])
          if (L > best) {
            best = L
            k = i
          }
        })
        const o = r[k],
          n = r[(k + 1) % r.length],
          u: XY = [(n[0] - o[0]) / best, (n[1] - o[1]) / best],
          v: XY = area(r) > 0 ? [-u[1], u[0]] : [u[1], -u[0]],
          depth = Math.max(...r.map(p => (p[0] - o[0]) * v[0] + (p[1] - o[1]) * v[1]))
        if (depth < 3.6)
          for (let x = 3; x < best - 2.4; x += 5.6)
            park([o[0] + u[0] * x + (v[0] * depth) / 2, o[1] + u[1] * x + (v[1] * depth) / 2], deg(u), 0.7)
        else
          for (let y = 2.6, i = 0; y < depth - 2; y += i++ % 2 ? 5.1 : 11.2)
            for (let x = -40; x < best + 40; x += 2.55) {
              const p: XY = [o[0] + u[0] * x + v[0] * y, o[1] + u[1] * x + v[1] * y]
              if (inside4(p, v)) park(p, deg(v), 0.66)
            }
      }
    }
  for (const r of R)
    for (const [side, k] of [
      [1, 'left'],
      [-1, 'right'],
    ] as const) {
      const m = r.tags[`parking:${k}`] ?? r.tags['parking:both']
      if (!m || m === 'no' || m === 'separate') continue
      const o = m === 'street_side' ? r.w / 2 + 1.1 : r.w / 2 - 1.05
      for (const s of walk(r.line, 6, 9)) park([s.p[0] - s.t[1] * side * o, s.p[1] + s.t[0] * side * o], deg(s.t), 0.72)
    }

  // buildings owned by this block
  const mine = blds
    .filter(b => within(b.at) && !spans.includes(b))
    .map(b => {
      const cm = (r: number[][]) => r.flatMap(p => [q(p[0] - E), q(p[1] - N), q(p[2])]),
        t = b.tags
      const tags: Tags = {}
      for (const k of [
        'building',
        'building:levels',
        'building:material',
        'building:colour',
        'roof:material',
        'roof:colour',
        'roof:levels',
        'start_date',
        'amenity',
        'historic',
        'addr:street',
        'addr:housenumber',
      ])
        if (t[k]) tags[k] = t[k]
      return {
        id: b.id,
        ...(b.parent ? { parent: b.parent } : {}),
        ...((t.name ?? b.name) ? { name: t.name ?? b.name } : {}),
        cls: b.useClass,
        use: b.use,
        rt: b.roofType,
        h: q(b.height),
        z: q(b.base),
        ...(Object.keys(tags).length ? { t: tags } : {}),
        ...(b.shops.length ? { shops: b.shops.map(s => [s.kind, q(s.at[0] - E), q(s.at[1] - N)]) } : {}),
        foot: loc(b.foot.map(r => r)),
        walls: b.faces.filter(f => f.kind === 'wall').map(f => cm(f.rings[0])),
        roofs: b.faces.filter(f => f.kind === 'roof').map(f => f.rings.map(cm)),
      }
    })
  const near = blds
    .filter(b => !within(b.at) && !spans.includes(b) && hit(b.box, 6))
    .map(b => ({ h: q(b.height), z: q(b.base), foot: loc(b.foot) })) // neighbours, so windows never open onto a party wall
  const tr = trees
    .filter(t => within(t.at))
    .map(t => [q(t.at[0] - E), q(t.at[1] - N), Math.round(t.h * 10), Math.round(t.r * 10), t.genus || 0])
  // terrain on a 2 m grid, centimetres above the block's lowest point
  const S = 126,
    z = new Float64Array(S * S)
  let lo = Infinity
  for (let j = 0; j < S; j++)
    for (let i = 0; i < S; i++) {
      let v = dgm.at(Math.min(E + i * 2, E + 249.99), Math.min(N + j * 2, N + 249.99))
      if (Number.isNaN(v)) v = 60
      z[j * S + i] = v
      lo = Math.min(lo, v)
    }
  const zi = new Int16Array(S * S)
  z.forEach((v, i) => (zi[i] = Math.round((v - lo) * 100)))
  const names = R.filter(r => r.tags.name)
    .map(r => ({
      n: r.tags.name,
      c: r.tags.highway,
      p: r.line.filter(p => p[0] > E - 60 && p[0] < E + 310 && p[1] > N - 60 && p[1] < N + 310).flatMap(p => [q(p[0] - E), q(p[1] - N)]),
    }))
    .filter(r => r.p.length > 3)
  const places = osm.flatMap(f => {
    const n = f.tags.name
    if (
      !n ||
      !(
        f.tags.tourism ||
        f.tags.historic ||
        f.tags.amenity === 'place_of_worship' ||
        f.tags.leisure === 'park' ||
        f.tags.leisure === 'garden' ||
        f.tags.building === 'university' ||
        f.tags.place === 'square'
      )
    )
      return []
    const at =
      f.type === 'node'
        ? f.at
        : f.type === 'area'
          ? (() => {
              const b = bounds(f.rings)
              return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] as XY
            })()
          : null
    return at && within(at) && f.tags.tourism !== 'information'
      ? [[n, q(at[0] - E), q(at[1] - N), f.tags.tourism ?? f.tags.historic ?? f.tags.leisure ?? f.tags.amenity ?? 'place']]
      : []
  })
  const deck = decks
    .filter(b => within(b.line[0]))
    .map(b => ({
      w: q(b.w),
      k: b.tags.highway,
      s: SURFACE[b.tags.surface] ?? 'asphalt',
      p: b.p.flatMap(p => [q(p[0] - E), q(p[1] - N), q(p[2])]),
    }))
  const cover =
    mine.reduce(
      (a, b) =>
        a +
        Math.abs(
          areaOf(
            b.foot.slice(0, 1).map(r => {
              const o: XY[] = []
              for (let i = 0; i < r.length; i += 2) o.push([r[i] / 100, r[i + 1] / 100])
              return o
            }),
          ),
        ),
      0,
    ) /
    (BLOCK * BLOCK)
  const out = {
    v: 1,
    id,
    e: E,
    n: N,
    cover: +cover.toFixed(3),
    terrain: { step: 2, size: S, lo: q(lo), z: Buffer.from(zi.buffer).toString('base64') },
    paint,
    drops,
    marks,
    buildings: mine,
    near,
    trees: tr,
    props,
    lines,
    cars,
    bridges: deck,
    roads: names,
    places,
    ...(art.length ? { art } : {}),
  }
  const dir = path.join(root, 'world', cityArg, id)
  fs.mkdirSync(dir, { recursive: true })
  const js = JSON.stringify(out).replace(
    /("(?:paint|drops|marks|buildings|near|trees|props|lines|cars|bridges|roads|places|art)":)/g,
    '\n$1',
  )
  fs.writeFileSync(path.join(dir, 'survey.json'), js + '\n')
  stats.push(
    `${id} ${(js.length / 1024).toFixed(0)}kB bld ${mine.length} paint ${paint.length} trees ${tr.length} props ${props.length} cars ${cars.length} marks ${marks.length}`,
  )
}
console.log(stats.join('\n'))
