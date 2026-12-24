// One person with several folders: two sessions, a second computer, a git worktree, work that began before the claim.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { bench, detailNote, BLOCKS, folder, MARK } from './bench.ts'

const { issues, join, build, merge, land } = bench(),
  ada = join('ada'),
  bob = join('bob'),
  /** What a pull request from the branch in this folder would change. */
  changes = (p: typeof ada) => {
    p.git('fetch', '-q', 'upstream', 'main')
    return [
      ...new Set(
        p
          .git('diff', '--name-only', 'upstream/main...HEAD')
          .split('\n')
          .map(f => f.replace(/\/[^/]+$/, '')),
      ),
    ]
  }

test('two sessions of one person do not build the same thing, and find together again', () => {
  const block = BLOCKS[1],
    task = `block:${block}`,
    second = join('bob', 'second')
  assert.ok(bob.desk('claim', task).ok)
  assert.match(second.desk().said, /You hold block.*not in this folder, another session/)
  const no = second.desk('claim', task)
  assert.ok(!no.ok)
  assert.match(no.said, /Another session of yours may be on it.*--here/s)
  build(bob, block, 'draft')
  assert.ok(bob.desk('submit', 'A beginning.').ok)
  // meanwhile others are merged: another block and a change to the kit
  const other = BLOCKS[2]
  assert.ok(ada.desk('claim', `block:${other}`).ok)
  build(ada, other, 'draft')
  assert.ok(ada.desk('submit', 'Mine.').ok)
  merge(ada, `block/${other}`)
  land('kit/new.ts', 'export const N = 1\n')
  // what is handed in can be fetched, so now the second session may go on with it; that brings the project's main into the branch
  const on = second.desk('claim', task)
  assert.ok(on.ok, on.said)
  build(second, block, 'draft', 'Better')
  const more = second.desk('submit', 'More.')
  assert.ok(more.ok, more.said)
  // the first folder knows nothing of all that
  fs.writeFileSync(`${bob.dir}/${folder(block)}/NOTES.md`, '# By bob, revised\n\nThe yard is missing.\n' + detailNote('Medium'))
  const refused = bob.desk('submit', 'More too.')
  assert.match(refused.said, new RegExp(`has commits that are not in this folder.*node tools/desk\\.ts claim ${task}`, 's'))
  const both = bob.desk('claim', task)
  assert.match(both.said, /your branch on GitHub has other changes to the same files: .*NOTES\.md/)
  bob.follow(both.said.replace(/.*Or take over/s, ''))
  const done = bob.desk('submit', 'More too.')
  assert.ok(done.ok, done.said)
  assert.deepEqual(changes(bob), [folder(block)]) // nothing that others have merged is taken for his, or taken out
  // and a pull request that does take something out is stopped
  bob.git('rm', '-q', `${folder(other)}/recipe.json`)
  const check = bob.check('--pr')
  assert.ok(!check.ok, check.said)
  assert.match(check.said, new RegExp(`takes away what others have built.*${folder(other)}/recipe\\.json`, 's'))
  bob.git('reset', '-q', '--hard')
})

test('a reviewer with an old copy sees only what the pull request itself changes', () => {
  const cy = join('cy'),
    branch = `block/${BLOCKS[1]}`
  cy.git('fetch', '-q', 'upstream')
  land('kit/newer.ts', 'export const M = 1\n')
  bob.git('fetch', '-q', 'upstream', 'main')
  bob.git('merge', '-q', '--no-edit', 'upstream/main')
  cy.git('fetch', '-q', bob.dir, branch)
  cy.git('switch', '-q', '--detach', 'FETCH_HEAD')
  assert.match(cy.check('--pr').said, new RegExp(`Kind of change: block ${BLOCKS[1]}\n`))
})

test('what the button "Update branch" brings along is not taken for a change', () => {
  const fay = join('fay'),
    block = BLOCKS[9]
  assert.ok(fay.desk('claim', `block:${block}`).ok)
  build(fay, block, 'draft')
  assert.ok(fay.desk('submit', 'A beginning.').ok)
  land('kit/newest.ts', 'export const L = 1\n')
  // the button merges the project's main into the branch on the fork, and fay pulls that without asking the project itself
  const button = join('fay', 'website')
  button.git('switch', '-q', `block/${block}`)
  button.git('fetch', '-q', 'upstream', 'main')
  button.git('merge', '-q', '--no-edit', 'upstream/main')
  button.git('push', '-q', 'origin', 'HEAD')
  fay.git('pull', '-q', '--no-rebase', 'origin', `block/${block}`)
  build(fay, block, 'draft', 'Better')
  const done = fay.desk('submit', 'More.')
  assert.ok(done.ok, done.said)
  assert.deepEqual(changes(fay), [folder(block)])
})

test('the landmark of a block may lie in another folder', () => {
  const second = join('ada', 'second')
  assert.ok(ada.desk('claim', MARK).ok)
  build(ada, BLOCKS[0], 'draft')
  ada.git('add', '-A')
  ada.git('commit', '-q', '-m', 'half')
  ada.git('push', '-q', 'origin', 'HEAD')
  const no = second.desk('claim', `block:${BLOCKS[0]}`)
  assert.match(no.said, /already working in this block/)
  const [, cmd] = /node tools\/desk\.ts (claim landmark\S+)/.exec(no.said)!
  assert.ok(second.desk(...cmd.split(' ')).ok)
  assert.ok(fs.existsSync(`${second.dir}/${folder(BLOCKS[0])}/recipe.json`))
})

test('a second worktree of the same clone is told so, and stays where it was', () => {
  const block = BLOCKS[4],
    task = `block:${block}`,
    dan = join('dan')
  assert.ok(dan.desk('claim', task).ok)
  dan.git('worktree', 'add', '-q', '-b', 'session-2', '../tree', 'upstream/main')
  fs.symlinkSync(`${dan.dir}/node_modules`, `${dan.dir}/../tree/node_modules`, 'junction')
  const tree = {
    git: (...a: string[]) => dan.git('-C', '../tree', ...a),
    desk: (...a: string[]) => dan.deskWith({}, a, '../tree/tools/desk.ts'),
  }
  assert.match(tree.desk().said, /You hold block.*not in this folder/)
  const no = tree.desk('claim', task)
  assert.ok(!no.ok)
  assert.match(no.said, /Another folder of this clone is on block.*git worktree list/s)
  assert.equal(tree.git('branch', '--show-current'), 'session-2')
})

test('work that began before the claim comes along', () => {
  const eve = join('eve'),
    [a, b, c] = BLOCKS.slice(5, 8),
    n = issues().length
  build(eve, a, 'draft', 'Too early')
  const no = eve.desk('claim', `block:${a}`)
  assert.match(no.said, /not committed.*take them along/s)
  eve.follow(no.said)
  assert.equal(issues().length, n + 1)
  assert.equal(eve.git('branch', '--show-current'), `block/${a}`)
  assert.ok(eve.desk('submit', 'Done.').ok)
  // committed on no branch at all, the way some apps hand out their folders
  eve.git('switch', '-q', '--detach', 'upstream/main')
  build(eve, b, 'draft')
  eve.git('add', '-A')
  eve.git('commit', '-q', '-m', 'on no branch')
  assert.match(eve.desk('claim', `block:${b}`).said, /belong to no branch.*git branch my-work/s)
  eve.git('branch', 'my-work')
  const yes = eve.desk('claim', `block:${b}`)
  assert.ok(yes.ok, yes.said)
  const [, pick] = /1 of your commits stay on my-work.*git (cherry-pick \S+)/.exec(yes.said)!
  eve.git(...pick.split(' '))
  assert.ok(fs.existsSync(`${eve.dir}/${folder(b)}/recipe.json`))
  assert.doesNotMatch(eve.desk('claim', `block:${c}`).said, /stay on/)
})
