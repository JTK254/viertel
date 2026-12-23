// Keeps the claims honest. Runs on GitHub (.github/workflows/claims.yml) for every new issue, and every three hours for all of them.
//   node tools/claims.ts [--dry] [--issue 12]
// It only reads titles, names and dates. What people write into an issue is never executed or passed to a shell.
import fs from 'node:fs'
import { claimIn, LEASE_HOURS, MAX_CLAIMS, SLUG, type Issue } from './github.ts'
import { branchOf, openTasks } from './tasks.ts'

const args = process.argv.slice(2),
  dry = args.includes('--dry'),
  repo = process.env.GITHUB_REPOSITORY ?? SLUG,
  token = process.env.GITHUB_TOKEN,
  single = args.includes('--issue')
    ? +args[args.indexOf('--issue') + 1]
    : process.env.GITHUB_EVENT_NAME === 'issues'
      ? (JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH!, 'utf8')).issue.number as number)
      : 0
const api = async <T>(path: string, method = 'GET', body?: unknown): Promise<T> => {
  const r = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    method,
    headers: { accept: 'application/vnd.github+json', 'user-agent': 'viertel', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${(await r.text()).slice(0, 200)}`)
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
  console.log(`#${i.number} ${i.title} (${i.user.login}): ${why}`)
  if (dry) return
  await api(`issues/${i.number}/comments`, 'POST', { body: why })
  await api(`issues/${i.number}`, 'PATCH', { state: 'closed', state_reason: 'not_planned' })
}

const issues = (await pages<Issue>('issues?state=open&sort=created&direction=asc')).filter(i => !i.pull_request),
  claims = issues.filter(i => claimIn(i.title)),
  open = new Set(openTasks().map(t => t.key))
const pulls = await pages<{ user: { login: string }; head: { ref: string } }>('pulls?state=open'),
  first = new Map<string, Issue>(),
  held = new Map<string, number>()
for (const i of claims) {
  const key = claimIn(i.title)!,
    who = i.user.login,
    before = first.get(key),
    pr = pulls.some(p => p.user.login === who && p.head.ref === branchOf(key)),
    mind = !single || i.number === single
  if (before) {
    if (mind)
      await end(i, `@${before.user.login} has been on this since #${before.number}. Please take another task: \`node tools/desk.ts next\`.`)
    continue
  }
  if (!open.has(key)) {
    if (mind && !pr)
      await end(
        i,
        `\`${key}\` is not an open task: it is finished, or the name has a typo. \`node tools/desk.ts next --all\` lists what is open.`,
      )
    continue
  }
  const n = (held.get(who) ?? 0) + 1
  if (n > MAX_CLAIMS) {
    if (mind) await end(i, `You hold ${MAX_CLAIMS} tasks already. Finish or release one, then take this one.`)
    continue
  }
  held.set(who, n)
  first.set(key, i)
  if (mind && !i.labels.some(l => l.name === 'claim')) {
    console.log(`#${i.number} ${key} goes to ${who}`)
    if (!dry) await api(`issues/${i.number}/labels`, 'POST', { labels: ['claim', key.split(':')[0]] })
  }
  if (single || pr) continue
  const said = (await pages<{ user: { login: string }; created_at: string }>(`issues/${i.number}/comments`))
      .filter(m => m.user.login === who)
      .map(m => +new Date(m.created_at)),
    hours = (Date.now() - Math.max(+new Date(i.created_at), ...said)) / 36e5
  if (hours > LEASE_HOURS)
    await end(
      i,
      `No word for ${Math.floor(hours)} hours, so \`${key}\` is open for others again. If you are still on it, claim it once more; your branch is still yours.`,
    )
}
for (const i of issues)
  if (/^wrong: /i.test(i.title) && !i.labels.some(l => l.name === 'wrong') && (!single || i.number === single)) {
    console.log(`#${i.number} ${i.title}`)
    if (!dry) await api(`issues/${i.number}/labels`, 'POST', { labels: ['wrong'] })
  }
console.log(`${claims.length} claims, ${first.size} valid, ${open.size} open tasks.`)
