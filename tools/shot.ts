// Takes pictures of the game with a headless browser, so an agent can look at its own work.
//   node tools/shot.ts out.jpg E,N,height,bearing[,pitch[,fov]] [out2.jpg …]
//   node tools/shot.ts out.jpg 404_5757_c4:125,40,350      the same inside a block: x, y in metres from its south-west corner, bearing[, pitch[, fov[, height]]]
//   node tools/shot.ts --top 404_5757_c4 [--close x,y,r]   the block from above with a metre grid, in the same frame as the aerial picture of tools/look.ts
//   height: metres above sea level, or +1.7 for metres above the ground there. bearing: 0 north, 90 east. pitch: up is positive.
//   Options: --size 1280x720  --q ultra|high|medium|low  --url http://…  --query extra=1  --software (no graphics card: slow, use with --q low)
import fs from 'node:fs'
import path from 'node:path'
import { chromium, type Browser } from 'playwright-core'
import { terrainOf } from '../kit/ground.ts'
import { blockIdAt, blockOrigin } from '../pipeline/geo.ts'
import { frameOf, gridOf, PX, stepOf } from './frame.ts'
import { gameServer } from './serve.ts'
import { cities, help, ROOT, surveyOf } from './world.ts'

export type Shot = { out: string; view: string }
export type ShotResult = { out: string; note: string; ok: boolean; calls?: number; triangles?: number }
export type ShotOptions = {
  size?: string
  q?: string
  url?: string
  query?: string
  software?: boolean
  quality?: number
  serial?: boolean
  strict?: boolean
}
/** Turns a view as a person writes it into E, N, height, bearing, pitch, fov. */
export function viewOf(view: string): number[] {
  const m = /^(\d+_\d+_[a-d][1-4]):(.+)$/.exec(view)
  let v: string[]
  if (m) {
    const [e, n] = blockOrigin(m[1]),
      [x, y, b, p, f, h] = m[2].split(',')
    v = [String(e + +x), String(n + +y), `+${h ?? 1.7}`, b ?? '0', p || '0', f || '60']
  } else v = view.split(',')
  const id = blockIdAt(+v[0], +v[1]),
    [e, n] = blockOrigin(id),
    c = cities().find(c => surveyOf(c.path, id))
  if (!c) throw new Error(`${view} looks from block ${id}, which is not surveyed`)
  if (v[2]?.startsWith('+')) v[2] = String(terrainOf(surveyOf(c.path, id)).at(+v[0] - e, +v[1] - n) + +v[2])
  const out = v.map(Number)
  if (out.length < 4 || out.some(q => !Number.isFinite(q)))
    throw new Error(`"${view}" is not a view, expected E,N,height,bearing[,pitch[,fov]] or <block>:x,y,bearing[,pitch[,fov[,height]]]`)
  return out
}
export async function launch(software?: boolean): Promise<Browser> {
  const args = software
    ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    : [
        `--use-angle=${process.platform === 'darwin' ? 'metal' : 'default'}`,
        '--enable-gpu',
        '--ignore-gpu-blocklist',
        '--enable-unsafe-swiftshader',
      ]
  const tries = process.env.CHROME_PATH
    ? [{ executablePath: process.env.CHROME_PATH }]
    : [{ channel: 'chrome' }, { channel: 'msedge' }, { channel: 'chromium' }, {}]
  let last: unknown
  for (const t of tries)
    try {
      return await chromium.launch({ ...t, headless: true, args })
    } catch (e) {
      last = e
    }
  throw new Error(
    `No browser found. Install Google Chrome, or run "npx playwright-core install chromium", or set CHROME_PATH. (${String((last as Error)?.message).split('\n')[0]})`,
  )
}
/** The building a camera stands in, if it does. Walls are only visible from outside, so such a picture shows frames and gutters floating in the air. */
function insideOf(v: number[]): string | undefined {
  const id = blockIdAt(v[0], v[1]),
    [e, n] = blockOrigin(id),
    c = cities().find(c => surveyOf(c.path, id)),
    x = (v[0] - e) * 100,
    y = (v[1] - n) * 100,
    within = (f: number[]) => {
      let c = false
      for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2)
        if (f[i + 1] > y !== f[j + 1] > y && x < ((f[j] - f[i]) * (y - f[i + 1])) / (f[j + 1] - f[i + 1]) + f[i]) c = !c
      return c
    }
  return c && surveyOf(c.path, id).buildings.find(b => b.foot.filter(within).length % 2 === 1 && v[2] * 100 < b.z + b.h)?.id
}
/** Takes all pictures, three at a time. Starts the dev server if none is running, and stops it again. */
export async function shoot(shots: Shot[], o: ShotOptions = {}): Promise<ShotResult[]> {
  const [W, H] = (o.size ?? '1280x720').split('x').map(Number),
    views = shots.map(s => ({ out: s.out, v: viewOf(s.view) })),
    { url, stop } = o.url ? { url: o.url, stop: () => {} } : await gameServer()
  const browser = await launch(o.software).catch(e => {
      stop()
      throw e
    }),
    results: ShotResult[] = []
  const one = async ({ out, v }: { out: string; v: number[] }) => {
    const page = await browser.newPage({ viewport: { width: W, height: H } }),
      t0 = Date.now(),
      log: string[] = []
    let ok = true
    if (o.strict) {
      page.on('pageerror', () => {
        ok = false
      })
      page.on('console', m => {
        if (m.type() === 'error') ok = false
      })
      page.on('response', r => {
        if (r.status() >= 400) {
          ok = false
          log.push(r.status() + ' ' + r.url())
        }
      })
    }
    page.on('console', m => {
      if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|ReadPixels|swiftshader/i.test(m.text())))
        log.push(m.text().slice(0, 900))
    })
    page.on('pageerror', e => log.push(String(e.stack ?? e).slice(0, 900)))
    await page.goto(`${url}/play/?shot=${v.join(',')}&q=${o.q ?? 'high'}${o.query ? '&' + o.query : ''}`)
    try {
      // On CPU-only runners the game can wait seconds for every half-built frame. Keep the
      // normal streaming, exposure, light workers and ready signal. Defer just the final draw
      // until the scene is complete, then refresh all cascades and allow three full frames.
      if (o.software && o.strict) {
        await page.waitForFunction('window.viertel?.composer', null, { timeout: 120000 })
        await page.evaluate(() => {
          const v = (window as any).viertel
          const draw = v.composer.render.bind(v.composer)
          let frames = 0
          v.composer.render = (...args: unknown[]) => {
            if (!v.ready) return
            if (!frames) v.sky.refresh()
            draw(...args)
            if (++frames === 3) {
              v.composer.render = draw
              v.comparisonDrawn = true
            }
          }
        })
      }
      const ready = o.software && o.strict ? 'window.viertel?.ready && window.viertel.comparisonDrawn' : 'window.viertel?.ready'
      await page.waitForFunction(ready, null, {
        timeout: o.software ? (o.strict ? 480000 : 240000) : 60000,
      })
    } catch {
      log.push('timed out before everything was loaded')
      ok = false
    }
    const jpg = /\.jpe?g$/.test(out)
    await page.screenshot({ path: out, type: jpg ? 'jpeg' : 'png', ...(jpg ? { quality: o.quality ?? 88 } : {}), timeout: 120000 })
    // Far shadows are drawn in some frames only, so a single frame says little: with a graphics card this is the middle of twelve, after which it
    // all begins again. A processor needs seconds for each, so there it stays with one.
    const frames = o.software ? 1 : 12
    const st = await page
      .evaluate(async n => {
        const v = (window as any).viertel
        if (!v) return null
        const r = v.renderer.info.render
        let calls = 0,
          triangles = 0
        for (let i = 0; i < n; i++) {
          if (n > 1) await new Promise(requestAnimationFrame)
          calls += r.calls / n
          triangles += r.triangles / n
        }
        return { calls: Math.round(calls), triangles: Math.round(triangles), errors: v.world.errors as unknown[] }
      }, frames)
      .catch(() => null)
    if (o.strict && (!st || st.errors?.length || !st.triangles)) {
      ok = false
      log.push('Missing scene or block errors: ' + JSON.stringify(st?.errors))
    }
    const inside = insideOf(v)
    results.push({
      out,
      ok,
      calls: st?.calls,
      triangles: st?.triangles,
      note: `${out}  ${((Date.now() - t0) / 1000).toFixed(1)}s  ${st ? `${st.calls} calls, ${(st.triangles / 1e6).toFixed(2)} M triangles ${frames > 1 ? 'per frame ' : ''}(with shadows)` : ''}${inside ? `\n  The camera stands inside building ${inside}, where walls are invisible and frames seem to float. Step outside: node tools/plan.ts <block>` : ''}${log.length ? '\n  ' + [...new Set(log)].slice(0, 8).join('\n  ') : ''}`,
    })
    await page.close()
  }
  try {
    const q = [...views],
      n = o.software || o.serial ? 1 : 3
    await Promise.all(
      Array.from({ length: Math.min(n, q.length) }, async () => {
        for (let s = q.shift(); s; s = q.shift()) await one(s)
      }),
    )
  } finally {
    await browser.close()
    stop()
  }
  return results
}

/** The game from above, seen from so high that it can be laid over the aerial picture. */
async function fromAbove(block: string, close: string | undefined, o: ShotOptions): Promise<boolean> {
  const f = frameOf(block, close),
    out = path.join(ROOT, '.shots', `top-${f.name}.jpg`),
    half = f.size / 2
  fs.mkdirSync(path.dirname(out), { recursive: true })
  const [r] = await shoot(
    [{ out, view: `${block}:${f.e + half - f.x},${f.n + half - f.y},0,-89.99,30,${(half / Math.tan(Math.PI / 12)).toFixed(1)}` }],
    { ...o, size: `${PX}x${PX}` },
  )
  const { default: sharp } = await import('sharp')
  fs.writeFileSync(
    out,
    await sharp(fs.readFileSync(out))
      .composite([{ input: gridOf(f) }])
      .jpeg({ quality: 86 })
      .toBuffer(),
  )
  console.log(
    `${path.relative(ROOT, out)}   north is up, one red line every ${stepOf(f)} m. Reality in the same frame: node tools/look.ts ${block}${close ? ` --close ${close}` : ''}${r.note.includes('\n') ? r.note.slice(r.note.indexOf('\n')) : ''}`,
  )
  return r.ok
}

if (import.meta.filename === process.argv[1]) {
  help(import.meta.filename)
  const args = process.argv.slice(2),
    opt = (k: string) => {
      const i = args.indexOf(`--${k}`)
      return i < 0 ? undefined : args.splice(i, 2)[1]
    },
    flag = (k: string) => {
      const i = args.indexOf(`--${k}`)
      if (i >= 0) args.splice(i, 1)
      return i >= 0
    }
  const o: ShotOptions = { size: opt('size'), q: opt('q'), url: opt('url'), query: opt('query'), software: flag('software') },
    top = opt('top'),
    close = opt('close'),
    shots: Shot[] = []
  if (top)
    try {
      process.exit((await fromAbove(top, close, o)) ? 0 : 1)
    } catch (e) {
      console.error((e as Error).message)
      process.exit(1)
    }
  for (let i = 0; i + 1 < args.length; i += 2) shots.push({ out: args[i], view: args[i + 1] })
  if (!shots.length) {
    console.log(
      'usage: node tools/shot.ts out.jpg <view> [out2.jpg <view> …]   view: E,N,height,bearing[,pitch[,fov]] or 404_5757_c4:x,y,bearing[,pitch[,fov[,height]]]',
    )
    process.exit(1)
  }
  try {
    const r = await shoot(shots, o)
    for (const s of r) console.log(s.note)
    process.exit(r.every(s => s.ok) ? 0 : 1)
  } catch (e) {
    console.error((e as Error).message)
    process.exit(1)
  }
}
