// Runs landmark programs and stores their geometry.
//   node tools/landmark.ts 404_5757_c4/schloss      build one, print its size, heights and problems
// The dev server, the site build and the checks call landmarkFile(), which reuses results until the program or the kit changes.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { registerHooks } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { gunzipSync, gzipSync } from 'node:zlib'
import { terrainOf } from '../kit/ground.ts'
import { decode, encode, Part, weigh, type Landmark } from '../kit/landmark.ts'
import { broken, insideOut } from '../kit/lint.ts'
import { facing } from '../kit/shapes.ts'
import { vet } from './vet.ts'
import { BLOCK_ID, cities, help, recipeOf, ROOT, surveyOf } from './world.ts'

const CACHE = `${ROOT}/.data/landmarks`,
  run = promisify(execFile)
export const slugOf = (src: string) => path.basename(src, '.ts')
const kitHash = () => {
  const h = createHash('sha1')
  for (const f of ['landmark', 'vet']) h.update(fs.readFileSync(`${ROOT}/tools/${f}.ts`))
  for (const f of fs.readdirSync(`${ROOT}/kit`).sort()) h.update(fs.readFileSync(`${ROOT}/kit/${f}`))
  return h.digest('hex')
}
let kit = { at: 0, hash: '' }
/** Path of the finished geometry, building it first if needed. Landmark programs come from strangers: they are read by vet.ts and then run in their own process that may read the project and write the cache, nothing else. */
export async function landmarkFile(city: string, block: string, src: string, fine: boolean): Promise<string> {
  if (Date.now() - kit.at > 1500) kit = { at: Date.now(), hash: kitHash() }
  const dir = `${ROOT}/world/${city}/${block}/landmarks`,
    files = fs
      .readdirSync(dir)
      .filter(f => f.endsWith('.ts'))
      .sort()
      .map(f => [f, fs.readFileSync(`${dir}/${f}`, 'utf8')]),
    h = createHash('sha1').update(kit.hash)
  for (const [, t] of files) h.update(t)
  h.update(fs.readFileSync(`${ROOT}/world/${city}/${block}/survey.json`))
  const file = `${CACHE}/${block}-${slugOf(src)}${fine ? '' : '.far'}-${h.digest('hex').slice(0, 12)}.bin`
  if (fs.existsSync(file)) return file
  for (const [f, t] of files) {
    const bad = await vet(t)
    if (bad.length) throw new Error(`landmarks/${f} ${bad[0]}`)
  }
  fs.mkdirSync(CACHE, { recursive: true })
  await run(
    process.execPath,
    [
      '--permission',
      '--disallow-code-generation-from-strings',
      `--allow-fs-read=${ROOT}`,
      `--allow-fs-read=${fs.realpathSync(`${ROOT}/node_modules`)}`, // in a second worktree this is often a link to the first one's
      `--allow-fs-write=${CACHE}`,
      '--disable-warning=ExperimentalWarning',
      `${ROOT}/tools/landmark.ts`,
      '--build',
      city,
      block,
      src,
      fine ? 'fine' : 'far',
      file,
    ],
    { cwd: ROOT, timeout: 60000, maxBuffer: 1 << 24, env: { PATH: process.env.PATH } },
  ).catch(e => {
    throw new Error(
      `landmark ${block}/${slugOf(src)}: ${String(e.stderr || e.message)
        .trim()
        .split('\n')
        .filter(l => !/^\s+at |^Node|^$/.test(l))
        .slice(0, 6)
        .join(' ')}`,
    )
  })
  return file
}
export const partsOf = async (city: string, block: string, fine: boolean): Promise<Part[]> =>
  Promise.all(
    (recipeOf(city, block)?.landmarks ?? []).map(async l =>
      decode(gunzipSync(fs.readFileSync(await landmarkFile(city, block, l.src, fine)))),
    ),
  )

/** Loads the program, runs it and puts the result at its place in the block. Whatever the reader above may have missed: the program can only load kit files and its neighbours, and finds no process and no network. */
async function build(city: string, block: string, src: string, fine: boolean): Promise<Part> {
  const here = pathToFileURL(`${ROOT}/world/${city}/${block}/landmarks/`).href,
    kitUrl = pathToFileURL(`${ROOT}/kit/`).href
  registerHooks({
    resolve(spec, from, next) {
      const r = next(spec, from)
      if (!r.url.startsWith(kitUrl) && !r.url.startsWith(here) && !from.parentURL?.startsWith(kitUrl))
        throw new Error(`may not load "${spec}"`)
      return r
    },
  })
  for (const k of ['process', 'fetch', 'WebSocket', 'EventSource', 'XMLHttpRequest', 'navigator'])
    Object.defineProperty(globalThis, k, { value: undefined, configurable: true, writable: true })
  const mod = (await import(`file://${ROOT}/world/${city}/${block}/landmarks/${slugOf(src)}.ts`)) as { default: Landmark },
    l = mod.default
  if (typeof l?.build !== 'function') throw new Error('the file must export default landmark({ … })')
  const t = terrainOf(surveyOf(city, block)),
    root = new Part()
  root.put(l.build({ fine }), [l.at[0], l.at[1], l.z ?? t.at(l.at[0], l.at[1]) + 0.06], facing(l.bearing))
  return root
}
export type Report = {
  /** Height of the program's z = 0 above sea level. */ z0: number
  name: string
  tris: number
  far: number
  parts: number
  kb: number
  farKb: number
  problems: string[]
}
export async function inspect(city: string, block: string, src: string): Promise<Report> {
  const name = `${block}/${slugOf(src)}`,
    problems: string[] = [],
    load = async (fine: boolean) => {
      const f = fs.readFileSync(await landmarkFile(city, block, src, fine))
      return { p: decode(gunzipSync(f)), kb: f.length / 1024 }
    },
    [a, b] = await Promise.all([load(true), load(false)]),
    seen = new Set<Part>()
  const walk = (p: Part) => {
    if (seen.has(p)) return
    seen.add(p)
    for (const [k, m] of [
      ['visible', p.m],
      ['clear', p.clear],
      ['hit', p.hit],
    ] as const) {
      const q = m.pack()
      if (broken(q)) problems.push(`part ${seen.size}: ${k} mesh has corners that are not numbers`)
      if (k !== 'visible') continue
      const w = insideOut(q)
      if (w.bad > Math.max(2, w.all * 0.002))
        problems.push(
          `part ${seen.size}: ${w.bad} of ${w.all} triangles are inside out, the first near ${w.at!.map(v => v.toFixed(2)).join(', ')}`,
        )
    }
    p.uses.forEach(u => walk(u.part))
  }
  walk(a.p)
  const parts = seen.size
  walk(b.p)
  const tris = weigh(a.p),
    far = weigh(b.p)
  if (tris > 400000) problems.push(`${tris} triangles, the limit is 400,000`)
  if (far > 8000) problems.push(`the far version has ${far} triangles, the limit is 8,000`)
  if (a.kb > 1500) problems.push(`${a.kb.toFixed(0)} kB, the limit is 1,500 kB`)
  return { z0: a.p.uses[0]?.at[2] ?? 0, name, tris, far, parts, kb: a.kb, farKb: b.kb, problems }
}

if (process.argv[2] === '--build') {
  const [, , , city, block, src, fine, file] = process.argv,
    part = await build(city, block, src, fine === 'fine')
  fs.writeFileSync(file, gzipSync(encode(part), { level: 9 }))
} else if (import.meta.filename === process.argv[1]) {
  help(import.meta.filename, !process.argv[2])
  const [block, name] = process.argv[2].replace(/\.ts$/, '').replace('/landmarks/', '/').split('/').slice(-2),
    c = cities().find(c => BLOCK_ID.test(block) && surveyOf(c.path, block)),
    slug = name ?? '',
    dir = c && `${ROOT}/world/${c.path}/${block}/landmarks`
  if (!c) {
    console.error(`There is no surveyed block "${block}". Say it like this: node tools/landmark.ts 404_5757_c4/schloss`)
    process.exit(1)
  }
  if (!fs.existsSync(`${dir}/${slug}.ts`)) {
    console.error(`There is no ${path.relative(ROOT, `${dir}/${slug}.ts`)}.`)
    process.exit(1)
  }
  const t = performance.now(),
    r = await inspect(c.path, block, slug)
  console.log(
    `${r.name}: ${r.tris.toLocaleString('en')} triangles from ${r.parts} parts, ${r.kb.toFixed(0)} kB; far version ${r.far.toLocaleString('en')} triangles, ${r.farKb.toFixed(0)} kB; ${(performance.now() - t).toFixed(0)} ms`,
  )
  const s = surveyOf(c.path, block),
    gone = recipeOf(c.path, block)?.landmarks?.find(l => slugOf(l.src) === slug)?.replaces ?? [],
    m = (v: number) => (v / 100 - r.z0).toFixed(2)
  console.log(
    `  z = 0 is ${r.z0.toFixed(2)} m above sea level.${gone.length ? '' : ' The recipe does not name a surveyed building it replaces.'}`,
  )
  for (const b of s.buildings)
    if (gone.includes(b.id)) console.log(`  The survey has ${b.id} from z ${m(b.z)} (its lowest corner) to z ${m(b.z + b.h)}.`)
  for (const p of r.problems) console.log('  problem:', p)
  process.exit(r.problems.length ? 1 : 0)
}
