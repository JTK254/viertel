// Puts two pictures from the same camera side by side: the project's main and this folder, or a photo and the game. Why and when: spec/REALISM.md
//   node tools/realism.ts                         the fixed views, the project's main (left) against this folder (right)
//   node tools/realism.ts 404_5757_c4 …           the views in the recipe of this block as well: "compared", and the one of its postcard
//   node tools/realism.ts --photo <file> <view>   a photo of yours (left) and the game (right); the photo stays on your computer
//   Option: --software (no graphics card: low quality, and nobody can say how long a frame takes)
//   Everything lands in .shots/realism/: <view>.jpg to look at, each half on its own as .png, report.md to read, report.json for the desk,
//   which puts the numbers into the pull request. About a minute and a half.
//   tools/compare.ts is the other one: it draws the pictures of the visual history, on GitHub and without a graphics card. This one also measures
//   them, times a frame, and takes photos.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { blockIdAt, blockOrigin } from '../pipeline/geo.ts'
import { cameras } from './compare.ts'
import { git, projectRemote, Stop } from './github.ts'
import { viewFor } from './postcard.ts'
import { fingerprint, markdown, OUT, REPORT, table, type Look, type Report } from './proof.ts'
import { gameServer, serverOf, type Server } from './serve.ts'
import { shoot, viewOf } from './shot.ts'
import { card, speed } from './speed.ts'
import { BLOCK_ID, cities, help, recipeOf, ROOT, surveyOf } from './world.ts'

export type View = { name: string; title: string; view: string }
/** The same cameras as in the visual history, so that two reports can be laid beside each other. docs/visual-realism/README.md says what to look for. */
export const VIEWS: View[] = cameras.map(({ id, name, view }) => ({ name: id, title: name, view }))
const /** The project's main as it was when this branch left it, in a folder of its own. */ OLD = `${OUT}/main`

/** What the eye calls bright, colourful, too dark to see anything and too bright to see anything, as numbers. */
export async function measure(picture: string | Buffer): Promise<Look> {
  const { data, info } = await sharp(picture).toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true }),
    c = info.channels,
    all = info.width * info.height,
    levels = new Array<number>(256).fill(0)
  let sum = 0,
    black = 0,
    burnt = 0,
    colour = 0
  for (let i = 0; i < data.length; i += c) {
    const r = data[i],
      g = data[i + (c > 2 ? 1 : 0)],
      b = data[i + (c > 2 ? 2 : 0)],
      most = Math.max(r, g, b),
      least = Math.min(r, g, b),
      bright = 0.2126 * r + 0.7152 * g + 0.0722 * b
    sum += bright
    levels[Math.round(bright)]++
    if (most < 3) black++
    if (least > 252) burnt++
    if (most) colour += (most - least) / most
  }
  /** The brightness that this share of the picture does not go beyond. */
  const upTo = (share: number) => {
    let n = 0
    return levels.findIndex(v => (n += v) >= all * share)
  }
  return {
    bright: sum / all,
    top: upTo(0.99),
    low: upTo(0.05),
    black: (black / all) * 100,
    burnt: (burnt / all) * 100,
    colour: (colour / all) * 100,
  }
}
/** The views that belong to a block: the one of its postcard, and those that somebody has put beside a photo. */
export function viewsOf(block: string): View[] {
  const c = cities().find(c => surveyOf(c.path, block))
  if (!c) throw new Stop(`There is no surveyed block ${block}.`)
  return [
    { name: `${block}-postcard`, title: `${block}, postcard`, view: viewFor(c.path, block) },
    ...(recipeOf(c.path, block)?.compared ?? []).map(({ view: [x, y, bearing, pitch, fov, eyes] }, i) => ({
      name: `${block}-${i + 1}`,
      title: `${block}, photo ${i + 1}`,
      view: `${block}:${x},${y},${bearing},${pitch ?? 0},${fov ?? 60},${eyes ?? 1.7}`,
    })),
  ]
}
/** Two pictures as one, each with its name in the corner. Left out, the first one is a grey field that says so. */
async function pair(left: string | Buffer | undefined, right: string | Buffer, names: [string, string], out: string) {
  const { width, height } = await sharp(right).metadata(),
    name = (t: string, x: number) =>
      `<text x="${x + 16}" y="38" font-family="sans-serif" font-size="26" font-weight="700" fill="#fff" stroke="#000" stroke-width="5" paint-order="stroke">${t}</text>`
  await sharp({ create: { width: width * 2 + 4, height, channels: 3, background: '#999' } })
    .composite([
      ...(left ? [{ input: left, left: 0, top: 0 }] : []),
      { input: right, left: width + 4, top: 0 },
      {
        input: Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2 + 4}" height="${height}">${name(names[0], 0)}${name(names[1], width + 4)}</svg>`,
        ),
      },
    ])
    .jpeg({ quality: 90 })
    .toFile(out)
}

/** What has to be stopped or thrown away, whatever way this ends. */
const open = new Set<() => void>()
function tidy() {
  for (const f of open) f()
  open.clear()
}
/** Runs a tool in the folder it belongs to and hands on what it says. */
const tool = (root: string, args: string[]) =>
  new Promise<string>((ok, no) => {
    let said = ''
    const p = spawn(process.execPath, args, { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }),
      end = () => {
        p.kill()
      }
    open.add(end)
    for (const s of [p.stdout, p.stderr])
      s.on('data', d => {
        said += d
      })
    p.on('error', no)
    p.on('close', code => {
      open.delete(end)
      if (code === 0) ok(said)
      else no(new Stop(`${args[0]} in ${path.relative(ROOT, root) || 'this folder'} did not get through:\n${said.trim()}`))
    })
  })
/** Takes the pictures of one side with the tool that this side has itself, and reads them. */
async function take(root: string, url: string, side: 'before' | 'after', views: View[], q: string, size: string, software: boolean) {
  const file = (v: View) => `${OUT}/${v.name}-${side}.png`,
    looks = new Map<string, Look>()
  if (!views.length) return looks
  const said = await tool(root, [
    'tools/shot.ts',
    ...['--url', url, '--q', q, '--size', size],
    ...(software ? ['--software'] : []),
    ...views.flatMap(v => [file(v), v.view]),
  ])
  for (const v of views) {
    // "<file>  7.7s  245 calls, 7.03 M triangles per frame (with shadows)", and in the lines after it what the game has complained about.
    // An older shot.ts tells the numbers of a single frame, and those change from one frame to the next: better none than such a one.
    const at = said.indexOf(`${file(v)}  `),
      [first = '', ...more] = at < 0 ? [] : said.slice(at).split('\n'),
      wrong = more.slice(
        0,
        more.findIndex(l => !l.startsWith('  ')),
      ),
      [, calls, mtris] = /(\d+) calls, ([\d.]+) M triangles per frame/.exec(first) ?? []
    if (side === 'after' && wrong.some(l => /error/i.test(l)))
      throw new Stop(`The game complains here, so its pictures prove nothing. ${v.title}:\n${wrong.join('\n')}`)
    if (wrong.length) console.log(`${v.title}, ${side}:\n${wrong.join('\n')}`)
    looks.set(v.name, { ...(await measure(file(v))), ...(calls ? { calls: +calls, mtris: +mtris } : {}) })
  }
  return looks
}

/** Throws away what an earlier comparison has left. What was put beside a photo is something else and stays. */
function clear() {
  for (const f of fs.readdirSync(OUT, { withFileTypes: true }))
    if (f.isFile() && !f.name.startsWith('photo-')) fs.rmSync(`${OUT}/${f.name}`)
}
/** The packages are the same for both sides, so the old state only gets a link to them. */
const packages = `${OLD}/node_modules`
function removeOld() {
  fs.rmSync(packages, { recursive: true, force: true }) // the link first, so that nothing can reach through it
  try {
    git('worktree', 'remove', '--force', OLD)
  } catch {
    /* git has never heard of it */
  }
  fs.rmSync(OLD, { recursive: true, force: true })
}
/** Puts the project's state at this commit into a folder of its own, or uses the one that is still there from last time. */
function layOut(base: string) {
  const there = (...a: string[]) => git('-C', OLD, ...a)
  try {
    if (!fs.existsSync(`${OLD}/.git`)) throw new Error('not there yet')
    if (there('rev-parse', 'HEAD') !== base) there('checkout', '-q', '--detach', base)
    if (there('status', '--porcelain')) throw new Error('somebody has changed it')
  } catch {
    removeOld()
    git('worktree', 'add', '-q', '--force', '--detach', OLD, base)
  }
  if (!fs.existsSync(packages)) fs.symlinkSync(fs.realpathSync(`${ROOT}/node_modules`), packages, 'junction')
}
/** Whether the camera of a block's view stands on ground that this state of the project knows. */
function known(root: string, view: string) {
  const [, block, spot] = /^(\d+_\d+_[a-d][1-4]):(.+)$/.exec(view) ?? []
  if (!block) return true
  const [e, n] = blockOrigin(block),
    [x, y] = spot.split(',').map(Number)
  return cities().some(c => fs.existsSync(`${root}/world/${c.path}/${blockIdAt(e + x, n + y)}/survey.json`))
}
/** Looks at everything twice, once in the project's main and once in this folder, and writes the report. */
async function compare(blocks: string[], software: boolean) {
  const remote = projectRemote()
  try {
    git('fetch', '-q', remote, 'main')
  } catch {
    console.log("Could not fetch the project's main, so this compares with the one that is already here.")
  }
  const base = git('merge-base', `${remote}/main`, 'HEAD'),
    views = [...VIEWS, ...blocks.flatMap(viewsOf)],
    graphics = software ? undefined : await card(),
    // A processor needs a minute for what a graphics card does in seconds, so without one the pictures are small.
    [q, size] = graphics ? ['high', '1280x720'] : ['low', '640x360'],
    state = await fingerprint()
  if (!graphics)
    console.log(
      'Without a graphics card the pictures are small and of low quality, and the time for a frame is not measured. It still takes five to twenty minutes: if your commands are cut off after a while, let this one run in the background.',
    )
  fs.mkdirSync(OUT, { recursive: true })
  clear() // no old report beside new pictures, and no old picture beside a new report
  const halves = () => {
    clear()
    removeOld()
  }
  open.add(halves) // nothing half done stays behind when this does not get to its end
  layOut(base)
  const held = async (s: Promise<Server>) => {
    const { url, stop } = await s
    open.add(stop)
    return url
  }
  const old = await held(serverOf(OLD)), // one after the other, so that none is left behind when the other does not start
    now = await held(gameServer())
  console.log(`Taking ${views.length} views, first as they were at ${base.slice(0, 7)} and then as they are here …`)
  const was = () =>
      take(
        OLD,
        old,
        'before',
        views.filter(v => known(OLD, v.view) || !known(ROOT, v.view)),
        q,
        size,
        !graphics,
      ),
    is = () => take(ROOT, now, 'after', views, q, size, !graphics),
    // One graphics card is busy with one side. Without it, one side leaves most of the processor idle.
    [before, after] = graphics ? [await was(), await is()] : await Promise.all([was(), is()])
  if (graphics) console.log(`Measuring how long a frame takes on ${graphics} …`)
  const square = VIEWS.find(v => v.name === 'palace')!,
    frames = graphics ? await speed(old, now, square.view) : undefined
  for (const v of views) {
    const first = before.has(v.name) ? `${OUT}/${v.name}-before.png` : undefined
    await pair(first, `${OUT}/${v.name}-after.png`, [first ? 'before' : 'nothing here before', 'after'], `${OUT}/${v.name}.jpg`)
  }
  if ((await fingerprint()) !== state)
    throw new Stop('Files changed while the pictures were taken, so they do not belong together. Once more, please.')
  const r: Report = {
    fingerprint: state,
    base,
    q,
    size,
    views: views.map(v => ({ ...v, before: before.get(v.name), after: after.get(v.name)! })),
    card: graphics,
    frames,
  }
  fs.writeFileSync(`${OUT}/report.md`, markdown(r))
  fs.writeFileSync(REPORT, JSON.stringify(r, null, 1))
  open.delete(halves) // everything is right, and with the old state still there the next time is faster
  console.log(
    `\n${markdown(r)}\nNow look at every picture, in ${path.relative(ROOT, OUT)}/:\n${views.map(v => `  ${v.name}.jpg`).join('\n')}\nA change that helps one view and hurts another is not finished.`,
  )
}
/** A photo beside the game, with the numbers of both. The photo itself is only read. */
async function beside(photo: string, view: string, software: boolean) {
  viewOf(view) // says what is wrong with it before anything starts
  let real: Buffer
  try {
    real = await sharp(photo).rotate().resize(1280, 1280, { fit: 'inside' }).removeAlpha().png().toBuffer() // a phone notes in the file which way is up
  } catch (e) {
    throw new Stop(`${photo} cannot be read as a picture (JPEG, PNG and WebP work). ${(e as Error).message}`)
  }
  const { width, height } = await sharp(real).metadata(),
    name = `photo-${view.replace(/[^\w.-]+/g, '-')}`,
    game = `${OUT}/${name}.png`,
    out = `${OUT}/${name}.jpg`,
    none = software || !(await card())
  fs.mkdirSync(OUT, { recursive: true })
  const [r] = await shoot([{ out: game, view }], { size: `${width}x${height}`, q: none ? 'low' : 'high', software: none })
  if (!r.ok) throw new Stop(r.note)
  await pair(real, game, ['photo', 'game'], out)
  console.log(
    `${table([
      { title: 'Photo', after: await measure(real) },
      { title: 'Game', after: await measure(game) },
    ])}\n\n${path.relative(ROOT, out)}   photo left, game right. Move the camera until two far edges sit in the same place in both.${r.note.includes('\n') ? r.note.slice(r.note.indexOf('\n')) : ''}`,
  )
}

if (import.meta.filename === process.argv[1]) {
  help(import.meta.filename)
  const args = process.argv.slice(2),
    i = args.indexOf('--photo'),
    photo = i < 0 ? undefined : args.splice(i, 2)[1],
    software = args.includes('--software'),
    rest = args.filter(a => a !== '--software')
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const)
    process.once(s, () => {
      tidy()
      process.exit(130)
    })
  try {
    const odd = rest.find(a => (i < 0 ? !BLOCK_ID.test(a) : a.startsWith('--')))
    if (odd || (i >= 0 && (!photo || rest.length !== 1)))
      throw new Stop(
        `${odd ? `"${odd}" is not a block. ` : ''}usage: node tools/realism.ts [404_5757_c4 …] [--software], or --photo <file> 404_5757_c4:x,y,bearing[,pitch[,fov[,height]]]`,
      )
    await (i < 0 ? compare(rest, software) : beside(photo!, rest[0], software))
  } catch (e) {
    console.error(e instanceof Stop ? e.message : ((e as Error).stack ?? String(e)))
    process.exitCode = 1
  } finally {
    tidy()
  }
}
