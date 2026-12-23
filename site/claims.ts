// Who is working on what. Claims are open GitHub issues titled "claim: <task>"; the website reads them in the visitor's browser.
export const claimIn = (title: string) => /^claim: ([a-z]+:[A-Za-z0-9_/#-]+)$/.exec(title.trim())?.[1]
export type Taken = { user: string; url: string; since: string }

/** Open claims by task. GitHub allows 60 of these requests an hour for each visitor, so the answer is kept for two minutes. */
export async function taken(repo: string): Promise<Map<string, Taken> | null> {
  const KEY = `viertel.claims.${repo}`
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    if (c && Date.now() - c.at < 120000) return new Map(c.list)
  } catch {
    /* storage is off: ask again */
  }
  try {
    const list: [string, Taken][] = []
    for (let page = 1; page < 6; page++) {
      const r = await fetch(`https://api.github.com/repos/${repo}/issues?state=open&sort=created&direction=asc&per_page=100&page=${page}`, {
        headers: { accept: 'application/vnd.github+json' },
      })
      if (!r.ok) return null
      const l = (await r.json()) as {
        title: string
        user: { login: string }
        html_url: string
        created_at: string
        pull_request?: unknown
      }[]
      for (const i of l) {
        const k = !i.pull_request && claimIn(i.title)
        if (k && !list.some(q => q[0] === k)) list.push([k, { user: i.user.login, url: i.html_url, since: i.created_at }])
      }
      if (l.length < 100) break
    }
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), list }))
    } catch {
      /* fine */
    }
    return new Map(list)
  } catch {
    return null
  }
}
