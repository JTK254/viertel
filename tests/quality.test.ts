import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Pass, Recipe } from '../kit/types.ts'
import { evidenceProblems, madeRoom, onlyHides, passProblems, tileBlocks } from '../tools/quality.ts'
import { BLANK, brief, targets } from '../site/brief.ts'
import { COMPARED, detailNote } from './bench.ts'

test('quality handoff distinguishes a first pass from measured and reviewed work', () => {
  for (const [i, name] of ['Medium', 'High', 'Ultra', 'Polished'].entries())
    assert.deepEqual(evidenceProblems(detailNote(name), (i + 2) as 2 | 3 | 4 | 5), [])
  const briefNotes = detailNote('Medium').split('- Measurements:')[0]
  assert.deepEqual(evidenceProblems(briefNotes, 2), [])
  const missing = evidenceProblems(briefNotes, 4).join(' ')
  assert.match(missing, /Ultra/)
  assert.match(missing, /Measurements/)
  assert.match(missing, /Review/)
  assert.match(evidenceProblems(detailNote('High').replace(/- Street:.*/, '- Street: <fill>'), 3).join(), /Street/)
  assert.match(evidenceProblems(detailNote('High').replace('100,10,0', '30,125,90'), 3).join(), /four distinct/)
  assert.match(evidenceProblems(detailNote('High').repeat(2), 3).join(), /one "## Detail check"/)
})

test('a polishing prompt carries the words of its human, or a line that nobody can overlook', () => {
  const polish = (wish?: string) => brief('owner/project', 'block:405_5757_a4', 5, wish)
  assert.ok(polish('  The railing is too thick.\n').endsWith('\n\nWhat to polish: The railing is too thick.'))
  assert.ok(!polish('The railing is too thick.').includes(BLANK))
  for (const nothing of [undefined, '', ' \n ']) assert.ok(polish(nothing).endsWith(BLANK))
  // only polishing asks for it
  assert.doesNotMatch(brief('owner/project', 'block:405_5757_a4', 4, 'The railing.'), /railing|What to polish/)
})

test('a change adds one honest pass at most, and only to a block that is already Ultra', () => {
  const pass = (pr: number): Pass => ({ date: '2027-01-09', by: 'bob', agent: 'by hand', pr, what: 'Steps' }),
    block = (polished?: Pass[], more = {}) =>
      ({ title: 'Mill', stage: 'finished', by: ['ada'], compared: COMPARED, polished, ...more }) as unknown as Recipe,
    me = { number: 8, user: 'Bob' },
    said = (...a: Parameters<typeof passProblems>) => passProblems(...a).join(' ')
  assert.equal(said(block(), block([pass(8)]), true, me), '')
  assert.equal(said(block([pass(7)]), block([pass(7), pass(8)]), true, me), '')
  assert.equal(said(block([pass(7)]), block([pass(7)]), false, me), '') // notes alone are fine
  assert.match(said(block(), block([pass(8)]), false), /nothing a player can see/)
  assert.match(said(block(), block([pass(7), pass(8)]), true), /Adds 2 passes/)
  assert.match(said(block([pass(7)]), block([pass(8)]), true), /Leave earlier entries/)
  assert.match(said(block([pass(7)]), block(), true), /Leave earlier entries/)
  assert.match(said(undefined, block([pass(8)]), true), /starts from Ultra/)
  assert.match(said(block(), block([pass(8)], { stage: 'draft' }), true), /has to stay at Ultra/)
  assert.match(said(block(), block([pass(7)]), true, me), /"pr": 8/)
  assert.match(said(block(), block([pass(8)]), true, { number: 8, user: 'eve' }), /"by": "eve"/)
})

test('the assignment offers only reachable upgrades and uses the survey tile for Low', () => {
  assert.deepEqual(targets(0), [1])
  assert.deepEqual(targets(1), [2, 3, 4])
  assert.deepEqual(targets(3), [4])
  // polishing starts from Ultra and never ends
  assert.deepEqual(targets(4), [5])
  assert.deepEqual(targets(5), [5])
  assert.equal(new Set(tileBlocks('404_5756')).size, 16)
  const survey = brief('owner/project', 'survey:404_5756', 1)
  assert.match(survey, /Claim survey:404_5756 .*Low.*--tile 404_5756/)
  assert.doesNotMatch(survey, /--target/)
  const high = brief('owner/project', 'block:405_5757_a4', 3)
  assert.match(high, /owner.github.io\/project\/join.txt.*Claim block:405_5757_a4 .*spec\/QUALITY.md.*405_5757_a4 --target High/)
  assert.match(
    brief('owner/project', 'block:405_5757_a4', 5),
    /join\.txt and follow it\. Claim block:405_5757_a4 and polish it once, following spec\/QUALITY\.md#polished\./,
  )
  assert.doesNotMatch(brief('owner/project', 'engine:rain'), /--target/)
})

test('a landmark may take its surveyed piece away next door without grading that block, and only that', () => {
  const old = { title: 'Next door', stage: 'finished', hide: ['a'] } as Recipe
  assert.ok(onlyHides(old, { ...old, hide: ['a', 'b'] }))
  assert.ok(
    onlyHides({ title: 'Next door', stage: 'finished' } as Recipe, { stage: 'finished', hide: ['b'], title: 'Next door' } as Recipe),
  )
  assert.ok(!onlyHides(old, old))
  assert.ok(!onlyHides(old, { ...old, hide: ['b', 'c'] }), 'brings a building back')
  assert.ok(!onlyHides(old, { ...old, hide: ['a', 'b'], title: 'Other' }))
  assert.ok(!onlyHides(undefined, old))
  const [mine, next] = ['404_5757_c4', '404_5757_d4'].map(b => `world/nw/muenster/${b}`),
    room = (files: string[], after: Recipe = { ...old, hide: ['a', 'b'] }) =>
      madeRoom(files, folder => (folder === next ? [old, after] : [old, { ...old, title: 'Built' }]))
  const files = [`${mine}/recipe.json`, `${mine}/landmarks/hall.ts`, `${next}/recipe.json`, `${next}/postcard.webp`]
  assert.deepEqual(room(files), ['404_5757_d4'])
  assert.deepEqual(room(files, { ...old, hide: ['a', 'b'], title: 'Other' }), [])
  assert.deepEqual(room([...files, `${next}/NOTES.md`]), [])
  assert.deepEqual(room([...files, `${next}/landmarks/shed.ts`]), [])
  assert.deepEqual(room([`${mine}/recipe.json`, `${next}/recipe.json`]), [], 'no landmark reaches over')
  assert.deepEqual(room([`${next}/recipe.json`]), [])
})
