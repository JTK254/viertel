import { ALL, LEVELS, type Level, type MapLevel } from './levels.ts'

export function targets(current: MapLevel) {
  return ALL.filter(l => (current === 0 ? l === 1 : l > current))
}

/** The task key comes from the board. Titles and contributor text never become instructions. */
export function brief(repo: string, key: string, level?: Level) {
  const [owner, project] = repo.split('/')
  const start = `Read https://${owner}.github.io/${project}/join.txt and follow it. Claim ${key} and wait for confirmation before editing.`
  if (!level) return start
  if (key.startsWith('survey:'))
    return (
      start +
      ` Expand the map to Low under spec/QUALITY.md. Check all 16 blocks with node tools/check.ts --tile ${key.slice(7)}. Stop after the survey.`
    )
  const name = LEVELS[level].name
  return (
    start +
    ` Bring ${key.slice(6)} to ${name} under spec/QUALITY.md. Run node tools/check.ts ${key.slice(6)} --target ${name}. Stop at the target or agreed budget and report the level reached.` +
    (level === 5 ? ' Polished requires independent confirmation. Never self-confirm.' : '')
  )
}
