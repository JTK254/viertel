// The examples in spec/ are run as written, so the documentation cannot drift away from the code.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { assemble } from '../kit/block.ts'
import { broken, insideOut } from '../kit/lint.ts'
import { Part, place, weigh, type Landmark } from '../kit/landmark.ts'
import { Mesh } from '../kit/mesh.ts'
import { Panes } from '../kit/glass.ts'
import type { Recipe, Survey } from '../kit/types.ts'
import { validate } from '../kit/validate.ts'
import { formatRecipe } from '../tools/format.ts'
import { vet } from '../tools/vet.ts'
import { claimIn, claimsIn, type Issue } from '../tools/github.ts'
import { branchOf, openTasks } from '../tools/tasks.ts'
import { ROOT, surveyOf } from '../tools/world.ts'

const code = (file: string, lang: string) =>
  [...fs.readFileSync(`${ROOT}/${file}`, 'utf8').matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map(m => m[1])
const survey = surveyOf('nw/muenster', '404_5757_d4'),
  fake = { ...survey, buildings: [...survey.buildings] } as Survey
test('recipes in the guides are valid', () => {
  let whole = 0,
    parts = 0
  for (const f of ['spec/BLOCK.md', 'spec/RECIPE.md', 'spec/SURFACES.md'])
    for (const j of code(f, 'json')) {
      const v = JSON.parse(j)
      if (v.title) {
        whole++
        assert.deepEqual(validate(v, fake), [], f)
      } else {
        parts++
        assert.deepEqual(validate({ title: 'x', stage: 'raw', buildings: { DENW49AL00009Mze: v } } as Recipe, fake), [], f)
      }
    }
  assert.ok(whole >= 2 && parts >= 2)
})
test('the example recipe builds', () => {
  const r = JSON.parse(code('spec/RECIPE.md', 'json').at(-1)!) as Recipe,
    b = assemble(survey, r, true, [])
  assert.equal(broken(b.solid), 0)
  assert.ok(b.inst.trees.length > 0)
})
test('mistakes in a recipe are explained', () => {
  const say = (r: unknown) => validate(r as Recipe, survey).join('\n')
  assert.match(say({ title: 'x', stage: 'raw', building: {} }), /has no field "building"/)
  assert.match(say({ title: 'x', stage: 'raw', props: [['benchh', 1, 1, 0]] }), /props\[0\]\[0\] must be one of bench,/)
  assert.match(say({ title: 'x', stage: 'raw', buildings: { nope: {} } }), /names building "nope"/)
  assert.match(say({ title: 'x', stage: 'draft' }), /by must name/)
  assert.match(say({ title: 'x', stage: 'raw', cars: [[300, 1, 0]] }), /cars\[0\]\[0\] must be a number from 0 to 250/)
})
test('tidying a recipe keeps its meaning', () => {
  const r = JSON.parse(code('spec/RECIPE.md', 'json').at(-1)!)
  assert.deepEqual(JSON.parse(formatRecipe(r)), r)
  assert.equal(formatRecipe(JSON.parse(formatRecipe(r))), formatRecipe(r))
})
test('the example landmark builds', async () => {
  const dir = `${ROOT}/.data/spec/a/b/landmarks`
  fs.mkdirSync(dir, { recursive: true })
  const f = path.join(dir, `chapel-${process.pid}.ts`)
  fs.writeFileSync(f, code('spec/LANDMARK.md', 'ts')[0])
  try {
    const l = (await import(`file://${f}`)).default as Landmark
    for (const fine of [true, false]) {
      const p = l.build({ fine }),
        o = { m: new Mesh(), hit: new Mesh(), clear: new Mesh(), panes: new Panes(), signs: [] }
      assert.ok(p instanceof Part)
      place(p, o)
      assert.equal(broken(o.m.pack()), 0)
      assert.equal(insideOut(o.m.pack()).bad, 0, 'faces are inside out')
      assert.ok(weigh(p) < (fine ? 20000 : 600), `${weigh(p)} triangles`)
      assert.equal(o.panes.count, 4)
    }
  } finally {
    fs.rmSync(f)
  }
})
test('claims: only the title counts, the older one wins', () => {
  const i = (number: number, title: string, login: string) =>
    ({ number, title, user: { login }, created_at: '', html_url: '', labels: [] }) as Issue
  assert.equal(claimIn('claim: block:404_5757_c4'), 'block:404_5757_c4')
  assert.equal(claimIn('claim: block:404_5757_c4; rm -rf'), undefined)
  assert.equal(claimIn('I claim: this'), undefined)
  assert.deepEqual(
    claimsIn([i(3, 'claim: kit:gothic', 'a'), i(4, 'claim: kit:gothic', 'b'), i(5, 'A bug', 'c')]).map(c => [c.key, c.user]),
    [['kit:gothic', 'a']],
  )
  assert.equal(branchOf('landmark:405_5757_c4/dom'), 'landmark/405_5757_c4-dom')
})
test('every open task can be claimed and has its own name', () => {
  const t = openTasks(),
    keys = t.map(q => q.key)
  assert.equal(new Set(keys).size, keys.length)
  assert.equal(new Set(keys.map(branchOf)).size, keys.length)
  for (const q of t) {
    assert.equal(claimIn(`claim: ${q.key}`), q.key)
    assert.ok(q.title && q.text && 'SML'.includes(q.size), q.key)
  }
})
test('landmark programs cannot reach outside', async () => {
  for (const good of [
    code('spec/LANDMARK.md', 'ts')[0],
    fs.readFileSync(`${ROOT}/world/nw/muenster/404_5757_c4/landmarks/schloss.ts`, 'utf8'),
    "import { type Paint } from '../../../../../kit/mesh.ts'\n// a window onto the process of eval()\nconst window = 2, o = { name: 1, fetch: window }; type W = Window; export default o.fetch + Math.max(1, o.name)",
  ])
    assert.deepEqual(await vet(good), [])
  for (const bad of [
    "import fs from 'node:fs'",
    'import "node:net"',
    "await import('node:fs')",
    'import.meta.url',
    'fetch("https://x.y")',
    '\\u0066etch("x")',
    '[]["constructor"]["constructor"]("x")()',
    'process.env.X',
    'Math . random()',
    "export * from 'https://x.y/z.ts'",
    'import x from "../../../../../tools/desk.ts"',
    'const a = "/*"; fetch("x"); const b = "*/"',
    'const { fetch } = {} as any',
    'const o = { process }',
    'let performance = 1',
    '`${globalThis}`',
    '(() => {}).constructor("x")',
    'const { constructor: f } = () => {}',
    'a?.b?.["__proto__"]',
    'enum A { b }',
    'export * as k from "node:fs"',
    'const x = <any>setTimeout',
    'x = Buffer as any',
    'class A { b = Date }',
    'const f = (',
  ])
    assert.ok((await vet(bad)).length, bad)
})
