// The catalogue: what a recipe can name, read straight from the kit so that it is always current.
//   node tools/kit.ts                 everything, in short
//   node tools/kit.ts styles|materials|props|trees|surfaces
//   node tools/kit.ts style baroque   every value of one style, to see what to override
import fs from 'node:fs'
import { SURFACE_CODE } from '../kit/ground.ts'
import { MATERIALS } from '../kit/materials.ts'
import { PROPS } from '../kit/props.ts'
import { random } from '../kit/shapes.ts'
import { SPECIES } from '../kit/species.ts'
import { BASE, mergeLook, STYLES } from '../kit/styles.ts'
import type { SurveyBuilding } from '../kit/types.ts'
import { help, ROOT } from './world.ts'

help(
  import.meta.filename,
  process.argv.length > 2 && !['styles', 'style', 'materials', 'props', 'trees', 'surfaces'].includes(process.argv[2]),
)
const [what, name] = process.argv.slice(2),
  all = !what,
  src = fs.readFileSync(`${ROOT}/kit/styles.ts`, 'utf8'),
  note = (k: string) => new RegExp(`/\\*\\* ([^*]+?) \\*/\\n\\s+'?${k}'?:`).exec(src)?.[1] ?? '',
  head = (t: string) => all && console.log(`\n${t}`)
if (what === 'style') {
  const f = STYLES[name]
  if (!f) {
    console.error(`There is no style "${name}".`)
    process.exit(1)
  }
  console.log(
    `${name}: ${note(name)}\n${JSON.stringify(mergeLook(BASE, f(random(1), { h: 1200, cls: 31001 } as SurveyBuilding)), null, 1).replace(/\n\s{2,}/g, ' ')}`,
  )
  process.exit(0)
}
if (all || what === 'styles') {
  head('Styles for buildings')
  for (const k in STYLES) console.log(`  ${k.padEnd(17)} ${note(k)}`)
}
if (all || what === 'materials') {
  head('Materials: name, own colour (free to change with "tint")')
  console.log(
    '  ' +
      Object.entries(MATERIALS)
        .map(([k, m]) => `${k} ${m.tint}`)
        .join(', '),
  )
}
if (all || what === 'props') {
  head('Props: name, width × depth × height in metres of what you bump into')
  console.log(
    '  ' +
      Object.entries(PROPS)
        .map(([k, p]) => `${k}${(p as any).hit ? ` ${(p as any).hit.join('×')}` : ''}`)
        .join(', ') +
      ', bikes (a row of hoops with bicycles; 5th value = places)',
  )
}
if (all || what === 'trees') {
  head('Trees that can be told apart (write the genus, for example "Tilia")')
  console.log('  ' + SPECIES.join(', '))
}
if (all || what === 'surfaces') {
  head('Surfaces for the ground')
  console.log('  ' + Object.keys(SURFACE_CODE).join(', '))
}
