// How real a block is, and what that is worth.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Pass, Problem, Recipe } from '../kit/types.ts'
import { validate } from '../kit/validate.ts'
import {
  buildLabel,
  contributors,
  gainOf,
  goalOf,
  levelName,
  LEVELS,
  MAP_LEVELS,
  nextName,
  pointsArea,
  POLISH,
  polishOrder,
  progressOf,
  scores,
  STEPS,
} from '../site/levels.ts'
import { boardOf, levelOf, modelOf } from '../tools/board.ts'
import { formatRecipe } from '../tools/format.ts'
import { visible } from '../tools/proof.ts'
import { blockDirs, cities, earlierOf, surveyOf } from '../tools/world.ts'
import { COMPARED } from './bench.ts'

const city = cities().find(c => c.path === 'nw/muenster')!,
  recipe = (r: Partial<Recipe>) => ({ title: 'Probe', stage: 'finished', by: ['ada'], ...r }) as Recipe,
  pass = (p: Partial<Pass> = {}): Pass => ({
    date: '2027-01-09',
    by: 'ada',
    agent: 'Claude Opus 5.6',
    pr: 71,
    what: 'Steps at the main door',
    ...p,
  })

test('the level of a block follows from its files', () => {
  const compared = COMPARED as Recipe['compared']
  assert.equal(levelOf(undefined), 1)
  assert.equal(levelOf(recipe({ stage: 'raw' })), 1)
  assert.equal(levelOf(recipe({ stage: 'draft' })), 2)
  assert.equal(levelOf(recipe({ stage: 'draft', compared: [compared![1]] })), 2)
  assert.equal(levelOf(recipe({ stage: 'draft', compared: [compared![0]] })), 3)
  assert.equal(levelOf(recipe({ stage: 'draft', compared, polished: [pass()] })), 3)
  assert.equal(levelOf(recipe({ polished: [pass()] })), 3)
  assert.equal(levelOf(recipe({ compared })), 4)
  assert.equal(levelOf(recipe({ compared, polished: [] })), 4)
  assert.equal(levelOf(recipe({ compared, polished: [pass()] })), 5)
  // a problem somebody finds later does not undo the pass
  assert.equal(levelOf(recipe({ compared, polished: [pass()], problems: [[1, 2, 'green', 'No cedar.']] })), 5)
})

test('every level is worth more than the one below, and the next step always earns something', () => {
  for (const l of STEPS.slice(1)) assert.ok(LEVELS[l].worth > LEVELS[(l - 1) as 1].worth)
  for (const l of STEPS) assert.ok(gainOf({ area: 100, level: l }) > 0)
  // the first pass and the hundredth earn the same
  assert.equal(gainOf({ area: 100, level: 4 }), 100 * POLISH)
  assert.equal(gainOf({ area: 100, level: 5 }), 100 * POLISH)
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

test('polishing earns on top, takes nothing from the builders and counts only while the block is at Ultra', () => {
  const polished = [{ by: 'bob' }, { by: 'cy' }, { by: 'bob' }],
    [ada, bob, cy] = scores([{ area: 1000, level: 5, by: ['ada'], polished }])
  assert.deepEqual([ada.name, ada.points, ada.blocks, ada.passes, ada.levels], ['ada', 1000, 1, 0, { 4: 1000 }])
  assert.deepEqual([bob.name, bob.points, bob.blocks, bob.passes, bob.levels], ['bob', 200, 0, 2, { 5: 200 }])
  assert.deepEqual([cy.name, cy.points], ['cy', 100])
  assert.deepEqual(
    scores([{ area: 1000, level: 3, by: ['ada'], polished }]).map(s => [s.name, s.points]),
    [['ada', 500]],
  )
})

test('map credit follows block points and keeps every past contributor once', () => {
  const block = { area: 1000, by: ['zoe', 'ada'], polished: [{ by: 'cy' }, { by: 'ZOe' }, { by: 'cy' }] }
  assert.deepEqual(contributors({ ...block, level: 5 }), [
    { name: 'zoe', points: 600 },
    { name: 'ada', points: 500 },
    { name: 'cy', points: 200 },
  ])
  assert.deepEqual(contributors({ ...block, level: 3 }), [
    { name: 'ada', points: 250 },
    { name: 'zoe', points: 250 },
    { name: 'cy', points: 0 },
  ])
  assert.deepEqual(contributors({ area: 1000, level: 1 }), [])
})

test('the action stays Polish after every completed pass', () => {
  assert.deepEqual(MAP_LEVELS.map(buildLabel), ['Build', 'Upgrade', 'Upgrade', 'Upgrade', 'Polish', 'Polish'])
})

test('Polished is a count, and the next pass is always one more', () => {
  assert.deepEqual([levelName(3), levelName(4), levelName(5, 3)], ['High', 'Ultra', 'Polished ×3'])
  assert.deepEqual([nextName(3), nextName(4), nextName(5, 3)], ['Ultra', 'Polished ×1', 'Polished ×4'])
})

test('known problems are polished first, then what has waited longest', () => {
  const queue = [
    { id: 'recent', open: 0, last: '2027-03-01' },
    { id: 'old', open: 0, last: '2027-01-01' },
    { id: 'never', open: 0 },
    { id: 'broken', open: 1, last: '2027-04-01' },
  ]
  assert.deepEqual(
    queue.sort(polishOrder).map(q => q.id),
    ['broken', 'never', 'old', 'recent'],
  )
})

test('a pass names who did it, its own pull request and a real day', () => {
  const s = surveyOf(city.path, blockDirs(city.path)[0]),
    said = (...polished: Partial<Pass>[]) => validate(recipe({ polished: polished.map(pass) }), s).join()
  assert.equal(said({}, { pr: 72, date: '2027-02-01', by: 'bob' }), '')
  assert.match(validate(recipe({ polished: [{ ...pass(), checked: 'bob' }] as Pass[] }), s).join(), /checked/)
  assert.match(said({}, { date: '2027-02-01' }), /names pull request 71 again/)
  assert.match(said({}, { pr: 72, date: '2026-12-31' }), /older than the one before/)
  assert.match(said({ date: '2027-02-30' }), /must be a day/)
  assert.match(said({ pr: 0 }), /number of a pull request/)
  assert.match(validate(recipe({ polished: [{ by: 'ada' }] as Pass[] }), s).join(), /needs "agent"/)
})

test('a recipe may say who built with what, who polished it and where something is wrong', () => {
  const s = surveyOf(city.path, blockDirs(city.path)[0]),
    good = recipe({ agents: ['Claude Opus 5.6'], polished: [pass()], problems: [[1, 2, 'green', 'No cedar.']] })
  assert.deepEqual(validate(good, s), [])
  assert.deepEqual(JSON.parse(formatRecipe(good)), good)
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

test('Unbuilt is a city grid cell with no survey. Only playable blocks contribute to detail.', () => {
  const tiles = { '404_5757': 'AB.CD...........' }
  const progress = progressOf(tiles, {
    '404_5757_a1': { level: 1 },
    '404_5757_a2': { level: 3 },
    '404_5757_a3': { level: 5 }, // Outside the city
    '404_5757_b1': { level: 2 },
  })
  assert.deepEqual(progress, { counts: [1, 1, 1, 1, 0, 0], total: 4, playable: 3, detailed: 2 })
  assert.deepEqual(
    MAP_LEVELS.map(l => LEVELS[l].name),
    ['Unbuilt', 'Low', 'Medium', 'High', 'Ultra', 'Polished'],
  )
  assert.deepEqual(MAP_LEVELS.map(goalOf), [1, 2, 3, 4, 5, 5])
  assert.equal(gainOf({ area: 100, level: 1 }), 25)
})
