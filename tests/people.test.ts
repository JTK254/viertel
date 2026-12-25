// Several people at once: in one block, with many tasks, and with old issues that turn up again.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { MAX_CLAIMS } from '../tools/github.ts'
import { bench, BLOCKS, COMPARED, folder, MARK } from './bench.ts'

const { issues, join, change, robot, build, tower, seed } = bench(),
  ada = join('ada'),
  bob = join('bob')

test('one person at a time works in a block', () => {
  const block = `block:${BLOCKS[0]}`
  assert.ok(ada.desk('claim', block).ok)
  assert.doesNotMatch(bob.desk('next', '--all').said, new RegExp(`${MARK} `))
  assert.match(bob.desk('show', MARK).said, new RegExp(`ada is working in this block \\(${block}\\)`))
  assert.match(bob.desk('claim', MARK).said, /ada is working in this block/)
  assert.match(ada.desk('claim', MARK).said, new RegExp(`already working in this block.*Do both there.*desk\\.ts claim ${block}`, 's'))
  assert.match(ada.desk('show', block).said, new RegExp(`Also open in this block: .*${MARK}`))
  // a landmark may stand on two blocks: then the block task changes the one next door as well, and nothing else may
  build(ada, BLOCKS[0], 'draft', 'With the tower', { landmarks: [{ src: 'tower' }] })
  build(ada, BLOCKS[1], 'draft', 'Next door')
  assert.match(ada.desk('submit', 'x').said, /A block task changes one block, this branch changes 100_5000_a1, 100_5000_a2/)
  tower(ada)
  const done = ada.desk('submit', 'The block and its tower.')
  assert.ok(done.ok, done.said)
})

test('handing in work frees a place at the claim limit', () => {
  // Use a separate city so these claims leave the other tests' blocks free.
  const { join, build, change, robot } = bench(),
    cy = join('cy'),
    active = BLOCKS.slice(0, MAX_CLAIMS),
    last = active.at(-1)!,
    [next, extra] = BLOCKS.slice(MAX_CLAIMS)
  for (const t of active) assert.ok(cy.desk('claim', `block:${t}`).ok)
  assert.match(cy.desk('claim', `block:${next}`).said, /working on 10 tasks already.*Hand in or release one first/s)
  assert.equal(cy.git('branch', '--show-current'), `block/${last}`)
  build(cy, last, 'draft')
  assert.ok(cy.deskWith({ FAKE_LAG: '9' }, ['submit', 'Done.']).ok)
  assert.ok(cy.desk('claim', `block:${next}`).ok) // at once, although GitHub's search does not know the pull request yet
  assert.ok(!cy.desk('claim', `block:${extra}`).ok)
  assert.deepEqual(robot(), [])
  // Closing the pull request puts cy over the limit, but he keeps the confirmed claims.
  change(l => {
    l.find((i: any) => i.pull_request?.head === `cy:block/${last}`).state = 'closed'
  })
  assert.deepEqual(robot('issues'), [MAX_CLAIMS + 1]) // only the closed pull request
  assert.deepEqual(robot(), [MAX_CLAIMS + 1])
})

test('an old issue that is opened again does not take the task from the one who works on it', () => {
  const task = `block:${BLOCKS[8]}`
  assert.ok(bob.desk('claim', task).ok)
  robot()
  assert.ok(bob.desk('release', 'No time.').ok)
  const old = issues().length
  assert.ok(ada.desk('claim', task).ok)
  robot()
  change(l => {
    Object.assign(l[old - 1], {
      state: 'open',
      state_reason: 'reopened',
      events: [{ event: 'reopened', created_at: new Date().toISOString() }],
    })
  })
  const no = bob.desk('claim', task)
  assert.ok(!no.ok)
  assert.match(no.said, /ada is already on it/)
  assert.ok(ada.desk('note', 'Still here.').ok)
  assert.ok(robot('issues').includes(old))
})

test('whoever has gone quiet does not keep others waiting, also when the robot never comes', () => {
  const [quiet, handed] = [`block:${BLOCKS[9]}`, `block:${BLOCKS[10]}`],
    dan = join('dan'),
    n = issues().length + 1
  assert.ok(dan.desk('claim', quiet).ok)
  assert.ok(dan.desk('claim', handed).ok)
  build(dan, BLOCKS[10], 'draft')
  assert.ok(dan.desk('submit', 'Done.').ok)
  assert.match(bob.desk('claim', quiet).said, /dan is already on it/)
  change(l => {
    for (const i of l) if (i.user.login === 'dan') i.created_at = new Date(Date.now() - 30 * 36e5).toISOString()
  })
  const open = bob.desk('next', '--all').said
  assert.match(open, new RegExp(`${quiet} `))
  assert.doesNotMatch(open, new RegExp(`${handed} `))
  assert.doesNotMatch(bob.desk('show', quiet).said, /dan is/)
  assert.match(bob.desk('claim', handed).said, /dan is already on it/)
  const yes = bob.desk('claim', quiet)
  assert.ok(yes.ok, yes.said)
  assert.equal(issues()[n - 1].state, 'open') // the robot has not been here
  assert.ok(bob.desk('note', 'Half of it.').ok)
  assert.match(dan.desk('claim', quiet).said, /bob is already on it/)
  assert.ok(robot('issues').includes(n)) // now it comes, and names the same person
  assert.ok(bob.desk('note', 'All of it.').ok)
})

test('whoever has handed in the block keeps it until that is merged, also for its landmark', () => {
  const holder = issues().find(i => i.title === `claim: block:${BLOCKS[0]}`),
    recipe = `${seed}/${folder(BLOCKS[0])}/recipe.json`
  assert.equal(holder.state, 'open')
  fs.writeFileSync(recipe, JSON.stringify({ title: 'Merged by hand', stage: 'finished', compared: COMPARED })) // but the pull request was forgotten
  change(l => {
    l.push({ ...l[0], number: l.length + 1, title: `claim: ${MARK}`, user: { login: 'eve' }, labels: [], comments: [] })
  })
  assert.ok(robot().includes(issues().length))
  assert.equal(issues()[holder.number - 1].state, 'open')
  assert.match(bob.desk('show', MARK).said, /ada is working in this block/)
})
