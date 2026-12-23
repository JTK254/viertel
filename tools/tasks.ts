// Works out what is open, from nothing but the files in this repository. Nobody keeps a list by hand, so nothing can go stale.
//   block      every surveyed block whose recipe is missing or not finished
//   landmark   world/<city>/landmarks.json, minus the ones that have been modelled
//   survey     every square kilometre of a city that touches surveyed ground
//   kit engine tasks/*.md; the pull request that finishes one deletes its file
import fs from 'node:fs'
import { blockOrigin, BLOCK } from '../pipeline/geo.ts'
import { blockDirs, cities, districtsOf, recipeOf, ROOT, surveyOf, type City } from './world.ts'

export type Kind = 'block' | 'landmark' | 'survey' | 'kit' | 'engine'
export type Size = 'S' | 'M' | 'L'
export type Task = { key: string; kind: Kind; size: Size; title: string; text: string; city?: string; block?: string; /** Metres from the place the city grows from. */ far: number }
/** Whole tokens an agent will probably use for a task of this size, reading included. Guesses until enough pull requests have told us. */
export const TOKENS: Record<Size, string> = { S: 'up to 150k tokens', M: '150k to 400k tokens', L: '400k tokens and more' }
export const KINDS: Record<Kind, string> = { block: 'Build a 250 m block', landmark: 'Model one important building', survey: 'Add a new square kilometre from open data', kit: 'Give every city new parts', engine: 'Improve the game itself' }

const area = (r: number[]) => { let a = 0; for (let i = 0; i < r.length; i += 2) { const j = (i + 2) % r.length; a += r[i] * r[j + 1] - r[j] * r[i + 1] } return Math.abs(a) / 2e4 }
export function describe(city: string, block: string) {
  const s = surveyOf(city, block), groups = new Map<string, number>(), streets = new Map<string, number>(); for (const b of s.buildings) if (b.h > 450) groups.set(b.parent ?? b.id, (groups.get(b.parent ?? b.id) ?? 0) + area(b.foot[0]))
  for (const r of s.roads) { let L = 0; for (let i = 0; i + 3 < r.p.length; i += 2) if ([r.p[i], r.p[i + 1]].every(v => v >= 0 && v <= 25000)) L += Math.hypot(r.p[i + 2] - r.p[i], r.p[i + 3] - r.p[i + 1]) / 100; if (r.n && L > 8) streets.set(r.n, (streets.get(r.n) ?? 0) + L) }
  return { buildings: s.buildings.length, large: [...groups.values()].filter(a => a > 45).length, trees: s.trees.length, streets: [...streets].sort((a, b) => b[1] - a[1]).map(q => q[0]), names: [...new Set(s.buildings.map(b => b.name).filter(Boolean) as string[])], places: [...new Set(s.places.map(p => p[0]))] }
}
const size = (n: number): Size => n <= 14 ? 'S' : n <= 45 ? 'M' : 'L', middle = (b: string) => { const [e, n] = blockOrigin(b); return [e + BLOCK / 2, n + BLOCK / 2] }
const front = (f: string) => { const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(fs.readFileSync(f, 'utf8').replaceAll('\r\n', '\n')); if (!m) throw new Error(`${f} needs a head with title, kind and size`); return { ...Object.fromEntries(m[1].split('\n').map(l => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()])), text: m[2].trim() } as { title: string; kind: Kind; size: Size; text: string } }

/** The district a block belongs to. */
export function district(city: string, block: string) { const d = districtsOf(city), [e, n, c] = block.split('_'), k = d?.tiles[`${e}_${n}`]?.['abcd'.indexOf(c[0]) * 4 + +c[1] - 1]; return d?.districts.find(q => q.key === k)?.name ?? cities().find(q => q.path === city)?.name ?? city }

function cityTasks(c: City): Task[] {
  const out: Task[] = [], far = (e: number, n: number) => Math.round(Math.hypot(e - c.seed[0], n - c.seed[1])), dirs = blockDirs(c.path), tiles = new Set(c.tiles)
  for (const b of dirs) {
    const r = recipeOf(c.path, b), stage = r?.stage ?? 'raw'; if (stage === 'finished') continue; const d = describe(c.path, b), [e, n] = middle(b), where = r?.title ?? (d.streets.slice(0, 2).join(', ') || d.names[0] || d.places[0] || `a corner of ${district(c.path, b)}`)
    out.push({ key: `block:${b}`, kind: 'block', size: size(d.large), title: `${stage === 'raw' ? 'Build' : 'Finish'} ${where}`, text: `${d.large} larger buildings, ${d.trees} trees${d.names.length ? `. Known here: ${d.names.slice(0, 6).join(', ')}` : ''}.${stage === 'draft' ? ' A first recipe exists; read it and NOTES.md, then bring it to "finished".' : ''}`, city: c.path, block: b, far: far(e, n) })
  }
  const f = `${ROOT}/world/${c.path}/landmarks.json`, marks: Record<string, { name: string; block: string; size: Size; about: string }> = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}
  for (const [slug, m] of Object.entries(marks)) if (!fs.existsSync(`${ROOT}/world/${c.path}/${m.block}/landmarks/${slug}.ts`)) { const [e, n] = middle(m.block); out.push({ key: `landmark:${m.block}/${slug}`, kind: 'landmark', size: m.size, title: m.name, text: m.about, city: c.path, block: m.block, far: far(e, n) }) }
  const all = districtsOf(c.path)?.tiles ?? {}; for (const t in all) { if (tiles.has(t)) continue; const [e, n] = t.split('_').map(Number); if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => tiles.has(`${e + a}_${n + b}`))) { const names = [...new Set([...all[t]].filter(k => k !== '.'))].map(k => districtsOf(c.path)!.districts.find(d => d.key === k)!.name); out.push({ key: `survey:${t}`, kind: 'survey', size: 'S', title: `Survey ${names.slice(0, 3).join(', ')}`, text: `Adds 1 km² with ${[...all[t]].filter(k => k !== '.').length} blocks of ${c.name} that everyone can walk and drive through at once. Mostly downloading and checking.`, city: c.path, far: far(e * 1000 + 500, n * 1000 + 500) }) } }
  return out
}
/** Every open task, nearest first. */
export function openTasks(): Task[] {
  const files = fs.existsSync(`${ROOT}/tasks`) ? fs.readdirSync(`${ROOT}/tasks`).filter(f => f.endsWith('.md') && f !== 'README.md').sort() : []
  return [...cities().flatMap(cityTasks).sort((a, b) => a.far - b.far), ...files.map(f => { const { title, kind, size, text } = front(`${ROOT}/tasks/${f}`); return { key: `${kind}:${f.slice(0, -3)}`, kind, size, title, text, far: 0 } })]
}
export const branchOf = (key: string) => key.replace(':', '/').replace(/(?<=\/.*)\//, '-')
if (import.meta.filename === process.argv[1]) { const t = openTasks(), n = (k: string, v: string) => t.filter(x => (x as any)[k] === v).length; console.log(`${t.length} open tasks: ${Object.keys(KINDS).map(k => `${n('kind', k)} ${k}`).join(', ')}. Sizes: ${['S', 'M', 'L'].map(s => `${n('size', s)} ${s}`).join(', ')}.`); if (process.argv[2] === '--all') for (const x of t) console.log(`${x.size}  ${x.key.padEnd(34)} ${x.title}`) }
