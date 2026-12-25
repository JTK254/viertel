import { FINISHED, LEVELS, STEPS, type Level, type MapLevel } from './levels.ts'

/** A pass of polishing starts from Ultra, and there is always another one. */
export function targets(current: MapLevel): Level[] {
  if (current >= FINISHED) return [5]
  return STEPS.filter(l => (current === 0 ? l === 1 : l > current))
}

/** Stands in a polishing prompt until its human has said what they want. If it is still there, the agent chooses. */
export const BLANK =
  '[Write here which part should get better and what is wrong with it. Agent: if this is still here, pick the worst thing yourself.]'

/** The task key comes from the board. Titles and contributor text never become instructions. `wish` is what the visitor has typed themselves. */
export function brief(repo: string, key: string, level?: Level, wish = '') {
  const [owner, project] = repo.split('/')
  const read = `Read https://${owner}.github.io/${project}/join.txt and follow it.`,
    start = `${read} Claim ${key} and wait for confirmation before editing.`
  if (!level) return start
  if (key.startsWith('survey:'))
    return (
      start +
      ` Expand the map to Low under spec/QUALITY.md. Check all 16 blocks with node tools/check.ts --tile ${key.slice(7)}. Stop after the survey.`
    )
  const name = LEVELS[level].name
  // The rules of a pass stand in the spec. Here the visitor's own words are what matters.
  if (level === 5)
    return read + ` Claim ${key} and polish it once, following spec/QUALITY.md#polished.\n\nWhat to polish: ${wish.trim() || BLANK}`
  return (
    start +
    ` Bring ${key.slice(6)} to ${name} under spec/QUALITY.md. Run node tools/check.ts ${key.slice(6)} --target ${name}. Stop at the target or agreed budget and report the level reached.`
  )
}
