// What does it look like in reality? Fetches the official aerial picture of a block, draws the plan's metre grid over it,
// and lists free photos taken there. The pictures land in .shots/ and are only for looking: they never go into the repository.
//   node tools/look.ts 404_5757_c4 [--photos 6] [--at x,y] [--radius 180]
//   --photos n   also saves the n nearest photos, small, so that an agent can open them
//   --at x,y     photos around this spot of the block instead of its middle
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { BLOCK, blockOrigin } from '../pipeline/geo.ts'
import { cities, ROOT, surveyOf } from './world.ts'

/** Aerial pictures by Land: a web map service in EPSG:25832. */
const AERIAL: Record<string, { url: string; layer: string; licence: string }> = { nw: { url: 'https://www.wms.nrw.de/geobasis/wms_nw_dop', layer: 'nw_dop_rgb', licence: 'Geobasis NRW, dl-de/zero-2-0' } }
const args = process.argv.slice(2), opt = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args.splice(i, 2)[1] }, photos = +opt('photos', '0'), spot = opt('at', '125,125').split(',').map(Number), radius = +opt('radius', '180'), block = args[0], headers = { 'user-agent': 'viertel-look' }
const c = cities().find(c => surveyOf(c.path, block ?? '')); if (!c) { console.error(block ? `There is no surveyed block ${block}.` : 'usage: node tools/look.ts <block> [--photos 6] [--at x,y]'); process.exit(1) }
const [E, N] = blockOrigin(block), pad = 8, px = 1400, S = px / (BLOCK + 2 * pad), dir = path.join(ROOT, '.shots'); fs.mkdirSync(dir, { recursive: true })
const { default: proj4 } = await import('proj4'), [lon, lat] = proj4('+proj=utm +zone=32 +ellps=GRS80 +units=m +no_defs', 'WGS84', [E + spot[0], N + spot[1]]) as number[]

async function aerial() {
  const a = AERIAL[c!.path.split('/')[0]]; if (!a) return console.log('No aerial picture service is known for this Land yet (AERIAL in tools/look.ts).')
  const r = await fetch(`${a.url}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${a.layer}&STYLES=&CRS=EPSG:25832&BBOX=${E - pad},${N - pad},${E + BLOCK + pad},${N + BLOCK + pad}&WIDTH=${px}&HEIGHT=${px}&FORMAT=image/jpeg`, { headers }), b = Buffer.from(await r.arrayBuffer()); if (!r.ok || !/image/.test(r.headers.get('content-type') ?? '')) return console.log(`The aerial picture service answered ${r.status}: ${b.toString().slice(0, 200)}`)
  let g = ''; for (let m = 0; m <= BLOCK; m += 25) { const v = (pad + m) * S, w = m % 50 ? .5 : 1.1; g += `<path d="M${v} ${pad * S}V${px - pad * S}M${pad * S} ${px - v}H${px - pad * S}" stroke="#ff3b30" stroke-width="${w}" opacity=".55"/>`; if (m % 50 === 0) g += `<text x="${v}" y="${px - 8}" text-anchor="middle">${m}</text><text x="6" y="${px - v + 5}">${m}</text>` }
  const f = path.join(dir, `aerial-${block}.jpg`); await sharp(b).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}"><g font-family="sans-serif" font-size="17" font-weight="700" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${g}</g></svg>`) }]).jpeg({ quality: 86 }).toFile(f); console.log(`${path.relative(ROOT, f)}   north is up, one red line every 25 m, same frame as tools/plan.ts (${a.licence})`)
}
type Photo = { title: string; dist: number; who: string; licence: string; url: string; thumb: string; note: string }
async function commons(): Promise<Photo[]> {
  const q = new URLSearchParams({ action: 'query', format: 'json', generator: 'geosearch', ggscoord: `${lat}|${lon}`, ggsradius: String(radius), ggsnamespace: '6', ggslimit: '40', prop: 'imageinfo|coordinates', iiprop: 'url|extmetadata', iiurlwidth: '1000', iiextmetadatafilter: 'Artist|LicenseShortName|ImageDescription', colimit: '40' })
  const j: any = await (await fetch(`https://commons.wikimedia.org/w/api.php?${q}`, { headers })).json(), plain = (s?: string) => (s ?? '').replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim()
  return Object.values(j.query?.pages ?? {}).filter((p: any) => /\.jpe?g$/i.test(p.title) && p.imageinfo?.[0]).map((p: any) => { const i = p.imageinfo[0], k = p.coordinates?.[0], d = k ? Math.hypot((k.lat - lat) * 111320, (k.lon - lon) * 111320 * Math.cos((lat * Math.PI) / 180)) : 999; return { title: p.title.slice(5), dist: Math.round(d), who: plain(i.extmetadata?.Artist?.value).slice(0, 40), licence: plain(i.extmetadata?.LicenseShortName?.value), url: i.descriptionurl, thumb: i.thumburl, note: plain(i.extmetadata?.ImageDescription?.value).slice(0, 110) } }).sort((a, b) => a.dist - b.dist)
}
const [, l] = await Promise.all([aerial(), commons().catch(e => { console.log(`Wikimedia Commons did not answer: ${e.message}`); return [] as Photo[] })])
console.log(`\n${l.length} photos on Wikimedia Commons within ${radius} m of x ${spot[0]}, y ${spot[1]}:`); for (const p of l.slice(0, 24)) console.log(`  ${String(p.dist).padStart(3)} m  ${p.title}\n         ${p.note ? p.note + '\n         ' : ''}${p.url}  (${p.who}, ${p.licence})`)
if (photos) await Promise.all(l.slice(0, photos).map(async (p, i) => { const f = path.join(dir, `photo-${block}-${i + 1}.jpg`), r = await fetch(p.thumb, { headers }); if (r.ok) { fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); console.log(`${path.relative(ROOT, f)}   ${p.title}`) } }))
console.log(`\nMore to look at: https://www.mapillary.com/app/?lat=${lat.toFixed(5)}&lng=${lon.toFixed(5)}&z=18   https://www.openstreetmap.org/#map=19/${lat.toFixed(5)}/${lon.toFixed(5)}\nspec/RULES.md says which sources are allowed. Google Maps, Street View and Earth are not.`)
