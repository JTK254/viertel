// The way of a task, from the claim to the pull request and its review, with several people and a GitHub that is only a file.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { SLUG } from '../tools/github.ts'
import { bench, detailNote, BLOCKS, ENGINE, folder, KIT, sh } from './bench.ts'

const { issues, join, change, robot, build } = bench(),
  ada = join('ada'),
  bob = join('bob')

test('a task goes from the claim to the pull request', () => {
  const block = BLOCKS[1],
    task = `block:${block}`,
    got = ada.desk('claim', task)
  assert.ok(got.ok, got.said)
  assert.equal(ada.git('branch', '--show-current'), `block/${block}`)
  assert.equal(issues()[0].title, `claim: ${task}`)
  const late = bob.desk('claim', task)
  assert.ok(!late.ok)
  assert.match(late.said, /ada is already on it/)
  assert.equal(bob.git('branch', '--show-current'), 'main')
  assert.equal(issues().length, 1)
  assert.doesNotMatch(bob.desk('next', '--all').said, new RegExp(`${task} `))
  assert.ok(ada.desk('note', 'Half of the roofs are right.').ok)
  assert.equal(issues()[0].comments[0].body, 'Half of the roofs are right.')
  assert.match(ada.desk('submit', 'nothing').said, /Nothing has changed yet/)
  build(ada, block, 'draft', 'A test')
  fs.rmSync(`${ada.dir}/${folder(block)}/NOTES.md`)
  fs.writeFileSync(`${ada.dir}/kit/more.ts`, '')
  assert.match(ada.desk('submit', 'first try').said, /do not belong to it:\s+kit\/more\.ts/)
  fs.rmSync(`${ada.dir}/kit/more.ts`)
  assert.match(ada.desk('submit', 'no notes').said, /has no NOTES\.md yet/)
  fs.writeFileSync(`${ada.dir}/${folder(block)}/NOTES.md`, '<<<<<<< HEAD\n# A test\n=======\n# A house\n>>>>>>> other\n')
  assert.match(ada.desk('submit', 'both').said, /NOTES\.md holds two versions/)
  fs.writeFileSync(`${ada.dir}/${folder(block)}/NOTES.md`, '# A test\n\nThe yard is missing.\n')
  assert.match(ada.desk('submit', 'incomplete evidence').said, /needs one "## Detail check"/)
  fs.appendFileSync(`${ada.dir}/${folder(block)}/NOTES.md`, detailNote('Medium'))
  assert.match(ada.check(block, '--target', 'High').said, /Requested High, reached Medium/)
  assert.ok(ada.check(block, '--target', 'Medium').ok)
  assert.match(ada.desk('show', block).said, /Detail now +Medium[\s\S]*Default goal +High[\s\S]*--target High/)
  for (const value of ['', '<name and version>', 'One\nModel: Other']) {
    assert.match(ada.deskWith({ VIERTEL_MODEL: value }, ['submit', 'Roofs.']).said, /Every PR needs --model/)
  }
  const done = ada.desk('submit', 'Roofs and walls. The yard is missing.', '--model', 'Claude Opus 5.6')
  assert.ok(done.ok, done.said)
  assert.doesNotMatch(done.said, /Taking the postcard/) // what the desk itself has tidied up is no reason for a new one
  const pr = issues()[1]
  assert.ok(pr.html_url.endsWith(`/${SLUG}/pull/2`), pr.html_url)
  assert.equal(pr.title, `${block}: A test`)
  assert.equal(pr.pull_request.head, `ada:block/${block}`)
  assert.match(pr.body, /^Model: Claude Opus 5\.6$/m)
  assert.match(pr.body, /Closes #1/)
  assert.match(pr.body, new RegExp(`raw\\.githubusercontent\\.com/ada/viertel/[0-9a-f]{40}/${folder(block)}/postcard\\.webp`))
  const recipe = () => JSON.parse(fs.readFileSync(`${ada.dir}/${folder(block)}/recipe.json`, 'utf8'))
  assert.deepEqual(recipe().by, ['ada'])
  assert.deepEqual(recipe().agents, ['Claude Opus 5.6'])
  assert.equal(sh(ada.fork, 'log', '-1', '--format=%s', `block/${block}`), `${block}: A test`)
  assert.match(ada.desk('submit', 'again').said, /Updated https/)
  assert.equal(issues()[1].comments[0].body, 'again\n\nModel: by hand')
  assert.deepEqual(recipe().agents, ['Claude Opus 5.6', 'by hand'])
  assert.match(bob.desk('review').said, new RegExp(`#2 +${block}: A test +by ada.*changes blocks only`))
  // there is nothing to give back: the block would be offered to others although it is done
  const back = ada.desk('release', 'I need a free place.')
  assert.ok(!back.ok)
  assert.match(back.said, /You have handed this in: https.*pull\/2/)
  assert.equal(issues()[0].state, 'open')
})

test('the desk says what a pull request waits for, and shows it to a reviewer again after a change', () => {
  const says = (more: object) => {
      change(l => {
        l[1].pull_request = { head: l[1].pull_request.head, headRefOid: 'new', statusCheckRollup: [{ conclusion: 'SUCCESS' }], ...more }
      })
      return /Pull request #2 .*/.exec(ada.desk().said)?.[0]
    },
    by = (login: string, state: string, oid: string) => ({ author: { login }, state, commit: { oid } })
  assert.match(says({})!, /: waiting  /)
  assert.match(says({ statusCheckRollup: [] })!, /its checks have not started/)
  assert.match(says({ statusCheckRollup: [{ conclusion: 'FAILURE' }] })!, /the checks failed/)
  assert.match(says({ mergeable: 'CONFLICTING' })!, new RegExp(`node tools/desk\\.ts claim block:${BLOCKS[1]}, then submit again`))
  // GitHub's own summary stays empty when the reviewer has no rights here, so the desk reads the reviews themselves
  assert.match(says({ reviews: [by('bob', 'CHANGES_REQUESTED', 'new'), by('bob', 'COMMENTED', 'new')] })!, /changes were asked for/)
  assert.doesNotMatch(bob.desk('review').said, /#2/) // bob has said what he had to say about this version
  assert.match(says({ reviews: [by('bob', 'CHANGES_REQUESTED', 'old')] })!, /: waiting  /) // ada has answered with a new version
  assert.match(bob.desk('review').said, /#2/)
  assert.match(says({ reviews: [by('bob', 'CHANGES_REQUESTED', 'new'), by('bob', 'APPROVED', 'new')] })!, /: waiting  /)
})

test('half a name is enough only when it can mean nothing else', () => {
  const n = issues().length,
    no = bob.desk('claim', '4')
  assert.ok(!no.ok)
  assert.match(no.said, /"4" can mean 4 tasks: block:100_5000_[a-d]4, .*Write the whole name/)
  assert.equal(issues().length, n)
  assert.match(bob.desk('show', 'tower').said, /^landmark:100_5000_a1\/tower /)
})

test('of two claims at the same moment the first one counts', () => {
  const n = issues().length + 1
  // GitHub shows a new issue only at the fifth look. eve's came a moment before bob's: he does not see it, claims too and has to step back.
  change(l =>
    l.push({
      ...l[0],
      number: n,
      title: `claim: ${ENGINE}`,
      user: { login: 'eve' },
      created_at: new Date().toISOString(),
      comments: [],
      unseen: 4,
    }),
  )
  const loser = bob.deskWith({ FAKE_LAG: '4' }, ['claim', ENGINE])
  assert.ok(!loser.ok)
  assert.match(loser.said, new RegExp(`eve was a moment faster \\(#${n}\\)`))
  assert.equal(issues()[n].state, 'closed')
  assert.match(issues()[n].comments[0].body, new RegExp(`#${n} was a moment earlier`))
})

test('what is given back is open at once, and the next one hears about it', () => {
  const n = issues().length,
    late = { FAKE_LAG: '4' } // the desk waits until the list has caught up, so that nobody is told to hold what they have given back
  assert.ok(bob.deskWith(late, ['claim', KIT]).ok)
  robot()
  assert.ok(bob.deskWith(late, ['release', 'Too big for me. Start with the arches.']).ok)
  assert.equal(issues()[n].state, 'closed')
  assert.match(issues()[n].comments[0].body, /Start with the arches/)
  assert.doesNotMatch(bob.desk().said, /You hold/)
  const next = ada.desk('show', KIT).said
  assert.match(next, new RegExp(`bob was on this before and stopped.*issues/${n + 1}`))
  assert.doesNotMatch(ada.desk('show', ENGINE).said, /was on this before/)
})

test('whoever takes a block hears what others have reported there', () => {
  const block = BLOCKS[2],
    tell = (title: string, body = '') =>
      change(l => {
        const number = l.length + 1
        l.push({ ...l[0], number, html_url: `https://github.com/x/issues/${number}`, title, body, user: { login: 'eve' }, comments: [] })
      })
  assert.ok(!bob.desk('tip', block).ok)
  assert.ok(bob.deskWith({ FAKE_LAG: '0' }, ['tip', block, 'The house at the corner is brick.']).ok)
  assert.equal(issues().at(-1).title, `wrong: ${block}`)
  tell('wrong: Gerichtsstraße', `### Where?\n\n${block.replaceAll('_', ' ')}`) // from the form, with the name as the map writes it
  tell(`wrong: ${block.replace(/^\d+/, '999')}`)
  tell(`The block ${block} is nice`)
  const heard = [...ada.desk('show', block).said.matchAll(/noticed something here.*\/(\d+)/g)].map(m => +m[1])
  assert.deepEqual(heard, [issues().length - 3, issues().length - 2])
})

test('work waits for GitHub to show the claim, and a retry finds the same issue', () => {
  const cy = join('cy'),
    block = BLOCKS[3],
    task = `block:${block}`,
    n = issues().length,
    pending = cy.deskWith({ FAKE_LAG: '10' }, ['claim', task])
  assert.ok(!pending.ok)
  assert.match(pending.said, /do not start/i)
  assert.equal(issues()[n].title, `claim: ${task}`)
  assert.equal(issues()[n].state, 'open')
  const retry = cy.desk('claim', task)
  assert.ok(retry.ok, retry.said)
  assert.ok(retry.said.includes(issues()[n].html_url))
  assert.ok(retry.said.includes(`#tasks/${block}`))
  assert.equal(issues().length, n + 1)
})

test('a kit claim cannot write a block or hand it in', () => {
  const dan = join('dan'),
    block = BLOCKS[4],
    dir = `${dan.dir}/${folder(block)}`,
    code = `${dan.dir}/kit/more.ts`,
    original = 'export const trees=0\n'
  assert.ok(dan.desk('claim', KIT).ok)
  build(dan, block, 'draft')
  fs.writeFileSync(code, original)
  const recipe = fs.readFileSync(`${dir}/recipe.json`, 'utf8'),
    submit = dan.desk('submit', 'Changed the kit and a block.')
  assert.ok(!submit.ok)
  assert.ok(submit.said.includes(`claim block:${block}`), submit.said)
  assert.equal(fs.readFileSync(code, 'utf8'), original)
  for (const result of [dan.postcard(block), dan.deskWith({}, [block], 'tools/format.ts')]) {
    assert.ok(!result.ok)
    assert.match(result.said, /claim/i)
  }
  assert.equal(fs.readFileSync(`${dir}/recipe.json`, 'utf8'), recipe)
  assert.ok(!fs.existsSync(`${dir}/postcard.webp`))
})
