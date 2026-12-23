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
/** Who is where, by place (see placeOf). Null when GitHub does not answer and nothing is known from before.
 *  GitHub allows 60 of these requests an hour for each internet address, so an answer is kept for two minutes. */
export async function taken(repo: string): Promise<Map<string, Taken> | null> {
  const KEY = `viertel.places.${repo}`
  let known: { at: number; list: [string, Taken][] } | null = null
  try {
    known = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
  } catch {
    /* storage is off: ask again */
  }
  if (known && Date.now() - known.at < 120000) return new Map(known.list)
  try {
    const issues: Issue[] = []
    for (let page = 1; page < 6; page++) {
      const r = await fetch(`https://api.github.com/repos/${repo}/issues?state=open&sort=created&direction=asc&per_page=100&page=${page}`, {
        headers: { accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(8000), // in some networks the answer never comes, and nobody says so
      })
      if (!r.ok) throw new Error(`GitHub answers ${r.status}`)
      const l = (await r.json()) as Issue[]
      issues.push(...l)
      if (l.length < 100) break
    }
    const places = new Map<string, Taken>()
    for (const i of inOrder(issues)) {
      const key = claimIn(i.title)!
      if (!places.has(placeOf(key)))
        places.set(placeOf(key), { key, user: i.user.login, url: i.html_url, since: i.created_at, last: i.updated_at })
    }
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), list: [...places] }))
    } catch {
      /* fine */
    }
    return places
  } catch {
    return known && new Map(known.list)
  }
}
