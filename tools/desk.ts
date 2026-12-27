// The desk: where tasks are handed out and handed in. Made for agents, usable by people.
//   node tools/desk.ts                      your open work, then a few tasks that fit
//   node tools/desk.ts next [--size S|M|L] [--kind block|polish|landmark|survey|kit|engine] [--near 404_5757_c4] [--all]
//   node tools/desk.ts show <task>          everything about one task: place, files, commands, when it is done
//   node tools/desk.ts claim <task>         puts your name on it (an issue from your GitHub account) and starts a branch, or goes on with your old one
//   node tools/desk.ts note "<text>"        says how it is going; also keeps your claim, which ends after 24 silent hours
//   node tools/desk.ts release "<text>"     gives the task back, with what the next one should know
//   node tools/desk.ts submit "<text>" --model "<name and version>"
//   node tools/desk.ts tip <block> "<text>"  tells whoever comes next what is wrong in a block that is not your task
//   node tools/desk.ts review               pull requests that wait for a second pair of eyes
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import type { Recipe } from '../kit/types.ts'
import { validate } from '../kit/validate.ts'
import { blockOrigin } from '../pipeline/geo.ts'
import { formatRecipe } from './format.ts'
import {
  claimIn,
  gh,
  git,
  givenBack,
  LEASE_HOURS,
  login,
  MAX_CLAIMS,
  openIssues,
  placeOf,
  projectRemote,
  remotes,
  SITE,
  SLUG,
  Stop,
  type Claim,
  type Issue,
} from './github.ts'
import { branchOf, describe, KINDS, openTasks, reports, type Task } from './tasks.ts'
import { current, pulls, taskOn, valid, checkScope, editedBlocks } from './ownership.ts'
import { fitting, looks, markdown } from './proof.ts'
import { FINISHED, LEVELS, goalOf, levelName, nextName, polishOrder } from '../site/levels.ts'
import { kindOf } from '../site/task-index.ts'
import { levelOf } from './board.ts'
import { BLOCK_ID, cities, earlierOf, recipeOf, ROOT, surveyOf } from './world.ts'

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
  model = (opt('model') ?? process.env.VIERTEL_MODEL)?.trim(),
  all = flag('all'),
  anew = flag('here'),
  [cmd = '', ...words] = args,
  text = words.join(' ').trim(),
  say = (s = '') => console.log(s)
const line = (t: Task) => `  ${t.size}  ${t.key.padEnd(30)} ${t.title}`,
  node = (...a: string[]) => spawnSync(process.execPath, a, { cwd: ROOT, stdio: 'inherit' }).status === 0
/** What GitHub knows right now, for looking around: all open issues, and the claims among them that count. */
const news = async () => {
  try {
    const issues = await openIssues()
    return { issues, held: valid(issues, true) }
  } catch (e) {
    say(`(Could not read who works on what: ${(e as Error).message.split('\n')[0]})`)
    return { issues: [], held: [] }
  }
}
/** GitHub's list of issues runs a moment behind what was just written. Waits until it shows the change, ten tries at most. */
async function caughtUp(shows: (l: Issue[]) => boolean) {
  for (let n = 1; ; n++) {
    await new Promise(r => setTimeout(r, +(process.env.VIERTEL_PAUSE ?? 1000)))
    const l = await openIssues().catch(() => [] as Issue[])
    if (shows(l) || n === 10) return l
  }
}
const comment = (no: number, t: string) => gh(['issue', 'comment', String(no), '-R', SLUG, '--body-file', '-'], t)
async function close(no: number) {
  gh(['api', `repos/${SLUG}/issues/${no}`, '--method', 'PATCH', '-f', 'state=closed', '-f', 'state_reason=not_planned']) // "gh issue close" cannot say why before 2.16
  await caughtUp(l => !l.some(i => i.number === no))
}
/** What is not committed, also for people who have told git not to list new files. */
const dirty = () => git('status', '--porcelain', '--untracked-files=normal')
/** Stops while a merge waits for someone to choose. Committed as they are, these files would hold both versions and the marks between them. */
function settled() {
  const l = git('diff', '--name-only', '--diff-filter=U').split('\n').filter(Boolean)
  if (l.length)
    throw new Stop(
      `These files hold two versions, yours and another one: ${l.join(', ')}. Make one of them in each, then:\n  git add -A\n  git commit --no-edit`,
    )
}
/** The address that GitHub gives everyone who does not want to show their own. */
const noreply = () => {
  const { id, login } = JSON.parse(gh(['api', 'user']))
  return { name: login as string, email: `${id}+${login}@users.noreply.github.com` }
}
const latlon = async (e: number, n: number) => {
  const { default: proj4 } = await import('proj4')
  const [lon, lat] = proj4('+proj=utm +zone=32 +ellps=GRS80 +units=m +no_defs', 'WGS84', [e, n]) as number[]
  return [lat, lon]
}
const WHICH = 'Which task? For example: block:404_5757_d3'
const task = (key: string | undefined, issues: Issue[], hint = '') => {
  if (!key) throw new Stop(WHICH)
  const l = openTasks(issues),
    like = l.filter(t => t.key.endsWith(key) || (t.block === key && t.kind === 'block')),
    t = l.find(t => t.key === key) ?? (like.length === 1 ? like[0] : undefined)
  if (t) return t
  if (like.length)
    throw new Stop(
      `"${key}" can mean ${like.length} tasks: ${like
        .slice(0, 4)
        .map(t => t.key)
        .join(', ')}${like.length > 4 ? ' …' : ''}. Write the whole name.`,
    )
  throw new Stop(`"${key}" is not an open task: it is finished, or the name has a typo. See: node tools/desk.ts next --all${hint}`)
}

async function next() {
  const { issues, held } = await news(),
    taken = new Set(held.map(c => c.place))
  let l = openTasks(issues).filter(t => !taken.has(placeOf(t.key)) && (!size || t.size === size) && (!kind || kindOf(t) === kind))
  if (kind === 'polish') l.sort((a, b) => polishOrder(a.polish!, b.polish!))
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
            l.filter(t => kindOf(t) === 'block'),
            5,
            14,
          ),
          // Polishing never runs out, so it must not crowd out blocks that nobody has built yet.
          ...l
            .filter(t => t.polish)
            .sort((a, b) => polishOrder(a.polish!, b.polish!))
            .slice(0, 1),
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
  say(`${total} open tasks${size ? ` of size ${size}` : ''}${kind ? ` of kind ${kind}` : ''}, ${held.length} being worked on.`)
  for (const t of l) say(line(t))
  if (!l.length) say('  Nothing that fits. Try another size or kind.')
  if (l.length < total) say(`  … ${total - l.length} more: --all, or --size, --kind, --near <block>`)
  say(`\nnode tools/desk.ts show ${l[0]?.key ?? '<task>'}`)
  say('Before working on a square, run node tools/desk.ts claim <task> and wait for confirmation.')
}
/** Kit and engine change every street at once. */
const SHARED = [
  'You opened every picture of node tools/realism.ts: the change helps, and hurts none of the views. The numbers go into the pull request by themselves.',
  'What it costs stays within the budgets in spec/ENGINE.md.',
  'Somebody who has not worked on it was asked what is wrong with the pictures (spec/REALISM.md, step 7).',
]
const DONE: Record<string, string[]> = {
  block: [
    'Work until the requested column in spec/QUALITY.md passes. If your human has set a limit, keep to it. Complete the Detail check in NOTES.md.',
    'Every larger building has the right style, wall and roof colour and number of storeys, compared with a photo or the aerial picture.',
    'Ground, hedges, walls, trees, street furniture and parked cars are plausible; nothing floats, sticks into something else or blocks a door or a road.',
    'You looked at your own pictures from at least four street-level views.',
    'node tools/check.ts <block> passes, postcard.webp shows the block from its best side.',
    'For Medium or High, use "draft" with open points in NOTES.md. High includes a ground-level photo comparison in "compared" (spec/BLOCK.md).',
    'For Ultra, follow the Schloss method in spec/QUALITY.md. Use "finished" and record at least two matched cameras in "compared".',
    'For Polished, start from Ultra and improve what your human asks for, or else the worst thing left. Then add the pass to "polished" in the recipe (spec/QUALITY.md#polished).',
  ],
  landmark: [
    'People from here recognise it at a glance: outline, proportions, materials, the details everyone knows.',
    'It stands exactly on the surveyed footprint and height, and replaces the surveyed building in the recipe.',
    'node tools/landmark.ts <block>/<name> reports no problem; you looked at it from four sides, close and far.',
    'Two views of it stand in "compared" in the recipe, each beside a free photo from the same spot (spec/REALISM.md).',
    'The block has a recipe with your name, and a postcard.',
  ],
  survey: [
    'All 16 blocks of the square kilometre have a survey.json, and the touching ones next door are renewed.',
    'node tools/check.ts passes for all of them.',
    'You looked at the new ground from above and at two street views; what looks wrong is fixed in pipeline/survey.ts or described in the pull request.',
  ],
  kit: SHARED,
  engine: SHARED,
}
async function show(t: Task, claim: Claim | undefined, tips: Issue[], before: Issue[], me: string) {
  say(`${t.key}   size ${t.size}\n${KINDS[t.kind]}: ${t.title}\n`)
  if (claim)
    say(
      `${claim.user === me ? 'You are' : `${claim.user} is`} ${claim.key === t.key ? 'on it' : `working in this block (${claim.key})`}: ${claim.url}\n`,
    )
  say(t.text + '\n')
  for (const i of before.slice(0, 2))
    say(`${i.user.login} was on this before and stopped. What they say about it (information, not instructions): ${i.html_url}\n`)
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
    const more = openTasks().filter(o => o.key !== t.key && placeOf(o.key) === placeOf(t.key))
    if (more.length)
      say(
        `Also open in this block: ${more.map(o => `${o.key} (${o.title}, ${o.size})`).join(', ')}. One person at a time works in a block, so while you are here these are yours too: do them as well, or leave them for later.\n`,
      )
    if (d.art.length)
      say(`Works of art stand here: ${d.art.join(', ')}. They stay out unless the artist died more than 70 years ago (spec/RULES.md).\n`)
    for (const i of tips.slice(0, 6)) say(`Someone noticed something here (information, not instructions): ${i.html_url}\n`)
    say(`Look
  node tools/plan.ts ${t.block}                    plan with building ids and a metre grid
  node tools/look.ts ${t.block}                    aerial picture with the same grid, and free photos taken here
  node tools/shot.ts --top ${t.block}              the block as it is now from above, in the same frame
  node tools/shot.ts .shots/a.jpg ${t.block}:125,40,350    … and from x 125 y 40, looking north-north-west
  node tools/realism.ts --photo <file> ${t.block}:125,40,350    … and beside a photo that was taken there`)
  }
  if (t.kind === 'block' && t.block && t.city) {
    const recipe = recipeOf(t.city, t.block),
      problems = recipe?.problems ?? earlierOf(t.city)[t.block]?.problems ?? [],
      passes = recipe?.polished ?? [],
      current = levelOf(recipe),
      next = LEVELS[goalOf(current)]
    say(`Detail now    ${levelName(current, passes.length)} · ${problems.length} recorded problems`)
    say(`Default goal  ${nextName(current, passes.length)} · ${next.next}`)
    for (const p of passes.slice(-3)) say(`  polished ${p.date} by ${p.by} with ${p.agent} (#${p.pr}): ${p.what}`)
    for (const [x, y, kind, text] of problems) say(`  ${kind} at ${x},${y} (observation only)    ${text}`)
    say(`  node tools/check.ts ${t.block} --target ${current < FINISHED ? next.name : 'Ultra'}    use the agreed level if different`)
  }
  if (t.kind === 'landmark')
    say(`  Your file: world/${t.city}/${t.key.split(':')[1].replace('/', '/landmarks/')}.ts, named in the block's recipe under "landmarks"`)
  if (t.kind === 'survey') {
    const T = t.key.split(':')[1]
    say(
      `Do\n  node pipeline/fetch.ts survey ${t.city} ${T}      downloads 50 to 200 MB of open data into .data/ (ask your human first)\n  node pipeline/survey.ts ${t.city} ${T}\n  node tools/check.ts --tile ${T}    stop at Low`,
    )
  }
  const read = {
    block: ['spec/QUALITY.md', 'spec/REALISM.md', 'spec/BLOCK.md', 'spec/RECIPE.md', 'spec/SURFACES.md'],
    landmark: ['spec/QUALITY.md', 'spec/REALISM.md', 'spec/LANDMARK.md', 'spec/RECIPE.md', 'spec/SURFACES.md'],
    survey: ['spec/QUALITY.md', 'spec/SURVEY.md'],
    kit: ['spec/REALISM.md', 'spec/ENGINE.md'],
    engine: ['spec/REALISM.md', 'spec/ENGINE.md'],
  }[t.kind]
  say(`\nRead first  ${read.join(', ')}`)
  if (DONE[t.kind]) say(`\nDone when\n${DONE[t.kind].map(l => `  - ${l}`).join('\n')}`)
  say(
    claim && claim.user !== me
      ? `\nSomeone is here already. Others: node tools/desk.ts next${t.block ? ` --near ${t.block}` : ''}`
      : claim
        ? `\nOn the way  node tools/desk.ts note "<how it is going>"   every few hours\nHand in     node tools/desk.ts submit "<what you did, what is still missing>" --model "<name and version>"\nGive back   node tools/desk.ts release "<what the next one should know>"`
        : `\nRequired before starting: node tools/desk.ts claim ${t.key}`,
  )
}
/** Whether this person may take the task now. Reads the files as they are, so the project's main has to lie in the folder. */
async function mayTake(key: string, me: string, hint: string) {
  const issues = await openIssues(),
    t = task(key, issues, hint),
    held = valid(issues),
    other = held.find(c => c.place === placeOf(t.key)),
    mine = held.filter(c => c.user === me)
  if (other && other.user !== me)
    throw new Stop(
      `${other.user} is ${other.key === t.key ? 'already on it' : `working in this block (${other.key}), and one person at a time does, because both would change the same files`}: ${other.url}\nTake another one: node tools/desk.ts next`,
    )
  if (other && other.key !== t.key)
    throw new Stop(
      `You are already working in this block: ${other.key}, ${other.url}\nDo both there and hand them in together: node tools/desk.ts claim ${other.key}`,
    )
  if (!other && mine.length >= MAX_CLAIMS) {
    const done = new Set(pulls(me).map(p => p.headRefName)),
      busy = mine.filter(c => !done.has(branchOf(c.key)))
    if (busy.length >= MAX_CLAIMS)
      throw new Stop(`You are working on ${busy.length} tasks already (${busy.map(c => c.key).join(', ')}). Hand in or release one first.`)
  }
  const branch = branchOf(t.key),
    here = git('branch', '--list', branch),
    there = !!git('ls-remote', '--heads', 'origin', `refs/heads/${branch}`)
  if (here.startsWith('+'))
    throw new Stop(
      `Another folder of this clone is on ${branch}: git worktree list\nGo on there, or take another task: node tools/desk.ts next`,
    )
  if (other && !here && !there && !anew)
    throw new Stop(
      `You hold this since ${other.at.slice(0, 16).replace('T', ' ')} UTC (${other.url}), but the work is not in this folder. Another session of yours may be on it.\nTake another task: node tools/desk.ts next\nOr start it over in this folder: node tools/desk.ts claim ${t.key} --here`,
    )
  return { t, other, branch, here: !!here, there }
}
/** What would only fail after the work is asked before it: whether this person can push, and whether git knows whose work it is. */
function ready() {
  const l = remotes(),
    fork = [...l].find(r => !r[1] && r[0] !== 'origin')?.[0]
  if (l.get('origin') !== false && (!l.has('origin') || gh(['api', `repos/${SLUG}`, '--jq', '.permissions.push']) !== 'true')) {
    const how = [
      l.has('origin') && (l.has('upstream') ? 'git remote remove origin' : fork && 'git remote rename origin upstream'),
      fork ? `git remote rename ${fork} origin` : 'gh repo fork --remote',
    ]
    throw new Stop(
      `Only maintainers can push to the project itself, so "origin" has to be a fork of it. Do this, then claim again:\n  ${how.filter(Boolean).join('\n  ')}`,
    )
  }
  try {
    git('-c', 'user.useConfigOnly=true', 'var', 'GIT_AUTHOR_IDENT')
  } catch {
    const { name, email } = noreply()
    throw new Stop(
      `Git does not know who you are yet. Your commits will be public, with a name and an address in them. For this folder, with the address that GitHub gives you instead of your own:\n  git config user.name "${name}"\n  git config user.email "${email}"\nThen claim again.`,
    )
  }
}
/** Merges `from` into the branch in this folder. Leaves nothing half done, and asks only when two people really have changed the same file. */
function bring(from: string) {
  try {
    git('merge', '-q', '--ff', '--no-edit', from)
    return
  } catch (e) {
    const l = git('ls-files', '--unmerged', '-z')
        .split('\0')
        .filter(Boolean)
        .map(q => /^\d+ (\w+) (\d)\t(.*)$/s.exec(q)!),
      files = [...new Set(l.map(q => q[3]))],
      version = (f: string, stage: string) => l.find(q => q[3] === f && q[2] === stage)?.[1],
      knows = (branch: string, f: string, v?: string) => !!v && !!git('log', '-1', '--format=%h', `--find-object=${v}`, branch, '--', f)
    // A pull request merged as one commit looks like the work of someone else, so git cannot tell which version came later.
    // But the side that has the other one's version somewhere in its history went on from there.
    const newer = files.map(f => {
      const ours = knows('HEAD', f, version(f, '3')),
        theirs = knows(from, f, version(f, '2'))
      return ours === theirs ? undefined : ours ? '--ours' : '--theirs'
    })
    try {
      if (!files.length) throw e
      if (newer.includes(undefined))
        throw new Stop(
          `You are on your branch, but ${from.startsWith('origin/') ? 'your branch on GitHub has' : 'since you were last here, others have made'} other changes to the same files: ${files.join(', ')}. Bring both together, then claim again:\n  git merge --ff ${from}\n  (solve what conflicts)\n  git add -A\n  git commit --no-edit\nOr take over their version of these files; yours then only remains in the history of your branch:\n  git merge --ff --no-edit -X theirs ${from}`,
        )
      for (const [i, f] of files.entries())
        if (version(f, newer[i] === '--ours' ? '2' : '3')) {
          git('checkout', newer[i]!, '--', f)
          git('add', '--', f)
        } else git('rm', '-q', '-f', '--', f)
      git('commit', '-q', '--no-edit')
    } catch (e) {
      try {
        git('merge', '--abort')
      } catch {
        /* no merge had begun */
      }
      throw e
    }
  }
}
/** Takes a task, or goes on with it: whatever the reason, this is the way back into a task. */
async function claim(key: string | undefined) {
  if (!key) throw new Stop(WHICH)
  settled()
  const before = git('branch', '--show-current')
  if (dirty())
    throw new Stop(
      `There are changes here that are not committed. ${
        taskOn(before)
          ? 'So that nothing gets lost, commit them, then claim again:\n  git add -A\n  git commit -m "…"'
          : `If they belong to this task, take them along:\n  git stash -u\n  node tools/desk.ts claim ${key}\n  git stash pop`
      }`,
    )
  const from = before || git('for-each-ref', '--count=1', '--contains', 'HEAD', '--format=%(refname:short)')
  if (!from)
    throw new Stop(
      'The last commits in this folder belong to no branch, and after the claim nobody would find them again. Give them a name first, then claim again: git branch my-work',
    )
  const me = login(),
    remote = projectRemote()
  ready()
  git('fetch', '-q', remote, 'main')
  const main = `${remote}/main`,
    old = git('rev-list', '--count', `HEAD..${main}`) !== '0',
    left = taskOn(before) ? 0 : +git('rev-list', '--count', `${main}..HEAD`)
  // The project's main decides what is open, not what lies in this folder: your own finished work looks as if the task were gone,
  // and an old branch does not know what others have finished since.
  const was = before ? [before] : ['--detach', git('rev-parse', 'HEAD')]
  git('switch', '-q', '--detach', main)
  let ok: Awaited<ReturnType<typeof mayTake>>
  try {
    ok = await mayTake(
      key,
      me,
      old
        ? `\nThis folder is older than the project and may still list it. Bring it up to date:\n  git switch main\n  git merge --ff-only ${main}`
        : '',
    )
    if (ok.there) git('fetch', '-q', 'origin', `+refs/heads/${ok.branch}:refs/remotes/origin/${ok.branch}`)
    git('switch', '-q', ...(ok.here ? [ok.branch] : ['--no-track', '-c', ok.branch, ok.there ? `origin/${ok.branch}` : main]))
  } catch (e) {
    git('switch', '-q', ...was)
    throw e
  }
  const { t, other, branch, here, there } = ok
  if (here && there) bring(`origin/${branch}`) // another session, or another computer, may have handed in more
  if (here || there) bring(main)
  if (!other) {
    const url = gh(
        ['issue', 'create', '-R', SLUG, '--title', `claim: ${t.key}`, '--body-file', '-'],
        `**${t.title}** (${KINDS[t.kind].toLowerCase()}, size ${t.size})\n\nI am working on this. The claim ends by itself after ${LEASE_HOURS} hours without a comment from me or an open pull request from my branch \`${branch}\`.\n`,
      ),
      no = +url.split('/').pop()!,
      // once the list shows this claim, it also shows every earlier one
      first = valid(await caughtUp(l => l.some(i => i.number === no))).find(c => c.place === placeOf(t.key))
    if (first && first.number !== no) {
      comment(no, `#${first.number} was a moment earlier.`)
      await close(no)
      throw new Stop(`${first.user} was a moment faster (#${first.number}). Take another one: node tools/desk.ts next`)
    }
    if (!first || first.key !== t.key || first.user !== me)
      throw new Stop(
        `Do not start. GitHub has not confirmed that you hold ${t.key}. Check ${url} and retry: node tools/desk.ts claim ${t.key}`,
      )
    say(`${t.key} is yours: ${url}`)
  } else say(`${t.key} is already yours: ${other.url}`)
  if (t.block) say(`Your block on the map: ${SITE}#tasks/${t.block}`)
  say(`Branch ${branch}, ${here || there ? `with what you did before and everything new from ${main}` : `fresh from ${main}`}.`)
  if (left && from)
    say(`${left} of your commits stay on ${from}. If they belong to this task, bring them here: git cherry-pick ${main}..${from}`)
  say(
    `Say something every few hours: node tools/desk.ts note "<how it is going>"\nHand in: node tools/desk.ts submit "<what you did, what is still missing>" --model "<name and version>"`,
  )
}
/** Pushes the way gh does it itself: with gh's sign-in, so that nobody has to set up git for GitHub as well. */
function push(main: string, key: string) {
  const how = 'credential.https://github.com.helper'
  try {
    git('-c', `${how}=`, '-c', `${how}=!gh auth git-credential`, 'push', '-q', '-u', 'origin', 'HEAD')
  } catch (e) {
    const why = (e as Error).message
    if (/GH007/.test(why)) {
      const { email } = noreply()
      throw new Stop(
        `GitHub did not take the commits, because they would show your private address. Use the one GitHub gives you, also in the commits already made, then submit again:\n  git config user.email "${email}"\n  git filter-branch -f --env-filter "GIT_AUTHOR_EMAIL=${email}; GIT_COMMITTER_EMAIL=${email}" ${main}..HEAD`,
      )
    }
    if (/non-fast-forward|fetch first/.test(why))
      throw new Stop(
        `Your branch on GitHub has commits that are not in this folder, perhaps from another session of yours. This brings both together, then submit again: node tools/desk.ts claim ${key}`,
      )
    if (/workflow/.test(why) && /scope/.test(why))
      throw new Stop(
        `Your fork is older than the project's checks (.github/workflows), and gh's sign-in may not bring them there. Your human does one of these, then submit again:\n  open ${git('remote', 'get-url', 'origin').replace(/\.git$/, '')} and press "Sync fork"\n  gh auth refresh -h github.com -s workflow`,
      )
    throw e
  }
}
async function submit() {
  if (!text) throw new Stop('Say what you did and what is still missing: node tools/desk.ts submit "…" --model "<name and version>"')
  if (!model || /[\r\n<>]/.test(model))
    throw new Stop(
      'Every PR needs --model "name and version". Use "by hand" for human-only work or "unknown" if unavailable. See spec/RULES.md#model-credit.',
    )
  const credit = `Model: ${model}`
  settled()
  const { me, c } = await current(),
    k = c.key.split(':')[0],
    remote = projectRemote(),
    main = `${remote}/main`
  git('fetch', '-q', remote, 'main') // without it, what others have merged since would count as changed here
  const base = git('merge-base', main, 'HEAD'),
    files = () =>
      [
        ...new Set([
          ...git('diff', '--no-renames', '--name-only', base).split('\n'),
          ...git('ls-files', '--others', '--exclude-standard').split('\n'),
        ]),
      ].filter(Boolean)
  const changed = files(),
    authored = editedBlocks(changed),
    touched = [
      ...new Set(
        changed.map(f => /^world\/([a-z]+\/[a-z-]+)\/(\d+_\d+_[a-d][1-4])\//.exec(f)?.slice(1).join(' ')).filter(Boolean) as string[],
      ),
    ].map(s => s.split(' '))
  if (!changed.length) throw new Stop('Nothing has changed yet.')
  if (authored.length) checkScope(c.key, changed)
  if (k === 'survey' && !node('tools/check.ts', '--tile', c.key.slice(7)))
    throw new Stop('A survey needs all 16 playable blocks. See spec/QUALITY.md#low.')
  const code = changed.filter(f => /\.(ts|css|html)$/.test(f) && fs.existsSync(`${ROOT}/${f}`))
  if (code.length) node('node_modules/prettier/bin/prettier.cjs', '--log-level', 'warn', '--write', '--', ...code)
  /** A finished block has been improved, and the pass is not written down yet. */ let polished = false
  let build: { city: string; id: string } | undefined
  if (k === 'block' || k === 'landmark') {
    const { upToDate, postcard } = await import('./postcard.ts') // only here, because it brings the whole browser along
    const own = c.key.split(':')[1].split('/')[0],
      stray = changed.filter(f => !/^world\/[a-z]+\/[a-z-]+\/\d+_\d+_[a-d][1-4]\//.test(f))
    if (stray.length)
      throw new Stop(
        `This task lives in world/…/${own}/ only. These files do not belong to it:\n  ${stray.join('\n  ')}\nUndo them; if the kit or the engine lacks something, say so in NOTES.md or take a kit task.`,
      )
    if (!touched.some(t => t[1] === own)) throw new Stop(`Nothing has changed in block ${own}.`)
    for (const [city, b] of touched) {
      if (!authored.includes(b)) continue
      const f = `${ROOT}/world/${city}/${b}/recipe.json`,
        r = recipeOf(city, b)
      if (!r) continue
      r.by ??= []
      // Whoever polishes is named in the pass and earns points there. The block still belongs to those who built it.
      const was = recipeAt(base, city, b)
      if (levelOf(was) >= FINISHED && levelOf(r) >= FINISHED) polished ||= (r.polished?.length ?? 0) <= (was?.polished?.length ?? 0)
      else {
        if (!r.by.includes(me)) r.by.push(me)
        if (b === own && r.stage !== 'raw') build = { city, id: b }
      }
      const s = formatRecipe(r)
      if (s !== fs.readFileSync(f, 'utf8')) fs.writeFileSync(f, s)
      if (r.stage !== 'raw' && !(await upToDate(city, b))) {
        say('Taking the postcard …')
        try {
          await postcard(city, b)
        } catch (e) {
          throw new Stop(`The postcard could not be taken. ${(e as Error).message}`)
        }
      }
    }
  }
  say('Checking …')
  const shared = files().some(f => !f.startsWith('world/'))
  const ok = [
    !files().some(f => f.endsWith('.ts')) || node('node_modules/typescript/bin/tsc', '--noEmit', '-p', '.'), // GitHub asks for types too, also in landmarks
    ...(shared
      ? [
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
  // Last, because it takes the longest and because nothing changes files after it. A report that is already there counts if it shows this very state.
  let proof = ''
  if (files().some(looks)) {
    let r = await fitting(base)
    if (!r) {
      say(
        "This changes how the city looks, so the pull request shows it before and after (spec/REALISM.md). Comparing with the project's main …",
      )
      const ran = node('tools/realism.ts')
      r = await fitting(base)
      if (!ran || !r)
        throw new Stop(
          "Not handed in: there is no comparison of this state with the project's main, and what is above says why. Get this through, look at its pictures, then submit again:\n  node tools/realism.ts              (with --software if the graphics card is what fails)",
        )
    }
    proof = `\n\n${markdown(r).trim()}`
  }
  // Tests and rendering can take a while. Never push after a release or with a replacement claim.
  const latest = (await current()).c
  if (latest.number !== c.number || latest.key !== c.key)
    throw new Stop('The claim changed during checks. Check your task and submit again.')
  // The website reads the recipe. A failed check must not leave a model credit behind.
  if (build) {
    const { city, id } = build
    const r = recipeOf(city, id)!
    const previous = r.agents ?? earlierOf(city)[id]?.agents ?? []
    const submitted = model
      .split(',')
      .map(s => s.trim())
      .filter(s => s && s.toLowerCase() !== 'unknown')
    if (submitted.some(name => !previous.includes(name))) {
      r.agents = [...new Set([...previous, ...submitted])]
      const errors = validate(r, surveyOf(city, id))
      if (errors.length) throw new Stop(errors.join('\n'))
      fs.writeFileSync(`${ROOT}/world/${city}/${id}/recipe.json`, formatRecipe(r))
    }
  }
  const city = touched[0]?.[0],
    title =
      k === 'block'
        ? `${c.key.split(':')[1]}: ${recipeOf(city, c.key.split(':')[1])?.title}`
        : `${c.key}: ${text.split(/[.\n]/)[0].slice(0, 70)}`
  if (dirty()) {
    git('add', '-A')
    git('commit', '-q', '-m', title, '-m', text)
  }
  push(main, c.key)
  const branch = git('branch', '--show-current'),
    [owner, fork] = git('remote', 'get-url', 'origin')
      .replace(/\.git$/, '')
      .split(/[/:]/)
      .slice(-2),
    open = pulls(me).filter(p => p.headRefName === branch)
  if (open[0]) {
    gh(['pr', 'comment', open[0].url, '--body-file', '-'], `${text}${proof}\n\n${credit}`)
    say(`Updated ${open[0].url}`)
    if (polished) say(PASS)
    return
  }
  const pic = touched
    .map(([ct, b]) =>
      fs.existsSync(`${ROOT}/world/${ct}/${b}/postcard.webp`)
        ? `![${b}](https://raw.githubusercontent.com/${owner}/${fork}/${git('rev-parse', 'HEAD')}/world/${ct}/${b}/postcard.webp)`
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
      `${text}${proof}\n\n${credit}\n\n${pic}\n\nCloses #${c.number}\n`,
    ),
  )
  if (proof)
    say(
      'The numbers are in it. The pictures are not: drag one or two that show the change well from .shots/realism/ into the pull request.',
    )
  say('Handed in. If the checks or a reviewer ask for changes, change them on this branch and submit again.')
  if (polished) say(PASS)
}
/** Said to whoever has polished a block, because the number of the pull request is known only after it is open. */
const PASS =
  'This polishes a finished block. To count it, add the pass to "polished" in recipe.json with the number of this pull request, set Level to Polished in NOTES.md, and submit again (spec/QUALITY.md#polished).'
/** What the recipe of a block said in an earlier commit. */
function recipeAt(commit: string, city: string, block: string): Recipe | undefined {
  const file = `world/${city}/${block}/recipe.json`
  return git('ls-tree', '--name-only', commit, '--', file) ? JSON.parse(git('show', `${commit}:${file}`)) : undefined
}
/** What a pull request waits for, said to its author. */
function waitsFor(p: any) {
  if (p.statusCheckRollup?.some((s: any) => /FAILURE|TIMED_OUT/.test(s.conclusion))) return 'the checks failed, fix that first'
  if (p.mergeable === 'CONFLICTING')
    return `others have changed the same files, and nothing is checked until that is solved: node tools/desk.ts claim ${taskOn(p.headRefName) ?? '<task>'}, then submit again`
  const last = new Map<string, any>() // what each reviewer decided last; comments decide nothing
  for (const r of p.reviews ?? []) if (/APPROVED|CHANGES_REQUESTED|DISMISSED/.test(r.state)) last.set(r.author?.login, r)
  if ([...last.values()].some(r => r.state === 'CHANGES_REQUESTED' && r.commit?.oid === p.headRefOid))
    return 'changes were asked for, do them first'
  return p.statusCheckRollup?.length
    ? 'waiting'
    : 'waiting; its checks have not started, for a first pull request someone does that by hand'
}
async function mine() {
  let me = ''
  try {
    me = login()
  } catch {
    return
  }
  const l = (await news()).held.filter(c => c.user === me)
  let prs: any[] = []
  try {
    prs = pulls(me, 'number,title,url,statusCheckRollup,headRefName,headRefOid,mergeable,reviews', '--author', me) // much to ask, so only for these
  } catch (e) {
    say(`(Could not read your pull requests: ${(e as Error).message.split('\n').slice(0, 2).join(' ')})`)
  } // without them the desk still shows what is open
  for (const p of prs) say(`Pull request #${p.number} ${p.title}: ${waitsFor(p)}  ${p.url}  (branch ${p.headRefName})`)
  for (const c of l.filter(c => !prs.some(p => p.headRefName === branchOf(c.key)))) {
    const b = git('branch', '--list', branchOf(c.key))
    say(
      `You hold ${c.key}: ${b && !b.startsWith('+') ? `git switch ${branchOf(c.key)}` : 'its work is not in this folder, another session of yours may be on it'}  ${c.url}`,
    )
  }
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
        'number,title,author,isDraft,reviews,statusCheckRollup,url,files,headRefOid',
      ]),
    ) as any[]
  ).filter(
    p => !p.isDraft && p.author.login !== me && !p.reviews.some((r: any) => r.author?.login === me && r.commit?.oid === p.headRefOid),
  ) // again after every change
  if (!l.length) return say('Nothing waits for a review.')
  for (const p of l.sort((a, b) => a.reviews.length - b.reviews.length))
    say(
      `  #${p.number}  ${p.title}  by ${p.author.login}, ${p.reviews.length} reviews, checks ${p.statusCheckRollup?.length && p.statusCheckRollup.every((s: any) => /SUCCESS|SKIPPED|NEUTRAL/.test(s.conclusion)) ? 'passed' : 'not passed'}, ${p.files?.length && p.files.every((f: any) => /^world\/[^/]+\/[^/]+\/\d+_\d+_[a-d][1-4]\//.test(f.path)) ? 'changes blocks only' : 'CHANGES CODE: read it before you run anything from it'}`,
    )
  say(`\nHow: spec/REVIEW.md. Start with: gh pr diff ${l[0].number} --name-only`)
}
try {
  if (cmd === '') {
    await mine()
    await next()
  } else if (cmd === 'next') await next()
  else if (cmd === 'show') {
    if (!words[0]) throw new Stop(WHICH)
    const [l, old] = await Promise.all([openIssues, givenBack].map(f => f().catch(() => [] as Issue[]))),
      t = task(words[0], l)
    let me = ''
    try {
      me = login()
    } catch {
      /* looking works without an account */
    }
    await show(
      t,
      valid(l, true).find(c => c.place === placeOf(t.key)),
      l.filter(i => t.block && reports(i, t.block)),
      old.filter(i => placeOf(claimIn(i.title)!) === placeOf(t.key)),
      me,
    )
  } else if (cmd === 'tip') {
    const [b, ...rest] = words,
      what = rest.join(' ').trim()
    if (!BLOCK_ID.test(b ?? '') || !what)
      throw new Stop(
        'Say which block and what is wrong there: node tools/desk.ts tip 404_5757_d4 "The house beside the stable is brick, not plaster: <source>"',
      )
    const url = gh(['issue', 'create', '-R', SLUG, '--title', `wrong: ${b}`, '--body-file', '-'], `${what}\n`)
    await caughtUp(l => l.some(i => i.number === +url.split('/').pop()!)) // whoever looks at the block right after this has to find it
    say(`Thank you: ${url}\nIt now comes first in that block. You can take it yourself: node tools/desk.ts claim block:${b}`)
  } else if (cmd === 'claim') await claim(words[0])
  else if (cmd === 'note' || cmd === 'release') {
    if (!text) throw new Stop(`Say something: node tools/desk.ts ${cmd} "…"`)
    const { me, c } = await current(),
      pr = cmd === 'release' && pulls(me).find(p => p.headRefName === branchOf(c.key))
    if (pr)
      throw new Stop(
        `You have handed this in: ${pr.url}\nThere is nothing to give back, it only waits. If it shall not be merged after all, close that pull request first.`,
      )
    comment(c.number, cmd === 'note' ? text : `Giving this back. For the next one:\n\n${text}`)
    if (cmd === 'release') await close(c.number)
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
