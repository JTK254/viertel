import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildsIn } from '../tools/recent.ts'

const city = 'nw/muenster',
  a = '405_5757_a2',
  b = '405_5757_b3',
  raw = '405_5757_c3'
const entry = (title: string, files: string[], address = 'builder@example.test') =>
  '\0' +
  'a'.repeat(40) +
  '\t2026-12-25T18:50:41+01:00\t' +
  address +
  '\t' +
  title +
  '\n\n' +
  files.map(f => 'world/' + city + '/' + f + '\n').join('')

test('a later build moves the block to the front and supersedes its earlier entry', () => {
  const past =
    entry('Merge pull request #102 from user/block/' + a, [a + '/recipe.json']) + entry(b + ': church (#74)', [b + '/recipe.json'])
  const now = entry(b + ': bridge (#110)', [b + '/landmarks/bridge.ts'], '11+builder@users.noreply.github.com') + past
  const latest = (log: string) => buildsIn(log, city, new Set([a, b]))
  assert.deepEqual(
    latest(past).map(q => q.pr),
    [102, 74],
  )
  assert.deepEqual(
    latest(now).map(q => q.pr),
    [110, 102],
  )
  assert.equal(latest(now)[0].author, 'builder')
  assert.equal(latest(now)[1].author, undefined)
  assert.ok(!JSON.stringify(latest(now)).includes('@'))
})
test('ignore changes to a neighbouring block, documentation, raw surveys and ambiguous bulk edits', () => {
  const log =
    entry(b + ': bridge (#42)', [a + '/recipe.json', b + '/recipe.json']) +
    entry('rename props', [a + '/recipe.json', b + '/recipe.json']) +
    entry('notes', [a + '/NOTES.md']) +
    entry('survey', [raw + '/recipe.json'])
  assert.deepEqual(
    buildsIn(log, city, new Set([a, b])).map(q => q.id),
    [b],
  )
  assert.deepEqual(buildsIn('', city, new Set([a, b])), [])
})
