// What does it look like in reality? Fetches the official aerial picture of a block, draws the plan's metre grid over it,
// and lists free photos taken there. The pictures land in .shots/ and are only for looking: they never go into the repository.
//   node tools/look.ts 404_5757_c4 [--close x,y,r] [--photos 6] [--at x,y] [--radius 180] [--words "stable marstall"] [--links]
//   --close x,y,r  aerial picture of the r metres around this spot, sharp enough for paths, hedges and lamps
//   --all        lists every photo, also the many that were taken from one spot
//   --photos n   also saves the n nearest photos, small, so that an agent can open them
//   --at x,y     photos around this spot of the block instead of its middle
//   --words …    only photos with one of these words in title or description
//   --links      saves nothing, only prints addresses, for agents that look with a browser
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { blockOrigin } from '../pipeline/geo.ts'
import { frameOf, gridOf, PX, stepOf } from './frame.ts'
import { cities, help, ROOT, surveyOf } from './world.ts'

/** Aerial pictures by Land: a web map service in EPSG:25832. */
const AERIAL: Record<string, { url: string; layer: string; licence: string }> = {
  nw: { url: 'https://www.wms.nrw.de/geobasis/wms_nw_dop', layer: 'nw_dop_rgb', licence: 'Geobasis NRW, dl-de/zero-2-0' },
}
help(import.meta.filename)
const args = process.argv.slice(2),
  every = args.includes('--all') && !!args.splice(args.indexOf('--all'), 1),
  opt = (k: string, d: string) => {
    const i = args.indexOf(`--${k}`)
    return i < 0 ? d : args.splice(i, 2)[1]
  },
  photos = +opt('photos', '0'),
  close = opt('close', ''),
  spot = opt('at', close || '125,125')
    .split(',')
    .map(Number),
  radius = +opt('radius', '180'),
  words = opt('words', '')
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean),
  links = args.includes('--links') && !!args.splice(args.indexOf('--links'), 1),
  block = args[0],
  headers = { 'user-agent': 'viertel-look' }
const c = cities().find(c => surveyOf(c.path, block ?? ''))
if (!c) {
  console.error(
    block ? `There is no surveyed block ${block}.` : 'usage: node tools/look.ts <block> [--close x,y,r] [--photos 6] [--at x,y]',
  )
  process.exit(1)
}
const [E, N] = blockOrigin(block),
  F = frameOf(block, close || undefined),
  dir = path.join(ROOT, '.shots')
if (!links) fs.mkdirSync(dir, { recursive: true })
const { default: proj4 } = await import('proj4'),
  [lon, lat] = proj4('+proj=utm +zone=32 +ellps=GRS80 +units=m +no_defs', 'WGS84', [E + spot[0], N + spot[1]]) as number[]

async function aerial() {
  const a = AERIAL[c!.path.split('/')[0]]
  if (!a) return console.log('No aerial picture service is known for this Land yet (AERIAL in tools/look.ts).')
  const at = `${a.url}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${a.layer}&STYLES=&CRS=EPSG:25832&BBOX=${F.e},${F.n},${F.e + F.size},${F.n + F.size}&WIDTH=${PX}&HEIGHT=${PX}&FORMAT=image/jpeg`
  if (links)
    return console.log(
      `Aerial picture, north up, x ${F.e - E} to ${F.e - E + F.size}, y ${F.n - N} to ${F.n - N + F.size} (${a.licence}):\n  ${at}`,
    )
  const r = await fetch(at, { headers }),
    b = Buffer.from(await r.arrayBuffer())
  if (!r.ok || !/image/.test(r.headers.get('content-type') ?? ''))
    return console.log(`The aerial picture service answered ${r.status}: ${b.toString().slice(0, 200)}`)
  const f = path.join(dir, `aerial-${F.name}.jpg`)
  await sharp(b)
    .composite([{ input: gridOf(F) }])
    .jpeg({ quality: 86 })
    .toFile(f)
  console.log(
    `${path.relative(ROOT, f)}   north is up, one red line every ${stepOf(F)} m (${a.licence}). The game in the same frame: node tools/shot.ts --top ${block}${close ? ` --close ${close}` : ''}`,
  )
}
type Photo = {
  title: string
  dist: number
  who: string
  licence: string
  url: string
  thumb: string
  note: string
  spot: string
  more: number
}
async function commons(): Promise<Photo[]> {
  const q = new URLSearchParams({
      action: 'query',
      format: 'json',
      generator: 'geosearch',
      ggscoord: `${lat}|${lon}`,
      ggsradius: String(radius),
      ggsnamespace: '6',
      ggslimit: '150',
      prop: 'imageinfo|coordinates',
      iiprop: 'url|extmetadata',
      iiurlwidth: '1000',
      iiextmetadatafilter: 'Artist|LicenseShortName|ImageDescription',
      colimit: '150',
    }),
    pages: Record<string, any> = {}
  const plain = (s?: string) =>
    (s ?? '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&\w+;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  for (let i = 0; i < 6; i++) {
    const j: any = await (await fetch(`https://commons.wikimedia.org/w/api.php?${q}`, { headers })).json()
    for (const [k, p] of Object.entries<any>(j.query?.pages ?? {})) pages[k] = { ...pages[k], ...p }
    if (!j.continue) break
    for (const k in j.continue) q.set(k, j.continue[k])
  } // details come for 50 photos at a time
  const all: Photo[] = Object.values(pages)
    .filter((p: any) => /\.jpe?g$/i.test(p.title) && p.imageinfo?.[0])
    .map((p: any) => {
      const i = p.imageinfo[0],
        k = p.coordinates?.[0],
        d = k ? Math.hypot((k.lat - lat) * 111320, (k.lon - lon) * 111320 * Math.cos((lat * Math.PI) / 180)) : 999
      return {
        title: p.title.slice(5),
        dist: Math.round(d),
        who: plain(i.extmetadata?.Artist?.value).slice(0, 40),
        licence: plain(i.extmetadata?.LicenseShortName?.value),
        url: i.descriptionurl,
        thumb: String(i.thumburl).split('?')[0],
        note: plain(i.extmetadata?.ImageDescription?.value).slice(0, 110),
        spot: k ? `${k.lat.toFixed(4)} ${k.lon.toFixed(4)}` : p.title,
        more: 0,
      }
    })
    .filter(p => !words.length || words.some(w => `${p.title} ${p.note}`.toLowerCase().includes(w)))
    .sort((a, b) => a.dist - b.dist)
  if (every) return all
  const first = new Map<string, Photo>()
  return all.filter(p => {
    const f = first.get(p.spot + p.who)
    if (f) f.more++
    else first.set(p.spot + p.who, p)
    return !f
  }) // twenty flowers from one bed count once
}
const [, l] = await Promise.all([
  aerial(),
  commons().catch(e => {
    console.log(`Wikimedia Commons did not answer: ${e.message}`)
    return [] as Photo[]
  }),
])
console.log(
  `\nPhotos on Wikimedia Commons from ${l.length} spots within ${radius} m of x ${spot[0]}, y ${spot[1]}${words.length ? `, with ${words.join(' or ')}` : ''}:`,
)
for (const p of l.slice(0, every ? 200 : 24))
  console.log(
    `  ${String(p.dist).padStart(3)} m  ${p.title}${p.more ? `   (and ${p.more} more from this spot: --all)` : ''}\n         ${p.note ? p.note + '\n         ' : ''}${links ? p.thumb + '\n         ' : ''}${p.url}  (${p.who}, ${p.licence})`,
  )
if (photos && !links)
  await Promise.all(
    l.slice(0, photos).map(async (p, i) => {
      const f = path.join(dir, `photo-${block}-${i + 1}.jpg`),
        r = await fetch(p.thumb, { headers })
      if (r.ok) {
        fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()))
        console.log(`${path.relative(ROOT, f)}   ${p.title}`)
      }
    }),
  )
console.log(
  `\nStreet pictures: open the first link in a browser, click a green dot; the arrows walk along the street, dragging looks around. The date is in the corner.\n  https://www.mapillary.com/app/?lat=${lat.toFixed(5)}&lng=${lon.toFixed(5)}&z=18\nMap: https://www.openstreetmap.org/#map=19/${lat.toFixed(5)}/${lon.toFixed(5)}\nspec/RULES.md says which sources are allowed. Google Maps, Street View and Earth are not.`,
)
