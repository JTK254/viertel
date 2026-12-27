// A workbench for the desk: a small practice city, several people with their forks, and a GitHub that is only a file.
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after } from 'node:test'
import { blockOrigin } from '../pipeline/geo.ts'
import { SLUG } from '../tools/github.ts'
import { ROOT } from '../tools/world.ts'

// The pretend gh is a shell script, and Windows starts none.
if (process.platform === 'win32') process.exit(0)

// These tests commit, merge and push. They must not obey the git settings of the person who runs them, and must not reach that person's
// own project either: a git hook that starts them hands its folder on in variables like GIT_DIR.
for (const k in process.env) if (k.startsWith('GIT_')) delete process.env[k]
Object.assign(process.env, { GIT_CONFIG_GLOBAL: os.devNull, GIT_CONFIG_NOSYSTEM: '1', FORCE_COLOR: '0' })

export const sh = (cwd: string, ...a: string[]) =>
  execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const who = (name: string) => ['-c', `user.name=${name}`, '-c', `user.email=${name}@example.org`]

// The practice city has the same open tasks whatever has been built in the real ones.
/** Sixteen blocks that nobody has touched. */
export const BLOCKS = [...'abcd'].flatMap(c => [1, 2, 3, 4].map(r => `100_5000_${c}${r}`))
export const folder = (block: string) => `world/nw/probe/${block}`
/** A landmark in the first block, and one task each for the kit and the engine. */
export const MARK = `landmark:${BLOCKS[0]}/tower`,
  KIT = 'kit:stalls',
  ENGINE = 'engine:rain'
/** What a finished block says about the photos it was compared with. */
export const COMPARED = [
  {
    view: [125, 125, 0],
    photo: 'https://commons.wikimedia.org/wiki/File:Probe.jpg',
    by: 'Octo Cat, CC BY 4.0',
    differs: 'The door is a little too wide.',
  },
  { view: [100, 125, 90, 0, 50], photo: 'aerial picture of 2024', differs: 'The trees stand closer together.' },
]
function city(root: string) {
  const real = `${ROOT}/world/nw/muenster`,
    small = fs
      .readdirSync(real)
      .filter(b => fs.existsSync(`${real}/${b}/survey.json`))
      .sort((a, b) => fs.statSync(`${real}/${a}/survey.json`).size - fs.statSync(`${real}/${b}/survey.json`).size)[0],
    write = (f: string, s: unknown) => {
      fs.mkdirSync(path.dirname(`${root}/${f}`), { recursive: true })
      fs.writeFileSync(`${root}/${f}`, typeof s === 'string' ? s : JSON.stringify(s))
    }
  const survey = JSON.parse(fs.readFileSync(`${real}/${small}/survey.json`, 'utf8'))
  for (const id of BLOCKS) {
    const [e, n] = blockOrigin(id)
    write(`${folder(id)}/survey.json`, { ...survey, id, e, n })
  }
  write('world/nw/probe/city.json', {
    id: 'nw/probe',
    name: 'Probe',
    state: 'Nordrhein-Westfalen',
    seed: [100500, 5000500],
    spawn: { at: [100500, 5000500], bearing: 0 },
  })
  write('world/nw/probe/landmarks.json', { tower: { name: 'The tower', block: BLOCKS[0], size: 'S', about: 'A tower for practice.' } })
  for (const t of [KIT, ENGINE]) {
    const [kind, name] = t.split(':')
    write(`tasks/${name}.md`, `---\ntitle: Practice ${name}\nkind: ${kind}\nsize: S\n---\nOnly for practice.\n`)
  }
}

export const detailNote = (level: string) => `## Detail check
- Level: ${level}
- Buildings: Matched the mill roof.
- Ground: Compared the path to the survey.
- Green: No hedges on the plan.
- Street: No fixed furniture on this lane.
- Materials: Brick in sun and shade.
- Movement: Walked from each end.
- Views: 100,10,0 | 30,125,90 | 125,240,180 | 200,125,270
- Cost: No change in draw calls.
- Remaining: None.
- Measurements: Four bays on the 20 m wall.
- Review: A separate reviewer walked the lane.
`

export function bench() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'viertel-')),
    state = `${tmp}/github.json`,
    bin = `${tmp}/bin`,
    project = `${tmp}/${SLUG}.git`,
    seed = `${tmp}/seed`,
    // a test starts Node a hundred times; with this it does not read the same programs anew every time
    env = { ...process.env, GITHUB_EVENT_NAME: '', FAKE_GITHUB: state, NODE_COMPILE_CACHE: `${tmp}/cache` },
    issues = () => (fs.existsSync(state) ? JSON.parse(fs.readFileSync(state, 'utf8')).issues : []) as any[]
  after(() => fs.rmSync(tmp, { recursive: true, force: true }))
  fs.mkdirSync(bin)
  fs.writeFileSync(`${bin}/gh`, `#!/bin/sh\nexec "${process.execPath}" "${ROOT}/tests/fake-github.ts" "$@"\n`, { mode: 0o755 })
  // Where nothing in this folder may be started, this stops here. Otherwise the search would go on to the real gh, and that one is signed in.
  execFileSync(`${bin}/gh`, ['api', 'user'], { env })
  // the project as it is in this folder now, not as it was committed
  for (const f of sh(ROOT, 'ls-files', '-co', '--exclude-standard').split('\n'))
    if (!/^(world|tasks|public|docs|credits)\//.test(f) && fs.existsSync(`${ROOT}/${f}`)) {
      fs.mkdirSync(path.dirname(`${seed}/${f}`), { recursive: true })
      fs.copyFileSync(`${ROOT}/${f}`, `${seed}/${f}`)
    }
  city(seed)
  // Nor a browser: pictures of the practice city are grey, and darker once there is a kit/dark.ts. Everything around them is real. These copies
  // are the only place where pictures can be had without drawing them; the tools themselves know no such way.
  const shot = `${seed}/tools/shot.ts`
  fs.writeFileSync(
    shot,
    `${fs.readFileSync(shot, 'utf8').replace('export async function shoot(', 'export async function inBrowser(')}
import sharp from 'sharp'
export async function shoot(shots: Shot[], o: ShotOptions = {}) {
  const [width, height] = (o.size ?? '1280x720').split('x').map(Number)
  if (process.env.FAKE_CARD === 'broken') throw new Error('The graphics card gave up.')
  const background = fs.existsSync(\`\${ROOT}/kit/dark.ts\`) ? '#456' : '#789'
  for (const s of shots) await sharp({ create: { width, height, channels: 3, background } }).png().toFile(s.out)
  return shots.map(s => ({ out: s.out, note: \`\${s.out}  0.1s  100 calls, 1.5 M triangles per frame (with shadows)\`, ok: true }))
}
`,
  )
  fs.writeFileSync(
    `${seed}/tools/serve.ts`,
    `export type Server = { url: string; stop: () => void }
export const serverOf = async (root: string): Promise<Server> => ({ url: root, stop() {} }),
  gameServer = () => serverOf('here')
`,
  )
  fs.writeFileSync(
    `${seed}/tools/speed.ts`,
    `import type { Frames } from './proof.ts'
export const card = async () => (process.env.FAKE_CARD === 'none' ? undefined : 'Practice card'),
  speed = async (...at: string[]): Promise<Frames[]> => [{ q: 'high', size: '2560x1440', before: 8, after: 9, diff: at.length / 3, noise: 0.1 }]
`,
  )
  sh(seed, 'init', '-q', '-b', 'main')
  sh(seed, 'add', '-A')
  sh(seed, ...who('seed'), 'commit', '-q', '-m', 'as it is now')
  sh(tmp, 'clone', '-q', '--bare', seed, project)

  /** Someone with a fork, cloned the way join.txt says. The same name again gives the same person a second copy of the fork. */
  function join(name: string, copy = 'work') {
    const fork = `${tmp}/${name}/${SLUG.split('/')[1]}.git`,
      dir = `${tmp}/${name}/${copy}`
    if (!fs.existsSync(fork)) sh(tmp, 'clone', '-q', '--bare', project, fork)
    sh(tmp, 'clone', '-q', fork, dir)
    sh(dir, 'remote', 'add', 'upstream', project)
    sh(dir, 'config', 'user.name', name)
    sh(dir, 'config', 'user.email', `${name}@example.org`)
    fs.symlinkSync(fs.realpathSync(`${ROOT}/node_modules`), `${dir}/node_modules`)
    const mine = {
        ...env,
        PATH: `${bin}${path.delimiter}${process.env.PATH}`,
        FAKE_USER: name,
        VIERTEL_PAUSE: '0',
        VIERTEL_MODEL: 'by hand',
        FILTER_BRANCH_SQUELCH_WARNING: '1',
      },
      run = (more: Record<string, string>, a: string[], tool = 'tools/desk.ts') => {
        // what has just changed on GitHub shows only at the second look
        const r = spawnSync(process.execPath, [tool, ...a], { cwd: dir, encoding: 'utf8', env: { ...mine, FAKE_LAG: '1', ...more } })
        return { ok: r.status === 0, said: r.stdout + r.stderr }
      }
    return {
      name,
      fork,
      dir,
      git: (...a: string[]) => sh(dir, ...a),
      desk: (...a: string[]) => run({}, a),
      deskWith: run,
      check: (...a: string[]) => run({}, a, 'tools/check.ts'),
      postcard: (block: string) => run({}, [block], 'tools/postcard.ts'),
      /** Does what the desk has said, word by word: types every line that is a command. */
      follow(said: string) {
        const l = said.split('\n').filter(l => /^ {2}(git|gh|node) /.test(l))
        if (!l.length) throw new Error(`There is no command in: ${said}`)
        for (const c of l) execFileSync('sh', ['-c', c], { cwd: dir, stdio: 'pipe', env: mine })
      },
    }
  }
  type Person = ReturnType<typeof join>
  /** Changes what GitHub knows, for everything that people do on its website. */
  const change = (f: (issues: any[]) => void) => {
    const l = issues()
    f(l)
    fs.writeFileSync(state, JSON.stringify({ issues: l }))
  }
  return {
    issues,
    join,
    change,
    /** The project's main, as the maintainer and the robot have it. */ seed,
    /** Something else gets into the project's main. */
    land(file: string, text: string) {
      sh(seed, 'pull', '-q', project, 'main')
      fs.writeFileSync(`${seed}/${file}`, text)
      sh(seed, 'add', '-A')
      sh(seed, ...who('owner'), 'commit', '-q', '-m', file)
      sh(seed, 'push', '-q', project, 'HEAD:main')
    },
    /** What the robot does in one run; answers with the numbers of the closed issues. */
    robot(event = 'schedule') {
      const r = spawnSync(process.execPath, ['--import', './tests/fake-github.ts', 'tools/claims.ts'], {
        cwd: seed,
        encoding: 'utf8',
        env: { ...env, GITHUB_TOKEN: 'none', GITHUB_EVENT_NAME: event, VIERTEL_PAUSE: '0' },
      })
      if (r.status) throw new Error(r.stderr)
      return issues()
        .filter(i => i.state === 'closed')
        .map(i => i.number)
    },
    /** Writes a small block with everything that the checks want, except for the postcard, which the desk takes. */
    build(p: Person, block: string, stage: string, title = `By ${p.name}`, more = {}) {
      const d = `${p.dir}/${folder(block)}`,
        proof = stage === 'finished' ? { compared: COMPARED } : {}
      fs.writeFileSync(`${d}/recipe.json`, JSON.stringify({ title, stage, view: [125, 125, 0], ...proof, ...more }))
      const level = stage === 'finished' ? 'Ultra' : 'compared' in more ? 'High' : 'Medium'
      fs.writeFileSync(`${d}/NOTES.md`, `# ${title}\n\n${detailNote(level)}`)
    },
    /** Models the tower in the first block. With a slip it still runs, but the type check complains. */
    tower(p: Person, slip = false) {
      const d = `${p.dir}/${folder(BLOCKS[0])}/landmarks`
      fs.mkdirSync(d, { recursive: true })
      fs.writeFileSync(
        `${d}/tower.ts`,
        `import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import { box, prism } from '../../../../../kit/shapes.ts'
const ring${slip ? '' : ': V2[]'} = [[-4, -3], [4, -3], [4, 3], [-4, 3]]
export default landmark({ title: 'Tower', sources: ['own photos'], at: [125, 125], bearing: 0, build() {
  const out = new Part()
  prism(out.m, ring, 0, 12, { mat: 'brick' })
  box(out.hit, [0, 0, 0], 8, 6, 12)
  return out
} })
`,
      )
    },
    /** The maintainer merges a branch from someone's fork, all commits in one if wanted, and GitHub closes what it closes. */
    merge(p: Person, branch: string, squash = false) {
      sh(seed, 'pull', '-q', project, 'main')
      sh(seed, 'fetch', '-q', p.fork, branch)
      sh(seed, ...who('owner'), 'merge', '-q', ...(squash ? ['--squash'] : ['--no-ff', '-m', `Merge ${branch}`]), 'FETCH_HEAD')
      if (squash) sh(seed, ...who('owner'), 'commit', '-q', '-m', `Merge ${branch}`)
      sh(seed, 'push', '-q', project, 'HEAD:main')
      change(l => {
        for (const i of l)
          if (i.pull_request?.head === `${p.name}:${branch}` && i.state === 'open') {
            i.state = 'closed'
            const no = /Closes #(\d+)/.exec(i.body)?.[1]
            if (no) Object.assign(l[+no - 1], { state: 'closed', state_reason: 'completed' })
          }
      })
    },
    /** GitHub refuses pushes to this fork as long as `rule`, a line of shell that sees $old and $new, fails. */
    guard(p: Person, rule: string, message: string) {
      fs.mkdirSync(`${p.fork}/hooks`, { recursive: true })
      fs.writeFileSync(
        `${p.fork}/hooks/pre-receive`,
        `#!/bin/sh\nwhile read old new ref; do\n  ${rule} || { echo '${message}' >&2; exit 1; }\ndone\n`,
        { mode: 0o755 },
      )
    },
  }
}
