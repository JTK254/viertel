// Nothing that changes how the city looks is handed in without having been compared (spec/REALISM.md): blocks with photos, everything else
// with the state before. The practice city has no browser, so tests/bench.ts paints its pictures grey; all the rest is real.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import sharp from 'sharp'
import { photoProblem, uncompared } from '../kit/compared.ts'
import type { Recipe } from '../kit/types.ts'
import { validate } from '../kit/validate.ts'
import { measure, VIEWS } from '../tools/realism.ts'
import { formatRecipe } from '../tools/format.ts'
import { looks, markdown, type Look, type Report } from '../tools/proof.ts'
import { ROOT, surveyOf } from '../tools/world.ts'
import { bench, BLOCKS, folder, COMPARED, ENGINE, KIT } from './bench.ts'

const survey = surveyOf('nw/muenster', '404_5757_d4'),
  /** … as it would be read from a file, where nothing is undefined. */
  say = (compared: unknown) => validate(JSON.parse(JSON.stringify({ title: 'x', stage: 'raw', compared })) as Recipe, survey).join('\n'),
  one = COMPARED[0]

test('a comparison names its camera, its photo, who took it, and what still differs', () => {
  assert.equal(say(COMPARED), '')
  assert.equal(say([{ ...one, by: undefined, photo: 'own photo, 12 May 2026' }]), '')
  assert.match(say([{ ...one, by: undefined }]), /compared\[0\] needs "by": who took the photo, and its licence/)
  assert.match(say([{ ...one, differs: 'nothing' }]), /compared\[0\]\.differs must say in 15 to 400 characters/)
  assert.match(say([{ ...one, view: [1, 2] }]), /compared\[0\]\.view\[2\] must be a number/)
  assert.match(say([{ ...one, view: [1, 2, 3, 80] }]), /compared\[0\]\.view\[3\] must be a number from -60 to 60/)
  assert.match(say([{ ...one, date: 'May' }]), /has no field "date"/)
  assert.match(say(Array(9).fill(one)), /has 9 entries, at most 8/)
  const r = { title: 'x', stage: 'finished', compared: COMPARED, view: [1, 2, 3] } as unknown as Recipe
  assert.deepEqual(JSON.parse(formatRecipe(r)), r)
  assert.match(formatRecipe(r), /"view": .*\n {2}"compared": \[\n {4}\{ "view": \[125, 125, 0\], "photo"/)
})
test('photos come only from where the rules allow it', () => {
  for (const good of [
    'https://commons.wikimedia.org/wiki/File:Schloss_M%C3%BCnster1.jpg',
    'https://commons.m.wikimedia.org/wiki/File:X.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/a/ab/X.jpg',
    'own photo, taken with a Google Pixel 8',
    'https://www.mapillary.com/app/?pKey=1',
    'https://mapillary.com/app/?pKey=1',
    'https://kartaview.org/details/1/2',
    'own photo',
    'Aerial picture, Geobasis NRW 2024',
  ])
    assert.equal(photoProblem(good), undefined, good)
  for (const bad of [
    'http://commons.wikimedia.org/wiki/File:X.jpg',
    'https://commons.wikimedia.org.example.org/X.jpg',
    'https://commons.wikimedia.org@example.org/X.jpg',
    'https://example.org/?https://commons.wikimedia.org/X.jpg',
    'https://www.flickr.com/photos/1',
    'photo.jpg',
    'my own photo',
    '',
    undefined,
    7,
  ])
    assert.match(photoProblem(bad)!, /must be an https link to commons\.wikimedia\.org.*spec\/RULES\.md/, String(bad))
  for (const closed of [
    'https://www.google.com/maps/@51.96,7.61,3a',
    'https://maps.google.de/?q=x',
    'https://www.google.co.uk/maps',
    'https://maps.app.goo.gl/x',
    'https://lh3.googleusercontent.com/x',
    'https://maps.apple.com/?ll=1,2',
    'https://www.bing.com/maps?x',
    'aerial picture from Google Earth',
    'aerial picture from Apple',
    'aerial picture https://maps.app.goo.gl/x',
    'own photo from Google',
    'Street View',
  ])
    assert.match(photoProblem(closed)!, /terms do not allow building from their maps.*spec\/RULES\.md/, closed)
})
test('finished means compared, and not only from the air', () => {
  const [ground, air] = COMPARED as unknown as NonNullable<Recipe['compared']>,
    why = (compared?: Recipe['compared'], stage: Recipe['stage'] = 'finished') => uncompared({ stage, compared })
  assert.equal(why([ground, air]), undefined)
  assert.equal(why([], 'draft'), undefined)
  assert.equal(uncompared(undefined), undefined)
  assert.match(why()!, /none of its views/)
  assert.match(why([ground])!, /only 1 of its views.*2 are needed/)
  assert.match(why([air, { ...air, view: [9, 9, 9] }])!, /only been compared from the air/)
  assert.match(why([ground, ground])!, /only 1 of its views/) // the same twice is one
  assert.match(why([ground, { ...ground, view: [9, 9, 9] }])!, /only 1 of its views/)
})
test('the fixed views and the example are the ones in the guides', () => {
  const guide = fs.readFileSync(`${ROOT}/docs/visual-realism/README.md`, 'utf8')
  for (const v of VIEWS) assert.ok(guide.includes(v.view), v.title)
  const method = `${ROOT}/spec/REALISM.md`
  for (const [, j] of fs.readFileSync(method, 'utf8').matchAll(/```json\n([\s\S]*?)```/g))
    assert.equal(say(JSON.parse(/^\s*\{/.test(j) ? j : `{${j}}`).compared), '', j)
})
test('a picture is measured the way the eye sees it', async () => {
  const w = 100,
    // 60 rows of grey, 30 of pure red, 6 black, 4 white
    row = (y: number) => (y < 60 ? [128, 128, 128] : y < 90 ? [255, 0, 0] : y < 96 ? [0, 0, 0] : [255, 255, 255]),
    data = Buffer.from(Array.from({ length: 100 }, (_, y) => Array.from({ length: w }, () => row(y)).flat()).flat()),
    m = await measure(
      await sharp(data, { raw: { width: w, height: 100, channels: 3 } })
        .png()
        .toBuffer(),
    ),
    near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.01, `${a} is not ${b}`)
  near(m.bright, 0.6 * 128 + 0.3 * 0.2126 * 255 + 0.04 * 255)
  assert.deepEqual([m.top, m.low], [255, 0])
  near(m.black, 6)
  near(m.burnt, 4)
  near(m.colour, 30)
  const grey = await measure(
    await sharp({ create: { width: 9, height: 9, channels: 3, background: '#404040' } })
      .greyscale()
      .png()
      .toBuffer(),
  )
  assert.deepEqual([Math.round(grey.bright), grey.top, grey.low, grey.colour], [64, 64, 64, 0])
})
test('the report shows what changed, and never invents a number', () => {
  const look = (bright: number, more = {}): Look => ({ bright, top: 200, low: 20, black: 0, burnt: 0, colour: 30, ...more }),
    r: Report = {
      fingerprint: '',
      base: 'abcdef0123',
      q: 'high',
      size: '1280x720',
      views: [
        {
          name: 'a',
          title: 'Square',
          view: '',
          before: look(100, { calls: 300, mtris: 5 }),
          after: look(110.4, { calls: 300, mtris: 5.25 }),
        },
        { name: 'b', title: 'Alley', view: '', after: look(90) },
        { name: 'c', title: 'Old tool', view: '', before: look(90), after: look(90, { calls: 7, mtris: 1 }) },
      ],
      card: 'Practice card',
      frames: [{ q: 'high', size: '2560x1440', before: 8, after: 9.04, diff: 1.04, noise: 0.1 }],
    },
    text = markdown(r)
  assert.match(text, /^## Before and after\n/)
  assert.match(text, /\| Square \| 100 → 110 \| 200 \| 20 \| 0 % \| 0 % \| 30 % \| 300 \| 5 → 5\.25 M \|/)
  assert.match(text, /without a before: Alley\./)
  assert.match(text, /\| Alley \| 90 \|.*\| – \| – \|/)
  assert.match(text, /\| Old tool \|.*\| \? → 7 \| \? → 1 M \|/)
  assert.match(text, /\| high, 2560 × 1440 \| 8 ms \| 9 ms \| \+1 ms ± 0\.1 \|/)
  const without = markdown({ ...r, card: undefined, frames: undefined })
  assert.match(without, /drawn without a graphics card/)
  assert.match(without, /\*\*not measured\*\*/)
  assert.doesNotMatch(without, / ms /)
})
test('only what the city is made of counts as a change to its look', () => {
  for (const f of ['kit/building.ts', 'engine/post.ts', 'public/tex/brick.ktx2', 'public/sky/day.webp', 'public/people/man.glb'])
    assert.ok(looks(f), f)
  for (const f of [
    'public/join.txt',
    'public/icon.svg',
    'public/home/walk.webp',
    'tools/desk.ts',
    'tests/kit.test.ts',
    'spec/ENGINE.md',
    'site/tasks.ts',
  ])
    assert.ok(!looks(f), f)
})

const { join, issues, robot, build, merge } = bench(),
  ada = join('ada'),
  bob = join('bob')
test('a block that was finished before photos were asked for goes on working, and is a task again', () => {
  const block = BLOCKS[1],
    task = `block:${block}`
  // as the city has them from the time before
  assert.ok(ada.desk('claim', task).ok)
  build(ada, block, 'finished', 'The old mill', { by: ['ada'], compared: undefined })
  assert.ok(ada.postcard(block).ok)
  ada.git('add', '-A')
  ada.git('commit', '-q', '-m', 'an old one')
  ada.git('push', '-q', 'origin', 'HEAD')
  merge(ada, `block/${block}`)
  assert.ok(ada.desk('release', 'Merged by hand.').ok)
  bob.git('fetch', '-q', 'upstream')
  bob.git('merge', '-q', '--ff-only', 'upstream/main')
  const every = bob.check('--all')
  assert.ok(every.ok, every.said)
  assert.match(every.said, new RegExp(`hint: finished before photos were asked for.*${block}`))
  assert.ok(bob.check(block).ok)
  assert.match(bob.desk('next', '--all').said, new RegExp(`${task} +Compare The old mill with real photos`))
  assert.match(bob.desk('show', task).said, /none of its views has been put beside a real photo.*spec\/REALISM\.md/)
  // the map still shows it as finished, with the comparison only as a task
  const board = bob.deskWith(
      {},
      [
        '-e',
        "import { boardOf } from './tools/board.ts'; import { cities } from './tools/world.ts'; console.log(JSON.stringify(boardOf(cities()[0])))",
      ],
      '--input-type=module',
    ),
    { blocks, tasks } = JSON.parse(board.said)
  assert.equal(blocks[block].stage, 'finished')
  assert.deepEqual(
    tasks.filter((t: any) => t.block === block).map((t: any) => t.title),
    ['Compare The old mill with real photos'],
  )

  assert.ok(bob.desk('claim', task).ok)
  assert.deepEqual(robot(), [1]) // only ada's old claim is closed, the robot knows this task too
  build(bob, block, 'finished', 'The old mill', { compared: [COMPARED[0]] })
  const no = bob.desk('submit', 'Compared once.')
  assert.ok(!no.ok)
  assert.match(
    no.said,
    /is "finished", but only 1 of its views.*tools\/realism\.ts --photo.*"compared" in recipe\.json.*"draft".*spec\/REALISM\.md/,
  )
  const pr = bob.deskWith({ BASE_REF: 'upstream/main' }, ['--pr'], 'tools/check.ts')
  assert.ok(!pr.ok)
  assert.match(pr.said, /is "finished", but only 1 of its views/)
  build(bob, block, 'draft', 'The old mill', { by: ['ada', 'bob'], compared: [COMPARED[0]] })
  const draft = bob.check(block)
  assert.ok(draft.ok, draft.said)
  build(bob, block, 'finished', 'The old mill')
  const yes = bob.desk('submit', 'Compared.')
  assert.ok(yes.ok, yes.said)
  assert.doesNotMatch(yes.said, /Taking the postcard/) // what is said about photos changes no picture
  assert.doesNotMatch(issues().at(-1).body, /Before and after/) // a block does not change what the others look like
  merge(bob, `block/${block}`)
})
test('what somebody reports about a finished block comes first there', () => {
  const block = BLOCKS[1],
    task = `block:${block}`
  const tip = ada.deskWith({ FAKE_LAG: '3' }, ['tip', block, 'The mill has four sails.'])
  assert.match(tip.said, new RegExp(`comes first in that block.*desk\\.ts claim ${task}`))
  const wrong = issues().at(-1)
  assert.equal(wrong.title, `wrong: ${block}`)
  ada.git('switch', '-q', 'main')
  ada.git('fetch', '-q', 'upstream')
  ada.git('merge', '-q', '--ff-only', 'upstream/main')
  assert.match(ada.desk('next', '--all').said, new RegExp(`${task} +Look at The old mill again`))
  assert.match(ada.desk('show', task).said, new RegExp(`${wrong.html_url}.*"Closes #${wrong.number}"`))
  const yes = ada.desk('claim', task)
  assert.ok(yes.ok, yes.said)
  const mine = issues().at(-1).number
  assert.ok(!robot().includes(mine))
  assert.ok(ada.desk('release', 'Later.').ok)
})
test('a finished block is polished by somebody else, and stays with those who built it', () => {
  const block = BLOCKS[1],
    task = `block:${block}`,
    file = `${ada.dir}/${folder(block)}/recipe.json`,
    recipe = () => JSON.parse(fs.readFileSync(file, 'utf8')),
    change = (more: object) => fs.writeFileSync(file, JSON.stringify({ ...recipe(), ...more })),
    notes = `${ada.dir}/${folder(block)}/NOTES.md`
  assert.ok(ada.desk('claim', task).ok)
  assert.match(ada.desk('show', task).said, /Detail now +Ultra .*Default goal +Polished ×1/s)
  const { by } = recipe()
  assert.ok(!by.includes('ada'))
  const pass = { date: '2027-01-09', by: 'ada', agent: 'by hand', pr: 71, what: 'A bench by the mill' }

  // written down without having changed anything
  change({ polished: [pass] })
  fs.writeFileSync(notes, fs.readFileSync(notes, 'utf8').replace('Level: Ultra', 'Level: Polished'))
  const nothing = ada.check(block)
  assert.ok(!nothing.ok)
  assert.match(nothing.said, /nothing a player can see has changed/)

  change({ polished: undefined, removeProps: [[10, 10, 1]] })
  fs.writeFileSync(notes, fs.readFileSync(notes, 'utf8').replace('Level: Polished', 'Level: Ultra'))
  const first = ada.desk('submit', 'A bench by the mill.')
  assert.ok(first.ok, first.said)
  assert.match(first.said, /To count it, add the pass to "polished".*number of this pull request/s)
  assert.deepEqual(recipe().by, by)

  change({ polished: [pass] })
  fs.writeFileSync(notes, fs.readFileSync(notes, 'utf8').replace('Level: Ultra', 'Level: Polished'))
  const second = ada.desk('submit', 'The pass is written down.')
  assert.ok(second.ok, second.said)
  assert.doesNotMatch(second.said, /To count it/)
  assert.deepEqual(recipe().by, by)
  merge(ada, `block/${block}`)
  bob.git('switch', '-q', 'main')
  bob.git('fetch', '-q', 'upstream')
  bob.git('merge', '-q', '--ff-only', 'upstream/main')
  // merged, and open for the next one
  assert.match(bob.desk('show', task).said, /Polished ×1 .*Default goal +Polished ×2.*polished 2027-01-09 by ada with by hand \(#71\)/s)
})

test('kit and engine are handed in with a picture of before and after', () => {
  const cy = join('cy'),
    compared = /Comparing with the project's main/,
    report = `${cy.dir}/.shots/realism/report.json`
  assert.ok(cy.desk('claim', KIT).ok)
  // written by hand, and not the way prettier likes it
  fs.writeFileSync(`${cy.dir}/kit/dark.ts`, "// dusk\nexport const DARK = { 'at' : (17)  , of:[ 1,2 ] };\n")

  const broken = cy.deskWith({ FAKE_CARD: 'broken' }, ['submit', 'Dusk.'])
  assert.ok(!broken.ok)
  assert.match(broken.said, /The graphics card gave up.*Not handed in: there is no comparison.*node tools\/realism\.ts/s)
  assert.ok(!issues().some(i => i.pull_request?.head === 'cy:kit/stalls'))
  assert.deepEqual(fs.readdirSync(`${cy.dir}/.shots/realism`), []) // nothing half done stays behind
  assert.doesNotMatch(cy.git('worktree', 'list'), /realism/)

  fs.writeFileSync(`${cy.dir}/kit/dark.ts`, "// dusk\nexport const DARK = { 'at' : (17)  , of:[ 1,2 ] };\n")
  const own = cy.deskWith({}, [], 'tools/realism.ts')
  assert.ok(own.ok, own.said)
  const first = fs.readFileSync(report, 'utf8'),
    [square] = JSON.parse(first).views
  assert.ok(square.before.bright > square.after.bright + 30) // each side is the work of its own folder
  assert.equal(cy.git('status', '--porcelain'), '?? kit/dark.ts')
  assert.equal(cy.git('-C', '.shots/realism/main', 'rev-parse', 'HEAD'), cy.git('rev-parse', 'upstream/main'))
  for (const f of ['palace.jpg', 'palace-before.png', 'report.md']) assert.ok(fs.existsSync(`${cy.dir}/.shots/realism/${f}`), f)

  // the desk tidies the file up and takes the report that is there
  const done = cy.desk('submit', 'Dusk.')
  assert.ok(done.ok, done.said)
  assert.doesNotMatch(done.said, compared)
  assert.match(fs.readFileSync(`${cy.dir}/kit/dark.ts`, 'utf8'), /DARK = \{ at: 17, of: \[1, 2\] \}/)
  assert.equal(fs.readFileSync(report, 'utf8'), first)
  assert.match(
    issues().at(-1).body,
    /^Dusk\.\n\n## Before and after\n.*\| Schlossplatz \| 134 → 83 \|.*\| high, 2560 × 1440 \| 8 ms \| 9 ms \|.*\nCloses #\d+\n$/s,
  )

  // later changes: words need no new pictures, code does, and a computer without a graphics card says so
  fs.writeFileSync(`${cy.dir}/tasks/more.md`, '---\ntitle: More\nkind: kit\nsize: S\n---\nMore.\n')
  assert.doesNotMatch(cy.desk('submit', 'A task.').said, compared)
  fs.appendFileSync(`${cy.dir}/kit/dark.ts`, 'export const DARKER = 1\n')
  const more = cy.deskWith({ FAKE_CARD: 'none' }, ['submit', 'Darker.'])
  assert.ok(more.ok, more.said)
  assert.match(more.said, compared)
  const pr = issues().find(i => i.pull_request?.head === 'cy:kit/stalls')
  assert.match(pr.comments.at(-1).body, /^Darker\.\n\n## Before and after.*\*\*not measured\*\*/s)
})
test('what does not change the look of the city needs no comparison', () => {
  const dan = join('dan')
  assert.ok(dan.desk('claim', ENGINE).ok)
  fs.mkdirSync(`${dan.dir}/public`, { recursive: true })
  fs.writeFileSync(`${dan.dir}/public/join.txt`, 'Welcome.\n')
  fs.writeFileSync(`${dan.dir}/tools/more.ts`, 'export const MORE = 1\n')
  const done = dan.deskWith({ FAKE_CARD: 'broken' }, ['submit', 'An invitation.'])
  assert.ok(done.ok, done.said)
  assert.doesNotMatch(issues().at(-1).body, /Before and after/)
})
