// Who is working on what. Claims are open GitHub issues titled "claim: <task>". The website reads them in the visitor's browser;
// the desk (tools/desk.ts) and the robot that keeps order (tools/claims.ts) follow the same rules, which stand here.
export type Issue = {
  number: number
  title: string
  body?: string | null
  user: { login: string }
  created_at: string
  /** When anybody last said or changed something here. */ updated_at: string
  html_url: string
  labels: { name: string }[]
  /** How many. */ comments?: number
  /** The owner of the project has closed the conversation, so nobody else can answer. */ locked?: boolean
  /** GitHub writes "reopened" here when a closed issue was opened again. */ state_reason?: string | null
  pull_request?: unknown
}

/** Claims stay alive this long without a word from their owner. */
export const LEASE_HOURS = 24
/** Whether nothing at all has happened for so long. Then a claim has run out, unless the work is handed in. */
export const isQuiet = (last: string) => Date.now() - +new Date(last) > LEASE_HOURS * 36e5

/** The task that a title claims. Forgives what a phone makes of it: "Claim:block:404_5757_d3", "claim: 404_5757_d3". */
export const claimIn = (title: string) => {
  const key = /^claim\s*:\s*([a-z0-9:_/-]+)$/i.exec(title.trim())?.[1].toLowerCase() ?? ''
  return /^\d+_\d+_[a-d][1-4]$/.test(key) ? `block:${key}` : /^[a-z]+:[a-z0-9]/.test(key) ? key : undefined
}
/** A block and the landmarks in it change the same files. So they are one place, and one person at a time works there. */
export const placeOf = (key: string) => key.replace(/^(?:block|landmark):(\d+_\d+_[a-d][1-4]).*/, 'block:$1')
/** The claims among these issues, those that count first in front. The older one has the task. But an issue that was opened again, or that the robot
 *  has not confirmed with its label yet, comes after the others: an old issue must not take a task from the person who works on it. */
export const inOrder = (issues: Issue[]) => {
  const late = (i: Issue) => (i.state_reason === 'reopened' ? 2 : i.labels.some(l => l.name === 'claim') ? 0 : 1)
  return issues.filter(i => !i.pull_request && claimIn(i.title)).sort((a, b) => late(a) - late(b) || a.number - b.number)
}

export type Taken = { key: string; user: string; url: string; since: string; last: string }
const INTERVAL = 120000
type Snapshot = { list: [string, Taken][] | null; next: number; stale: boolean }
const recent = new Map<string, Snapshot>()

/** One request per two minutes on average. A busy repository can take several pages per check.
 *  Even with storage disabled, opening a card should never cause a burst of retries. */
export async function taken(repo: string) {
  const key = `viertel.claims.${repo}`
  let known = recent.get(repo)
  if (!known) {
    try {
      known = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    } catch {
      /* storage is off */
    }
  }
  const result = ({ list, next, stale }: Snapshot) => ({ places: list && new Map(list), next, stale })
  if (known && known.next > Date.now()) return result(known)

  let pages = 0,
    retryAt = 0,
    list: Snapshot['list'] = known?.list ?? null,
    stale = true
  try {
    const issues: Issue[] = []
    for (let page = 1; page <= 5; page++) {
      pages++
      const r = await fetch(`https://api.github.com/repos/${repo}/issues?state=open&sort=created&direction=asc&per_page=100&page=${page}`, {
        headers: { accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(8000),
      })
      if (!r.ok) {
        retryAt = Date.now() + Number(r.headers.get('retry-after')) * 1000
        if (r.headers.get('x-ratelimit-remaining') === '0') retryAt = Math.max(retryAt, Number(r.headers.get('x-ratelimit-reset')) * 1000)
        throw new Error(`GitHub answers ${r.status}`)
      }
      const l = (await r.json()) as Issue[]
      issues.push(...l)
      if (l.length < 100) break
      if (page === 5 && r.headers.get('link')?.includes('rel="next"')) throw new Error('Incomplete list of claims')
    }
    const places = new Map<string, Taken>()
    for (const i of inOrder(issues)) {
      const task = claimIn(i.title)!
      if (!places.has(placeOf(task)))
        places.set(placeOf(task), { key: task, user: i.user.login, url: i.html_url, since: i.created_at, last: i.updated_at })
    }
    list = [...places]
    stale = false
  } catch {
    // Keep the last complete answer. The map can still show it, but should stop pulsing.
  }
  const snapshot = { list, stale, next: Math.max(retryAt || 0, Date.now() + pages * INTERVAL) }
  recent.set(repo, snapshot)
  try {
    sessionStorage.setItem(key, JSON.stringify(snapshot))
  } catch {
    /* the in-memory copy is enough */
  }
  return result(snapshot)
}
