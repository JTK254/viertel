// The way of a task, from the claim to the pull request, with two people and a GitHub that is only a file.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import { SLUG } from '../tools/github.ts'
import { openTasks } from '../tools/tasks.ts'
import { ROOT } from '../tools/world.ts'

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'viertel-')),
  state = `${tmp}/github.json`,
  bin = `${tmp}/bin`,
  project = `${tmp}/${SLUG}.git`,
  sh = (cwd: string, ...a: string[]) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(),
  issues = () => JSON.parse(fs.readFileSync(state, 'utf8')).issues as any[]
after(() => fs.rmSync(tmp, { recursive: true, force: true }))
const who = (name: string) => ['-c', `user.name=${name}`, '-c', `user.email=${name}@example.org`, '-c', 'commit.gpgsign=false']

/** A fork, cloned the way join.txt says, with the desk as it is now and not as it was committed. */
function join(name: string) {
  const fork = `${tmp}/${name}/${SLUG.split('/')[1]}.git`,
    dir = `${tmp}/${name}/work`
  sh(tmp, 'clone', '-q', '--bare', project, fork)
  sh(tmp, 'clone', '-q', fork, dir)
  sh(dir, 'remote', 'add', 'upstream', project)
  for (const [k, v] of [
    ['user.name', name],
    ['user.email', `${name}@example.org`],
    ['commit.gpgsign', 'false'],
  ])
    sh(dir, 'config', k, v)
  fs.symlinkSync(`${ROOT}/node_modules`, `${dir}/node_modules`, 'junction')
  fs.appendFileSync(`${dir}/.git/info/exclude`, '\nnode_modules\n')
  return {
    dir,
    desk: (...a: string[]) => {
      const r = spawnSync(process.execPath, ['tools/desk.ts', ...a], {
        cwd: dir,
        encoding: 'utf8',
        env: {
          ...process.env,
          PATH: `${bin}${path.delimiter}${process.env.PATH}`,
          FAKE_GITHUB: state,
          FAKE_USER: name,
          VIERTEL_PAUSE: '50',
        },
      })
      return { ok: r.status === 0, said: r.stdout + r.stderr }
    },
  }
}

test('a task goes from the claim to the pull request', { skip: process.platform === 'win32' }, () => {
  fs.mkdirSync(bin)
  fs.writeFileSync(`${bin}/gh`, `#!/bin/sh\nexec "${process.execPath}" "${ROOT}/tests/fake-github.ts" "$@"\n`, { mode: 0o755 })
  const seed = `${tmp}/seed`
  sh(tmp, 'clone', '-q', ROOT, seed)
  for (const d of ['tools', 'kit', 'tests', 'pipeline', 'site']) fs.cpSync(`${ROOT}/${d}`, `${seed}/${d}`, { recursive: true })
  sh(seed, 'add', '-A')
  sh(seed, ...who('seed'), 'commit', '-q', '--allow-empty', '-m', 'as it is now')
  sh(tmp, 'init', '-q', '--bare', '-b', 'main', project)
  sh(seed, 'push', '-q', project, 'HEAD:main')
  const ada = join('ada'),
    bob = join('bob'),
    block = openTasks().find(t => t.kind === 'block' && t.title.startsWith('Build'))!.block!,
    task = `block:${block}`,
    folder = `world/nw/muenster/${block}`
  const got = ada.desk('claim', task)
  assert.ok(got.ok, got.said)
  assert.equal(sh(ada.dir, 'branch', '--show-current'), `block/${block}`)
  assert.equal(issues()[0].title, `claim: ${task}`)
  const late = bob.desk('claim', task)
  assert.ok(!late.ok)
  assert.match(late.said, /ada is already on it/)
  assert.equal(issues().length, 1)
  assert.doesNotMatch(bob.desk('next', '--all').said, new RegExp(`${task} `))
  assert.ok(ada.desk('note', 'Half of the roofs are right.').ok)
  assert.equal(issues()[0].comments[0].body, 'Half of the roofs are right.')
  assert.match(ada.desk('submit', 'nothing').said, /Nothing has changed yet/)
  fs.writeFileSync(`${ada.dir}/${folder}/recipe.json`, JSON.stringify({ title: 'A test', stage: 'draft', view: [125, 125, 0] }))
  fs.writeFileSync(`${ada.dir}/kit/more.ts`, '')
  assert.match(ada.desk('submit', 'first try').said, /do not belong to it:\s+kit\/more\.ts/)
  fs.rmSync(`${ada.dir}/kit/more.ts`)
  fs.copyFileSync(`${ROOT}/world/nw/muenster/404_5757_c4/postcard.webp`, `${ada.dir}/${folder}/postcard.webp`)
  const soon = Date.now() / 1000 + 60
  fs.utimesSync(`${ada.dir}/${folder}/postcard.webp`, soon, soon)
  assert.match(ada.desk('submit', 'no notes').said, /has no NOTES\.md yet/)
  fs.writeFileSync(`${ada.dir}/${folder}/NOTES.md`, '# A test\n\nThe yard is missing.\n')
  const done = ada.desk('submit', 'Roofs and walls. The yard is missing.')
  assert.ok(done.ok, done.said)
  const pr = issues()[1]
  assert.equal(pr.title, `${block}: A test`)
  assert.equal(pr.pull_request.head, `ada:block/${block}`)
  assert.match(pr.body, /Closes #1/)
  assert.match(pr.body, new RegExp(`raw\\.githubusercontent\\.com/ada/viertel/[0-9a-f]{40}/${folder}/postcard\\.webp`))
  assert.deepEqual(JSON.parse(fs.readFileSync(`${ada.dir}/${folder}/recipe.json`, 'utf8')).by, ['ada'])
  assert.equal(sh(`${tmp}/ada/viertel.git`, 'log', '-1', '--format=%s', `block/${block}`), `${block}: A test`)
  assert.match(ada.desk('submit', 'again').said, /Updated https/)
  assert.equal(issues()[1].comments[0].body, 'again')
  assert.match(ada.desk().said, /Pull request #2/)
  assert.match(bob.desk('review').said, new RegExp(`#2 +${block}: A test +by ada.*changes blocks only`))
  const kit = openTasks().find(t => t.kind === 'kit')!.key
  assert.ok(bob.desk('claim', kit).ok)
  assert.ok(bob.desk('release', 'Too big for me. Start with the arches.').ok)
  assert.equal(issues()[2].state, 'closed')
  assert.match(issues()[2].comments[0].body, /Start with the arches/)
  assert.ok(!bob.desk('tip', block).ok)
  assert.ok(bob.desk('tip', block, 'The house at the corner is brick.').ok)
  assert.equal(issues()[3].title, `wrong: ${block}`)
  const seen = ada.desk('show', task).said
  assert.match(seen, /Someone noticed something here/)
  assert.match(seen, /Hand in +node tools/)
})

test('claims are kept in order', () => {
  const keys = openTasks().map(t => t.key),
    ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString(),
    i = (number: number, title: string, login: string, hours = 1, more = {}) => ({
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
    f = `${tmp}/claims.json`
  fs.writeFileSync(
    f,
    JSON.stringify({
      issues: [
        i(1, `claim: ${keys[0]}`, 'ada'),
        i(2, `claim: ${keys[0]}`, 'bob'),
        i(3, 'claim: block:1_1_a1', 'bob'),
        i(4, 'claim: $(touch /tmp/x)', 'eve'),
        i(5, 'The roof is red', 'eve', 900),
        i(6, `claim: ${keys[1]}`, 'cy', 30),
        i(7, `claim: ${keys[2]}`, 'cy', 30, { comments: [{ user: { login: 'cy' }, created_at: ago(3), body: 'still here' }] }),
        i(8, `claim: ${keys[3]}`, 'cy', 90),
        i(9, 'My work', 'cy', 5, { pull_request: { head: `cy:${keys[3].replace(':', '/')}` } }),
        i(10, `claim: ${keys[4]}`, 'cy', 30, { comments: [{ user: { login: 'eve' }, created_at: ago(1), body: 'not the owner' }] }),
        ...[5, 6, 7, 8].map((k, n) => i(11 + n, `claim: ${keys[k]}`, 'dan')),
        i(15, 'wrong: 404_5757_c4', 'eve', 900),
      ],
    }),
  )
  const r = spawnSync(process.execPath, ['--import', './tests/fake-github.ts', 'tools/claims.ts'], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, FAKE_GITHUB: f, GITHUB_TOKEN: 'none', GITHUB_EVENT_NAME: 'schedule' },
  })
  assert.equal(r.status, 0, r.stderr)
  const l = JSON.parse(fs.readFileSync(f, 'utf8')).issues as any[],
    closed = l.filter(q => q.state === 'closed').map(q => q.number)
  assert.deepEqual(closed, [2, 3, 6, 10, 14], r.stdout)
  for (const n of closed) assert.ok(l[n - 1].comments.at(-1).body.length > 20)
  assert.deepEqual(
    l[0].labels.map((q: any) => q.name),
    ['claim', keys[0].split(':')[0]],
  )
  assert.equal(l[3].labels.length + l[4].labels.length, 0)
  assert.deepEqual(
    l[14].labels.map((q: any) => q.name),
    ['wrong'],
  )
})
