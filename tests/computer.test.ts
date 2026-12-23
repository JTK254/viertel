// A new computer, and unusual settings: what the desk has to notice before it is too late, and advice that has to work as it is printed.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bench, BLOCKS, MARK, sh } from './bench.ts'

const { issues, join, build, tower, merge, land, guard } = bench()

test('a claim waits until git knows whose work it will be', () => {
  const dan = join('dan'),
    task = `block:${BLOCKS[1]}`
  dan.git('config', '--unset', 'user.name')
  dan.git('config', '--unset', 'user.email')
  const no = dan.desk('claim', task)
  assert.ok(!no.ok)
  assert.equal(issues().length, 0)
  dan.follow(no.said)
  assert.equal(dan.git('config', 'user.email'), '7+dan@users.noreply.github.com')
  assert.ok(dan.desk('claim', task).ok)
})

test('a direct copy of the project is told how to become a fork', () => {
  const fay = join('fay'),
    task = `block:${BLOCKS[2]}`,
    n = issues().length
  fay.git('remote', 'rename', 'origin', 'mine')
  fay.git('remote', 'rename', 'upstream', 'origin')
  const no = fay.deskWith({ FAKE_PUSH: 'no' }, ['claim', task])
  assert.ok(!no.ok)
  assert.equal(issues().length, n)
  fay.follow(no.said)
  assert.ok(fay.deskWith({ FAKE_PUSH: 'no' }, ['claim', task]).ok)
  build(fay, BLOCKS[2], 'draft')
  assert.ok(fay.desk('submit', 'Done.').ok)
  assert.equal(sh(fay.fork, 'log', '-1', '--format=%an', `block/${BLOCKS[2]}`), 'fay')
  fay.git('remote', 'remove', 'origin')
  assert.match(fay.desk('claim', `block:${BLOCKS[9]}`).said, /^ {2}gh repo fork --remote$/m)
})

test('a private address does not get out, and the way out keeps the branch', () => {
  const gil = join('gil'),
    task = `block:${BLOCKS[3]}`,
    rule = '! git log --format="%ae%n%ce" "$new" ^refs/heads/main | grep -qv "noreply.github.com$"'
  gil.git('config', 'user.email', '7+gil@users.noreply.github.com')
  assert.ok(gil.desk('claim', task).ok)
  build(gil, BLOCKS[3], 'draft')
  assert.ok(gil.desk('submit', 'First.').ok)
  land('kit/other.ts', 'export const O = 1\n')
  guard(gil, rule, 'GH007: Your push would publish a private email address.')
  sh(gil.fork, 'fetch', '-q', gil.git('remote', 'get-url', 'upstream'), 'main:main') // "Sync fork"
  // on another computer git has the private address
  const second = join('gil', 'second')
  assert.ok(second.desk('claim', task).ok)
  build(second, BLOCKS[3], 'draft', 'More')
  const no = second.desk('submit', 'More.')
  assert.match(no.said, /they would show your private address/)
  second.follow(no.said)
  const yes = second.desk('submit', 'More.')
  assert.ok(yes.ok, yes.said)
  assert.doesNotMatch(sh(gil.fork, 'log', '--format=%ae %ce', `main..block/${BLOCKS[3]}`), /example\.org/)
})

test('a fork that is older than the checks is named as the reason', () => {
  const hal = join('hal')
  assert.ok(hal.desk('claim', `block:${BLOCKS[4]}`).ok)
  build(hal, BLOCKS[4], 'draft')
  const said = 'refusing to allow an OAuth App to create or update workflow `.github/workflows/check.yml` without `workflow` scope'
  guard(hal, 'false', said)
  assert.match(hal.desk('submit', 'Done.').said, /press "Sync fork".*gh auth refresh -h github\.com -s workflow/s)
})

test('personal git settings do not get in the way', () => {
  const ida = join('ida'),
    task = `block:${BLOCKS[5]}`
  for (const [k, v] of [
    ['merge.ff', 'only'],
    ['pull.ff', 'only'],
    ['pull.rebase', 'true'],
    ['status.showUntrackedFiles', 'no'],
  ])
    ida.git('config', k, v)
  assert.ok(ida.desk('claim', task).ok)
  build(ida, BLOCKS[5], 'draft')
  ida.git('add', '-A')
  ida.git('commit', '-q', '-m', 'half')
  land('kit/third.ts', 'export const P = 1\n')
  // git that cannot sign must not leave a merge behind that is half done
  ida.git('config', 'commit.gpgsign', 'true')
  ida.git('config', 'gpg.program', 'false')
  assert.ok(!ida.desk('claim', task).ok)
  assert.equal(ida.git('status', '--porcelain', '-uall'), '')
  ida.git('config', 'commit.gpgsign', 'false')
  const again = ida.desk('claim', task)
  assert.ok(again.ok, again.said)
  const first = ida.desk('submit', 'Done.')
  assert.ok(first.ok, first.said)
  merge(ida, `block/${BLOCKS[5]}`)
  // a block with nothing but new files, which this git does not list
  assert.ok(ida.desk('claim', `block:${BLOCKS[6]}`).ok)
  build(ida, BLOCKS[6], 'draft')
  assert.match(ida.desk('claim', `block:${BLOCKS[7]}`).said, /not committed/)
  assert.ok(ida.desk('submit', 'Done.').ok)
  assert.match(sh(ida.fork, 'show', '--stat', '--format=', `block/${BLOCKS[6]}`), /recipe\.json/)
})

test('a landmark with a slip in its types is not handed in', () => {
  const kim = join('kim')
  assert.ok(kim.desk('claim', MARK).ok)
  build(kim, BLOCKS[0], 'draft', 'With a tower', { landmarks: [{ src: 'tower' }] })
  tower(kim, true)
  const no = kim.desk('submit', 'A tower.')
  assert.ok(!no.ok)
  assert.match(no.said, /error TS\d+/)
})
