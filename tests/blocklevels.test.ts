// How real a block is, and what that is worth.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Problem, Recipe } from '../kit/types.ts'
import { validate } from '../kit/validate.ts'
import { ALL, gainOf, LEVELS, pointsArea, scores } from '../site/levels.ts'
import { boardOf, levelOf, modelOf } from '../tools/board.ts'
import { formatRecipe } from '../tools/format.ts'
import { visible } from '../tools/proof.ts'
import { blockDirs, cities, earlierOf, surveyOf } from '../tools/world.ts'
import { COMPARED } from './bench.ts'

const city = cities().find(c => c.path === 'nw/muenster')!,
  recipe = (r: Partial<Recipe>) => ({ title: 'Probe', stage: 'finished', by: ['ada'], ...r }) as Recipe

test('the level of a block follows from its files', () => {
  const compared = COMPARED as Recipe['compared']
  assert.equal(levelOf(undefined), 1)
  assert.equal(levelOf(recipe({ stage: 'raw' })), 1)
  assert.equal(levelOf(recipe({ stage: 'draft', compared, confirmed: ['bob'] })), 2)
  assert.equal(levelOf(recipe({ confirmed: ['bob'] })), 3)
  assert.equal(levelOf(recipe({ compared })), 4)
  assert.equal(levelOf(recipe({ compared, confirmed: ['bob'] }), 1), 4) // a known problem keeps it from the top
  assert.equal(levelOf(recipe({ compared, confirmed: ['bob'] })), 5)
})

test('every level is worth more than the one below, and the next step always earns something', () => {
  for (const l of ALL.slice(1)) assert.ok(LEVELS[l].worth > LEVELS[(l - 1) as 1].worth)
  for (const l of ALL.slice(0, -1)) assert.ok(gainOf({ area: 100, level: l }) > 0)
  assert.equal(gainOf({ area: 100, level: 5 }), 0)
})

test('points: houses count whole, open ground a quarter, and builders share', () => {
  assert.equal(pointsArea(0), 15625)
  assert.equal(pointsArea(62500), 62500)
  assert.equal(pointsArea(90000), 62500) // a house that reaches into the next block
  const [a, b] = scores([
    { area: 1000, level: 4, by: ['ada', 'bob'] },
    { area: 1000, level: 3, by: ['ada'] },
    { area: 1000, level: 1 },
  ])
  assert.deepEqual([a.name, a.points, a.blocks, b.name, b.points], ['ada', 1000, 2, 'bob', 500])
})

test('a recipe may say who built with what, who confirmed it and where something is wrong', () => {
  const s = surveyOf(city.path, blockDirs(city.path)[0]),
    good = recipe({ agents: ['Claude Opus 5.6'], confirmed: ['bob'], problems: [[1, 2, 'green', 'No cedar.']] })
  assert.deepEqual(validate(good, s), [])
  assert.deepEqual(JSON.parse(formatRecipe(good)), good)
  assert.match(validate(recipe({ confirmed: ['Ada'] }), s).join(), /names Ada, who built here/)
  assert.match(validate(recipe({ problems: [[1, 2, 'smell', 'x']] as unknown as Problem[] }), s).join(), /must be one of light, ground/)
  // none of it changes the picture, so no postcard and no comparison grows old by it
  assert.deepEqual(visible(good), {})
})

test('what is noted for earlier blocks fits them, and the board and the model carry it', () => {
  const board = boardOf(city),
    earlier = earlierOf(city.path)
  for (const [id, k] of Object.entries(earlier)) {
    assert.ok(board.blocks[id], id)
    assert.deepEqual(validate(recipe({ ...k }), surveyOf(city.path, id)), [])
  }
  for (const [id, k] of Object.entries(board.blocks)) {
    assert.ok(k.area >= 15625 && k.area <= 62500, id)
    assert.equal(k.level === 1, k.stage === 'raw')
  }
  const m = modelOf(city)
  assert.ok(m.houses.length > 1000)
  assert.ok(m.houses.every(h => h.length >= 10 && h.length % 2 === 0))
})
