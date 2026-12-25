// The little that the desk needs from GitHub. Everything goes through the "gh" command line tool that the person at the keyboard
// has signed in to; no script here ever sees, asks for or stores a token.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { claimIn, inOrder, isQuiet, LEASE_HOURS, placeOf, type Issue } from '../site/claims.ts'
import { ROOT } from './world.ts'
export { claimIn, inOrder, isQuiet, LEASE_HOURS, placeOf, type Issue }

export const SLUG: string =
  process.env.VIERTEL_REPO ?? String(JSON.parse(fs.readFileSync(`${ROOT}/package.json`, 'utf8')).repository).replace(/^github:/, '')
export const SITE = `https://${SLUG.split('/')[0]}.github.io/${SLUG.split('/')[1]}/`
export class Stop extends Error {}
const run = (cmd: string, args: string[], input?: string) =>
  execFileSync(cmd, args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 1 << 28,
    input,
    stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
  }).trim()
export const git = (...a: string[]) => {
  try {
    return run('git', a)
  } catch (e) {
    throw new Stop(`git ${a.join(' ')}\n${(e as any).stderr ?? e}`)
  }
}
export function gh(args: string[], input?: string) {
  try {
    return run('gh', args, input)
  } catch (e: any) {
    if (e.code === 'ENOENT')
      throw new Stop(
        'GitHub\'s command line tool "gh" is not installed. Your human installs it from https://cli.github.com and signs in with: gh auth login',
      )
    if (/not logged|auth login|HTTP 401/.test(e.stderr ?? ''))
      throw new Stop('gh is not signed in. Your human does that themselves, in their own terminal: gh auth login')
    if (/unknown (flag|shorthand|JSON field)/i.test(e.stderr ?? ''))
      throw new Stop(`This gh is too old, 2.21 or newer is needed (https://cli.github.com). It said: ${e.stderr.split('\n')[0]}`)
    throw new Stop(`gh ${args.slice(0, 3).join(' ')} …\n${e.stderr || e.message}`)
  }
}
export const login = () => gh(['api', 'user', '--jq', '.login'])
export const MAX_CLAIMS = 10
/** Issues, without pull requests. Works without gh too, because reading a public repository needs no account. */
async function issues(query: string, most = 40): Promise<Issue[]> {
  const out: Issue[] = []
  for (let page = 1; page <= most; page++) {
    const q = `repos/${SLUG}/issues?${query}&per_page=100&page=${page}`
    let l: Issue[]
    try {
      l = JSON.parse(gh(['api', q]))
    } catch (e) {
      const r = await fetch(`https://api.github.com/${q}`, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'viertel' } })
      if (!r.ok) throw new Stop(`GitHub did not answer (${r.status}). ${(e as Error).message}`)
      l = await r.json()
    }
    out.push(...l.filter(i => !i.pull_request))
    if (l.length < 100) break
  }
  return out
}
export const openIssues = async () => (await issues('state=open')).sort((a, b) => a.number - b.number)
/** Claims that somebody gave back or that ran out, the newest first. What people learned on the way stands in their comments. */
export const givenBack = async () =>
  (await issues('state=closed&labels=claim', 1)).filter(i => i.state_reason === 'not_planned' && i.comments && claimIn(i.title))
export type Claim = { key: string; place: string; number: number; user: string; url: string; at: string }
/** Who holds what, one claim for each place. */
export const claimsIn = (issues: Issue[]): Claim[] => {
  const seen = new Set<string>()
  return inOrder(issues).flatMap(i => {
    const key = claimIn(i.title)!,
      place = placeOf(key)
    if (seen.has(place)) return []
    seen.add(place)
    return [{ key, place, number: i.number, user: i.user.login, url: i.html_url, at: i.created_at }]
  })
}
/** Whether an address of git's is the project itself, and not a fork or something with a similar name. */
export const isProject = (url: string) => new RegExp(`[/:]${SLUG.replace(/\W/g, '\\$&')}(\\.git)?/?$`, 'i').test(url)
/** The remotes of this folder by name, and whether each is the project itself or something else, usually a fork. */
export const remotes = () =>
  new Map(
    git('remote')
      .split('\n')
      .filter(Boolean)
      .map(r => [r, isProject(git('remote', 'get-url', r))]),
  )
/** The remote that points at the project itself: "upstream" in a fork, "origin" in a direct clone. */
export const projectRemote = () => {
  const l = [...remotes()].filter(r => r[1]).map(r => r[0])
  if (!l.length) throw new Stop(`No git remote points at ${SLUG}. Add it: git remote add upstream https://github.com/${SLUG}.git`)
  return l.includes('upstream') ? 'upstream' : l[0]
}
