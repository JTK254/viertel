// Plays the game with a robot: loads, runs, sprints, jumps, bumps into walls, gets into cars, drives, gets out, rides a bicycle, opens the map.
//   node tools/playtest.ts [--url http://…] [--out .shots] [--q low|medium|high|ultra]      starts the game server itself if none is running
//       --slow 6     as on a computer six times slower: nothing here may depend on how fast it goes
//       --only bike  one part of it: foot, car, bike or map
//   The four parts (on foot, by car, by bicycle, map) run at the same time, each in its own browser page. Whatever depends on time goes by the game's own
//   clock, inside the page: on a busy computer a key pressed from out here comes late and stays down for too long.
import fs from 'node:fs'
import { chromium } from 'playwright-core'
import { gameServer } from './serve.ts'
import { help } from './world.ts'
help(import.meta.filename)
const args = process.argv.slice(2),
  opt = (k: string, d: string) => {
    const i = args.indexOf(`--${k}`)
    return i < 0 ? d : args[i + 1]
  }
const server = args.includes('--url') ? null : await gameServer(),
  url = server?.url ?? opt('url', ''),
  out = opt('out', '.shots'),
  q = opt('q', 'medium'),
  slow = +opt('slow', '1'),
  only = opt('only', '')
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
/** Milliseconds until something counts as never going to happen. Allow for four games loading and running at once on a busy computer. */
const PATIENCE = 180_000
let failed = 0
const errors: string[] = []
type Kit = Awaited<ReturnType<typeof open>>
type Frame = { t: number; e: number; n: number; up: number; v: number; yaw: number }
async function open(name: string) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.setDefaultTimeout(PATIENCE)
  if (slow > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow })
  await page.addInitScript(who => localStorage.setItem('viertel.who', who), name === 'map' ? 'man' : 'woman')
  page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 600)))
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  const lines: string[] = [],
    check = (what: string, ok: boolean, info = '') => {
      lines.push(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${what}${info ? `  (${info})` : ''}`)
      if (!ok) failed++
    },
    /** Waits until something is so in the game. Without it the rest of a part makes no sense. */
    until = async (what: string, now: string) => {
      const ok = await page.waitForFunction(now).then(
        () => true,
        () => false,
      )
      check(what, ok)
      if (!ok) throw new Error(`waited ${PATIENCE / 1000} s for ${now}`)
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
        v: (g.car ?? g.bike ?? g.walker).speed,
        car: !!g.car,
        t: g.t as number,
        ground: g.s.world.heightAt(e, n) as number,
        grounded: g.walker.grounded,
        yaw: (g.car ?? g.bike ?? g.walker).yaw,
      }
    })
  /** Waits by the game's own clock, which falls behind on a busy computer. */
  const wait = async (ms: number) => {
    const { t } = await at()
    await page.waitForFunction(t => (window as any).viertel.game.t > t, t + ms / 1000)
  }
  /** Presses keys at exact times, in seconds: `[1, '+KeyW']` down, `[2, '-KeyW']` up. Writes down every frame until `end`. */
  const play = async (keys: [number, string][], end: number) => {
    const log = await page.evaluate(
      ([keys, end]) =>
        new Promise<Frame[]>(done => {
          const g = (window as any).viertel.game,
            t0 = g.t,
            log: Frame[] = [],
            todo = [...keys],
            step = () => {
              const t = g.t - t0,
                p = g.position,
                [e, n] = g.s.world.map(p)
              for (; todo.length && todo[0][0] <= t; todo.shift()) {
                const [, k] = todo[0]
                ;(document.activeElement ?? document.body).dispatchEvent(
                  new KeyboardEvent(k[0] === '+' ? 'keydown' : 'keyup', {
                    code: k.slice(1),
                    key: k.slice(1),
                    bubbles: true,
                    cancelable: true,
                  }),
                )
              }
              log.push({
                t,
                e,
                n,
                up: p.y - g.s.world.heightAt(e, n),
                v: (g.car ?? g.bike ?? g.walker).speed,
                yaw: (g.car ?? g.bike ?? g.walker).yaw,
              })
              if (t < end) requestAnimationFrame(step)
              else done(log)
            }
          step()
        }),
      [keys, end] as const,
    )
    /** Middle speed between two moments, and how fast the ground went by. */
    return {
      log,
      speed: (a: number, b: number) => {
        const l = log.filter(f => f.t >= a && f.t <= b)
        return l.reduce((s, f) => s + f.v, 0) / l.length
      },
      ground: (a: number, b: number) => {
        const l = log.filter(f => f.t >= a && f.t <= b)
        return l.slice(1).reduce((s, f, i) => s + Math.hypot(f.e - l[i].e, f.n - l[i].n), 0) / (l.at(-1)!.t - l[0].t)
      },
    }
  }
  /** Where hips, head, knees and hands are: on foot above the ground, in a car from its seat. */
  const pose = () =>
    page.evaluate(() => {
      const g = (window as any).viertel.game,
        T = (window as any).viertel.THREE,
        root = (g.car?.group ?? g.avatar.root) as any,
        seat = g.car && g.ride().seat
      g.avatar.root.updateWorldMatrix(true, true)
      root.updateWorldMatrix(true, false)
      const back = root.matrixWorld.clone().invert(),
        at = (n: string) =>
          new T.Vector3().setFromMatrixPosition(g.avatar.root.getObjectByName(`Bip01_${n}`).matrixWorld).applyMatrix4(back),
        // the kit measures left, back and up
        kit = ([x, y, z]: number[]) => new T.Vector3(x, z, -y),
        hip = at('L_Thigh').add(at('R_Thigh')).multiplyScalar(0.5),
        head = at('Head'),
        knee = at('L_Calf').add(at('R_Calf')).multiplyScalar(0.5)
      return {
        who: g.avatar.who as string,
        car: g.car?.kind as string | undefined,
        at: g.avatar.root.parent === g.s.scene ? 'street' : g.avatar.root.parent === g.car?.group ? 'car' : 'nowhere',
        hip: hip.y as number,
        head: head.y as number,
        knee: knee.y as number,
        off: seat ? (hip.distanceTo(kit(seat.hip)) as number) : 0,
        roof: seat ? ((seat.roof - head.y) as number) : 0,
        rim: seat ? ['L_Hand', 'R_Hand'].map(n => at(n).distanceTo(kit(seat.wheel.at)) as number) : [],
      }
    })
  /** The owner of a car must never see somebody standing in it, and nobody may keep sitting outside. */
  const sits = async (what: string) => {
      const p = await pose(),
        cm = (m: number) => (m * 100).toFixed(0)
      check(
        what,
        p.at === 'car' &&
          p.off < 0.12 &&
          p.roof > 0.15 &&
          p.head - p.hip < 0.75 &&
          p.hip - p.knee < 0.12 &&
          p.rim.every(r => r > 0.12 && r < 0.34),
        `${p.who} in a ${p.car}: hips ${cm(p.off)} cm from the seat's hip point, neck ${cm(p.roof)} cm below the roof, wrists ${p.rim.map(cm).join(' and ')} cm from the middle of the wheel`,
      )
    },
    stands = async (what: string) => {
      const p = await pose()
      check(
        what,
        p.at === 'street' && p.hip > 0.8 && p.head - p.hip > 0.5 && p.hip - p.knee > 0.35,
        `${p.who}: hips ${p.hip.toFixed(2)} m, head ${p.head.toFixed(2)} m above the ground`,
      )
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
  await page.waitForFunction(() => !document.querySelector<HTMLButtonElement>('#go')!.disabled)
  check('ready to play', true, `${((Date.now() - t0) / 1000).toFixed(1)} s`)
  await wait(1000)
  await shot(`${name}-menu`)
  await page.click('#go')
  await wait(500)
  return { page, lines, check, until, at, wait, play, sits, stands, shot, put }
}
const parts: Record<string, (k: Kit) => Promise<void>> = {
  async foot({ page, check, at, wait, play, stands, shot, put }) {
    const a = await at()
    check('stands on the ground', Math.abs(a.y - a.ground) < 0.3, `${(a.y - a.ground).toFixed(2)} m`)
    await stands('stands upright')
    await shot('foot-start')
    // the longest way without a wall, a hedge or water
    const [bearing, free] = await page.evaluate(() => {
      const g = (window as any).viertel.game,
        T = (window as any).viertel.THREE,
        w = g.s.world,
        p = g.position
      let best = [0, 0]
      for (let b = 0; b < 360; b += 15) {
        const a = Math.PI - (b * Math.PI) / 180,
          d = new T.Vector3(Math.sin(a), 0, Math.cos(a))
        let far = 60
        for (const h of [0.4, 0.8, 1.4])
          for (const o of [-0.4, 0, 0.4])
            far = Math.min(far, g.phys.cast(new T.Vector3(p.x + d.z * o, p.y + h, p.z - d.x * o), d, 60) ?? 60)
        for (let m = 0; m < far; m++) if (w.surfaceAt(...w.map(p.clone().addScaledVector(d, m))) === 10) far = m
        if (far > best[1]) best = [b, far]
      }
      return best
    })
    await put(a.e, a.n, bearing)
    await wait(300)
    // a tap is down and up in the same moment
    const tap = (t: number): [number, string][] => [[t, '+Enter'], [t, '-Enter']], // prettier-ignore
      r = await play([[0, '+KeyW'], [1.4, '+Enter'], [2.8, '-Enter'], ...tap(3.4), ...tap(4.6), [5.2, '-KeyW']], 6), // prettier-ignore
      ms = (v: number) => v.toFixed(1)
    check(
      'runs',
      r.speed(1, 1.4) > 4.5 && r.speed(1, 1.4) < 5.8 && r.ground(1, 1.4) > 4.5,
      `${ms(r.speed(1, 1.4))} m/s, ${free.toFixed(0)} m of free way`,
    )
    check('Enter runs faster', r.speed(2.2, 2.8) > 7.5 && r.speed(2.2, 2.8) < 9 && r.ground(2.2, 2.8) > 7.5, `${ms(r.speed(2.2, 2.8))} m/s, over the ground ${ms(r.ground(2.2, 2.8))}`) // prettier-ignore
    check('holding Enter ends with the key', r.speed(3.2, 3.4) < 5.8, `${ms(r.speed(3.2, 3.4))} m/s`)
    check('a tap stays', r.speed(4.1, 4.6) > 7.5, `${ms(r.speed(4.1, 4.6))} m/s`)
    check('until the next tap', r.speed(5, 5.2) < 5.8, `${ms(r.speed(5, 5.2))} m/s`)
    check('stops', r.speed(5.8, 6) < 0.1)
    await play([[0, '+KeyW'], [0.1, '+Enter']], 1.2) // prettier-ignore
    await shot('foot-run')
    await play([[0, '-KeyW'], [0, '-Enter']], 1) // prettier-ignore
    const j = await play([[0, '+Space'], [0.1, '-Space']], 1.6), // prettier-ignore
      high = Math.max(...j.log.map(f => f.up)) - j.log[0].up
    check('jumps', high > 0.3 && high < 1.2, `${high.toFixed(2)} m high`)
    check('lands again', (await at()).grounded)
    await stands('and stands')
    // 300 sprints at walls from random spots, stepped without drawing: nobody may cross anything solid between two steps
    const run: any = await page.evaluate(() => {
      const g = (window as any).viertel.game,
        T = (window as any).viertel.THREE,
        w = g.s.world,
        W = g.walker,
        home = W.pos.clone(),
        out: any = { through: [], tried: 0 },
        sp = w.index.spawn.at,
        chest = (p: any) => p.clone().setY(p.y + 1)
      let seed = 7
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < 9000 && out.tried < 300; i++) {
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
          W.update(1 / 60, dir, 9, i % 50 === 20)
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
    // what the game asks of the main thread in the middle of 60 frames; how many frames that makes depends on everything else that runs here
    const work = await page.evaluate(
      () =>
        new Promise<{ ms: number; fps: number }>(done => {
          const v = (window as any).viertel,
            { game, composer } = v,
            [frame, render] = [game.frame, composer.render],
            all: number[] = [],
            first = performance.now()
          let t = 0
          game.frame = (dt: number) => {
            t = performance.now()
            frame.call(game, dt)
          }
          composer.render = (...a: unknown[]) => {
            render.apply(composer, a)
            if (all.push(performance.now() - t) < 60) return
            game.frame = frame
            composer.render = render
            done({ ms: all.sort((a, b) => a - b)[30], fps: 60000 / (performance.now() - first) })
          }
        }),
    )
    check(
      'work per frame',
      work.ms < 40 * slow,
      `${work.ms.toFixed(1)} ms on the main thread, ${work.fps.toFixed(0)} fps with all games running`,
    )
  },
  async car({ page, check, until, at, wait, play, sits, stands, shot, put }) {
    // only when everything around is there can one tell which car has a free way ahead
    await until('the streets around are built', '(g => g.s.world.ready(...g.s.world.map(g.position), 150))(viertel.game)')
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
    await wait(200)
    await play([[0, '+KeyW'], [1.2, '-KeyW']], 1.4) // prettier-ignore
    const k = await at(),
      gap = Math.hypot(k.e - car.e, k.n - car.n)
    check('parked cars are solid', gap > 0.9 && gap < 2, `stopped ${gap.toFixed(2)} m from its middle`)
    await until('offers to get in', "!document.querySelector('#prompt').hidden")
    await shot('car-prompt')
    await page.keyboard.press('KeyE')
    await until('gets in', '!!viertel.game.car')
    await wait(500)
    await sits('sits at the wheel')
    const s0 = await at()
    check('car stands still and level', Math.abs(s0.v) < 0.3, `${s0.v.toFixed(2)} m/s`)
    await shot('car-in')
    await until('the engine starts', "viertel.game.car.motor.phase === 'run'")
    // a tap on Enter at the wheel must be forgotten when getting out
    const kmh = (v: number) => `${(v * 3.6).toFixed(0)} km/h`,
      go = await play([[0, '+KeyW'], [0.5, '+Enter'], [0.5, '-Enter'], [1.5, '-KeyW']], 1.5), // prettier-ignore
      v1 = go.log.at(-1)!.v
    await shot('car-drive')
    check('accelerates', v1 > 4, `${kmh(v1)} after 1.5 s`)
    const slow = await play([[0, '+KeyS'], [2, '-KeyS']], 2) // prettier-ignore
    check('brakes, then reverses', slow.log.at(-1)!.v < 1, kmh(slow.log.at(-1)!.v))
    const bend = await play([[0, '+KeyA'], [0, '+KeyW']], 1.5), // prettier-ignore
      turn = ((bend.log.at(-1)!.yaw - bend.log[0].yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI
    check('steers left', Math.abs(turn) > 0.05, `${((turn * 180) / Math.PI).toFixed(0)} degrees`)
    await sits('still sits, the wheel turned')
    await play([[0, '-KeyA'], [0, '-KeyW'], [0, '+Space']], 2) // prettier-ignore
    await page.keyboard.press('KeyC')
    await wait(100)
    await page.keyboard.press('KeyC')
    await wait(500)
    await shot('car-inside')
    await page.keyboard.press('KeyC')
    await until('the handbrake holds', 'Math.abs(viertel.game.car.speed) < 1')
    await play([[0, '-Space']], 0.2) // prettier-ignore
    await page.keyboard.press('KeyE')
    await until('gets out', '!viertel.game.car')
    await wait(400)
    await stands('stands again')
    const v = await at()
    check('next to the car', Math.abs(v.y - v.ground) < 0.5 || (await page.evaluate(() => (window as any).viertel.game.walker.wading > 0)), `${(v.y - v.ground).toFixed(2)} m above the ground`) // prettier-ignore
    await shot('car-out')
    const off = await play([[0, '+KeyW'], [0.8, '-KeyW']], 1.2) // prettier-ignore
    check(
      'runs on, and nobody sprints because of a tap at the wheel',
      Math.max(...off.log.map(f => f.v)) < 5.8 && (await page.evaluate(() => !(window as any).viertel.game.input.hurry.fast)),
    )
    // the kind with the highest seat, and somebody else at its wheel
    await put(s0.e, s0.n, 0)
    await page.evaluate(() => {
      const g = (window as any).viertel.game,
        van = g.fleet.cars.find((c: any) => c.kind === 'van'),
        [e, n] = g.s.world.map(g.position)
      for (const c of g.fleet.around(g.position.x, g.position.z, 8)) g.fleet.take(c)
      g.fleet.leave({
        ...van,
        key: 'play-test',
        ...g.s.world.pos(e + 1.9, n, g.s.world.heightAt(e, n) + 0.02),
        yaw: Math.PI,
        pitch: 0,
        roll: 0,
      })
    })
    await until('a van stands there', "!document.querySelector('#prompt').hidden")
    const hurry = await play([[0, '+KeyF'], [0, '+KeyW'], [0, '-KeyF'], [1, '-KeyW'], [1, '+Space'], [2, '-Space']], 2), // prettier-ignore
      first = hurry.log.find(f => f.v > 0.5)?.t ?? 9
    await until('F gets in too', "viertel.game.car?.kind === 'van'")
    check(
      'in a hurry: nothing moves before the engine runs, and that is soon',
      first > 0.35 && first < 1.1,
      `off after ${first.toFixed(2)} s`,
    )
    await sits('sits in a van')
    await shot('car-van')
    await page.keyboard.press('KeyP')
    await until('P opens the menu', "!document.querySelector('#menu').hidden")
    await page.selectOption('#who', 'man')
    await until('the other person comes', "viertel.game.avatar.who === 'man'")
    await page.click('#go')
    await wait(400)
    await sits('and sits there as well')
    await page.keyboard.press('KeyE')
    await until('gets out of the van', '!viertel.game.car')
    await wait(400)
    await stands('and stands there')
    // beside 40 walls, the driver's door 25 cm away from them: houses are hollow, and nobody may end up inside
    const doors = await page.evaluate(() => {
      const g = (window as any).viertel.game,
        T = (window as any).viertel.THREE,
        w = g.s.world,
        sp = w.index.spawn.at,
        van = g.fleet.cars.find((c: any) => c.kind === 'van'),
        inside: string[] = []
      let seed = 11,
        tried = 0
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < 4000 && tried < 40; i++) {
        const e = sp[0] + (rnd() - 0.5) * 280,
          n = sp[1] + (rnd() - 0.5) * 280,
          h = w.heightAt(e, n)
        if (h === null || w.surfaceAt(e, n) === 10) continue
        const a = rnd() * 6.283,
          p = w.pos(e, n, h + 1),
          out = new T.Vector3(),
          d = g.phys.cast(p, new T.Vector3(Math.sin(a), 0, Math.cos(a)), 12, out)
        // a wall that goes on for a while to either side
        if (d === null || d < 3 || Math.abs(out.y) > 0.1 || g.phys.down(p.x, h + 40, p.z, 45)?.y > h + 0.3) continue
        const wall = p.clone().add(new T.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(d)),
          along = new T.Vector3(out.z, 0, -out.x),
          at = (o: number, up: number) =>
            wall
              .clone()
              .addScaledVector(out, 2)
              .addScaledVector(along, o)
              .setY(h + up)
        if (
          [-2.5, -1.2, 0, 1.2, 2.5].some(o =>
            [0.6, 1.8].some(up => Math.abs((g.phys.cast(at(o, up), out.clone().negate(), 3) ?? 9) - 2) > 0.12),
          )
        )
          continue
        const c = wall.clone().addScaledVector(out, 1.25),
          [ce, cn] = w.map(c)
        if (g.fleet.around(c.x, c.z, 7).length) continue
        tried++
        g.getIn({
          ...van,
          key: 'play-door',
          x: c.x,
          y: w.heightAt(ce, cn) + 0.02,
          z: c.z,
          yaw: Math.atan2(out.z, -out.x),
          pitch: 0,
          roll: 0,
        })
        g.getOut()
        if (g.car) g.getOut(true)
        else if (g.walker.pos.clone().sub(wall).dot(out) < 0.2) inside.push(`${ce.toFixed(0)},${cn.toFixed(0)}`)
      }
      return { tried, inside }
    })
    check(
      'nobody gets out through a wall',
      doors.tried > 20 && !doors.inside.length,
      `${doors.tried} walls${doors.inside.length ? ', inside at ' + doors.inside.slice(0, 4).join(' and ') : ''}`,
    )
  },
  async bike({ page, check, until, at, wait, play, stands, shot, put }) {
    await until('the streets around are built', '(g => g.s.world.ready(...g.s.world.map(g.position), 150))(viertel.game)')
    const kmh = (v: number) => `${(v * 3.6).toFixed(0)} km/h`,
      home = await at(),
      // any of the parked ones will do, as long as somebody can stand beside it
      own = await page.evaluate(() => {
        const g = (window as any).viertel.game,
          p = g.position,
          w = g.s.world
        for (const b of g.fleet
          .bikesAround(p.x, p.z, 250)
          .sort((a: any, b: any) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)))
          for (const s of [1, -1]) {
            const x = b.x + Math.cos(b.yaw) * s * 0.8,
              z = b.z - Math.sin(b.yaw) * s * 0.8,
              at = g.phys.down(x, b.y + 20, z, 25)
            if (!at || Math.abs(at.y - b.y) > 0.2 || g.fleet.around(x, z, 5).length) continue
            const [e, n] = w.map({ x, z })
            return { e, n, key: b.key }
          }
      })
    await put(own!.e, own!.n, 0)
    await until(
      'offers a parked bicycle',
      "document.querySelector('#prompt').textContent === 'EGet on' && !document.querySelector('#prompt').hidden",
    )
    await shot('bike-prompt')
    await page.keyboard.press('KeyE')
    await until('gets on', '!!viertel.game.bike')
    await wait(500)
    const rider = () =>
      page.evaluate(() => {
        const g = (window as any).viertel.game,
          T = (window as any).viertel.THREE,
          b = g.bike,
          at = (n: string) => {
            g.avatar.root.updateWorldMatrix(true, true)
            return b.group.worldToLocal(new T.Vector3().setFromMatrixPosition(g.avatar.root.getObjectByName(`Bip01_${n}`).matrixWorld))
          },
          kit = ([x, y, z]: number[]) => new T.Vector3(x, z, -y),
          pedal = (s: number) =>
            kit(b.fit.crank).add(new T.Vector3(s * b.fit.tread, s * Math.cos(b.crank) * b.fit.arm, s * Math.sin(b.crank) * b.fit.arm))
        return {
          on: g.avatar.root.parent === b.group,
          hip: at('L_Thigh').add(at('R_Thigh')).multiplyScalar(0.5).distanceTo(kit(b.fit.saddle)) as number,
          feet: [at('L_Toe0').distanceTo(pedal(1)), at('R_Toe0').distanceTo(pedal(-1))] as number[],
          hands: [at('L_Hand').distanceTo(kit(b.fit.grips[0][0])), at('R_Hand').distanceTo(kit(b.fit.grips[1][0]))] as number[],
        }
      })
    const s = await rider()
    check('sits on it', s.on && s.hip < 0.14 && s.hands.every(d => d < 0.16), `hips ${(s.hip * 100).toFixed(0)} cm above the saddle, wrists ${s.hands.map(d => (d * 100).toFixed(0)).join(' and ')} cm from the grips`) // prettier-ignore
    await shot('bike-on')
    await page.keyboard.press('KeyE')
    await until('gets off', '!viertel.game.bike')
    await wait(400)
    await stands('stands beside it')
    check(
      'it stays where it was left, once',
      await page.evaluate(key => {
        const g = (window as any).viertel.game
        return g.fleet.bikesAround(g.position.x, g.position.z, 6).filter((b: any) => b.key === key).length === 1
      }, own!.key),
    )
    // now with room to ride: the longest straight way from the start
    const way = await page.evaluate(
      ([e, n]) => {
        const g = (window as any).viertel.game,
          T = (window as any).viertel.THREE,
          w = g.s.world,
          p = w.pos(e, n, w.heightAt(e, n))
        let best = [0, 0]
        for (let b = 0; b < 360; b += 5) {
          const a = Math.PI - (b * Math.PI) / 180,
            d = new T.Vector3(Math.sin(a), 0, Math.cos(a))
          let far = 170
          for (const h of [0.4, 0.8, 1.6])
            for (const o of [-0.5, 0, 0.5])
              far = Math.min(far, g.phys.cast(new T.Vector3(p.x + d.z * o, p.y + h, p.z - d.x * o), d, 170) ?? 170)
          for (let m = 0; m < far; m += 2) {
            const q = p.clone().addScaledVector(d, m)
            if ([7, 10, 11, 12].includes(w.surfaceAt(...w.map(q))) || g.fleet.around(q.x, q.z, 3).length) far = m
          }
          if (far > best[1]) best = [b, far]
        }
        const yaw = Math.PI - (best[0] * Math.PI) / 180
        g.fleet.leaveBike({
          key: 'play-test',
          kind: 'holland',
          basket: false,
          paint: '#23324a',
          x: p.x,
          y: p.y,
          z: p.z,
          yaw,
          pitch: 0,
          roll: 0,
        })
        return best
      },
      [home.e, home.n],
    )
    await put(home.e, home.n, way[0])
    await wait(300)
    await page.keyboard.press('KeyF')
    await until('F gets on too', "viertel.game.bike?.bike.key === 'play-test'")
    const go = await play([[0, '+KeyW'], [4.5, '+Enter'], [4.5, '-Enter']], 11), // prettier-ignore
      top = Math.max(...go.log.map(f => f.v))
    check('rides', go.speed(4, 4.5) > 6.5 && go.speed(4, 4.5) < 8.1 && go.ground(4, 4.5) > 6, `${kmh(go.speed(4, 4.5))} at ease`)
    check('a tap on Enter gives everything', top > 11.5 && top < 12.51 && go.ground(9, 11) > 10, `${kmh(top)}, ${way[1]} m of free way`)
    const r = await rider()
    check(
      'feet on the pedals at full speed',
      r.on && r.feet.every(d => d < 0.03),
      `${r.feet.map(d => (d * 100).toFixed(1)).join(' and ')} cm off`,
    )
    await shot('bike-fast')
    const stop = await play([[0, '-KeyW'], [0, '+Space'], [3, '-Space']], 3.2) // prettier-ignore
    check('Space stops it', Math.abs(stop.log.at(-1)!.v) < 0.1)
    const back = await play([[0, '+KeyS'], [1.5, '-KeyS']], 2.5) // prettier-ignore
    check('goes backwards on foot', Math.min(...back.log.map(f => f.v)) < -0.8 && Math.abs(back.log.at(-1)!.v) < 0.1)
    const bend = await play([[0, '+KeyW'], [1.2, '+KeyA']], 3), // prettier-ignore
      turn = ((bend.log.at(-1)!.yaw - bend.log[0].yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI,
      lean = await page.evaluate(() => (window as any).viertel.game.bike.lean as number)
    check('steers left and leans that way', turn > 0.3 && lean > 0.1, `${((turn * 180) / Math.PI).toFixed(0)} degrees, leans ${((lean * 180) / Math.PI).toFixed(0)}`) // prettier-ignore
    await shot('bike-bend')
    await play([[0, '-KeyA'], [0, '-KeyW'], [0, '+Space'], [1.5, '-Space'], [1.5, '+KeyH'], [1.6, '-KeyH']], 1.8) // prettier-ignore
    await page.keyboard.press('KeyC')
    await wait(100)
    await page.keyboard.press('KeyC')
    await wait(900)
    await shot('bike-saddle')
    await page.keyboard.press('KeyC')
    // 200 rides at walls from random spots, stepped without drawing: at full speed nobody may cross anything solid, sink in or take off
    const runs: any = await page.evaluate(() => {
      const g = (window as any).viertel.game,
        T = (window as any).viertel.THREE,
        w = g.s.world,
        B = g.bike,
        home = B.pos.clone(),
        yaw = B.yaw,
        out: any = { through: [], lost: [], tried: 0, fast: 0 },
        sp = w.index.spawn.at,
        chest = (p: any) => p.clone().setY(p.y + 1),
        set = (p: any, a: number) => {
          B.pos.copy(p)
          B.upright()
          B.pos.y = B.front.y = B.rear.y = p.y
          B.yaw = a
        }
      let seed = 5
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < 9000 && out.tried < 200; i++) {
        const e = sp[0] + (rnd() - 0.5) * 600,
          n = sp[1] + (rnd() - 0.5) * 600,
          h = w.heightAt(e, n)
        if (h === null || w.surfaceAt(e, n) === 10) continue
        const p = w.pos(e, n, h + 0.03),
          d = g.phys.down(p.x, h + 40, p.z, 45)
        if (!d || d.y > h + 0.4) continue
        const a = rnd() * 6.283,
          dir = new T.Vector3(Math.sin(a), 0, Math.cos(a)),
          hit = g.phys.cast(chest(p), dir, 25)
        if (hit === null || hit < 3) continue
        out.tried++
        set(p, a)
        B.speed = 12
        let last = chest(B.pos)
        for (let i = 0; i < 150; i++) {
          B.update(1 / 60, { go: 1, top: 12.5, steer: i > 60 ? Math.sin(i * 0.05) : 0, brake: false })
          const now = chest(B.pos),
            m = now.clone().sub(last),
            l = m.length(),
            [E, N] = w.map(B.pos),
            floor = w.heightAt(E, N),
            spot = `${E.toFixed(1)},${N.toFixed(1)}`
          out.fast = Math.max(out.fast, B.speed)
          if (l > 0.001 && g.phys.cast(last, m.divideScalar(l), l) !== null) {
            out.through.push(spot)
            break
          }
          if (floor !== null && (B.pos.y < floor - 1.3 || !Number.isFinite(B.pos.y + B.pos.x + B.speed))) {
            out.lost.push(spot)
            break
          }
          last = now
        }
      }
      B.onHit = () => {}
      set(home, yaw)
      return out
    })
    check('nobody rides through walls', runs.tried > 150 && !runs.through.length, `${runs.tried} rides, up to ${kmh(runs.fast)}${runs.through.length ? ', through at ' + runs.through.slice(0, 4).join(' and ') : ''}`) // prettier-ignore
    check('or falls through the ground', !runs.lost.length, runs.lost.slice(0, 4).join(' and '))
    await wait(300)
    await page.keyboard.press('KeyE')
    await until('gets off again', '!viertel.game.bike')
    await wait(400)
    await stands('and stands')
    await shot('bike-off')
  },
  async map({ page, check, until, at, wait, shot }) {
    await page.keyboard.press('KeyM')
    await until('opens', '!document.querySelector("#atlas").hidden')
    await wait(300)
    check('shows block detail by default', (await page.isChecked('#grid')) && (await page.isVisible('#detail-key')))
    await shot('map-open')
    await page.uncheck('#grid')
    check('hides the key with the blocks', await page.isHidden('#detail-key'))
    await page.check('#grid')
    await page.fill('#atlas input[type=search]', 'domplatz')
    await until('finds places', "!!document.querySelector('#atlas li button')")
    await page.keyboard.press('Enter')
    await until(
      'Enter picks the first one',
      "document.querySelector('#pick:not([hidden]) .destination')?.textContent === 'Set destination'",
    )
    await until('previews the route', "document.querySelector('#pick p').textContent.includes('On foot')")
    check('shows the selected block’s level', await page.isVisible('#pick .detail-level'))
    await shot('map-found')
    const start = await at()
    await page.click('#pick .destination')
    await until(
      'returns to play with navigation',
      '(g => g.playing && !g.atlas.open && g.atlas.mark && !document.querySelector("#remaining").hidden)(viertel.game)',
    )
    await wait(500)
    const v = await at()
    check('setting the destination leaves the player in place', Math.hypot(v.e - start.e, v.n - start.n) < 1)
    check(
      'blue route is visible on the minimap',
      await page.evaluate(() => {
        const c = document.querySelector<HTMLCanvasElement>('#mini canvas')!
        const pixels = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
        let blue = 0
        for (let i = 0; i < pixels.length; i += 4) if (pixels[i] === 35 && pixels[i + 1] === 121 && pixels[i + 2] === 237) blue++
        return blue > 100
      }),
    )
    check('Enter in the search is no sprint', await page.evaluate(() => !(window as any).viertel.game.input.hurry.fast))
    await shot('map-route')
    await page.keyboard.press('KeyM')
    await until('reopens with the active route', "document.querySelector('#pick .destination').textContent==='Clear route'")
    await page.click('#pick .destination')
    check('route cleared', await page.evaluate(() => !(window as any).viertel.game.atlas.mark))
    await page.keyboard.press('KeyM')
    await until('back to the game', 'viertel.game.playing')
    await page.keyboard.press('Escape')
    await until('menu opens on Escape', "!document.querySelector('#menu').hidden")
    const errs: string[] = await page.evaluate(() => (window as any).viertel.world.errors)
    check('no block failed to build', !errs.length, errs.join('; '))
    // the page loads anew for another picture level; the mark is gone with the old one
    await page.evaluate(() => ((window as any).before = true))
    await page.click('#quality button[aria-pressed=false]')
    await until('another picture level', "!window.before && document.querySelector('#go')?.disabled === false")
    const w = await at()
    check('starts in the same place', Math.hypot(w.e - v.e, w.n - v.n, w.y - v.y) < 1, `${w.e.toFixed(0)}, ${w.n.toFixed(0)}`)
  },
}
await Promise.all(
  Object.entries(parts)
    .filter(([n]) => !only || n === only)
    .map(async ([n, f]) => {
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
