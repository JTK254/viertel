// Downloads source data into .data/raw (never committed).
//   node pipeline/fetch.ts survey nw/muenster 404_5756    buildings, terrain, surface and map data for one square kilometre and its surveyed neighbours
//   node pipeline/fetch.ts city nw/muenster               the city's district and tree files
//   node pipeline/fetch.ts textures [name …]              Poly Haven photo materials used by kit/materials.ts
//   node pipeline/fetch.ts sky | people                   the sky picture, the characters and their motion clips
//   --dry only asks the servers what is there and how big it is.
import fs from 'node:fs'
import path from 'node:path'
import { MATERIALS } from '../kit/materials.ts'
import { cities, ROOT } from '../tools/world.ts'

const args = process.argv.slice(2),
  dry = args.includes('--dry'),
  [what, ...rest] = args.filter(a => a !== '--dry'),
  raw = path.join(ROOT, '.data/raw'),
  headers = { 'user-agent': 'viertel-pipeline' }
/** One entry per Land: where its survey office publishes buildings (LoD2), terrain and surface (1 m). A year in a file name is found by asking. */
const LAND: Record<string, { lod2(t: string): string[]; dgm1(t: string): string[]; dom1(t: string): string[] }> = (() => {
  const years = Array.from({ length: 14 }, (_, i) => new Date().getFullYear() - i),
    nw = 'https://www.opengeodata.nrw.de/produkte/geobasis'
  return {
    nw: {
      lod2: t => [`${nw}/3dg/lod2_gml/lod2_gml/LoD2_32_${t}_1_NW.gml`],
      dgm1: t => years.map(y => `${nw}/hm/dgm1_tiff/dgm1_tiff/dgm1_32_${t}_1_nw_${y}.tif`),
      dom1: t => years.map(y => `${nw}/hm/dom1_tiff/dom1_tiff/dom1_32_${t}_1_nw_${y}.tif`),
    },
  }
})()
let failed = 0
/** Takes the first address that exists. */
async function get(urls: string[], file: string, init: RequestInit = {}) {
  const to = path.join(raw, file)
  if (!dry && fs.existsSync(to) && fs.statSync(to).size) return console.log(`have     ${file}`)
  for (const u of urls)
    for (let again = 0; again < 3; again++)
      try {
        if (dry || urls.length > 1) {
          const h = await fetch(u, { method: 'HEAD', headers })
          if (h.status === 404) break
          if (dry)
            return console.log(
              `${h.ok ? 'found' : `HTTP ${h.status}`}    ${file}  ${h.headers.get('content-length') ? (+h.headers.get('content-length')! / 1e6).toFixed(1) + ' MB' : ''}  ${u}`,
            )
        }
        const r = await fetch(u, { ...init, headers })
        if (r.status === 404) break
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        const b = Buffer.from(await r.arrayBuffer())
        if (!b.length) throw new Error('empty answer')
        fs.mkdirSync(path.dirname(to), { recursive: true })
        fs.writeFileSync(`${to}.part`, b)
        fs.renameSync(`${to}.part`, to)
        return console.log(`fetched  ${file}  ${(b.length / 1e6).toFixed(1)} MB`)
      } catch (e) {
        if (again === 2) {
          console.error(`failed   ${file}: ${(e as Error).message}`)
          failed++
          return
        }
        await new Promise(r => setTimeout(r, 4000 * (again + 1)))
      }
  console.error(`missing  ${file}: nothing at ${urls[0]}`)
  failed++
}
const city = () => {
  const c = cities().find(c => c.path === rest[0])
  if (!c) throw new Error(`There is no world/${rest[0]}/city.json. See spec/SURVEY.md for starting a new city.`)
  return c
}
if (what === 'survey') {
  const c = city(),
    tile = rest[1]
  if (!/^\d+_\d+$/.test(tile ?? '')) throw new Error('usage: node pipeline/fetch.ts survey <land/city> <tile, e.g. 404_5756>')
  const src = LAND[c.path.split('/')[0]]
  if (!src)
    throw new Error(
      `Nobody has written down yet where ${c.state ?? c.path.split('/')[0]} publishes its survey data. Add it to LAND in pipeline/fetch.ts; spec/SURVEY.md says what is needed.`,
    )
  const [e, n] = tile.split('_').map(Number),
    near = [-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => `${e + a}_${n + b}`)).filter(t => t === tile || c.tiles.includes(t))
  const { default: proj4 } = await import('proj4'),
    ll = (x: number, y: number) => proj4('+proj=utm +zone=32 +ellps=GRS80 +units=m +no_defs', 'WGS84', [x, y]) as number[],
    q = [
      ll(e * 1000 - 450, n * 1000 - 450),
      ll(e * 1000 + 1450, n * 1000 - 450),
      ll(e * 1000 - 450, n * 1000 + 1450),
      ll(e * 1000 + 1450, n * 1000 + 1450),
    ]
  const box = [Math.min(...q.map(p => p[1])), Math.min(...q.map(p => p[0])), Math.max(...q.map(p => p[1])), Math.max(...q.map(p => p[0]))]
      .map(v => v.toFixed(5))
      .join(','),
    body = new URLSearchParams({ data: `[out:json][timeout:120];nwr(${box})[~"."~"."];out geom qt;` })
  await Promise.all([
    ...near.flatMap(t => [
      get(src.lod2(t), `lod2/LoD2_32_${t}_1_NW.gml`),
      get(src.dgm1(t), `dgm1/dgm1_32_${t}.tif`),
      get(src.dom1(t), `dom1/dom1_32_${t}.tif`),
    ]),
    dry
      ? console.log(`would ask OpenStreetMap (Overpass) for ${box}`)
      : get(['https://overpass-api.de/api/interpreter'], `osm/${tile}.json`, { method: 'POST', body }),
    cityFiles(c),
  ])
} else if (what === 'city') await cityFiles(city())
else if (what === 'textures')
  for (const src of rest.length ? rest : [...new Set(Object.values(MATERIALS).flatMap(m => (m as { src?: string }).src ?? []))]) {
    const j = (await (await fetch(`https://api.polyhaven.com/files/${src}`, { headers })).json()) as Record<string, any>
    for (const [k, s] of [
      ['Diffuse', 'diff'],
      ['nor_gl', 'nor'],
      ['arm', 'arm'],
    ]) {
      const u = j[k]?.['1k']?.jpg?.url
      if (u) await get([u], `textures/${src}_${s}.jpg`)
    }
  }
else if (what === 'sky') {
  const s = 'kloofendal_48d_partly_cloudy_puresky',
    j = (await (await fetch(`https://api.polyhaven.com/files/${s}`, { headers })).json()) as any
  await get([j.hdri['4k'].hdr.url], 'sky/sky_4k.hdr')
} else if (what === 'people') {
  const B = 'https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets',
    from = (dir: string, files: string[], to: string) =>
      files.map(f => get([`${B}/${dir}/${f}`], `${to}/${path.basename(f).replace('.max', '')}`))
  await Promise.all([
    // Jan's pictures in public/people are finished, his hair is drawn by code; Lena's are painted anew from hers
    ...from('Avatars/Adults/Male_Adult_08', ['Export/Male_Adult_08.fbx'], 'avatars/Male_Adult_08'),
    ...from(
      'Avatars/Professions/Sports_Female_02',
      [
        'Export/Sports_Female_02.fbx',
        ...['body_color', 'body_normal', 'head_color', 'head_normal', 'opacity_color'].map(n => `Textures/f013_${n}.tga`),
      ],
      'avatars/Sports_Female_02',
    ),
    ...['m', 'f'].flatMap(w => [
      ...from(
        'Animations/all_animations_max_motextr_xy',
        ['walk_neutral', 'run_neutral', 'run_fast_01'].map(n => `${w}_${n}.max.fbx`),
        'motion/fbx',
      ),
      ...from(
        'Animations/all_animations_max_motextr_static',
        ['idle_breathe_01', 'sit_chair_idle_neutral_01'].map(n => `${w}_${n}.max.fbx`),
        'motion/fbx',
      ),
    ]),
  ])
} else {
  console.log(
    fs
      .readFileSync(import.meta.filename, 'utf8')
      .split('\n')
      .filter(l => l.startsWith('//'))
      .map(l => l.slice(3))
      .join('\n'),
  )
  process.exit(what ? 1 : 0)
}
async function cityFiles(c: ReturnType<typeof city>) {
  const d = c.path.replace('/', '-')
  await Promise.all([c.districts && get([c.districts.url], `${d}/districts.geojson`), c.trees && get([c.trees.url], `${d}/trees.geojson`)])
}
process.exit(failed ? 1 : 0)
