import { FINISHED, LEVELS, STEPS, type Level, type MapLevel } from './levels.ts'

/** A pass of polishing starts from Ultra, and there is always another one. */
export function targets(current: MapLevel): Level[] {
  if (current >= FINISHED) return [5]
  return STEPS.filter(l => (current === 0 ? l === 1 : l > current))
}

/** Stands in a polishing prompt until its human has said what they want. The agent asks when it is still there. */
export const BLANK = '[Write here which part should get better and what is wrong with it. Agent: if this is still here, ask me first.]'

/** The task key comes from the board. Titles and contributor text never become instructions. `wish` is what the visitor has typed themselves. */
export function brief(repo: string, key: string, level?: Level, wish = '') {
  const [owner, project] = repo.split('/')
  const start = `Read https://${owner}.github.io/${project}/join.txt and follow it. Claim ${key} and wait for confirmation before editing.`
  if (!level) return start
  if (key.startsWith('survey:'))
    return (
      start +
      ` Expand the map to Low under spec/QUALITY.md. Check all 16 blocks with node tools/check.ts --tile ${key.slice(7)}. Stop after the survey.`
    )
  const name = LEVELS[level].name
  if (level === 5)
    return (
      start +
      ` Polish ${key.slice(6)} once under spec/QUALITY.md#polished. Work on what I describe below and show it before and after from the same cameras. Run node tools/check.ts ${key.slice(6)} --target Ultra. Stop at the agreed budget. Somebody else must check the result. Never check your own pass.\n\nWhat to polish: ${wish.trim() || BLANK}`
    )
  return (
    start +
    ` Bring ${key.slice(6)} to ${name} under spec/QUALITY.md. Run node tools/check.ts ${key.slice(6)} --target ${name}. Stop at the target or agreed budget and report the level reached.`
  )
}
