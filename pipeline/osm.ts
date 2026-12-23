// OpenStreetMap extract (Overpass "out geom" JSON) → projected features.
import fs from 'node:fs'
import { utm32 } from './geo.ts'
export type XY = [number, number]
export type Tags = Record<string, string>
export type Feature = { id: string; tags: Tags } & (
  { type: 'node'; at: XY } | { type: 'line'; line: XY[]; closed: boolean } | { type: 'area'; rings: XY[][] }
)

const AREA_KEYS = [
  'building',
  'building:part',
  'landuse',
  'leisure',
  'natural',
  'amenity',
  'tourism',
  'area:highway',
  'place',
  'historic',
  'man_made',
  'water',
  'shop',
]
const isArea = (t: Tags) =>
  t.area === 'yes' || 'area:highway' in t || (t.area !== 'no' && !t.highway && !t.barrier && AREA_KEYS.some(k => k in t))

/** Joins the member ways of a multipolygon into closed rings. */
function stitch(ways: XY[][]): XY[][] {
  const key = (p: XY) => `${Math.round(p[0] * 100)},${Math.round(p[1] * 100)}`
  const open = ways.map(w => [...w]),
    out: XY[][] = []
  while (open.length) {
    let cur = open.pop()!
    for (let grown = true; grown && key(cur[0]) !== key(cur[cur.length - 1]);) {
      grown = false
      for (let i = 0; i < open.length; i++) {
        const w = open[i],
          e = key(cur[cur.length - 1])
        if (key(w[0]) === e) cur = cur.concat(w.slice(1))
        else if (key(w[w.length - 1]) === e) cur = cur.concat([...w].reverse().slice(1))
        else continue
        open.splice(i, 1)
        grown = true
        break
      }
    }
    if (cur.length > 3 && key(cur[0]) === key(cur[cur.length - 1])) out.push(cur.slice(0, -1))
  }
  return out
}

export function readOsm(file: string): Feature[] {
  const E = JSON.parse(fs.readFileSync(file, 'utf8')).elements as any[],
    out: Feature[] = []
  const pr = (g: any[]): XY[] => g.filter(Boolean).map(p => utm32(p.lat, p.lon))
  for (const e of E) {
    const tags: Tags = e.tags ?? {},
      id = e.type[0] + e.id
    if (e.type === 'node') out.push({ id, tags, type: 'node', at: utm32(e.lat, e.lon) })
    else if (e.type === 'way' && e.geometry) {
      const line = pr(e.geometry),
        a = e.geometry[0],
        b = e.geometry[e.geometry.length - 1]
      const closed = line.length > 3 && a && b && a.lat === b.lat && a.lon === b.lon
      if (closed && isArea(tags)) out.push({ id, tags, type: 'area', rings: [line.slice(0, -1)] })
      else out.push({ id, tags, type: 'line', line, closed })
    } else if (e.type === 'relation' && tags.type === 'multipolygon' && e.members) {
      const of = (role: string) =>
        stitch(e.members.filter((m: any) => m.type === 'way' && (m.role || 'outer') === role && m.geometry).map((m: any) => pr(m.geometry)))
      const outer = of('outer'),
        inner = of('inner')
      if (outer.length) out.push({ id, tags, type: 'area', rings: [...outer, ...inner] })
    }
  }
  return out
}
