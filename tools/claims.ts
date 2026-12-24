// Keeps the claims honest. Runs on GitHub (.github/workflows/claims.yml) for every new issue and every three hours.
//   node tools/claims.ts [--dry]
// Every run looks at all claims: when several arrive at once, GitHub cancels the runs that wait, and only the last one happens.
// Nothing depends on the three hours, because GitHub keeps to a timetable only roughly and sometimes not at all.
// It only reads titles, names and dates. What people write into an issue is never executed or passed to a shell.
import { claimIn, inOrder, isQuiet, LEASE_HOURS, MAX_CLAIMS, placeOf, SLUG, type Issue } from './github.ts'
import { branchOf, openTasks } from './tasks.ts'

const dry = process.argv.includes('--dry'),
  repo = process.env.GITHUB_REPOSITORY ?? SLUG,
  token = process.env.GITHUB_TOKEN,
  /** Whose word was the last one costs a request for each claim, so only the three-hourly run asks. */
  quick = process.env.GITHUB_EVENT_NAME === 'issues'
const api = async <T>(path: string, method = 'GET', body?: unknown): Promise<T> => {
  const r = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    method,
    headers: { accept: 'application/vnd.github+json', 'user-agent': 'viertel', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${(await r.text()).slice(0, 200)}`)
  // GitHub asks for a second between two changes; without it, tidying up after a flood of claims would be stopped halfway
  if (method !== 'GET') await new Promise(r => setTimeout(r, +(process.env.VIERTEL_PAUSE ?? 1000)))
  return r.status === 204 ? (undefined as T) : (r.json() as Promise<T>)
}
const pages = async <T>(path: string) => {
  const out: T[] = []
  for (let p = 1; p < 40; p++) {
    const l = await api<T[]>(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${p}`)
    out.push(...l)
    if (l.length < 100) break
  }
  return out
}
async function end(i: Issue, why: string) {
  console.log(`#${i.number} (${i.user.login}): ${why}`) // not the title: GitHub obeys some words when they stand in a log
  if (dry) return
  // Saying why is a courtesy; one conversation where that is not possible must not keep all claims after it from being sorted.
  if (!i.locked) await api(`issues/${i.number}/comments`, 'POST', { body: why })
  await api(`issues/${i.number}`, 'PATCH', { state: 'closed', state_reason: 'not_planned' })
}

const issues = (await pages<Issue>('issues?state=open&sort=created&direction=asc')).filter(i => !i.pull_request),
  open = new Set(openTasks(issues).map(t => t.key)),
  pulls = await pages<{ user: { login: string }; head: { ref: string } }>('pulls?state=open'),
  taskOf = (i: Issue) => claimIn(i.title)!,
  /** Work that is handed in and waits for a review does not run out, and does not count towards the three. */
  handedIn = (i: Issue) => pulls.some(p => p.user.login === i.user.login && p.head.ref === branchOf(taskOf(i)))
/** When an issue became a claim on its task: written, opened again or renamed, whichever came last. */
async function since(i: Issue) {
  const l = await pages<{ event: string; created_at: string; rename?: { from: string } }>(`issues/${i.number}/events`)
  return Math.max(
    +new Date(i.created_at),
    ...l
      .filter(e => e.event === 'reopened' || (e.event === 'renamed' && claimIn(e.rename!.from) !== taskOf(i)))
      .map(e => +new Date(e.created_at)),
  )
}
let claims = inOrder(issues)
const count = claims.length
/** Ends the claims that have a reason to end; the others go on to the next question. */
async function sift(why: (i: Issue) => string | undefined | Promise<string | undefined>) {
  const stay: Issue[] = []
  for (const i of claims) {
    const w = await why(i)
    if (w) await end(i, w)
    else stay.push(i)
  }
  claims = stay
}

for (const i of issues)
  if (/^claim\s*:/i.test(i.title) && !claimIn(i.title))
    await end(
      i,
      'I cannot read a task in this title, so nobody would know that you are on it. It has to look like `claim: block:404_5757_d3`. `node tools/desk.ts claim <task>` writes it for you.',
    )
await sift(i =>
  open.has(taskOf(i)) || handedIn(i)
    ? undefined
    : `\`${taskOf(i)}\` is not an open task: it is finished, or the name has a typo. \`node tools/desk.ts next --all\` lists what is open.`,
)
await sift(async i => {
  if (handedIn(i)) return
  const hours = (t: number) => (Date.now() - t) / 36e5
  let last = +new Date(i.updated_at) // when anybody said or changed something, the list itself says that
  if (!quick && !isQuiet(i.updated_at) && hours(+new Date(i.created_at)) > LEASE_HOURS) {
    last = +new Date(i.created_at)
    for (const m of await pages<{ user: { login: string }; created_at: string }>(`issues/${i.number}/comments`))
      if (m.user.login === i.user.login) last = Math.max(last, +new Date(m.created_at))
    if (hours(last) > LEASE_HOURS) last = Math.max(last, await since(i)) // opening it again by hand is a sign of life too
  }
  if (hours(last) > LEASE_HOURS)
    return `No word for ${Math.floor(hours(last))} hours, so \`${taskOf(i)}\` is open for others again. If you are still on it, commit your work and claim it once more; your branch is still yours.`
})
// One person in each place, and three tasks for each person. Whoever was there first counts, by the time the issue became this claim and not by
// its number, and a claim that this robot has confirmed counts before one that it has never seen.
const at = new Map<Issue, number>(),
  alone = (i: Issue) => !claims.some(q => q !== i && placeOf(taskOf(q)) === placeOf(taskOf(i)))
for (const i of claims) at.set(i, alone(i) ? +new Date(i.created_at) : await since(i))
const labelled = (i: Issue) => i.labels.some(l => l.name === 'claim'),
  confirmed = (i: Issue) => labelled(i) && i.state_reason !== 'reopened',
  sure = (i: Issue) => +(confirmed(i) && at.get(i) === +new Date(i.created_at)),
  holder = new Map<string, Issue>(),
  busy = new Map<string, number>()
claims.sort((a, b) => sure(b) - sure(a) || at.get(a)! - at.get(b)! || a.number - b.number)
await sift(i => {
  const me = i.user.login,
    first = holder.get(placeOf(taskOf(i))),
    n = busy.get(me) ?? 0,
    next = 'Please take another task: `node tools/desk.ts next`.'
  if (first?.user.login === me)
    return `You are already working in this block, see #${first.number}. Do both there and hand them in together.`
  if (first)
    return taskOf(first) === taskOf(i)
      ? `${first.user.login} has been on this since #${first.number}. ${next}`
      : `${first.user.login} is working in this block, see #${first.number}. One person at a time, because both would change the same files. ${next}`
  // Nobody loses a confirmed task because of this: a pull request that was closed without a merge counts again, and that can make it four.
  if (!handedIn(i) && !confirmed(i) && n >= MAX_CLAIMS)
    return `You are working on ${MAX_CLAIMS} tasks already. Hand in or release one, then take this one.`
  holder.set(placeOf(taskOf(i)), i)
  if (!handedIn(i)) busy.set(me, n + 1)
})
for (const i of claims)
  if (!labelled(i)) {
    console.log(`#${i.number} ${taskOf(i)} goes to ${i.user.login}`)
    if (!dry) await api(`issues/${i.number}/labels`, 'POST', { labels: ['claim', taskOf(i).split(':')[0]] })
  }
for (const i of issues)
  if (/^wrong\s*:/i.test(i.title) && !i.labels.some(l => l.name === 'wrong')) {
    console.log(`#${i.number} reports something`)
    if (!dry) await api(`issues/${i.number}/labels`, 'POST', { labels: ['wrong'] })
  }
console.log(`${count} claims, ${claims.length} valid, ${open.size} open tasks.`)
