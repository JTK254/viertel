// Everything a machine can check before a person looks at a change.
//   node tools/check.ts                      blocks changed since origin/main (all of them when shared code changed)
//   node tools/check.ts 404_5757_c4 …        these blocks
//   node tools/check.ts 405_5757_a4 --target High   verify the requested detail and its evidence
//   node tools/check.ts --tile 404_5756       check all 16 blocks of a survey
//   node tools/check.ts --all                every block
//   node tools/check.ts --pr                 for CI: also says what kind of change this is and which files are out of place
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import sharp from 'sharp'
import { assemble } from '../kit/block.ts'
import { uncompared } from '../kit/compared.ts'
import { broken, insideOut } from '../kit/lint.ts'
import type { Packed } from '../kit/mesh.ts'
import type { Recipe } from '../kit/types.ts'
import { validate } from '../kit/validate.ts'
import { ALL, LEVELS } from '../site/levels.ts'
import { levelOf } from './board.ts'
import { evidenceProblems, madeRoom, passProblems, tileBlocks } from './quality.ts'
import { inspect, partsOf, slugOf } from './landmark.ts'
import { openIssues, projectRemote } from './github.ts'
import { checkPullClaim, editedBlocks } from './ownership.ts'
import { visible } from './proof.ts'
import { vet } from './vet.ts'
import { POSTCARD, upToDate } from './postcard.ts'
import { BLOCK_ID, blockDirs, cities, help, recipeOf, ROOT, surveyOf } from './world.ts'

type Result = {
  block: string
  problems: string[]
  /** Things the recipe asked for that did not fit; no reason to refuse a block. */ hints: string[]
  note: string
  /** Why "finished" is not enough here yet: too few views beside real photos. */ lacks?: string
}
export const LIMITS = { recipeKB: 200, tris: 1_400_000, far: 60_000, seconds: 6 }
/** Checks one block completely: files, recipe, landmarks, and the geometry that comes out. */
async function checkBlock(city: string, block: string): Promise<Result> {
  const dir = `${ROOT}/world/${city}/${block}`,
    problems: string[] = [],
    hints: string[] = [],
    bad = (s: string) => {
      problems.push(s)
    }
  let note = '',
    lacks: string | undefined
  try {
    for (const f of fs.readdirSync(dir, { recursive: true }) as string[])
      if (fs.lstatSync(`${dir}/${f}`).isSymbolicLink()) bad(`${f} is a link; only real files are allowed`)
      else if (!/^(survey\.json|recipe\.json|NOTES\.md|postcard\.webp|landmarks|landmarks\/[a-z0-9-]+\.ts)$/.test(f.replaceAll('\\', '/')))
        bad(`${f} does not belong in a block (survey.json, recipe.json, NOTES.md, postcard.webp, landmarks/*.ts)`)
    const s = surveyOf(city, block),
      r = recipeOf(city, block)
    if (s.id !== block) bad('survey.json belongs to another block')
    if (r) {
      const kb = fs.statSync(`${dir}/recipe.json`).size / 1024
      if (kb > LIMITS.recipeKB) bad(`recipe.json has ${kb.toFixed(0)} kB, the limit is ${LIMITS.recipeKB}`)
      for (const p of validate(r, s)) bad(p)
      lacks = uncompared(r)
      const card = `${dir}/postcard.webp`
      if (r.stage !== 'raw') {
        if (!fs.existsSync(`${dir}/NOTES.md`)) bad('has no NOTES.md yet: sources, doubts, what is missing')
        else if (/^(<{7}|>{7}) /m.test(fs.readFileSync(`${dir}/NOTES.md`, 'utf8')))
          bad('NOTES.md holds two versions, with the marks of a merge between them')
        if (!fs.existsSync(card)) bad(`has no postcard.webp yet: node tools/postcard.ts ${block}`)
        else {
          const m = await sharp(card).metadata(),
            k = fs.statSync(card).size / 1024
          if (m.format !== 'webp' || m.width !== POSTCARD.w || m.height !== POSTCARD.h || k > POSTCARD.kb + 1)
            bad(`postcard.webp must be a ${POSTCARD.w} × ${POSTCARD.h} WebP of at most ${POSTCARD.kb} kB: node tools/postcard.ts ${block}`)
          else if ((await upToDate(city, block)) === false)
            bad(`postcard.webp shows the block as it was before the last changes: node tools/postcard.ts ${block}`)
        }
      }
      const files = fs.existsSync(`${dir}/landmarks`)
          ? fs
              .readdirSync(`${dir}/landmarks`)
              .filter(f => f.endsWith('.ts'))
              .map(slugOf)
          : [],
        used = (r.landmarks ?? []).map(l => slugOf(l.src))
      for (const l of used) if (!files.includes(l)) bad(`landmarks/${l}.ts is missing`)
      for (const f of files) for (const p of await vet(fs.readFileSync(`${dir}/landmarks/${f}.ts`, 'utf8'))) bad(`landmarks/${f}.ts ${p}`)
      if (!problems.length)
        for (const l of used) {
          const q = await inspect(city, block, l)
          note += ` ${l}: ${(q.tris / 1000).toFixed(0)}k triangles, ${q.kb.toFixed(0)} kB;`
          for (const p of q.problems) bad(`landmark ${l}: ${p}`)
        }
    }
    if (!problems.length) {
      const t = performance.now(),
        fine = assemble(s, r, true, await partsOf(city, block, true)),
        took = (performance.now() - t) / 1000,
        far = assemble(s, r, false, await partsOf(city, block, false)),
        size = (p: Packed) => p.idx.length / 3,
        n = size(fine.solid) + size(fine.over) + size(fine.clear),
        f = size(far.solid) + size(far.over) + size(far.clear)
      for (const [k, p] of Object.entries({ solid: fine.solid, over: fine.over, clear: fine.clear, water: fine.water, far: far.solid }))
        if (broken(p)) bad(`${k} geometry has corners that are not numbers`)
      const w = insideOut(fine.solid)
      if (w.bad > Math.max(400, w.all * 0.01))
        bad(`${w.bad} of ${w.all} triangles are inside out, the first near ${w.at!.map(v => v.toFixed(1)).join(', ')}`)
      if (n > LIMITS.tris) bad(`${(n / 1e6).toFixed(2)} million triangles close up, the limit is ${LIMITS.tris / 1e6}`)
      if (f > LIMITS.far) bad(`${f} triangles from afar, the limit is ${LIMITS.far}`)
      note = `${(n / 1000).toFixed(0)}k triangles, ${(f / 1000).toFixed(1)}k from afar, ${took.toFixed(2)} s${took > LIMITS.seconds ? ' (slow: a player waits this long, if nothing else was running here)' : ''};${note}`
      const by = new Map<string, string[]>()
      for (const n of fine.notes) {
        const i = n.lastIndexOf(': '),
          k = n.slice(0, i)
        by.set(k, [...(by.get(k) ?? []), n.slice(i + 2)])
      }
      for (const [k, l] of by) hints.push(`${k}: ${l.join(', ')}`)
    }
  } catch (e) {
    bad(String((e as Error).message ?? e).split('\n')[0])
  }
  return { block, problems, note, hints, lacks }
}

help(import.meta.filename)
const args = process.argv.slice(2),
  find = (b: string) => cities().find(c => fs.existsSync(`${ROOT}/world/${c.path}/${b}/survey.json`))
if (args[0] === '--worker') {
  for (const b of args.slice(1)) console.log(JSON.stringify(await checkBlock(find(b)!.path, b)))
  process.exit(0)
}
const git = (...a: string[]) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').filter(Boolean),
  has = (ref: string) => {
    try {
      return git('rev-parse', '-q', '--verify', ref).length > 0
    } catch {
      return false
    }
  }
/** What to compare with: the project's main. For a pull request it has to be today's, because that may already contain what others have merged since. */
function base() {
  if (process.env.BASE_REF) return process.env.BASE_REF
  let main = ''
  try {
    const r = projectRemote()
    main = `${r}/main`
    if (args.includes('--pr') || !has(main)) git('fetch', '-q', r, 'main')
  } catch {
    console.log(`Could not fetch the project's main. If the one here is old, changes of others may show up as well.`)
  }
  return [main, 'main'].find(r => r && has(r)) ?? 'HEAD'
}
/** All files that differ from there, also those that git has not been told about.
 *  Recipes look alike, so git would take one that is gone for one that was renamed, and not mention it. */
const since = (from: string) => [
  ...new Set([...git('diff', '--no-renames', '--name-only', from), ...git('ls-files', '--others', '--exclude-standard')]),
]
/** Where this branch began; nothing without history, for example in a downloaded copy. */
function start() {
  try {
    return git('merge-base', base(), 'HEAD')[0]
  } catch {
    return undefined
  }
}
/** What a recipe said there. */
function recipeAt(commit: string, file: string): Recipe | undefined {
  try {
    return JSON.parse(
      execFileSync('git', ['show', `${commit}:${file}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }),
    )
  } catch {
    return undefined // the block had no recipe yet
  }
}
const requested = args.includes('--target') ? args[args.indexOf('--target') + 1] : undefined,
  target = ALL.find(l => LEVELS[l].name.toLowerCase() === requested?.toLowerCase()),
  tile = args.includes('--tile') ? args[args.indexOf('--tile') + 1] : undefined
if (args.includes('--target') && (!target || args.length !== 3 || !BLOCK_ID.test(args[0]))) {
  console.error('Use node tools/check.ts <block> --target Low|Medium|High|Ultra|Polished')
  process.exit(1)
}
if (args.includes('--tile') && (args.length !== 2 || !/^\d+_\d+$/.test(tile ?? ''))) {
  console.error('Use node tools/check.ts --tile 404_5756')
  process.exit(1)
}
const every = () => cities().flatMap(c => blockDirs(c.path))
let from: string | undefined,
  blocks = tile ? tileBlocks(tile) : args.filter(a => BLOCK_ID.test(a)),
  failed = false,
  /** The pull request, when GitHub runs this for one. */ asked: { number: number; user: string } | undefined
if (args.includes('--all')) blocks = every()
else if (!blocks.length) {
  try {
    from = git('merge-base', base(), 'HEAD')[0]
  } catch {
    console.log('There is nothing to compare with, so every block is checked.')
  }
  const changed = from ? since(from) : ['kit/'],
    own = new Set(changed.map(f => /^world\/[a-z]+\/[a-z-]+\/(\d+_\d+_[a-d][1-4])\//.exec(f)?.[1]).filter(Boolean) as string[]),
    shared = changed.some(f => /^(kit|tools\/(landmark|vet|world|check)\.ts)/.test(f))
  blocks = shared ? every() : [...own].filter(find)
  if (args.includes('--pr')) {
    const other = changed.filter(f => !/^world\/[a-z]+\/[a-z-]+\/\d+_\d+_[a-d][1-4]\//.test(f)),
      survey = changed.filter(f => f.endsWith('/survey.json')),
      kind =
        !other.length && own.size && !survey.length
          ? `block ${[...own].join(', ')}`
          : survey.length && !shared
            ? 'survey'
            : shared
              ? 'kit: every block is checked'
              : 'engine, docs or tools'
    console.log(`Kind of change: ${kind}`)
    for (const prefix of new Set(survey.map(f => f.replace(/_[a-d][1-4]\/survey\.json$/, '')))) {
      if (!/^world\/[a-z]+\/[a-z-]+\/\d+_\d+$/.test(prefix)) continue
      const missing = tileBlocks(prefix).filter(id => !fs.existsSync(`${ROOT}/${id}/survey.json`))
      if (missing.length) {
        console.error(`Incomplete survey. Missing ${missing.length} of 16 blocks in ${prefix} (spec/QUALITY.md#low).`)
        failed = true
      }
    }
    // Merging closes the claim, so only check it on the pull request. A new city's first block
    // has no task yet. Generated surveys and changes outside block folders need no block claim.
    if (process.env.GITHUB_EVENT_NAME === 'pull_request' && editedBlocks(changed).length) {
      const existing = new Set(git('ls-tree', '-r', '--name-only', from!, '--', 'world').filter(f => f.endsWith('/city.json')))
      const files = changed.filter(f => existing.has(f.split('/').slice(0, 3).join('/') + '/city.json'))
      if (editedBlocks(files).length) {
        try {
          const pr = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH!, 'utf8')).pull_request
          asked = { number: pr.number, user: pr.user.login }
          const c = checkPullClaim(files, pr, await openIssues())
          console.log(`Confirmed ${c.key} for ${c.user} (#${c.number}).`)
        } catch (e) {
          console.error(`Cannot confirm the block claim. ${(e as Error).message}`)
          process.exit(1)
        }
      }
    }
    if (own.size && other.length && !survey.length) {
      console.log('A block change must stay inside its block folder. Outside it:')
      for (const f of other.slice(0, 20)) console.log('  ' + f)
      if (!shared) failed = true
    }
    const gone = git('diff', '--no-renames', '--name-only', '--diff-filter=D', from || 'HEAD').filter(f => f.endsWith('/recipe.json'))
    if (gone.length) {
      console.log('This takes away what others have built. If that is not the point of it, bring these files back:')
      for (const f of gone.slice(0, 20)) console.log('  ' + f)
      failed = true
    }
  }
  if (!blocks.length) {
    console.log('No block changed.')
    process.exit(failed ? 1 : 0)
  }
}
for (const b of blocks)
  if (!find(b)) {
    console.error(`There is no surveyed block ${b}.`)
    process.exit(1)
  }
const cores = Math.max(1, Math.min(blocks.length, (os.availableParallelism?.() ?? 4) - 1)),
  t0 = Date.now(),
  results: Result[] = []
await Promise.all(
  Array.from({ length: cores }, (_, i) => blocks.filter((_, k) => k % cores === i)).map(
    l =>
      new Promise<void>(ok => {
        let o = ''
        const p = spawn(process.execPath, [import.meta.filename, '--worker', ...l], { cwd: ROOT, stdio: ['ignore', 'pipe', 'inherit'] })
        p.stdout.on('data', d => {
          o += d
        })
        p.on('exit', c => {
          for (const q of o.split('\n').filter(Boolean)) results.push(JSON.parse(q))
          if (c) results.push({ block: l.join(' '), problems: ['the check itself crashed'], hints: [], note: '' })
          ok()
        })
      }),
  ),
)
results.sort((a, b) => a.block.localeCompare(b.block))
const lacking = results.filter(r => r.lacks),
  // The blocks somebody has worked on in this branch. One that was finished before photos were asked for stays as it is until then.
  began = from ?? start(),
  changes = began ? since(began) : [],
  own = new Set(editedBlocks(changes))
if (began)
  for (const b of madeRoom(changes, folder => [
    recipeAt(began, `${folder}/recipe.json`),
    recipeOf(folder.split('/').slice(1, 3).join('/'), folder.split('/')[3]),
  ]))
    own.delete(b)
for (const result of results) {
  if ((!target && !own.has(result.block)) || result.problems.length) continue
  const city = find(result.block)!.path,
    recipe = recipeOf(city, result.block),
    level = levelOf(recipe)
  result.note += ` ${LEVELS[level].name} detail.`
  if (target && level < target)
    result.problems.push(`Requested ${LEVELS[target].name}, reached ${LEVELS[level].name}. See spec/QUALITY.md.`)
  if (began && recipe && own.has(result.block)) {
    const folder = `world/${city}/${result.block}`,
      before = recipeAt(began, `${folder}/recipe.json`),
      seen =
        changes.some(f => f.startsWith(`${folder}/landmarks/`)) ||
        JSON.stringify(visible(before ?? ({} as Recipe))) !== JSON.stringify(visible(recipe))
    result.problems.push(...passProblems(before, recipe, seen, asked))
  }
  if (level > 1) {
    const notes = fs.readFileSync(`${ROOT}/world/${city}/${result.block}/NOTES.md`, 'utf8')
    if (own.has(result.block) || /^## Detail check/m.test(notes)) result.problems.push(...evidenceProblems(notes, level))
    else result.hints.unshift('Existing block predates the detail check. Add it on the next edit (spec/QUALITY.md).')
  }
}
for (const r of lacking)
  if (own.has(r.block))
    r.problems.push(
      `is "finished", but ${r.lacks}. Put its views beside free photos (node tools/realism.ts --photo <file> ${r.block}:x,y,bearing) and write them into "compared" in recipe.json, or set "stage" to "draft". How: spec/REALISM.md`,
    )
for (const r of results)
  if (r.problems.length || blocks.length < 12) {
    console.log(`${r.problems.length ? '✗' : '✓'} ${r.block}  ${r.note}`)
    for (const p of r.problems) console.log(`    ${p}`)
    for (const p of r.hints.slice(0, 12)) console.log(`    hint: ${p}`)
    if (r.hints.length > 12) console.log(`    … and ${r.hints.length - 12} more hints`)
  }
const old = lacking.filter(r => !own.has(r.block)).map(r => r.block)
if (old.length)
  console.log(
    `hint: finished before photos were asked for, and still to be put beside some: ${old.join(', ')}. Each is an open task: node tools/desk.ts next --kind block`,
  )
const wrong = results.filter(r => r.problems.length).length
console.log(`${results.length - wrong} of ${blocks.length} blocks pass (${((Date.now() - t0) / 1000).toFixed(1)} s)`)
process.exit(wrong || failed || results.length < blocks.length ? 1 : 0)
