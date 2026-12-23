import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { checkPullClaim, checkScope, editedBlocks } from '../tools/ownership.ts'
import { branchOf } from '../tools/tasks.ts'
import { bench, BLOCKS, folder, MARK } from './bench.ts'

const task = `block:${BLOCKS[0]}`,
  files = [`${folder(BLOCKS[0])}/recipe.json`],
  issue = {
    number: 2,
    title: `claim: ${task}`,
    user: { login: 'ada' },
    created_at: '2026-03-01T10:00:00Z',
    updated_at: '2026-03-01T10:15:00Z',
    labels: [],
    html_url: 'https://github.com/example/world/issues/2',
  },
  pr = { user: { login: 'ada' }, head: { ref: branchOf(task) }, created_at: '2026-03-01T11:00:00Z', body: 'A house.\n\nCloses #2\n' }

test('a pull request needs the winning claim, matching owner, branch and closing reference', () => {
  assert.equal(checkPullClaim(files, pr, [issue]).number, 2)
  assert.throws(() => checkPullClaim(files, pr, []), /open claim/)
  assert.throws(() => checkPullClaim(files, pr, [{ ...issue, pull_request: {} }]), /open claim/)
  assert.throws(() => checkPullClaim(files, { ...pr, user: { login: 'bob' } }, [issue]), /open claim/)
  assert.throws(() => checkPullClaim(files, { ...pr, head: { ref: 'main' } }, [issue]), /open claim/)
  assert.throws(() => checkPullClaim(files, { ...pr, body: 'Closes #20' }, [issue]), /Closes #2/)
  const earlier = { ...issue, number: 1, title: `claim: ${MARK}`, user: { login: 'bob' } }
  assert.throws(() => checkPullClaim(files, pr, [issue, earlier]), /open claim/)
})

test('the claim must exist when submitting, even if review takes longer than the lease', () => {
  assert.throws(() => checkPullClaim(files, { ...pr, created_at: '2026-03-01T09:00:00Z' }, [issue]), /open claim/)
  assert.throws(() => checkPullClaim(files, { ...pr, created_at: '2026-03-02T11:00:00Z' }, [issue]), /open claim/)
  assert.equal(checkPullClaim(files, pr, [issue]).key, task)
})

test('one place covers a landmark across a boundary, but not independent work in another block', () => {
  const tower = `${folder(BLOCKS[0])}/landmarks/tower.ts`,
    next = `${folder(BLOCKS[1])}/recipe.json`,
    far = `${folder(BLOCKS[3])}/recipe.json`
  checkScope(MARK, [...files, tower, next])
  assert.throws(() => checkScope(task, [next]), /does not cover/)
  assert.throws(() => checkScope(MARK, [...files, tower, far]), /one block/)
  assert.throws(() => checkScope(MARK, [...files, next]), /one block/)
  assert.deepEqual(editedBlocks(['kit/brick.ts', `${folder(BLOCKS[2])}/survey.json`]), [])
})

test('the GitHub check refuses unclaimed work and uses the pull request author on a rerun', () => {
  const { join, issues } = bench(),
    ada = join('ada'),
    event = `${ada.dir}/.git/event.json`,
    env = { GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: event, BASE_REF: 'upstream/main', GITHUB_ACTOR: 'bob' },
    check = () => ada.deskWith(env, ['--pr'], 'tools/check.ts')
  assert.ok(ada.desk('claim', MARK).ok)
  fs.writeFileSync(`${ada.dir}/${folder(BLOCKS[0])}/NOTES.md`, 'Source notes')
  const payload = { ...pr, created_at: issues()[0].created_at, head: { ref: branchOf(MARK) }, body: 'Closes #1' }
  fs.writeFileSync(event, JSON.stringify({ pull_request: { ...payload, user: { login: 'eve' } } }))
  const refused = check()
  assert.ok(!refused.ok)
  assert.match(refused.said, /Cannot confirm the block claim/)
  fs.writeFileSync(event, JSON.stringify({ pull_request: payload }))
  const accepted = check()
  assert.ok(accepted.ok, accepted.said)
  assert.ok(accepted.said.includes(`Confirmed ${MARK} for ada`))
  assert.ok(ada.desk('release', 'Later.').ok)
  assert.ok(!check().ok)
  assert.ok(ada.deskWith({ ...env, GITHUB_EVENT_NAME: 'push' }, ['--pr'], 'tools/check.ts').ok)
})
