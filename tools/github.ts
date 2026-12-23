// The little that the desk needs from GitHub. Everything goes through the "gh" command line tool that the person at the keyboard
// has signed in to; no script here ever sees, asks for or stores a token.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { ROOT } from './world.ts'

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
    throw new Stop(`gh ${args.slice(0, 3).join(' ')} …\n${e.stderr || e.message}`)
  }
}
export const login = () => gh(['api', 'user', '--jq', '.login'])
/** Claims stay alive this long without a word from their owner. */
export const LEASE_HOURS = 24
export const MAX_CLAIMS = 3
export type Issue = {
  number: number
  title: string
  user: { login: string }
  created_at: string
  html_url: string
  labels: { name: string }[]
  pull_request?: unknown
}
/** All open issues; works without gh too, because reading a public repository needs no account. */
export async function openIssues(): Promise<Issue[]> {
  const out: Issue[] = []
  for (let page = 1; page < 40; page++) {
    const q = `repos/${SLUG}/issues?state=open&per_page=100&page=${page}`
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
  return out.sort((a, b) => a.number - b.number)
}
export type Claim = { key: string; number: number; user: string; url: string; at: string }
export { claimIn } from '../site/claims.ts'
import { claimIn } from '../site/claims.ts'
/** Who holds what. Only the title counts, and of two claims on one task the older one. */
export const claimsIn = (issues: Issue[]): Claim[] => {
  const seen = new Set<string>()
  return issues.flatMap(i => {
    const key = claimIn(i.title)
    if (!key || seen.has(key)) return []
    seen.add(key)
    return [{ key, number: i.number, user: i.user.login, url: i.html_url, at: i.created_at }]
  })
}
/** The remote that points at the project itself: "upstream" in a fork, "origin" in a direct clone. */
export const projectRemote = () => {
  const l = git('remote', '-v')
    .split('\n')
    .filter(r => r.toLowerCase().includes(SLUG.toLowerCase()) && r.includes('(fetch)'))
    .map(r => r.split('\t')[0])
  if (!l.length) throw new Stop(`No git remote points at ${SLUG}. Add it: git remote add upstream https://github.com/${SLUG}.git`)
  return l.includes('upstream') ? 'upstream' : l[0]
}
