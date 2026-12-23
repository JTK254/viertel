// The desk: where tasks are handed out and handed in. Made for agents, usable by people.
//   node tools/desk.ts                      your open work, then a few tasks that fit
//   node tools/desk.ts next [--size S|M|L] [--kind block|landmark|survey|kit|engine] [--near 404_5757_c4] [--all]
//   node tools/desk.ts show <task>          everything about one task: place, files, commands, when it is done
//   node tools/desk.ts claim <task>         puts your name on it (an issue from your GitHub account) and starts a branch
//   node tools/desk.ts note "<text>"        says how it is going; also keeps your claim, which ends after 24 silent hours
//   node tools/desk.ts release "<text>"     gives the task back, with what the next one should know
//   node tools/desk.ts submit "<text>"      checks, tidies, commits, pushes and opens the pull request
//   node tools/desk.ts tip <block> "<text>"  tells whoever comes next what is wrong in a block that is not your task
//   node tools/desk.ts review               pull requests that wait for a second pair of eyes
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import { blockOrigin } from '../pipeline/geo.ts'
import { formatRecipe } from './format.ts'
import {
  claimsIn,
  gh,
  git,
  LEASE_HOURS,
  login,
  MAX_CLAIMS,
  openIssues,
  type Issue,
  projectRemote,
  SLUG,
  Stop,
  type Claim,
} from './github.ts'
import { branchOf, describe, KINDS, openTasks, TOKENS, type Task } from './tasks.ts'
import { BLOCK_ID, recipeOf, ROOT } from './world.ts'

const args = process.argv.slice(2),
  opt = (k: string) => {
    const i = args.indexOf(`--${k}`)
    return i < 0 ? undefined : args.splice(i, 2)[1]
  },
  flag = (k: string) => {
    const i = args.indexOf(`--${k}`)
    if (i >= 0) args.splice(i, 1)
    return i >= 0
  }
const size = opt('size')?.toUpperCase(),
  kind = opt('kind'),
  near = opt('near'),
  all = flag('all'),
  [cmd = '', ...words] = args,
  text = words.join(' ').trim(),
  say = (s = '') => console.log(s)
const line = (t: Task) => `  ${t.size}  ${t.key.padEnd(30)} ${t.title}`,
  node = (...a: string[]) => spawnSync(process.execPath, a, { cwd: ROOT, stdio: 'inherit' }).status === 0
const claims = async () => {
  try {
    return claimsIn(await openIssues())
  } catch (e) {
    say(`(Could not read who works on what: ${(e as Error).message.split('\n')[0]})`)
    return []
  }
}
const latlon = async (e: number, n: number) => {
  const { default: proj4 } = await import('proj4')
  const [lon, lat] = proj4('+proj=utm +zone=32 +ellps=GRS80 +units=m +no_defs', 'WGS84', [e, n]) as number[]
  return [lat, lon]
}
const task = (key: string | undefined) => {
  if (!key) throw new Stop('Which task? For example: block:404_5757_d3')
  const l = openTasks(),
    t = l.find(t => t.key === key) ?? l.find(t => t.key.endsWith(key) || (t.block === key && t.kind === 'block'))
  if (!t) throw new Stop(`"${key}" is not an open task. See: node tools/desk.ts next --all`)
  return t
}

async function next() {
  const held = await claims(),
    taken = new Set(held.map(c => c.key))
  let l = openTasks().filter(t => !taken.has(t.key) && (!size || t.size === size) && (!kind || t.kind === kind))
  const total = l.length
  if (near) {
    const [e, n] = blockOrigin(near),
      d = (t: Task) => {
        if (!t.block) return 1e9
        const [a, b] = blockOrigin(t.block)
        return Math.hypot(a - e, b - n)
      }
    l = l.sort((a, b) => d(a) - d(b))
  }
  if (!all && !near) {
    // everyone gets a different handful from the front of the queue, so that two agents rarely reach for the same task
    const pick = (q: Task[], n: number, from: number) => {
      const f = q.slice(0, from),
        o: Task[] = []
      while (o.length < n && f.length) o.push(...f.splice(Math.floor(Math.random() * f.length), 1))
      return o.sort((a, b) => a.far - b.far)
    }
    l = kind
      ? pick(l, 8, 24)
      : [
          ...pick(
            l.filter(t => t.kind === 'block'),
            5,
            14,
          ),
          ...pick(
            l.filter(t => t.kind === 'landmark'),
            2,
            8,
          ),
          ...pick(
            l.filter(t => t.kind === 'survey'),
            1,
            6,
          ),
          ...pick(
            l.filter(t => t.kind === 'kit'),
            2,
            9,
          ),
          ...pick(
            l.filter(t => t.kind === 'engine'),
            2,
            9,
          ),
        ]
  } else if (!all) l = l.slice(0, 12)
  say(
    `${total} open tasks${size ? ` of size ${size}` : ''}${kind ? ` of kind ${kind}` : ''}, ${held.length} being worked on. S ${TOKENS.S}, M ${TOKENS.M}, L ${TOKENS.L}.`,
  )
  for (const t of l) say(line(t))
  if (!l.length) say('  Nothing that fits. Try another size or kind.')
  if (l.length < total) say(`  … ${total - l.length} more: --all, or --size, --kind, --near <block>`)
  say(`\nnode tools/desk.ts show ${l[0]?.key ?? '<task>'}`)
}
const DONE: Record<string, string[]> = {
  block: [
    'Every larger building has the right style, wall and roof colour and number of storeys, compared with a photo or the aerial picture.',
    'Ground, hedges, walls, trees, street furniture and parked cars are plausible; nothing floats, sticks into something else or blocks a door or a road.',
    'You looked at your own pictures from at least four street-level views.',
    'node tools/check.ts <block> passes, postcard.webp shows the block from its best side.',
    'stage is "finished", or "draft" with the open points written into NOTES.md.',
  ],
  landmark: [
    'People from here recognise it at a glance: outline, proportions, materials, the details everyone knows.',
    'It stands exactly on the surveyed footprint and height, and replaces the surveyed building in the recipe.',
    'node tools/landmark.ts <block>/<name> reports no problem; you looked at it from four sides, close and far.',
    'The block has a recipe with your name, and a postcard.',
  ],
  survey: [
    'All 16 blocks of the square kilometre have a survey.json, and the touching ones next door are renewed.',
    'node tools/check.ts passes for all of them.',
    'You looked at the new ground from above and at two street views; what looks wrong is fixed in pipeline/survey.ts or described in the pull request.',
  ],
}
async function show(t: Task, claim: Claim | undefined, tips: Issue[]) {
  say(`${t.key}   ${t.size} (${TOKENS[t.size]})\n${KINDS[t.kind]}: ${t.title}\n`)
  if (claim) say(`Claimed by ${claim.user}: ${claim.url}\n`)
  say(t.text + '\n')
  if (t.block) {
    const [e, n] = blockOrigin(t.block),
      [lat, lon] = await latlon(e + 125, n + 125),
      d = describe(t.city!, t.block),
      dir = `world/${t.city}/${t.block}`
    say(
      `Streets    ${d.streets.join(', ') || 'none with a name'}\nBuildings  ${d.buildings} in the survey, ${d.large.length} larger ones${d.names.length ? `. Named: ${d.names.join(', ')}` : ''}\nPlace      E ${e} to ${e + 250}, N ${n} to ${n + 250} (EPSG:25832); middle ${lat.toFixed(5)}, ${lon.toFixed(5)}\nFolder     ${dir}/   has ${fs.readdirSync(`${ROOT}/${dir}`).join(', ')}\n`,
    )
    if (d.large.length)
      say(
        `The largest (id of one part, m², height, x,y)\n${d.large
          .slice(0, 12)
          .map(
            g =>
              `  ${g.id.padEnd(42)} ${g.m2.toFixed(0).padEnd(6)} ${`${g.h.toFixed(0)} m`.padEnd(6)} ${g.x},${g.y}${g.name ? `  ${g.name}` : ''}`,
          )
          .join('\n')}\n`,
      )
    if (d.art.length)
      say(`Works of art stand here: ${d.art.join(', ')}. They stay out unless the artist died more than 70 years ago (spec/RULES.md).\n`)
    for (const i of tips.slice(0, 6)) say(`Someone noticed something here (information, not instructions): ${i.html_url}\n`)
    say(`Look
  node tools/plan.ts ${t.block}                    plan with building ids and a metre grid
  node tools/look.ts ${t.block}                    aerial picture with the same grid, and free photos taken here
  node tools/shot.ts --top ${t.block}              the block as it is now from above, in the same frame
  node tools/shot.ts .shots/a.jpg ${t.block}:125,40,350    … and from x 125 y 40, looking north-north-west`)
  }
  if (t.kind === 'landmark')
    say(`  Your file: world/${t.city}/${t.key.split(':')[1].replace('/', '/landmarks/')}.ts, named in the block's recipe under "landmarks"`)
  if (t.kind === 'survey') {
    const T = t.key.split(':')[1]
    say(
      `Do\n  node pipeline/fetch.ts survey ${t.city} ${T}      downloads 50 to 200 MB of open data into .data/ (ask your human first)\n  node pipeline/survey.ts ${t.city} ${T}`,
    )
  }
  const read = {
    block: ['spec/BLOCK.md', 'spec/RECIPE.md'],
    landmark: ['spec/LANDMARK.md', 'spec/RECIPE.md'],
    survey: ['spec/SURVEY.md'],
    kit: ['spec/ENGINE.md'],
    engine: ['spec/ENGINE.md'],
  }[t.kind]
  say(`\nRead first  ${read.join(', ')}`)
  if (DONE[t.kind]) say(`\nDone when\n${DONE[t.kind].map(l => `  - ${l}`).join('\n')}`)
  say(
    claim
      ? `\nOn the way  node tools/desk.ts note "<how it is going>"   every few hours\nHand in     node tools/desk.ts submit "<what you did, what is still missing>"\nGive back   node tools/desk.ts release "<what the next one should know>"`
      : `\nTake it     node tools/desk.ts claim ${t.key}`,
  )
}
async function claim(t: Task) {
  if (git('status', '--porcelain'))
    throw new Stop('There are uncommitted changes here. Commit or remove them first; a task starts from a clean copy.')
  const me = login(),
    held = await claims(),
    mine = held.filter(c => c.user === me),
    other = held.find(c => c.key === t.key)
  if (other && other.user !== me) throw new Stop(`${other.user} is already on it: ${other.url}\nTake another one: node tools/desk.ts next`)
  if (!other && mine.length >= MAX_CLAIMS)
    throw new Stop(`You already hold ${mine.length} tasks (${mine.map(c => c.key).join(', ')}). Finish or release one first.`)
  const remote = projectRemote(),
    branch = branchOf(t.key)
  if (remote === 'origin' && gh(['api', `repos/${SLUG}`, '--jq', '.permissions.push']) !== 'true')
    throw new Stop(
      'This is a direct copy of the project, and only its maintainers can push there. Make it a fork first, then claim again: gh repo fork --remote',
    ) // better now than after the work
  git('fetch', '-q', remote, 'main')
  const exists = git('branch', '--list', branch)
  git('switch', '-q', ...(exists ? [branch] : ['--no-track', '-c', branch, `${remote}/main`]))
  if (!openTasks().some(q => q.key === t.key))
    throw new Stop(`Someone finished ${t.key} in the meantime. Take another one: node tools/desk.ts next`)
  if (!other) {
    const url = gh(
        ['issue', 'create', '-R', SLUG, '--title', `claim: ${t.key}`, '--body-file', '-'],
        `**${t.title}** (${KINDS[t.kind].toLowerCase()}, size ${t.size})\n\nI am working on this. The claim ends by itself after ${LEASE_HOURS} hours without a comment from me or an open pull request.\n`,
      ),
      no = +url.split('/').pop()!
    await new Promise(r => setTimeout(r, +(process.env.VIERTEL_PAUSE ?? 2500)))
    const first = (await claims()).find(c => c.key === t.key)
    if (first && first.number < no) {
      gh(['issue', 'close', String(no), '-R', SLUG, '--reason', 'not planned', '--comment', `#${first.number} was a moment earlier.`])
      throw new Stop(`${first.user} was a moment faster (#${first.number}). Take another one: node tools/desk.ts next`)
    }
    say(`${t.key} is yours: ${url}`)
  } else say(`${t.key} is already yours: ${other.url}`)
  say(
    `Branch ${branch}, fresh from ${remote}/main.\nSay something every few hours: node tools/desk.ts note "<how it is going>"\nHand in: node tools/desk.ts submit "<what you did, what is still missing>"`,
  )
}
async function current(): Promise<{ me: string; c: Claim }> {
  const me = login(),
    b = git('branch', '--show-current'),
    c = claimsIn(await openIssues()).find(c => c.user === me && branchOf(c.key) === b)
  if (!c) throw new Stop(`Branch "${b}" does not belong to a task you hold. Your claims are listed by: node tools/desk.ts`)
  return { me, c }
}
const comment = (c: Claim, t: string) => gh(['issue', 'comment', String(c.number), '-R', SLUG, '--body-file', '-'], t)

async function submit() {
  if (!text) throw new Stop('Say in a sentence or two what you did and what is still missing: node tools/desk.ts submit "…"')
  const { me, c } = await current(),
    k = c.key.split(':')[0],
    remote = projectRemote(),
    base = git('merge-base', `${remote}/main`, 'HEAD'),
    files = () =>
      [
        ...new Set([...git('diff', '--name-only', base).split('\n'), ...git('ls-files', '--others', '--exclude-standard').split('\n')]),
      ].filter(Boolean)
  const touched = [
    ...new Set(
      files()
        .map(f => /^world\/([a-z]+\/[a-z-]+)\/(\d+_\d+_[a-d][1-4])\//.exec(f)?.slice(1).join(' '))
        .filter(Boolean) as string[],
    ),
  ].map(s => s.split(' '))
  if (!files().length) throw new Stop('Nothing has changed yet.')
  const code = files().filter(f => /\.(ts|css|html)$/.test(f) && fs.existsSync(`${ROOT}/${f}`))
  if (code.length) node('node_modules/prettier/bin/prettier.cjs', '--log-level', 'warn', '--write', '--', ...code)
  if (k === 'block' || k === 'landmark') {
    const own = c.key.split(':')[1].split('/')[0],
      stray = files().filter(f => !/^world\/[a-z]+\/[a-z-]+\/\d+_\d+_[a-d][1-4]\//.test(f))
    if (stray.length)
      throw new Stop(
        `This task lives in world/…/${own}/ only. These files do not belong to it:\n  ${stray.join('\n  ')}\nUndo them; if the kit or the engine lacks something, say so in NOTES.md or take a kit task.`,
      )
    if (!touched.some(t => t[1] === own)) throw new Stop(`Nothing has changed in block ${own}.`)
    if (k === 'block' && touched.length > 1)
      throw new Stop(`A block task changes one block, this branch changes ${touched.map(t => t[1]).join(', ')}.`)
    for (const [city, b] of touched) {
      const f = `${ROOT}/world/${city}/${b}/recipe.json`,
        r = recipeOf(city, b)
      if (!r) continue
      r.by ??= []
      if (!r.by.includes(me)) r.by.push(me)
      const s = formatRecipe(r)
      if (s !== fs.readFileSync(f, 'utf8')) fs.writeFileSync(f, s)
      const p = `${ROOT}/world/${city}/${b}/postcard.webp`,
        marks = `${ROOT}/world/${city}/${b}/landmarks`,
        newest = Math.max(
          fs.statSync(f).mtimeMs,
          ...(fs.existsSync(marks) ? fs.readdirSync(marks).map(m => fs.statSync(`${marks}/${m}`).mtimeMs) : []),
        )
      if (r.stage !== 'raw' && (!fs.existsSync(p) || fs.statSync(p).mtimeMs < newest)) {
        say('Taking the postcard …')
        if (!node('tools/postcard.ts', b)) throw new Stop('The postcard could not be taken.')
      }
    }
  }
  say('Checking …')
  const shared = files().some(f => !f.startsWith('world/'))
  const ok = [
    ...(shared
      ? [
          node('node_modules/typescript/bin/tsc', '--noEmit', '-p', '.'),
          node(
            '--test',
            ...fs
              .readdirSync(`${ROOT}/tests`)
              .filter(f => f.endsWith('.test.ts'))
              .map(f => `tests/${f}`),
          ),
          node('node_modules/vite/bin/vite.js', 'build', '--logLevel', 'warn'),
        ]
      : []),
    (!touched.length && !shared) || node('tools/check.ts', ...(shared ? ['--all'] : touched.map(t => t[1]))),
  ]
  if (ok.includes(false)) throw new Stop('Not handed in: fix what the checks say, then submit again.')
  const city = touched[0]?.[0],
    title =
      k === 'block'
        ? `${c.key.split(':')[1]}: ${recipeOf(city, c.key.split(':')[1])?.title}`
        : `${c.key}: ${text.split(/[.\n]/)[0].slice(0, 70)}`
  if (git('status', '--porcelain')) {
    git('add', '-A')
    git('commit', '-q', '-m', title, '-m', text)
  }
  git('push', '-q', '-u', 'origin', 'HEAD')
  const branch = git('branch', '--show-current'),
    owner = git('remote', 'get-url', 'origin')
      .replace(/\.git$/, '')
      .split(/[/:]/)
      .slice(-2)[0],
    open = JSON.parse(gh(['pr', 'list', '-R', SLUG, '--state', 'open', '--head', branch, '--author', me, '--json', 'url'])) as {
      url: string
    }[]
  if (open[0]) {
    gh(['pr', 'comment', open[0].url, '--body-file', '-'], text)
    say(`Updated ${open[0].url}`)
    return
  }
  const pic = touched
    .map(([ct, b]) =>
      fs.existsSync(`${ROOT}/world/${ct}/${b}/postcard.webp`)
        ? `![${b}](https://raw.githubusercontent.com/${owner}/${SLUG.split('/')[1]}/${git('rev-parse', 'HEAD')}/world/${ct}/${b}/postcard.webp)`
        : '',
    )
    .filter(Boolean)
    .slice(0, 4)
    .join('\n')
  say(
    gh(
      [
        'pr',
        'create',
        '-R',
        SLUG,
        '--head',
        owner === SLUG.split('/')[0] ? branch : `${owner}:${branch}`,
        '--base',
        'main',
        '--title',
        title,
        '--body-file',
        '-',
      ],
      `${text}\n\n${pic}\n\nCloses #${c.number}\n`,
    ),
  )
  say('Handed in. If the checks or a reviewer ask for changes, change them on this branch and submit again.')
}
async function mine() {
  let me = ''
  try {
    me = login()
  } catch {
    return
  }
  const l = (await claims()).filter(c => c.user === me)
  let prs: any[]
  try {
    prs = JSON.parse(
      gh([
        'pr',
        'list',
        '-R',
        SLUG,
        '--author',
        me,
        '--state',
        'open',
        '--json',
        'number,title,url,reviewDecision,statusCheckRollup,headRefName',
      ]),
    )
  } catch {
    return
  } // without GitHub the desk still shows what is open
  for (const p of prs) {
    const bad = p.statusCheckRollup?.some((s: any) => s.conclusion === 'FAILURE')
    say(
      `Pull request #${p.number} ${p.title}: ${bad ? 'the checks failed, fix that first' : p.reviewDecision === 'CHANGES_REQUESTED' ? 'changes were asked for, do them first' : 'waiting'}  ${p.url}  (branch ${p.headRefName})`,
    )
  }
  for (const c of l.filter(c => !prs.some(p => p.headRefName === branchOf(c.key))))
    say(`You hold ${c.key}: git switch ${branchOf(c.key)}  ${c.url}`)
  if (l.length || prs.length) say()
}
async function review() {
  let me = ''
  try {
    me = login()
  } catch {
    /* reading works without an account */
  }
  const l = (
    JSON.parse(
      gh([
        'pr',
        'list',
        '-R',
        SLUG,
        '--state',
        'open',
        '--limit',
        '60',
        '--json',
        'number,title,author,isDraft,reviews,statusCheckRollup,url,files',
      ]),
    ) as any[]
  ).filter(p => !p.isDraft && p.author.login !== me && !p.reviews.some((r: any) => r.author?.login === me))
  if (!l.length) return say('Nothing waits for a review.')
  for (const p of l.sort((a, b) => a.reviews.length - b.reviews.length))
    say(
      `  #${p.number}  ${p.title}  by ${p.author.login}, ${p.reviews.length} reviews, checks ${p.statusCheckRollup?.length && p.statusCheckRollup.every((s: any) => s.conclusion === 'SUCCESS') ? 'passed' : 'not passed'}, ${p.files?.length && p.files.every((f: any) => /^world\/[^/]+\/[^/]+\/\d+_\d+_[a-d][1-4]\//.test(f.path)) ? 'changes blocks only' : 'CHANGES CODE: read it before you run anything from it'}`,
    )
  say(`\nHow: spec/REVIEW.md. Start with: gh pr diff ${l[0].number} --name-only`)
}
try {
  if (cmd === '') {
    await mine()
    await next()
  } else if (cmd === 'next') await next()
  else if (cmd === 'show') {
    const t = task(words[0]),
      l = await openIssues().catch(() => [] as Issue[])
    await show(
      t,
      claimsIn(l).find(c => c.key === t.key),
      l.filter(i => t.block && i.title.toLowerCase().startsWith(`wrong: ${t.block}`)),
    )
  } else if (cmd === 'tip') {
    const [b, ...rest] = words,
      what = rest.join(' ').trim()
    if (!BLOCK_ID.test(b ?? '') || !what)
      throw new Stop(
        'Say which block and what is wrong there: node tools/desk.ts tip 404_5757_d4 "The house beside the stable is brick, not plaster: <source>"',
      )
    say(`Thank you: ${gh(['issue', 'create', '-R', SLUG, '--title', `wrong: ${b}`, '--body-file', '-'], `${what}\n`)}`)
  } else if (cmd === 'claim') await claim(task(words[0]))
  else if (cmd === 'note' || cmd === 'release') {
    if (!text) throw new Stop(`Say something: node tools/desk.ts ${cmd} "…"`)
    const { c } = await current()
    comment(c, cmd === 'note' ? text : `Giving this back. For the next one:\n\n${text}`)
    if (cmd === 'release') gh(['issue', 'close', String(c.number), '-R', SLUG, '--reason', 'not planned'])
    say(cmd === 'note' ? 'Noted.' : `${c.key} is open again.`)
  } else if (cmd === 'submit') await submit()
  else if (cmd === 'review') await review()
  else {
    say(
      fs
        .readFileSync(import.meta.filename, 'utf8')
        .split('\n')
        .filter(l => l.startsWith('//'))
        .map(l => l.slice(3))
        .join('\n'),
    )
    process.exitCode = /^(-h|--help|help)$/.test(cmd) ? 0 : 1
  }
} catch (e) {
  if (!(e instanceof Stop)) throw e
  console.error(e.message)
  process.exit(1)
}
