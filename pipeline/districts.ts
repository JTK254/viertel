// Cuts a city into blocks and sorts them into its official districts.
//   node pipeline/fetch.ts city nw/muenster && node pipeline/districts.ts nw/muenster
// Input: the city's district GeoJSON in WGS 84, as named in city.json. Output: world/<city>/districts.json with every block of the city.
import fs from 'node:fs'
import { blockOrigin, blocksOfTile, utm32 } from './geo.ts'
import { cities, ROOT, type Districts } from '../tools/world.ts'

const city = process.argv[2],
  c = cities().find(c => c.path === city)
if (!c) throw new Error('usage: node pipeline/districts.ts <land/city>')
const file = `${ROOT}/.data/raw/${city.replace('/', '-')}/districts.geojson`
const cfg = c.districts
if (!cfg)
  throw new Error(
    `world/${city}/city.json needs "districts": { "url": …, "name": …, "group": …, "source": … }: where the GeoJSON is and which properties to use`,
  )
type Ring = [number, number][]
const inside = (x: number, y: number, r: Ring) => {
  let i = false
  for (let a = 0, b = r.length - 1; a < r.length; b = a++)
    if (r[a][1] > y !== r[b][1] > y && x < ((r[b][0] - r[a][0]) * (y - r[a][1])) / (r[b][1] - r[a][1]) + r[a][0]) i = !i
  return i
}
/** Douglas–Peucker: drops corners closer than `d` metres to the line between their neighbours. */
const thin = (p: Ring, d: number): Ring => {
  if (p.length < 3) return p
  const [a, b] = [p[0], p[p.length - 1]],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  let k = 0,
    far = 0
  for (let i = 1; i < p.length - 1; i++) {
    const q =
      Math.hypot(b[0] - a[0], b[1] - a[1]) < 1
        ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1])
        : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / l
    if (q > far) {
      far = q
      k = i
    }
  }
  return far <= d ? [a, b] : [...thin(p.slice(0, k + 1), d).slice(0, -1), ...thin(p.slice(k), d)]
}

/** Thins all outlines together: cut where more than two borders meet, then each piece once, so that neighbours keep sharing the same line. */
function thinAll(rings: Ring[], d: number): Ring[] {
  const k = (p: number[]) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`,
    next = new Map<string, Set<string>>(),
    done = new Map<string, Ring>()
  rings = rings.map(r => r.filter((p, i) => k(p) !== k(r[(i + 1) % r.length])))
  for (const r of rings)
    r.forEach((p, i) => {
      const s = next.get(k(p)) ?? next.set(k(p), new Set()).get(k(p))!
      s.add(k(r[(i + 1) % r.length]))
      s.add(k(r[(i + r.length - 1) % r.length]))
    })
  const piece = (l: Ring): Ring => {
    const a = l.map(k).join(' '),
      b = [...l].reverse(),
      z = b.map(k).join(' '),
      first = a < z
    const id = first ? a : z
    if (!done.has(id)) done.set(id, thin(first ? l : b, d))
    const t = done.get(id)!
    return first ? t : [...t].reverse()
  }
  return rings.map(r => {
    const at = r.findIndex(p => next.get(k(p))!.size > 2),
      q = at < 0 ? r : [...r.slice(at), ...r.slice(0, at)],
      out: Ring = []
    let from = 0
    q.push(q[0])
    for (let i = 1; i < q.length; i++)
      if (i === q.length - 1 || next.get(k(q[i]))!.size > 2) {
        out.push(...piece(q.slice(from, i + 1)).slice(0, -1))
        from = i
      }
    return out
  })
}

const list = JSON.parse(fs.readFileSync(file, 'utf8'))
  .features.map((f: any) => ({
    name: String(f.properties[cfg.name]).trim(),
    group: String(f.properties[cfg.group] ?? '').replace(/^\d+\s+/, ''),
    rings: (f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates]).map((p: any) =>
      p[0].map(([lon, lat]: number[]) => utm32(lat, lon)),
    ) as Ring[],
  }))
  .sort((a: any, b: any) => a.group.localeCompare(b.group, 'de') || a.name.localeCompare(b.name, 'de')) as {
  name: string
  group: string
  rings: Ring[]
}[]
const LETTERS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
if (list.length > LETTERS.length) throw new Error('more than 62 districts: split the city')
const all = list.flatMap(d => d.rings.flat()),
  t0 = [Math.min(...all.map(q => q[0])), Math.min(...all.map(q => q[1]))].map(v => Math.floor(v / 1000)),
  t1 = [Math.max(...all.map(q => q[0])), Math.max(...all.map(q => q[1]))].map(v => Math.floor(v / 1000)),
  tiles: Record<string, string> = {},
  count = list.map(() => 0)
for (let e = t0[0]; e <= t1[0]; e++)
  for (let n = t0[1]; n <= t1[1]; n++) {
    const code = blocksOfTile(`${e}_${n}`)
      .map(b => {
        const [x, y] = blockOrigin(b),
          k = list.findIndex(d => d.rings.some(r => inside(x + 125, y + 125, r)))
        if (k >= 0) count[k]++
        return k < 0 ? '.' : LETTERS[k]
      })
      .join('')
    if (/[^.]/.test(code)) tiles[`${e}_${n}`] = code
  }
const lines = thinAll(
  list.flatMap(d => d.rings),
  5,
)
let at = 0
const out: Districts = {
  source: cfg.source,
  districts: list.map((d, k) => ({
    key: LETTERS[k],
    name: d.name,
    group: d.group,
    blocks: count[k],
    rings: d.rings
      .map(() => lines[at++])
      .filter(r => r.length > 3)
      .map(r => r.map(q => q.map(Math.round) as [number, number])),
  })),
  tiles,
}
fs.writeFileSync(
  `${ROOT}/world/${city}/districts.json`,
  '{\n' +
    `"source": ${JSON.stringify(out.source)},\n"districts": [\n${out.districts.map(d => JSON.stringify(d)).join(',\n')}\n],\n"tiles": {\n${Object.entries(
      tiles,
    )
      .map(([t, c]) => `"${t}": "${c}"`)
      .join(',\n')}\n}\n}\n`,
)
console.log(`${c.name}: ${list.length} districts, ${count.reduce((a, b) => a + b, 0)} blocks on ${Object.keys(tiles).length} tiles`)
