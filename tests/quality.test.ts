import assert from 'node:assert/strict'
import { test } from 'node:test'
import { evidenceProblems, tileBlocks } from '../tools/quality.ts'
import { brief, targets } from '../site/brief.ts'
import { detailNote } from './bench.ts'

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

test('the assignment offers only reachable upgrades and uses the survey tile for Low', () => {
  assert.deepEqual(targets(0), [1])
  assert.deepEqual(targets(1), [2, 3, 4, 5])
  assert.deepEqual(targets(3), [4, 5])
  assert.deepEqual(targets(5), [])
  assert.equal(new Set(tileBlocks('404_5756')).size, 16)
  const survey = brief('owner/project', 'survey:404_5756', 1)
  assert.match(survey, /Claim survey:404_5756 .*Low.*--tile 404_5756/)
  assert.doesNotMatch(survey, /--target/)
  const high = brief('owner/project', 'block:405_5757_a4', 3)
  assert.match(high, /owner.github.io\/project\/join.txt.*Claim block:405_5757_a4 .*spec\/QUALITY.md.*405_5757_a4 --target High/)
  assert.match(brief('owner/project', 'block:405_5757_a4', 5), /independent confirmation/)
  assert.doesNotMatch(brief('owner/project', 'engine:rain'), /--target/)
})
