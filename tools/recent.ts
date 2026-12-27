import { spawnSync } from 'node:child_process'
import { ROOT } from './world.ts'

export type RecentBuild = { id: string; date: string; revision: string; pr?: number; author?: string }

// One entry per place, newest first. A merge can touch a neighbouring recipe to
// clear space, so prefer the block named in the title or the source branch.
export function buildsIn(log: string, city: string, eligible: Set<string>, limit = 12) {
  const result: RecentBuild[] = []
  const seen = new Set<string>()
  const prefix = 'world/' + city + '/'
  for (const entry of log.split('\0')) {
    const [header, ...files] = entry.split('\n')
    if (!header) continue
    const [revision, date, login, subject] = header.split('\t')
    if (!subject || !/^[a-f0-9]{40,64}$/.test(revision) || !Number.isFinite(Date.parse(date))) continue
    const changed = new Set<string>()
    for (const file of files) {
      if (!file.startsWith(prefix)) continue
      const id = /^(\d+_\d+_[a-d][1-4])\/(?:recipe\.json|landmarks\/.+\.ts)$/.exec(file.slice(prefix.length))?.[1]
      if (id) changed.add(id)
    }
    const primary = subject.match(/\b\d+_\d+_[a-d][1-4]\b/)?.[0]
    const id = primary ?? (changed.size === 1 ? [...changed][0] : undefined)
    if (!id || !changed.has(id) || !eligible.has(id) || seen.has(id)) continue
    const pr = subject.match(/(?:^Merge pull request |\()#(\d+)/)?.[1]
    // Only expose a public GitHub handle, never a commit email or a person's name.
    const author = login.match(/^(?:\d+\+)?([a-z0-9-]+)@users\.noreply\.github\.com$/i)?.[1]
    result.push({ id, date, revision, ...(pr ? { pr: Number(pr) } : {}), ...(author ? { author } : {}) })
    seen.add(id)
    if (result.length === limit) break
  }
  return result
}

export function recentOf(city: string, eligible: Set<string>) {
  const root = 'world/' + city
  const log = spawnSync(
    'git',
    [
      'log',
      '--first-parent',
      '--diff-merges=first-parent',
      '--name-only',
      '--no-renames',
      '-n',
      '100',
      '--format=%x00%H%x09%cI%x09%ae%x09%s',
      '--',
      root + '/*/recipe.json',
      root + '/*/landmarks/*',
    ],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 },
  )
  // Source archives have no Git history. The rest of the map still works.
  return log.status === 0 ? buildsIn(log.stdout, city, eligible) : []
}
