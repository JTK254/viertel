// The desk and the tools that write a block use the same GitHub account, branch and claim.
import {
  claimIn,
  claimsIn,
  gh,
  git,
  isQuiet,
  LEASE_HOURS,
  login,
  openIssues,
  placeOf,
  SLUG,
  Stop,
  type Claim,
  type Issue,
} from './github.ts'
import { branchOf, keyOf } from './tasks.ts'
import { blockOrigin, BLOCK } from '../pipeline/geo.ts'

/** What is handed in and not merged yet, by this person or by anyone. Asks for all and picks, because with "--author" gh asks GitHub's search, which runs behind. */
export const pulls = (who?: string, fields = 'url,headRefName', ...only: string[]) =>
  (JSON.parse(gh(['pr', 'list', '-R', SLUG, '--state', 'open', '--limit', '1000', ...only, '--json', `${fields},author`])) as any[]).filter(
    p => !who || p.author?.login === who,
  )
/** The task that a branch belongs to, if it belongs to one. */
export const taskOn = (branch: string) => (/^(block|landmark|survey|kit|engine)\//.test(branch) ? keyOf(branch) : undefined)

/** The claims that count. One that has run out does not, even when the robot has not been there to close it: GitHub lets it run late and sometimes
 *  not at all, and nobody should have to wait for that. What is handed in does not run out. */
export function valid(l: Issue[], browsing = false) {
  const quiet = l.filter(i => claimIn(i.title) && isQuiet(i.updated_at))
  if (quiet.length)
    try {
      const handedIn = new Set(pulls().map(p => `${p.author?.login}:${p.headRefName}`))
      l = l.filter(i => !quiet.includes(i) || handedIn.has(`${i.user.login}:${branchOf(claimIn(i.title)!)}`))
    } catch (e) {
      // Browsing anonymously can be conservative. Writes must wait for an answer.
      if (!browsing) throw e
    }
  return claimsIn(l)
}

export async function current(): Promise<{ me: string; c: Claim }> {
  const me = login(),
    b = git('branch', '--show-current'),
    held = valid(await openIssues()),
    c = held.find(c => c.user === me && branchOf(c.key) === b)
  if (c) return { me, c }
  const key = taskOn(b),
    now = key && held.find(c => c.place === placeOf(key)),
    why = `A claim ends when its pull request is merged, and after ${LEASE_HOURS} hours without a word.`
  throw new Stop(
    !key
      ? `Branch "${b}" does not belong to a task. Your claims are listed by: node tools/desk.ts`
      : now
        ? `You do not hold ${key} any more. ${why} ${now.user === me ? 'You are' : `${now.user} is`} working there now (${now.key}): ${now.url}\nYour work is safe on this branch. Ask your human how to go on.`
        : `You do not hold ${key}. ${why} To go on, commit your work and claim it again, you keep this branch: node tools/desk.ts claim ${key}`,
  )
}

/** Surveys regenerate neighbouring survey.json files automatically. Only authored work reserves a block. */
export function editedBlocks(files: string[]) {
  const blocks = new Set<string>()
  for (const f of files) {
    const m = /^world\/[a-z]+\/[a-z-]+\/(\d+_\d+_[a-d][1-4])\/(.+)$/.exec(f)
    if (m && m[2] !== 'survey.json') blocks.add(m[1])
  }
  return [...blocks]
}

/** One claim for the block and its landmarks. A landmark can cross the boundary into one neighbour (spec/LANDMARK.md). */
export function checkScope(key: string, files: string[]) {
  const blocks = editedBlocks(files),
    own = /^block:(\d+_\d+_[a-d][1-4])$/.exec(placeOf(key))?.[1]
  if (!own || !blocks.includes(own))
    throw new Stop(`This task does not cover block ${blocks[0]}. Before editing it, run node tools/desk.ts claim block:${blocks[0]}`)
  if (blocks.length === 1) return
  const next = blocks.find(b => b !== own)!
  if (blocks.length === 2 && files.some(f => f.includes(`/${own}/landmarks/`)) && !files.some(f => f.includes(`/${next}/landmarks/`))) {
    const [e, n] = blockOrigin(own),
      [x, y] = blockOrigin(next)
    if (Math.max(Math.abs(e - x), Math.abs(n - y)) === BLOCK) return
  }
  throw new Stop(`A block task changes one block, this branch changes ${blocks.join(', ')}.`)
}

export async function requireBlock(block: string) {
  const { c } = await current()
  if (c.place !== `block:${block}`) throw new Stop(`Claim this block first: node tools/desk.ts claim block:${block}`)
}

type Pull = { user: { login: string }; head: { ref: string }; created_at: string; body: string | null }

/** On GitHub, use the pull request author, never the person who reran the checks.
 *  Work handed in on time keeps its claim while it waits for review. */
export function checkPullClaim(files: string[], pr: Pull, open: Issue[]) {
  const author = pr.user.login.toLowerCase(),
    branch = pr.head.ref,
    started = Date.parse(pr.created_at),
    held = claimsIn(open).find(c => c.user.toLowerCase() === author && branchOf(c.key) === branch),
    issue = held && open.find(i => i.number === held.number)
  if (!held || !issue || !(Date.parse(issue.created_at) <= started && started <= Date.parse(issue.updated_at) + LEASE_HOURS * 36e5))
    throw new Stop(
      'This pull request needs an open claim held by its author before submission. Save your changes, run node tools/desk.ts claim <task> and use the task branch to submit a new pull request.',
    )
  checkScope(held.key, files)
  if (!pr.body?.split(/\r?\n/).some(line => line.trim().toLowerCase() === `closes #${held.number}`))
    throw new Stop(`Include "Closes #${held.number}" on its own line so the square is released when this pull request merges.`)
  return held
}
