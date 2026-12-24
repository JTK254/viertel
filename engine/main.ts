import * as THREE from 'three'
import { openStage } from './stage.ts'
import { QUALITY, type Quality } from './post.ts'
import { Trees } from './trees.ts'
import { Grass } from './grass.ts'
import { Fleet } from './fleet.ts'
import { Avatar, type Who } from './avatar.ts'
import { Game, saved } from './game.ts'
import { blockIdAt } from '../pipeline/geo.ts'

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!
const q = new URLSearchParams(location.search),
  base = document.documentElement.dataset.base ?? '../',
  canvas = $<HTMLCanvasElement>('#view')
const nums = (k: string) => q.get(k)?.split(',').map(Number),
  shot = nums('shot'),
  phone = matchMedia('(pointer: coarse)').matches
const quality = [q.get('q'), saved('quality', ''), phone ? 'low' : 'high'].find(n => n && Object.hasOwn(QUALITY, n)) as Quality, // the first name that exists: an old or mistyped one must not stop the game
  who = saved('who', 'man') as Who,
  say = (t: string) => {
    $('#loading').textContent = t
  }
const fail = (e: unknown) => {
  console.error(e)
  say(`This did not load: ${(e as Error)?.message ?? e}. Reload the page to try again.`)
  $('#go').textContent = 'Could not start'
}
if (shot) $('#menu').hidden = true

try {
  const s = await openStage(canvas, base, q.get('city') ?? 'nw/muenster', quality, say),
    trees = new Trees(s.world),
    fleet = new Fleet(s.world),
    grass = new Grass(s.world, s.layers, s.q.grass, s.q.lawn, s.time)
  const at = nums('at'),
    start = at && s.world.blocks.has(blockIdAt(at[0], at[1])) ? at : undefined
  if (start) s.index.spawn = { at: [start[0], start[1]], bearing: start[2] || 0 } // links from the map page begin where they point
  say('Growing trees')
  await trees.load(s.renderer, s.layers, s.sky.dir, s.time, base, s.q.trees)
  fleet.load(s.layers, s.sky.uniforms, s.q.trees)
  s.scene.add(trees.group, fleet.group, grass.mesh)
  const api: any = ((window as any).viertel = { THREE, ...s, trees, fleet, grass, ready: false }),
    fwd = new THREE.Vector3()
  let full = false
  s.texturesFull.then(() => {
    full = true
  })
  const loaded = (e: number, n: number, near = s.world.near) =>
    [...s.world.blocks.values()].every(b => {
      const d = s.world.distance(b, e, n)
      return d < near ? b.near : d < s.world.far ? b.far || b.near : true
    })
  const render = (dt = 0.1) => {
    const [ce, cn] = s.world.map(s.camera.position)
    s.light.adapt(ce, cn, s.camera.position.y - (s.world.heightAt(ce, cn) ?? s.camera.position.y), dt)
    s.camera.updateMatrixWorld()
    s.camera.getWorldDirection(fwd)
    fwd.y = 0
    fwd.normalize()
    trees.update(s.camera.position)
    fleet.update(s.camera.position, s.camera)
    grass.update(s.camera.position)
    s.sky.update(s.camera.position, fwd)
    s.renderer.info.reset()
    s.composer.render()
  }
  if (shot) await still()
  else await game()

  /** ?shot=E,N,height,bearing,pitch,fov : fixed camera for screenshots. &bare shows what the survey alone gives, without recipes. ?person=E,N,height,bearing,speed,who adds people. */
  async function still() {
    const cam = shot!,
      c = s.camera
    c.position.copy(s.world.pos(cam[0], cam[1], cam[2]))
    c.rotation.order = 'YXZ'
    c.rotation.y = -THREE.MathUtils.degToRad(cam[3])
    c.rotation.x = THREE.MathUtils.degToRad(cam[4] ?? 0)
    if (cam[5]) {
      c.fov = cam[5]
      c.updateProjectionMatrix()
    }
    for (const v of q.getAll('person')) {
      const [e, n, h, b, sp, w] = v.split(','),
        a = await new Avatar().load(base, (w || 'man') as Who)
      a.root.position.copy(s.world.pos(+e, +n, +h))
      a.root.rotation.y = Math.PI - THREE.MathUtils.degToRad(+b)
      // the last two seconds of a run that ends here
      const to = a.root.position.clone(),
        yaw = a.root.rotation.y
      for (let i = 119; i >= 0; i--) {
        a.root.position.set(to.x - (Math.sin(yaw) * +sp * i) / 60, to.y, to.z - (Math.cos(yaw) * +sp * i) / 60)
        a.update(1 / 60, +sp)
      }
      s.scene.add(a.root)
    }
    let n = 0
    s.light.instant = true
    s.renderer.setAnimationLoop(() => {
      s.world.stream(cam[0], cam[1])
      s.light.update(cam[0], cam[1], 0.1)
      render()
      const done = full && fleet.whole && loaded(cam[0], cam[1]) && s.light.settled
      if (done && ++n === 3) s.sky.refresh()
      if (done && n > 20) api.ready = true
    })
  }
  async function game() {
    const g = (api.game = new Game(s, fleet, trees, base, start)),
      go = $<HTMLButtonElement>('#go'),
      grid = $('#load ol')
    await g.load(who)
    // the loading picture: every block of the city lights up as it arrives
    const xs = [...new Set([...s.world.blocks.values()].map(b => b.e))].sort((a, b) => a - b),
      ys = [...new Set([...s.world.blocks.values()].map(b => b.n))].sort((a, b) => b - a),
      cells = new Map(
        [...s.world.blocks.values()].map(b => {
          const li = document.createElement('li')
          li.style.gridArea = `${ys.indexOf(b.n) + 1} / ${xs.indexOf(b.e) + 1}`
          grid.append(li)
          return [b.id, li]
        }),
      )
    ;(grid as HTMLElement).style.gridTemplate = `repeat(${ys.length}, 8px) / repeat(${xs.length}, 8px)`
    const spot = () => (g.started ? s.world.map(g.position) : s.world.map(s.world.pos(...s.index.spawn.at)))
    const paint = () => {
      const [e, m] = spot()
      let n = 0,
        all = 0
      for (const b of s.world.blocks.values()) {
        const c = cells.get(b.id)!
        c.className = b.near ? 'near' : b.far ? 'far' : ''
        if (s.world.distance(b, e, m) < s.world.far) {
          all++
          if (b.near || b.far) n++
        }
      }
      say(n < all ? `Building ${n} of ${all} blocks` : `${all} blocks around you, ${s.world.blocks.size} in Münster so far`)
    }
    paint()
    const levels = document.querySelectorAll<HTMLButtonElement>('#quality button'),
      whoEl = $<HTMLSelectElement>('#who'),
      vol = $<HTMLInputElement>('#volume'),
      store = (k: string, v: string) => {
        try {
          localStorage.setItem(`viertel.${k}`, v)
        } catch {
          /* private mode */
        }
      }
    $('#level').textContent = QUALITY[quality].says
    whoEl.value = who
    vol.value = saved('volume', '.7')
    for (const b of levels) {
      b.ariaPressed = String(b.value === quality)
      b.onclick = () => {
        store('quality', b.value)
        if (b.value === quality) return
        q.delete('q') // the address would win over the menu
        if (g.started) q.set('at', g.here()) // nobody wants to walk all the way again for sharper pictures
        history.replaceState(null, '', location.pathname + (q.size ? `?${q}` : '') + location.hash)
        location.reload()
      }
    }
    whoEl.onchange = () => {
      store('who', whoEl.value)
      void g.setPerson(whoEl.value as Who)
    }
    vol.oninput = () => {
      store('volume', vol.value)
      g.sound.setVolume(+vol.value)
    }
    go.onclick = () => g.play()
    let settled = false,
      last = performance.now(),
      st = 0,
      n = 0
    s.renderer.setAnimationLoop(now => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const [e, m] = spot()
      if ((st -= dt) < 0) {
        st = 0.2
        s.world.stream(e, m)
        if (!$('#menu').hidden) paint()
      }
      s.light.update(e, m, dt)
      if (!settled && g.settle()) {
        settled = true
        go.disabled = false
        go.textContent = 'Play'
        if (q.has('go')) g.play()
      }
      g.frame(dt)
      if (!g.atlas.open) render(dt)
      if (full && fleet.whole && settled && loaded(e, m) && s.light.settled) {
        if (++n === 3) s.sky.refresh()
        if (n > 5) api.ready = true
      }
    })
  }
} catch (e) {
  fail(e)
}
