// The files can establish evidence and level. Fidelity itself is reviewed against spec/QUALITY.md.
import { LEVELS, type Level } from '../site/levels.ts'

const rows = ['Buildings', 'Ground', 'Green', 'Street', 'Materials', 'Movement', 'Cost', 'Remaining']

export function evidenceProblems(notes: string, level: Level): string[] {
  if (level === 1) return []
  const parts = notes.split(/^## Detail check[ \t]*\r?$/m)
  if (parts.length !== 2) return ['NOTES.md needs one "## Detail check" section. See spec/QUALITY.md#evidence-and-handoff.']
  const body = parts[1].split(/^#{1,2} /m)[0],
    fields = new Map<string, string>(),
    problems: string[] = []
  for (const match of body.matchAll(/^- ([A-Za-z]+):[ \t]*(.*)$/gm)) {
    const [, name, value] = match
    if (fields.has(name)) problems.push(`Duplicate ${name} in the detail check.`)
    fields.set(name, value.trim())
  }
  if (fields.get('Level') !== LEVELS[level].name)
    problems.push(`The files show ${LEVELS[level].name}. Reconcile the Level in NOTES.md with the evidence in recipe.json.`)
  for (const key of [...rows, ...(level >= 4 ? ['Measurements', 'Review'] : [])]) {
    const value = fields.get(key)
    if (!value || /^(?:<|TODO\b|TBD\b|[-…]+$|n\/a$)/i.test(value))
      problems.push(`Detail check needs ${key}. Record what you checked or why it does not apply (spec/QUALITY.md).`)
  }
  const views = new Set<string>()
  for (const entry of (fields.get('Views') ?? '').split('|')) {
    const values = entry
      .trim()
      .split(',')
      .map(s => s.trim())
    if (values.length !== 3 || values.some(s => !/^-?\d+(?:\.\d+)?$/.test(s))) continue
    const [x, y, bearing] = values.map(Number)
    if (x >= 0 && x <= 250 && y >= 0 && y <= 250 && bearing >= 0 && bearing < 360) views.add([x, y, bearing].join(','))
  }
  if (views.size < 4) problems.push('Detail check needs four distinct Views in this block (x,y,bearing separated by |).')
  return problems
}

export const tileBlocks = (tile: string) => [...'abcd'].flatMap(c => [1, 2, 3, 4].map(i => `${tile}_${c}${i}`))
