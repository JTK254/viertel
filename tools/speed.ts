// How long a frame takes, for two states of the game at the same time: both are open in one browser and take turns, so that whatever else
// the computer is doing slows down both.
import type { Page } from 'playwright-core'
import { launch } from './shot.ts'
import type { Frames } from './proof.ts'

/** The picture levels most people play at, each at a usual size for it. */
const LEVELS = [
    { q: 'medium', size: '1600x900' },
    { q: 'high', size: '2560x1440' },
  ],
  TURNS = 16,
  /** Frames in one go. Long enough that starting and stopping the clock does not count. */ FRAMES = 20,
  /** After loading, the first frames still compile and upload things. */ WARM = 40

/** The graphics card that the browser draws with, or nothing when it only pretends to have one: what a processor needs says nothing about a player's computer. */
export async function card(): Promise<string | undefined> {
  const b = await launch()
  try {
    const name = await (
      await b.newPage()
    ).evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2'),
        info = gl?.getExtension('WEBGL_debug_renderer_info')
      return gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : ''
    })
    if (!name || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) return
    return /ANGLE \([^,]*, (?:ANGLE Metal Renderer: )?([^,(]*[^,( ])/.exec(name)?.[1] ?? name
  } finally {
    await b.close()
  }
}
/** Runs in the page before the game starts. The game draws whenever the browser lets it; once held, it draws when it is told to, a frame at a
 *  time and exactly as it always does, whatever this version of the engine puts into one. */
const HOLD = `{
  const ask = window.requestAnimationFrame.bind(window), pixel = new Uint8Array(4)
  let waiting = null, now = 0
  window.requestAnimationFrame = f => (waiting ? waiting.push(f) : ask(f))
  // asking for one pixel waits until everything before it is drawn
  const finish = () => {
    const gl = window.viertel.renderer.getContext(), was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null)
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was)
  }
  const draw = () => {
    const l = waiting
    waiting = []
    now += 1000 / 60
    for (const f of l) f(now)
  }
  window.held = {
    start() { now = performance.now(); waiting = [] },
    ready: () => waiting.length > 0,
    time(n) {
      finish()
      const t = performance.now()
      for (let i = 0; i < n; i++) draw()
      finish()
      return (performance.now() - t) / n
    },
  }
}`
const middle = (l: number[], at = 0.5) => l.slice().sort((a, b) => a - b)[Math.round((l.length - 1) * at)]

/** Times both servers' games at this view (E,N,height,bearing,pitch,fov), at every level. */
export async function speed(before: string, after: string, view: string): Promise<Frames[]> {
  const browser = await launch(),
    out: Frames[] = []
  try {
    for (const { q, size } of LEVELS) {
      const [width, height] = size.split('x').map(Number)
      const open = async (url: string) => {
        const page = await browser.newPage({ viewport: { width, height } })
        await page.addInitScript(HOLD)
        await page.goto(`${url}/play/?shot=${view}&q=${q}`)
        await page.waitForFunction('window.viertel && window.viertel.ready', null, { timeout: 90000 })
        await page.evaluate('held.start()')
        await page.waitForFunction('held.ready()', null, { timeout: 10000, polling: 50 })
        await page.evaluate(`held.time(${WARM})`)
        return page
      }
      const pages = await Promise.all([open(before), open(after)]),
        time = (p: Page) => p.evaluate(`held.time(${FRAMES})`) as Promise<number>,
        t: number[][] = [[], []]
      for (let i = 0; i < TURNS; i++) for (const k of i % 2 ? [0, 1] : [1, 0]) t[k].push(await time(pages[k]))
      const diff = t[1].map((v, i) => v - t[0][i])
      out.push({
        q,
        size,
        before: middle(t[0]),
        after: middle(t[1]),
        diff: middle(diff),
        noise: Math.max(0.1, (middle(diff, 0.9) - middle(diff, 0.1)) / 2),
      })
      for (const p of pages) await p.close()
    }
  } finally {
    await browser.close()
  }
  return out
}
