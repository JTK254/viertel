// Compare this checkout with another clean revision, using the same browser and camera for each side.
//   node tools/compare.ts ../viertel-before [--software]
//   Both folders need npm ci --ignore-scripts. Open .shots/comparison/index.html after the run.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { viewFor } from './postcard.ts'
import { shoot, viewOf, type ShotResult } from './shot.ts'
import { help, ROOT } from './world.ts'

export const cameras = [
  { id: 'markt', name: 'Prinzipalmarkt', view: '405715.5,5757652,61.7075,24,5,68' },
  { id: 'cafe', name: 'Frauenstraße 24', view: '405077,5757880.3,59.0855,132,7,66' },
  { id: 'palace', name: 'Schlossplatz', view: '404800,5757897,61.475,266,3,62' },
  { id: 'homes', name: 'Hoyastraße', view: '405463,5758580.8,59.451,280,4,68' },
  { id: 'roofs', name: 'Überwasserkirche', view: '405440,5757865,100.09,319,-14,50' },
]
type Camera = (typeof cameras)[number]
type Stats = { calls?: number; triangles?: number }
const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
export function revision(folder: string) {
  return {
    sha: git(folder, 'rev-parse', 'HEAD'),
    date: new Date(git(folder, 'show', '-s', '--format=%cI', 'HEAD')).toISOString(),
    title: git(folder, 'show', '-s', '--format=%s', 'HEAD'),
    dirty: !!git(folder, 'status', '--porcelain', '--untracked-files=no'),
  }
}

// One camera from the new recipe on BOTH sides, including when a contributor changes the postcard view.
export function plan(files: string[], base: string) {
  const blocks = new Set<string>()
  let shared = false
  for (const file of files) {
    const block = /^world\/nw\/muenster\/(\d+_\d+_[a-d][1-4])\/(?:recipe\.json|landmarks\/.*\.ts)$/.exec(file)
    if (block) blocks.add(block[1])
    else if (
      /^(engine\/|kit\/|public\/(?!reports\/|home\/|join.txt)|play\/|pipeline\/|package|tools\/landmark|vite\.config|world\/.*survey\.json)/.test(
        file,
      )
    )
      shared = true
  }
  // A PR changing just the reporting pipeline still exercises both renderers.
  if (!shared && !blocks.size && files.some(f => f === 'tools/compare.ts' || f === '.github/workflows/visuals.yml'))
    return { views: [cameras[3]], skipped: [] }
  const views = shared || !blocks.size ? [...cameras] : []
  const skipped: string[] = []
  for (const id of blocks) {
    const f = 'world/nw/muenster/' + id + '/survey.json'
    if (!fs.existsSync(path.join(base, f)) || !fs.existsSync(path.join(ROOT, f)) || views.length >= 10) {
      skipped.push(id)
      continue
    }
    const view = viewOf(viewFor('nw/muenster', id)).join(',')
    if (!views.some(v => v.view === view)) views.push({ id, name: id, view })
  }
  return { views: views.length ? views : cameras, skipped }
}

export async function picture(file: string, width: number, height: number, stats: Stats) {
  const { data, info } = await sharp(file).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true })
  if (info.width !== width || info.height !== height || info.channels !== 3) throw Error('Unexpected image dimensions ' + file)
  const encoded = await sharp(file).webp({ quality: 89 }).toBuffer()
  return { data, image: { ...stats, src: encoded.toString('base64') } }
}

// Count once per pixel, before WebP compression. A difference is evidence to inspect, never a quality score.
export function changed(a: Buffer, b: Buffer) {
  if (!a.length || a.length !== b.length || a.length % 3) throw Error('Incompatible RGB buffers')
  let count = 0
  for (let i = 0; i < a.length; i += 3)
    if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) >= 16) count++
  return +((300 * count) / a.length).toFixed(2)
}
export async function assemble(
  dir: string,
  views: Camera[],
  meta: {
    before: ReturnType<typeof revision>
    after: ReturnType<typeof revision>
    width: number
    height: number
    quality: string
    skipped: string[]
  },
  stats: Record<string, Stats>,
) {
  const scenes = []
  for (const v of views) {
    const read = (side: string) => picture(path.join(dir, v.id + '-' + side + '.png'), meta.width, meta.height, stats[v.id + '-' + side])
    const a = await read('before'),
      b = await read('after')
    scenes.push({ ...v, before: a.image, after: b.image, percent: changed(a.data, b.data) })
  }
  return { ...meta, scenes }
}
export function offline(report: unknown) {
  const html = fs.readFileSync(path.join(ROOT, 'public/reports/index.html'), 'utf8')
  return html.replace('<!--REPORT-->', () => JSON.stringify(report).replaceAll('<', '\\u003c'))
}

export async function compare(base: string, software: boolean, head = ROOT) {
  const before = revision(base),
    after = revision(head)
  const files = git(head, 'diff', '--name-only', before.sha, '--').split('\n')
  const { views, skipped } = plan(files, base)
  console.log(
    before.sha,
    '→',
    after.sha,
    views.map(v => v.name),
  )
  const width = software ? 960 : 1280,
    height = software ? 540 : 720,
    quality = software ? 'medium' : 'high'
  const out = path.join(ROOT, '.shots/comparison')
  fs.mkdirSync(out, { recursive: true })
  const dir = fs.mkdtempSync(path.join(out, 'frames-')),
    stats: Record<string, Stats> = {}
  for (const [side, folder] of [
    ['before', base],
    ['after', head],
  ]) {
    const { gameServer } = await import(pathToFileURL(path.resolve(folder, 'tools/serve.ts')).href)
    const server = await gameServer()
    try {
      const shots = views.map(v => ({ view: v.view, out: path.join(dir, v.id + '-' + side + '.png') }))
      const results: ShotResult[] = await shoot(shots, {
        url: server.url,
        strict: true,
        serial: true,
        software,
        size: width + 'x' + height,
        q: quality,
      })
      for (const r of results) {
        console.log(r.note)
        if (!r.ok) throw Error('Incomplete capture. No report published.')
        stats[path.basename(r.out, '.png')] = { calls: r.calls, triangles: r.triangles }
      }
    } finally {
      server.stop()
    }
  }
  const report = await assemble(dir, views, { before, after, width, height, quality, skipped }, stats)
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report))
  fs.writeFileSync(path.join(out, 'index.html'), offline(report))
  console.log(path.join(out, 'index.html'))
}
if (import.meta.filename === process.argv[1]) {
  const args = process.argv.slice(2)
  const base = args.find(a => !a.startsWith('--'))
  help(import.meta.filename, !base)
  await compare(path.resolve(base!), args.includes('--software'))
}
