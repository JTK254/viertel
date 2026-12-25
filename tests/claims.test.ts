// The robot that keeps claims in order (tools/claims.ts), with a GitHub that is only a file.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { claimIn, placeOf } from '../site/claims.ts'
import { isProject, MAX_CLAIMS, SLUG } from '../tools/github.ts'
import { branchOf, keyOf, openTasks } from '../tools/tasks.ts'
import { bench, BLOCKS, ENGINE, KIT, MARK } from './bench.ts'

const keys = [...BLOCKS.slice(1).map(b => `block:${b}`), KIT, ENGINE]
const { issues, change, robot } = bench(),
  ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString(),
  issue = (number: number, title: string, login: string, hours = 1, more = {}) => ({
    number,
    title,
    body: '',
    user: { login },
    created_at: ago(hours),
    html_url: '',
    state: 'open',
    labels: [],
    comments: [],
    ...more,
  }),
  /** What a run closes when these issues are there. */
  closes = (event: string, ...l: any[]) => {
    change(old => old.splice(0, old.length, ...l.map(i => structuredClone(i))))
    return robot(event)
  },
  labels = (n: number) => issues()[n - 1].labels.map((l: any) => l.name),
  said = (n: number) => issues()[n - 1].comments.at(-1).body as string,
  claim = [{ name: 'claim' }]

test('claims are kept in order', () => {
  const all = [
    issue(1, `claim: ${keys[0]}`, 'ada'),
    issue(2, `claim: ${keys[0]}`, 'bob'),
    issue(3, 'claim: block:1_1_a1', 'bob'),
    issue(4, 'claim: $(touch /tmp/x)', 'eve'),
    issue(5, 'The roof is red', 'eve', 900),
    issue(6, `claim: ${keys[1]}`, 'cy', 30),
    issue(7, `claim: ${keys[2]}`, 'cy', 30, { comments: [{ user: { login: 'cy' }, created_at: ago(3), body: 'still here' }] }),
    issue(8, `claim: ${keys[3]}`, 'cy', 90),
    issue(9, 'My work', 'cy', 5, { pull_request: { head: `cy:${branchOf(keys[3])}` } }),
    issue(10, `claim: ${keys[4]}`, 'cy', 30, { comments: [{ user: { login: 'eve' }, created_at: ago(1), body: 'not the owner' }] }),
    ...[5, 6, 7, 8].map((k, n) => issue(11 + n, `claim: ${keys[k]}`, 'dan', 1 - n / 10)),
    issue(15, 'wrong: 404_5757_c4', 'eve', 900),
    ...[9, 10, 11].map((k, n) => issue(16 + n, `claim: ${keys[k]}`, 'fay', 30 - n * 10)),
    issue(19, `claim: ${keys[12]}`, 'fay'),
    // nobody can answer in a locked conversation, not even the robot; that must not keep it from the claims after it
    issue(20, `claim: ${keys[13]}`, 'gil', 50, { locked: true }),
    issue(21, `claim: ${keys[14]}`, 'gil', 49),
  ]
  // Who was first, what is open, who has gone quiet. Every run looks at all claims, because GitHub drops waiting runs in a rush.
  // fay's first claim has run out (16), so only her three newer claims stay; cy has handed in 8, which does not run out.
  assert.deepEqual(closes('issues', ...all), [2, 3, 4, 6, 16, 20, 21])
  for (const n of [2, 3, 4, 6, 16, 21]) assert.ok(said(n).length > 20)
  assert.match(said(6), /No word for 30 hours/)
  assert.deepEqual(labels(1), ['claim', 'block'])
  assert.deepEqual([...labels(2), ...labels(4), ...labels(5)], [])
  assert.deepEqual(labels(15), ['wrong'])
  // Every three hours also whose last word came from somebody else (10); that costs a request for each claim.
  assert.deepEqual(closes('schedule', ...all), [2, 3, 4, 6, 10, 16, 20, 21])
  // and then everything is in order: another run changes nothing
  const settled = JSON.stringify(issues())
  robot('issues')
  robot()
  assert.equal(JSON.stringify(issues()), settled)
})

test('an old issue does not take a task from the person who works on it', () => {
  const title = (k: number) => `claim: ${keys[k]}`,
    working = (n: number, k: number) => issue(n, title(k), 'ada' + k, 10, { labels: claim }),
    reopened = { labels: claim, state_reason: 'reopened', events: [{ event: 'reopened', created_at: ago(0.1) }] },
    renamed = (from: string, k: number) => ({
      labels: claim,
      events: [{ event: 'renamed', created_at: ago(0.1), rename: { from, to: title(k) } }],
    })
  // Tasks on which someone has worked for ten hours, each with an older issue that turned up a moment ago
  const l = [
    issue(1, title(0), 'bob', 72, reopened),
    issue(2, title(1), 'cy', 72, renamed('The roof is red', 1)),
    issue(3, title(2), 'dan', 72, renamed(title(9), 2)),
    issue(4, title(3), 'eve', 20, renamed(title(3).toUpperCase(), 3)), // only capital letters: this was a claim all the time
    issue(5, title(4), 'fay', 72, reopened), // nobody else is there, and opening it again was a sign of life
    issue(6, title(5), 'gil', 20), // GitHub had hidden this one, so nobody has ever confirmed it
    ...[0, 1, 2, 3].map(k => working(7 + k, k)),
    working(11, 5),
  ]
  for (const event of ['issues', 'schedule']) assert.deepEqual(closes(event, ...l), [1, 2, 3, 6, 10])
})

test('a claim that is refused does not get in the way of others', () => {
  const active = keys.slice(0, MAX_CLAIMS),
    next = keys[MAX_CLAIMS],
    refused = active.length + 1,
    l = [
      ...active.map((key, k) => issue(k + 1, `claim: ${key}`, 'dan', 5, { labels: claim })),
      issue(refused, `claim: ${next}`, 'dan', 2),
      issue(refused + 1, `claim: ${next}`, 'fay', 1), // dan is over the limit, so fay can take this task
    ]
  assert.deepEqual(closes('issues', ...l), [refused])
  assert.match(said(refused), /working on 10 tasks already/)
  assert.deepEqual(labels(refused + 1), ['claim', 'block'])
})

test('a claim on an occupied block does not use up the last place', () => {
  const l = [
    issue(1, `claim: ${keys[0]}`, 'dan', 5, { labels: claim }),
    ...keys.slice(1, MAX_CLAIMS).map((key, k) => issue(k + 2, `claim: ${key}`, 'gil', 5, { labels: claim })),
    issue(MAX_CLAIMS + 1, `claim: ${keys[0]}`, 'gil', 2),
    issue(MAX_CLAIMS + 2, `claim: ${keys[MAX_CLAIMS]}`, 'gil', 1),
  ]
  assert.deepEqual(closes('issues', ...l), [MAX_CLAIMS + 1])
  assert.match(said(MAX_CLAIMS + 1), /dan has been on this since #1/)
  assert.deepEqual(labels(MAX_CLAIMS + 2), ['claim', 'block'])
})

test('a block and its landmarks are one place', () => {
  const block = `claim: block:${BLOCKS[0]}`,
    mark = `claim: ${MARK}`
  assert.deepEqual(closes('issues', issue(1, mark, 'ada', 3), issue(2, block, 'bob', 2), issue(3, block, 'ada', 1)), [2, 3])
  assert.match(said(2), /ada is working in this block, see #1/)
  assert.match(said(3), /You are already working in this block/)
  assert.deepEqual(closes('issues', issue(1, block, 'ada', 3), issue(2, mark, 'bob', 2)), [2])
})

test('someone who claims everything keeps ten', () => {
  assert.equal(closes('issues', ...keys.map((k, n) => issue(n + 1, `claim: ${k}`, 'eve'))).length, keys.length - 10)
})

test('titles are read kindly, and branches lead back to their task', () => {
  const key = 'block:404_5757_d3'
  for (const t of [`claim: ${key}`, `Claim:${key}`, 'claim : 404_5757_D3', ` CLAIM:  ${key} `]) assert.equal(claimIn(t), key)
  for (const t of [`claim ${key}`, `claim: ${key}.`, 'claim: block 404_5757_d3', `I claim: ${key}`, 'claim: `rm -r .`', 'claim:'])
    assert.equal(claimIn(t), undefined)
  for (const t of openTasks()) assert.equal(keyOf(branchOf(t.key)), t.key)
  assert.equal(placeOf('landmark:404_5757_c3/tuckesburg'), 'block:404_5757_c3')
  assert.equal(placeOf('survey:404_5756'), 'survey:404_5756')
})

test('the project is known by its address, however git writes it', () => {
  for (const u of [
    `https://github.com/${SLUG}`,
    `https://github.com/${SLUG}.git`,
    `git@github.com:${SLUG}.git`,
    `ssh://git@github.com/${SLUG}/`,
  ])
    assert.ok(isProject(u), u)
  for (const u of [
    `https://github.com/${SLUG}-old.git`,
    `https://github.com/x${SLUG}.git`,
    `https://github.com/ada/${SLUG.split('/')[1]}.git`,
  ])
    assert.ok(!isProject(u), u)
})
