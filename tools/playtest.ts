// Plays the game with a robot: loads, walks, runs, jumps, bumps into a wall, gets into a car, drives, gets out, opens the map.
//   node tools/playtest.ts [--url http://…] [--out .shots] [--q low|medium|high|ultra]      starts the game server itself if none is running
//   The three parts (on foot, by car, map) run at the same time, each in its own browser page.
import fs from 'node:fs'
import { chromium } from 'playwright-core'
import { gameServer } from './serve.ts'
const args = process.argv.slice(2),
  opt = (k: string, d: string) => {
    const i = args.indexOf(`--${k}`)
    return i < 0 ? d : args[i + 1]
  }
const server = args.includes('--url') ? null : await gameServer(),
  url = server?.url ?? opt('url', ''),
  out = opt('out', '.shots'),
  q = opt('q', 'medium')
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  channel: process.env.CHROME_PATH ? undefined : 'chrome',
  executablePath: process.env.CHROME_PATH,
  headless: true,
  args: [
    '--use-angle=' + (process.platform === 'darwin' ? 'metal' : 'default'),
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-swiftshader',
    '--autoplay-policy=no-user-gesture-required',
  ],
})
let failed = 0
const errors: string[] = []
type Kit = Awaited<ReturnType<typeof open>>
async function open(name: string) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 600)))
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  const lines: string[] = [],
    check = (what: string, ok: boolean, info = '') => {
      lines.push(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${what}${info ? `  (${info})` : ''}`)
      if (!ok) failed++
    }
  const at = () =>
    page.evaluate(() => {
      const g = (window as any).viertel.game,
        p = g.position,
        [e, n] = g.s.world.map(p)
      return {
        e,
        n,
        y: p.y,
        v: g.car ? g.car.speed : g.walker.speed,
        car: !!g.car,
        ground: g.s.world.heightAt(e, n) as number,
        grounded: g.walker.grounded,
        yaw: g.car ? g.car.yaw : g.walker.yaw,
      }
    })
  const hold = async (keys: string[], ms: number) => {
    for (const k of keys) await page.keyboard.down(k)
    await page.waitForTimeout(ms)
    for (const k of keys) await page.keyboard.up(k)
  }
  const shot = (n: string) => page.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 86 }),
    put = (e: number, n: number, bearing: number) =>
      page.evaluate(
        ([e, n, b]) => {
          const g = (window as any).viertel.game,
            w = g.s.world,
            h = w.heightAt(e, n)
          g.walker.place(w.pos(e, n, h + 0.05), Math.PI - (b * Math.PI) / 180)
          g.view.reset(g.walker.yaw)
        },
        [e, n, bearing],
      )
  const t0 = Date.now()
  await page.goto(`${url}/play/?q=${q}`)
  await page.waitForFunction(() => !document.querySelector<HTMLButtonElement>('#go')!.disabled, null, { timeout: 60000 })
  check('ready to play', true, `${((Date.now() - t0) / 1000).toFixed(1)} s`)
  await page.waitForTimeout(1200)
  await shot(`${name}-menu`)
  await page.click('#go')
  await page.waitForTimeout(600)
  return { page, lines, check, at, hold, shot, put }
}
const parts: Record<string, (k: Kit) => Promise<void>> = {
  async foot({ page, check, at, hold, shot }) {
    const a = await at()
    check('stands on the ground', Math.abs(a.y - a.ground) < 0.3, `${(a.y - a.ground).toFixed(2)} m`)
    await shot('foot-start')
    await hold(['KeyW'], 2000)
    const b = await at(),
      d = Math.hypot(b.e - a.e, b.n - a.n)
    check('walks forward', d > 3.5 && d < 9, `${d.toFixed(1)} m in 2 s`)
    await page.keyboard.down('Shift')
    await hold(['KeyW'], 2000)
    await shot('foot-run')
    await page.keyboard.up('Shift')
    const c = await at(),
      d2 = Math.hypot(c.e - b.e, c.n - b.n)
    check('sprints', d2 > d * 1.3, `${d2.toFixed(1)} m in 2 s`)
    // the highest point, watched inside the game: a busy computer answers too late for a look at one moment
    const high = page.evaluate(async () => {
      const g = (window as any).viertel.game,
        t0 = performance.now()
      let h = 0
      while (performance.now() - t0 < 1500) {
        const p = g.position
        h = Math.max(h, p.y - g.s.world.heightAt(...g.s.world.map(p)))
        await new Promise(r => requestAnimationFrame(r))
      }
      return h
    })
    await page.waitForTimeout(100)
    await page.keyboard.press('Space')
    const j = await high
    check('jumps', j > 0.3, `${j.toFixed(2)} m high`)
    await page.waitForTimeout(900)
    check('lands again', (await at()).grounded)
    // 300 sprints at walls from random spots, stepped without drawing: nobody may cross anything solid between two steps
    const run: any = await page.evaluate(() => {
      const g = (window as any).viertel.game,
        T = (window as any).viertel.THREE,
        w = g.s.world,
        W = g.walker,
        home = W.pos.clone(),
        out: any = { through: [], tried: 0 },
        sp = w.index.spawn.at,
        t0 = performance.now(),
        chest = (p: any) => p.clone().setY(p.y + 1)
      let seed = 7
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      while (out.tried < 300 && performance.now() - t0 < 12000) {
        const e = sp[0] + (rnd() - 0.5) * 600,
          n = sp[1] + (rnd() - 0.5) * 600,
          h = w.heightAt(e, n)
        if (h === null || w.surfaceAt(e, n) === 10) continue
        const p = w.pos(e, n, h + 0.05),
          d = g.phys.down(p.x, h + 40, p.z, 45)
        if (!d || d.y > h + 0.4) continue
        const a = rnd() * 6.283,
          dir = new T.Vector3(Math.sin(a), 0, Math.cos(a)),
          hit = g.phys.cast(chest(p), dir, 12)
        if (hit === null || hit < 1) continue
        out.tried++
        W.place(p, 0)
        let last = chest(W.pos)
        for (let i = 0; i < 150; i++) {
          W.update(1 / 60, dir, 6.3, i % 50 === 20)
          const now = chest(W.pos),
            m = now.clone().sub(last),
            l = m.length()
          if (l > 0.001 && g.phys.cast(last, m.divideScalar(l), l) !== null) {
            const [E, N] = w.map(last)
            out.through.push(`${E.toFixed(1)},${N.toFixed(1)}`)
            break
          }
          last = now
        }
      }
      W.place(home, W.yaw)
      return out
    })
    check(
      'nobody runs through walls',
      run.tried > 200 && !run.through.length,
      `${run.tried} sprints${run.through.length ? ', through at ' + run.through.slice(0, 4).join(' and ') : ''}`,
    )
    const perf: any = await page.evaluate(
      () =>
        new Promise(r => {
          let n = 0,
            t = performance.now(),
            worst = 0,
            last = t
          const f = () => {
            const x = performance.now()
            worst = Math.max(worst, x - last)
            last = x
            if (++n === 90) r({ fps: 90000 / (x - t), worst })
            else requestAnimationFrame(f)
          }
          requestAnimationFrame(f)
        }),
    )
    check('frame rate', perf.fps > 20, `${perf.fps.toFixed(0)} fps with three games running, worst frame ${perf.worst.toFixed(0)} ms`)
  },
  async car({ page, check, at, hold, shot, put }) {
    // only when everything around is there can one tell which car has a free way ahead
    await page.waitForFunction('(g => g.s.world.ready(...g.s.world.map(g.position), 150))(window.viertel.game)', null, { timeout: 30000 })
    const car = await page.evaluate(() => {
        const g = (window as any).viertel.game,
          w = g.s.world,
          p = g.position
        const l = g.fleet.cars
          .filter((c: any) => {
            const [e, n] = w.map(c),
              x = c.x + Math.cos(c.yaw) * 3,
              z = c.z - Math.sin(c.yaw) * 3
            const h = w.heightAt(e, n),
              top = h === null ? null : g.phys.down(x, h + 25, z, 40)
            return (
              h !== null &&
              top &&
              top.y < h + 0.4 &&
              Array.from({ length: 13 }, (_, i) => 3 + i * 1.5).every(k =>
                [-0.8, 0, 0.8].every(
                  o =>
                    !g.phys.ball(
                      new (window as any).viertel.THREE.Vector3(
                        c.x + Math.sin(c.yaw) * k + Math.cos(c.yaw) * o,
                        c.y + 0.9,
                        c.z + Math.cos(c.yaw) * k - Math.sin(c.yaw) * o,
                      ),
                      0.45,
                    ),
                ),
              ) &&
              c.kind !== 'van' &&
              !g.fleet.around(x, z, 2.6).length &&
              !g.fleet.around(c.x + Math.sin(c.yaw) * 7, c.z + Math.cos(c.yaw) * 7, 5).length
            )
          })
          .sort((a: any, b: any) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]
        const [e, n] = w.map(l)
        return { e, n, yaw: l.yaw, kind: l.kind }
      }),
      ea = Math.cos(car.yaw),
      no = Math.sin(car.yaw) // left of the car
    await put(car.e + ea * 3, car.n + no * 3, ((Math.atan2(-ea, -no) * 180) / Math.PI + 360) % 360)
    await page.waitForTimeout(200)
    await hold(['KeyW'], 1200)
    const k = await at(),
      gap = Math.hypot(k.e - car.e, k.n - car.n)
    check('parked cars are solid', gap > 0.9 && gap < 2, `stopped ${gap.toFixed(2)} m from its middle`)
    await page.waitForTimeout(300)
    await shot('car-prompt')
    check('offers to get in', await page.locator('#prompt').isVisible())
    await page.keyboard.press('KeyE')
    await page.waitForTimeout(700)
    let v = await at()
    check('gets in', v.car)
    check('car stands still and level', Math.abs(v.v) < 0.3, `${v.v.toFixed(2)} m/s`)
    await shot('car-in')
    const s0 = await at()
    await hold(['KeyW'], 1500)
    await shot('car-drive')
    v = await at()
    check('accelerates', v.v > 4, `${(v.v * 3.6).toFixed(0)} km/h after 1.5 s`)
    await hold(['KeyS'], 1800)
    v = await at()
    check('brakes, then reverses', v.v < 1, `${(v.v * 3.6).toFixed(0)} km/h`)
    await hold(['KeyA', 'KeyW'], 1500)
    v = await at()
    const turn = ((v.yaw - s0.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI
    check('steers left', Math.abs(turn) > 0.05, `${((turn * 180) / Math.PI).toFixed(0)} degrees`)
    await page.keyboard.press('KeyC')
    await page.waitForTimeout(100)
    await page.keyboard.press('KeyC')
    await page.waitForTimeout(500)
    await shot('car-inside')
    await page.keyboard.press('KeyC')
    await hold(['Space'], 2200)
    await page.waitForTimeout(500)
    await page.keyboard.press('KeyE')
    await page.waitForTimeout(500)
    v = await at()
    check('gets out', !v.car)
    check(
      'stands next to the car',
      Math.abs(v.y - v.ground) < 0.5 || (await page.evaluate(() => (window as any).viertel.game.walker.wading > 0)),
      `${(v.y - v.ground).toFixed(2)} m`,
    )
    await shot('car-out')
  },
  async map({ page, check, at, shot }) {
    await page.keyboard.press('KeyM')
    await page.waitForTimeout(900)
    check('opens', await page.locator('#atlas').isVisible())
    await shot('map-open')
    await page.fill('#atlas input[type=search]', 'domplatz')
    await page.waitForTimeout(200)
    check('finds places', (await page.locator('#atlas li button').count()) > 0)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(200)
    await shot('map-found')
    await page.click('#pick button:nth-child(2)')
    const t0 = Date.now()
    await page
      .waitForFunction('(g => g.s.world.heightAt(...g.s.world.map(g.position)) !== null)(window.viertel.game)', null, { timeout: 20000 })
      .catch(() => {})
    const s = (Date.now() - t0) / 1000
    await page.waitForTimeout(700)
    const v = await at()
    check('takes you there', Math.abs(v.y - v.ground) < 0.4, `${v.e.toFixed(0)}, ${v.n.toFixed(0)}, after ${s.toFixed(1)} s`)
    await shot('map-travel')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(300)
    check('menu opens on Escape', await page.locator('#menu').isVisible())
    const errs: string[] = await page.evaluate(() => (window as any).viertel.world.errors)
    check('no block failed to build', !errs.length, errs.join('; '))
  },
}
await Promise.all(
  Object.entries(parts).map(async ([n, f]) => {
    let k: Kit | null = null
    try {
      k = await open(n)
      await f(k)
    } catch (e) {
      failed++
      k?.lines.push(`FAIL ${n}: stopped early  (${String(e).slice(0, 300)})`)
      if (!k) console.log(`FAIL ${n}: did not start  (${String(e).slice(0, 300)})`)
    }
    if (k) console.log(k.lines.join('\n'))
  }),
)
if (errors.length) {
  failed++
  console.log('FAIL errors in the console\n     ' + [...new Set(errors)].slice(0, 6).join('\n     '))
}
await browser.close()
server?.stop()
console.log(failed ? `${failed} checks failed` : 'all good')
process.exit(failed ? 1 : 0)
