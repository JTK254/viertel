// Draws the outlines around the city for the start page: all Länder and districts of Germany, much simplified, with how many blocks each would be.
//   node pipeline/germany.ts
// Source: © BKG, Verwaltungsgebiete 1:2 500 000, dl-de/by-2-0. Output: site/germany.json. Needed again only when borders change.
import fs from 'node:fs'
import { ROOT } from '../tools/world.ts'
import { BLOCK } from './geo.ts'

type Ring = [number, number][]
type Feature = {
  properties: { ags: string; gen: string; bez?: string; /** 9 is land, the others are sea and lakes */ gf: number }
  geometry: { type: 'Polygon'; coordinates: Ring[] } | { type: 'MultiPolygon'; coordinates: Ring[][] }
}
/** One Land or district. `r` holds its rings and `c` a point well inside, both in EPSG:25832: rings in tens of metres, the rest in metres. */
export type Area = { k: string; n: string; z?: string; b: number; c: [number, number]; w: number; r: number[][] }

const load = async (what: string): Promise<Feature[]> => {
  const r = await fetch(
    `https://sgx.geodatenzentrum.de/wfs_vg2500?service=WFS&version=2.0.0&request=GetFeature&typeNames=vg2500:vg2500_${what}&outputFormat=application/json&srsName=EPSG:25832`,
  )
  if (!r.ok) throw new Error(`BKG answers ${r.status}`)
  return ((await r.json()) as { features: Feature[] }).features.filter(f => f.properties.gf === 9)
}
const size = (r: Ring) =>
  Math.abs(
    r.reduce((a, p, i) => {
      const q = r[(i + 1) % r.length]
      return a + p[0] * q[1] - q[0] * p[1]
    }, 0),
  ) / 2
/** Douglas–Peucker for a closed ring, cut in two at the corner farthest from its start. */
function thin(p: Ring, d: number): Ring {
  if (p.length < 4) return p
  const keep = new Set([0, p.length - 1]),
    away = (q: [number, number]) => Math.hypot(q[0] - p[0][0], q[1] - p[0][1]),
    far = p.reduce((a, q, i) => (away(q) > away(p[a]) ? i : a), 0),
    todo = [
      [0, far],
      [far, p.length - 1],
    ]
  keep.add(far)
  while (todo.length) {
    const [a, b] = todo.pop()!,
      dx = p[b][0] - p[a][0],
      dy = p[b][1] - p[a][1],
      l = Math.hypot(dx, dy) || 1
    let most = 0,
      k = 0
    for (let i = a + 1; i < b; i++) {
      const q = Math.abs((p[i][0] - p[a][0]) * dy - (p[i][1] - p[a][1]) * dx) / l
      if (q > most) {
        most = q
        k = i
      }
    }
    if (most > d) {
      keep.add(k)
      todo.push([a, k], [k, b])
    }
  }
  return p.filter((_, i) => keep.has(i))
}
/** A place for the name: the point of a coarse grid that lies farthest from every border. Brandenburg must not get its name in Berlin. */
function middle(rings: Ring[]): [number, number] {
  const x = rings[0].map(p => p[0]),
    y = rings[0].map(p => p[1]),
    [x0, x1, y0, y1] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)],
    edges = rings.map(r => thin(r, 1500)).flatMap(r => r.map((p, i) => [p, r[(i + 1) % r.length]] as const))
  let best = -1,
    at: [number, number] = [x0, y0]
  for (let i = 1; i < 16; i++)
    for (let j = 1; j < 16; j++) {
      const X = x0 + ((x1 - x0) * i) / 16,
        Y = y0 + ((y1 - y0) * j) / 16
      let inside = false,
        d = Infinity
      for (const [a, b] of edges) {
        if (a[1] > Y !== b[1] > Y && X < ((b[0] - a[0]) * (Y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside
        const L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1,
          u = Math.max(0, Math.min(1, ((X - a[0]) * (b[0] - a[0]) + (Y - a[1]) * (b[1] - a[1])) / L))
        d = Math.min(d, Math.hypot(X - a[0] - u * (b[0] - a[0]), Y - a[1] - u * (b[1] - a[1])))
      }
      if (inside && d > best) {
        best = d
        at = [Math.round(X), Math.round(Y)]
      }
    }
  return at
}
function areas(features: Feature[]): Area[] {
  const out = new Map<string, Area & { m2: number }>()
  for (const { properties: p, geometry: g } of features) {
    const parts = g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates],
      big = parts.reduce((a, b) => (size(b[0]) > size(a[0]) ? b : a)),
      x = big[0].map(q => q[0]),
      o = out.get(p.ags) ?? {
        k: p.ags,
        n: p.gen,
        ...(p.ags.length > 2 ? { z: p.bez } : {}),
        b: 0,
        c: middle(big),
        w: Math.round(Math.max(...x) - Math.min(...x)),
        r: [],
        m2: 0,
      }
    for (const rings of parts) {
      o.m2 += size(rings[0]) - rings.slice(1).reduce((a, h) => a + size(h), 0)
      // finer here in North Rhine-Westphalia, where one looks closer; islands under 4 km² are left out
      for (const r of rings)
        if (size(r) > 4e6) o.r.push(thin(r, p.ags.startsWith('05') ? 250 : 700).flatMap(q => q.map(v => Math.round(v / 10))))
    }
    out.set(p.ags, o)
  }
  return [...out.values()].map(({ m2, ...a }) => ({ ...a, b: Math.round(m2 / BLOCK ** 2) }))
}
if (import.meta.main) {
  const land = areas(await load('lan')),
    kreis = areas(await load('krs')),
    file = `${ROOT}/site/germany.json`
  fs.writeFileSync(file, JSON.stringify({ source: '© BKG (2026) dl-de/by-2-0, simplified', land, kreis }) + '\n')
  console.log(
    `${land.length} Länder, ${kreis.length} districts, ${land.reduce((a, l) => a + l.b, 0)} blocks, ${(fs.statSync(file).size / 1024).toFixed(0)} kB`,
  )
}
