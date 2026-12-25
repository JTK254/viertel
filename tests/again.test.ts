// Going on with a task: after a pause, after a merge, when others have worked on it since, and with an old folder. "claim" is the way back into all of it.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { bench, BLOCKS, folder } from './bench.ts'

const { issues, join, change, robot, build, merge } = bench(),
  ada = join('ada'),
  bob = join('bob'),
  title = (p: typeof ada, block: string) => JSON.parse(fs.readFileSync(`${p.dir}/${folder(block)}/recipe.json`, 'utf8')).title

test('finished work can still be handed in when the claim ran out', () => {
  const block = BLOCKS[1],
    task = `block:${block}`
  assert.ok(ada.desk('claim', task).ok)
  build(ada, block, 'finished')
  assert.ok(ada.postcard(block).ok)
  change(l => {
    l[0].created_at = new Date(Date.now() - 30 * 36e5).toISOString()
  })
  assert.deepEqual(robot(), [1])
  for (const cmd of ['note', 'submit'])
    assert.match(ada.desk(cmd, 'still here').said, /after 24 hours without a word\. To go on, commit your work and claim it again/)
  const no = ada.desk('claim', task)
  assert.match(no.said, /not committed.*commit them, then claim again/s)
  ada.git('add', '-A')
  ada.git('commit', '-q', '-m', 'my work')
  // in her folder the block is finished, but the project does not have it yet
  const again = ada.desk('claim', task)
  assert.ok(again.ok, again.said)
  assert.match(again.said, /with what you did before/)
  const done = ada.desk('submit', 'All of it.')
  assert.ok(done.ok, done.said)
  assert.doesNotMatch(done.said, /Taking the postcard/) // new dates of the files are no change to the block
  assert.match(issues().at(-1).body, new RegExp(`Closes #${issues().length - 1}`))
})

test('a postcard that shows an older state is taken again, also when all files have the same date', () => {
  const block = BLOCKS[4],
    task = `block:${block}`
  assert.ok(ada.desk('claim', task).ok)
  build(ada, block, 'draft')
  assert.ok(ada.postcard(block).ok)
  build(ada, block, 'draft', 'By ada', { props: [['bench', 125, 125, 0]] })
  ada.git('add', '-A')
  ada.git('commit', '-q', '-m', 'a bench')
  assert.ok(ada.desk('claim', task).ok)
  assert.match(ada.check(block).said, /postcard\.webp shows the block as it was before the last changes/)
  assert.match(ada.desk('submit', 'With a bench.').said, /Taking the postcard/)
  assert.ok(ada.check(block).ok)
  assert.doesNotMatch(ada.desk('submit', 'Once more.').said, /Taking the postcard/)
})

test('after a merge the newer version wins, whoever wrote it', () => {
  const block = BLOCKS[2],
    task = `block:${block}`
  assert.ok(bob.desk('claim', task).ok)
  build(bob, block, 'draft', 'First')
  assert.ok(bob.desk('submit', 'A beginning.').ok)
  build(bob, block, 'draft', 'Second')
  bob.git('add', '-A')
  bob.git('commit', '-q', '-m', 'went on while waiting')
  merge(bob, `block/${block}`, true) // as one commit, so git cannot see that "First" is bob's own older version
  const gone = bob.desk('submit', 'More.')
  assert.match(gone.said, /A claim ends when its pull request is merged/)
  const own = bob.desk('claim', task)
  assert.ok(own.ok, own.said)
  assert.equal(title(bob, block), 'Second')
  assert.ok(bob.desk('submit', 'More.').ok)
  merge(bob, `block/${block}`, true)
  // ada goes on from there, and then bob comes back with his old branch
  assert.ok(ada.desk('claim', task).ok)
  assert.equal(title(ada, block), 'Second')
  build(ada, block, 'draft', 'Third')
  assert.ok(ada.desk('submit', 'Better.').ok)
  merge(ada, `block/${block}`, true)
  const back = bob.desk('claim', task)
  assert.ok(back.ok, back.said)
  assert.equal(title(bob, block), 'Third')
  build(bob, block, 'finished', 'Fourth')
  assert.ok(bob.desk('submit', 'Done.').ok)
  merge(bob, `block/${block}`)
  // now it is finished, whatever ada's old branch says, and from here on it is there to be polished
  const over = ada.desk('claim', task)
  assert.ok(over.ok, over.said)
  assert.equal(ada.git('branch', '--show-current'), `block/${block}`)
  assert.equal(title(ada, block), 'Fourth')
  assert.match(ada.desk('next', '--all', '--kind', 'polish').said, /0 open tasks/) // hers, so nobody else is offered it
  assert.ok(ada.desk('release', 'Only looked.').ok)
  assert.match(ada.desk('next', '--all', '--kind', 'polish').said, new RegExp(`${task} +Polish Fourth`))
})

test('when two people have changed the same files, the desk asks before it claims', () => {
  const block = BLOCKS[3],
    task = `block:${block}`
  assert.ok(ada.desk('claim', task).ok)
  build(ada, block, 'draft')
  ada.git('add', '-A')
  ada.git('commit', '-q', '-m', 'half')
  assert.ok(ada.desk('release', 'Later.').ok)
  assert.ok(bob.desk('claim', task).ok)
  build(bob, block, 'draft')
  assert.ok(bob.desk('submit', 'A beginning.').ok)
  merge(bob, `block/${block}`)
  const n = issues().length,
    no = ada.desk('claim', task)
  assert.ok(!no.ok)
  assert.match(no.said, /others have made other changes to the same files: .*NOTES\.md, .*recipe\.json/)
  assert.equal(issues().length, n)
  assert.equal(ada.git('status', '--porcelain'), '')
  // while git waits for someone to choose, both versions stand in the files, and nothing may take them for finished
  assert.throws(() => ada.git('merge', '--ff', 'upstream/main'))
  for (const cmd of ['claim', 'submit'])
    assert.match(ada.desk(cmd, task).said, /hold two versions, yours and another one: .*NOTES\.md, .*recipe\.json/)
  ada.git('merge', '--abort')
  ada.follow(no.said.replace(/.*Or take over/s, ''))
  assert.equal(title(ada, block), 'By bob')
  assert.ok(ada.desk('claim', task).ok)
})
