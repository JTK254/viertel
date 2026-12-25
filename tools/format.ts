// Writes a recipe the same way every time: one thing per line, so that changes are easy to read.
//   node tools/format.ts 404_5757_c4 [--check]
import fs from 'node:fs'
import { requireBlock } from './ownership.ts'
import type { Recipe } from '../kit/types.ts'
import { cities, recipeOf, ROOT } from './world.ts'
const ORDER = [
  'title',
  'stage',
  'by',
  'agents',
  'polished',
  'about',
  'view',
  'compared',
  'problems',
  'landmarks',
  'buildings',
  'hide',
  'paint',
  'beds',
  'repaint',
  'marks',
  'lines',
  'lineEdits',
  'props',
  'removeProps',
  'removeBridges',
  'trees',
  'cars',
  'noCars',
  'signs',
]
const flat = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(flat).join(', ')}]`
    : v && typeof v === 'object'
      ? `{ ${Object.entries(v)
          .filter(e => e[1] !== undefined)
          .map(([k, x]) => `${JSON.stringify(k)}: ${flat(x)}`)
          .join(', ')} }`
      : JSON.stringify(v)
export function formatRecipe(r: Recipe): string {
  const keys = Object.keys(r)
    .filter(k => (r as any)[k] !== undefined)
    .sort((a, b) => ((ORDER.indexOf(a) + 99) % 99) - ((ORDER.indexOf(b) + 99) % 99))
  return `{\n${keys
    .map(k => {
      const v = (r as any)[k]
      const many = Array.isArray(v)
        ? v.length > 0 && typeof v[0] === 'object'
          ? `[\n${v.map(x => '    ' + flat(x)).join(',\n')}\n  ]`
          : flat(v)
        : v && typeof v === 'object'
          ? `{\n${Object.entries(v)
              .map(
                ([q, x]) =>
                  `    ${JSON.stringify(q)}: ${Array.isArray(x) && x.length > 1 && typeof x[0] === 'object' ? `[\n${x.map(y => '      ' + flat(y)).join(',\n')}\n    ]` : flat(x)}`,
              )
              .join(',\n')}\n  }`
          : flat(v)
      return `  ${JSON.stringify(k)}: ${many}`
    })
    .join(',\n')}\n}\n`
}
if (import.meta.filename === process.argv[1]) {
  try {
    for (const b of process.argv.slice(2).filter(a => !a.startsWith('--')))
      for (const c of cities()) {
        const r = recipeOf(c.path, b)
        if (r) {
          const f = `${ROOT}/world/${c.path}/${b}/recipe.json`
          const tidy = formatRecipe(r)
          if (process.argv.includes('--check')) {
            if (fs.readFileSync(f, 'utf8') !== tidy) {
              console.error(`${b} needs formatting`)
              process.exitCode = 1
            }
            continue
          }
          await requireBlock(b)
          fs.writeFileSync(f, tidy)
          console.log(`${b} is tidy`)
        }
      }
  } catch (e) {
    console.error((e as Error).message)
    process.exitCode = 1
  }
}
