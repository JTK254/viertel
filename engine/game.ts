// The game itself: one person, any car, any bicycle, one city.
import * as THREE from 'three'
import { modelLabel } from '../site/attribution.ts'
import { Atlas, type Mark } from './atlas.ts'
import { Avatar, type Who } from './avatar.ts'
import { Bike } from './cycle.ts'
import { Car } from './drive.ts'
import { sizeOf, type Fleet, type Parked, type ParkedBike } from './fleet.ts'
import { Input } from './input.ts'
import { PACE, RIDE } from './pace.ts'
import { Physics } from './physics.ts'
import { Sound } from './sound.ts'
import { menuView, View, type Target } from './view.ts'
import { Walker } from './walker.ts'
import { leverOf } from '../kit/carparts.ts'
import { cockpitOf } from '../kit/cars.ts'
import { SURFACE_CODE } from '../kit/ground.ts'
import type { Stage } from './stage.ts'
import { sharpness } from './post.ts'
import type { Trees } from './trees.ts'

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!
const save = (k: string, v: string) => {
  try {
    localStorage.setItem(`viertel.${k}`, v)
  } catch {
    /* private mode */
  }
}
export const saved = (k: string, d: string) => {
  try {
    return localStorage.getItem(`viertel.${k}`) ?? d
  } catch {
    return d
  }
}
const SOFT = new Set<number>([SURFACE_CODE.grass, SURFACE_CODE.forest, SURFACE_CODE.scrub, SURFACE_CODE.soil, SURFACE_CODE.dirt]),
  LOOSE = new Set<number>([SURFACE_CODE.gravel, SURFACE_CODE.compacted, SURFACE_CODE.sand])

export class Game {
  s: Stage
  fleet: Fleet
  trees: Trees
  input: Input
  phys: Physics
  view: View
  sound = new Sound()
  atlas: Atlas
  walker!: Walker
  car: Car | null = null
  bike: Bike | null = null
  avatar!: Avatar
  private wish: Who = 'man'
  playing = false
  private menu = true
  private t = 0
  private hudT = 0
  private streetT = 0
  /** What is in reach for somebody on foot. */ private near: Parked | ParkedBike | null = null
  /** Eyes on a bicycle go up a kerb more softly than its wheels. */ private lift = 0
  private lastBlock = ''
  private noteT = 0
  private toast = 0
  private ft = 16
  private dprT = 0
  private leafy = 0
  started = false
  private base: string
  /** East, north, bearing and height of a place somebody chose: then the menu shows it, and not the flight to the Schloss. */
  private chosen?: number[]
  private reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  constructor(s: Stage, fleet: Fleet, trees: Trees, base: string, chosen?: number[]) {
    this.s = s
    this.chosen = chosen
    this.fleet = fleet
    this.trees = trees
    this.base = base
    this.input = new Input(s.renderer.domElement)
    this.phys = new Physics(s.world)
    this.view = new View(s.camera, this.phys)
    this.atlas = new Atlas(s.world)
  }
  async load(who: Who) {
    await Promise.all([this.setPerson(who), this.atlas.load(`${this.base}data/${this.s.index.id}`)])
    this.walker.onStep = (f, k) =>
      this.sound.step(f === SURFACE_CODE.water ? 'wet' : SOFT.has(f) ? 'soft' : LOOSE.has(f) ? 'gravel' : 'hard', k)
    this.atlas.onClose = () => {
      this.pauseFor('map', false)
    }
    this.input.enablePads($('#pads'))
    this.input.onEnter = () => {
      if (this.menu && !$<HTMLButtonElement>('#go').disabled) this.play()
    }
    if (matchMedia('(pointer: coarse)').matches) this.input.enableTouch($('#stick'), $('#stick i'))
    document.addEventListener('pointerlockchange', () => {
      if (!document.pointerLockElement && this.playing && !this.atlas.open && !this.input.touch) this.openMenu()
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.playing) this.openMenu()
    })
    const sp = this.s.index.spawn
    this.walker.place(this.s.world.pos(sp.at[0], sp.at[1], 70), Math.PI - THREE.MathUtils.degToRad(sp.bearing))
    this.view.reset(this.walker.yaw)
    if (this.chosen) return
    $('#menu').classList.add('intro')
    this.frameMenu()
    addEventListener('resize', this.frameMenu)
  }
  /** Centre the Schloss in the space beside the card, or above it on a phone. */
  private frameMenu = () => {
    const card = $('#menu .card'),
      right = card.offsetLeft + card.offsetWidth,
      above = matchMedia('(max-width: 720px) and (orientation: portrait)').matches,
      c = this.s.camera
    c.zoom = THREE.MathUtils.clamp((above ? innerWidth : innerWidth - right) / (1.06 * innerHeight), 0.4, 1)
    c.setViewOffset(
      innerWidth,
      innerHeight,
      above ? 0 : -right / 2,
      above ? (innerHeight - card.offsetTop) / 2 : 0,
      innerWidth,
      innerHeight,
    )
  }
  async setPerson(who: Who) {
    this.wish = who
    const a = await new Avatar().load(this.base, who)
    // the last choice counts, not the one that takes longest to load
    if (this.wish !== who) return
    this.s.scene.add(a.root)
    if (this.walker) {
      a.root.position.copy(this.avatar.root.position)
      a.root.rotation.copy(this.avatar.root.rotation)
      this.avatar.root.removeFromParent()
      // each person brings pictures of their joints; everything else is shared
      this.avatar.root.traverse(o => (o as THREE.SkinnedMesh).skeleton?.dispose())
      this.walker.avatar = a
      if (this.car) this.seat(a)
      if (this.bike) this.saddle(a)
    } else this.walker = new Walker(a, this.phys, this.s.world, this.fleet)
    this.avatar = a
  }
  get position() {
    return (this.car ?? this.bike ?? this.walker).pos
  }
  /** This place and the way the player looks, as the address of the page takes them: `?at=E,N,bearing,height`. */
  here() {
    this.leave() // the page starts on foot, beside the car
    const p = this.walker.pos,
      [e, n] = this.s.world.map(p),
      b = 180 - THREE.MathUtils.radToDeg(this.view.yaw)
    return [e.toFixed(1), n.toFixed(1), Math.round(((b % 360) + 360) % 360), p.y.toFixed(1)].join()
  }
  /** Puts the player on solid ground once the block below has loaded. */
  settle() {
    const p = this.walker.pos,
      [e, n] = this.s.world.map(p),
      h = this.s.world.heightAt(e, n)
    if (h === null) return false
    // on a bridge or on steps one comes back to where one stood, and not to the ground below
    const was = this.chosen?.[3],
      d = was ? this.phys.down(p.x, was + 0.6, p.z, 1.6) : this.phys.down(p.x, h + 30, p.z, 40)
    p.y = (d && (was || d.y < h + 1.2) ? d.y : h) + 0.02
    this.walker.place(p, this.walker.yaw)
    if (this.chosen) this.view.reset(this.walker.yaw)
    // a link to the middle of a block may point into a house
    if (this.chosen && !was) this.pending = { m: { e, n, t: '' }, tries: 0 }
    return true
  }
  play() {
    this.sound.start()
    this.sound.setVolume(+saved('volume', '.7'))
    this.playing = true
    this.menu = false
    $('#menu').hidden = true
    $('#hud').hidden = false
    $('#pads').hidden = !this.input.touch
    this.input.enabled = true
    this.input.clear()
    this.input.lockMouse()
    if (!this.started) {
      removeEventListener('resize', this.frameMenu)
      $('#menu').classList.remove('intro')
      this.s.camera.zoom = 1
      this.s.camera.clearViewOffset()
      this.started = true
      this.view.reset(this.walker.yaw)
      if (!saved('ran', '')) {
        save('ran', '1')
        this.note(this.input.touch ? 'The further the left thumb, the faster you run' : 'Enter runs faster, E takes a car or a bicycle')
      }
    }
    $('#view').focus()
  }
  openMenu() {
    this.playing = false
    this.menu = true
    this.input.enabled = false
    $('#menu').hidden = false
    $('#hud').hidden = true
    $('#pads').hidden = true
    $('#go').textContent = 'Continue'
    this.sound.hush(true)
    this.input.clear()
    this.input.releaseMouse()
  }
  private pauseFor(_: 'map', on: boolean) {
    this.playing = !on
    this.sound.hush(on)
    this.input.enabled = !on
    this.input.clear()
    if (on) this.input.releaseMouse()
    else {
      this.input.lockMouse()
      // away from a button of the map that nobody can see any more
      $('#view').focus()
    }
  }
  note(t: string) {
    const el = $('#note')
    el.textContent = t
    el.classList.add('on')
    this.noteT = 2.6
  }
  private toggleMap() {
    const on = !this.atlas.open
    if (on) this.where()
    this.atlas.show(on)
    this.pauseFor('map', on)
  }
  pending: { m: Mark; tries: number } | null = null
  private land() {
    const q = this.pending!,
      w = this.s.world
    if (w.heightAt(q.m.e, q.m.n) === null) {
      if (!w.blockAt(q.m.e, q.m.n)) this.pending = null
      return
    }
    for (let r = 0; r < 60; r += 2)
      for (let a = 0; a < 6.28; a += r ? 0.5 : 7) {
        const e = q.m.e + Math.cos(a) * r,
          n = q.m.n + Math.sin(a) * r,
          h = w.heightAt(e, n)
        if (h === null || w.surfaceAt(e, n) === SURFACE_CODE.water) continue
        const p = w.pos(e, n, h),
          d = this.phys.down(p.x, h + 40, p.z, 45)
        if (d && d.y < h + 0.5 && !this.fleet.around(p.x, p.z, 2.6).length) {
          this.walker.place(p.setY(d.y + 0.02), this.walker.yaw)
          this.pending = null
          this.view.reset(this.walker.yaw)
          return
        }
      }
    this.walker.place(w.pos(q.m.e, q.m.n, (w.heightAt(q.m.e, q.m.n) ?? 60) + 30), this.walker.yaw)
    this.pending = null
  }
  // ---- cars
  /** What the person at the wheel notices of the car. */
  private ride() {
    const c = this.car!
    return { seat: cockpitOf(c.kind), turn: c.turn, v: c.speed, gear: c.gear, yaw: c.w.y, lever: leverOf(c.kind) }
  }
  private seat(a: Avatar) {
    a.root.position.set(0, 0, 0)
    a.root.rotation.set(0, 0, 0)
    this.car!.group.add(a.root)
    a.update(0, 0, false, this.ride())
  }
  private getIn(p: Parked) {
    this.fleet.take(p)
    this.input.hurry.clear()
    const c = (this.car = new Car(p, this.s.world, this.phys, this.fleet))
    this.s.scene.add(c.group)
    this.seat(this.avatar)
    c.onHit = (k, at, car) => {
      this.sound.hit(k, at, this.s.camera, car)
      this.view.bump(k)
    }
    this.sound.getIn(c)
    // The engine runs after 1.35 s. For somebody with the foot down it is 0.45 s, just after the slam of the door: the motor hurries for the gas,
    // and after a moment for going backwards.
    const { y } = this.input
    c.motor.start(y > 0 ? 0.45 : y < 0 ? 0.11 : 0.7)
    $('#speed').hidden = false
    this.view.reset(c.yaw)
    this.view.pitch = -0.13
    if (!saved('drove', '')) {
      save('drove', '1')
      this.note(this.input.touch ? 'Thumb up is gas, thumb down brakes' : 'Space is the handbrake, C changes the view, E gets out')
    }
  }
  private getOut(force = false) {
    const c = this.car!
    if (!force && Math.abs(c.speed) > 5) {
      this.note('Too fast to get out')
      return
    }
    let spot = c.exit()
    if (!spot) {
      if (!force) {
        this.note('No room to get out here')
        return
      }
      spot = c.origin().setY(c.pos.y + sizeOf(c.kind).H)
    }
    c.v.set(0, 0, 0)
    this.fleet.leave(c.parked())
    // first the person, or their body would be thrown away with the car and sent to the graphics card again
    this.s.scene.add(this.avatar.root)
    c.dispose()
    this.car = null
    this.walker.place(spot, c.yaw)
    this.avatar.update(0, 0)
    this.view.reset(c.yaw)
    this.sound.getOut()
    $('#speed').hidden = true
  }
  // ---- bicycles
  private saddle(a: Avatar) {
    const b = this.bike!
    a.root.position.set(0, 0, 0)
    a.root.rotation.set(0, 0, 0)
    a.cyclist.mount(b.fit)
    b.saddle = a.cyclist.drop
    b.group.add(a.root)
    a.update(0, 0, false, b.ride())
  }
  private getOn(p: ParkedBike) {
    this.fleet.takeBike(p)
    const b = (this.bike = new Bike(p, this.s.world, this.phys, this.fleet))
    this.s.scene.add(b.group)
    this.saddle(this.avatar)
    b.onHit = k => {
      this.sound.rattle(k, true)
      this.view.bump(k * 0.8)
    }
    this.sound.getOn(b)
    this.lift = 0
    $('#speed').hidden = false
    this.view.reset(b.yaw)
    if (!saved('rode', '')) {
      save('rode', '1')
      this.note(
        this.input.touch ? 'The further the left thumb, the faster you ride' : 'Enter pedals harder, Space brakes, H rings, E gets off',
      )
    }
  }
  private getOff(force = false) {
    const b = this.bike!
    if (!force && Math.abs(b.speed) > 4) {
      this.note('Too fast to get off')
      return
    }
    const spot = b.exit()
    if (!spot && !force) {
      this.note('No room to get off here')
      return
    }
    this.fleet.leaveBike(b.parked())
    this.s.scene.add(this.avatar.root)
    b.dispose()
    this.bike = null
    this.walker.place(spot ?? b.pos, b.yaw)
    this.avatar.update(0, 0)
    this.view.reset(b.yaw)
    this.sound.getOff()
    $('#speed').hidden = true
  }
  /** On foot from here on, whatever it takes. */
  private leave() {
    if (this.car) this.getOut(true)
    if (this.bike) this.getOff(true)
  }
  private where() {
    const p = this.position,
      [e, n] = this.s.world.map(p)
    this.atlas.bearing = ((Math.round(180 - THREE.MathUtils.radToDeg(this.view.yaw)) % 360) + 360) % 360
    Object.assign(this.atlas.me, { e, n, yaw: (this.car ?? this.bike ?? this.walker).yaw, car: !!this.car, bike: !!this.bike })
    return [e, n] as const
  }
  frame(dt: number) {
    this.t += dt
    this.s.time.value = this.t
    const i = this.input,
      w = this.s.world
    i.pollPad(dt)
    if (this.menu && !this.started && !this.chosen) {
      const [e, n] = this.s.index.spawn.at
      menuView(this.s.camera, this.s.world.pos(e, n, 70), this.reducedMotion.matches ? Infinity : this.t)
      this.avatar.update(dt, 0)
      return
    }
    if (i.hit('map') && (this.playing || this.atlas.open)) this.toggleMap()
    if (i.hit('pause')) {
      if (this.atlas.open) this.toggleMap()
      else if (this.playing) this.openMenu()
      else if (this.menu) this.play()
    }
    if (this.pending) this.land()
    const run = this.playing ? dt : 0
    if (run && !this.pending) {
      if (this.car) {
        const c = this.car
        // Enter means nothing at the wheel, and must not mean anything after getting out
        i.hurry.clear()
        c.update(run, { gas: i.y, steer: -i.x, hand: i.holds('jump') })
        this.avatar.update(run, 0, false, this.ride())
        if (i.hit('reset')) c.upright()
        if (i.hit('use')) this.getOut()
      } else if (this.bike) {
        const b = this.bike
        i.hurry.update(run, i.y > 0)
        b.update(run, { go: i.y, top: i.pace(RIDE), steer: -i.x, brake: i.holds('jump') })
        this.avatar.update(run, 0, false, b.ride())
        if (b.jolt > 0.25) this.view.bump(b.jolt * 0.25)
        if (i.hit('reset')) b.upright()
        if (i.holds('horn')) this.sound.ring()
        if (i.hit('use')) this.getOff()
      } else {
        const f = this.view.forward(new THREE.Vector3()),
          d = f
            .clone()
            .multiplyScalar(i.y)
            .add(new THREE.Vector3(-f.z, 0, f.x).multiplyScalar(i.x)),
          l = d.length()
        if (l > 0) d.divideScalar(l)
        i.hurry.update(run, l > 0)
        this.walker.update(run, d, l > 0 ? i.pace(PACE[this.avatar.who]) : 0, i.hit('jump'))
        this.near = this.closest()
        if (i.hit('use') && this.near) 'basket' in this.near ? this.getOn(this.near) : this.getIn(this.near)
        i.hit('reset')
      }
      if (i.hit('view')) {
        this.view.next()
      }
      this.sound.horn(i.holds('horn') && !!this.car)
      i.hit('horn')
      i.hit('jump')
    }
    const c = this.car,
      eye = new THREE.Vector3(),
      at = new THREE.Vector3()
    let tg: Target
    if (c) {
      const S = sizeOf(c.kind),
        [x, y, z] = cockpitOf(c.kind).eye
      eye.set(x, z, -y).applyQuaternion(c.q).add(c.origin(new THREE.Vector3()))
      at.copy(c.pos).setY(c.pos.y + 0.95)
      tg = { at, eye, yaw: c.yaw, q: c.q, speed: c.speed, car: true, size: S.L }
    } else if (this.bike) {
      const b = this.bike,
        y = at.copy(b.pos).y
      // arms and knees take the kerb, the eyes only follow
      this.lift += (y - this.lift) * (this.lift ? 1 - Math.exp(-dt * 13) : 1)
      if (Math.abs(this.lift - y) > 0.3) this.lift = y + Math.sign(this.lift - y) * 0.3
      // a little behind the real eyes, or a picture this narrow would leave out the handlebar
      this.avatar.eyes(eye).addScaledVector(b.forward(new THREE.Vector3()), -0.1).y += this.lift - y
      at.y = this.lift + 1.3
      // the head stays more upright than the bicycle
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(b.pitch * 0.5, b.yaw, -b.lean * 0.4, 'YXZ'))
      tg = { at, eye, yaw: b.yaw, q, speed: b.speed, car: true, bike: true, size: 1.8 }
    } else {
      // the picture of the body glides over kerbs and steps, and so do the eyes
      const p = this.avatar.root.position
      at.set(p.x, p.y + 1.56, p.z)
      eye.set(p.x, p.y + this.avatar.eye + this.avatar.nod, p.z).addScaledVector(this.view.forward(new THREE.Vector3()), 0.14)
      tg = { at, eye, yaw: this.walker.yaw, speed: this.walker.speed, car: false, size: 0 }
    }
    // at the wheel and on the saddle one sees one's own arms and legs
    this.avatar.root.visible = !!(c || this.bike) || !(this.view.inside || this.view.tight)
    if (this.bike) this.bike.group.visible = this.view.inside || !this.view.tight
    this.avatar.faceless = !!(c || this.bike) && this.view.inside
    this.view.update(dt, tg, i)
    if (this.playing) {
      this.sound.frame(
        dt,
        this.view,
        this.s.camera,
        this.phys,
        c ? 0 : this.bike ? Math.abs(this.bike.speed) * 0.6 : this.walker.speed * 0.4,
        this.leafy,
      )
      this.hud(dt)
    }
    this.adapt(dt)
    void w
  }
  private closest(): Parked | ParkedBike | null {
    const p = this.walker.pos
    let best: Parked | ParkedBike | null = null,
      bd = 1e9
    for (const c of this.fleet.around(p.x, p.z, 4.6)) {
      const S = sizeOf(c.kind),
        dx = p.x - c.x,
        dz = p.z - c.z,
        x = Math.abs(dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw)) - S.W / 2,
        z = Math.abs(dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw)) - S.L / 2,
        d = Math.hypot(Math.max(0, x), Math.max(0, z))
      if (d < 1.35 && d < bd && Math.abs(p.y - c.y) < 1.2) {
        bd = d
        best = c
      }
    }
    for (const b of this.fleet.bikesAround(p.x, p.z, 2)) {
      const dx = p.x - b.x,
        dz = p.z - b.z,
        // from the line between its wheels; the arms reach across the one in front
        along = THREE.MathUtils.clamp(dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw), -0.6, 0.6),
        d = Math.hypot(dx - Math.sin(b.yaw) * along, dz - Math.cos(b.yaw) * along) - 0.2
      if (d < 1 && d < bd && Math.abs(p.y - b.y) < 1) {
        bd = d
        best = b
      }
    }
    return best
  }
  private hud(dt: number) {
    const [e, n] = this.where(),
      w = this.s.world,
      ridden = this.car ?? this.bike,
      sp = ridden ? Math.abs(ridden.speed) : this.walker.speed
    if (ridden) $('#speed b').textContent = String(Math.round(sp * 3.6))
    const pr = $('#prompt'),
      show = !ridden && this.near && !this.input.touch,
      get = this.near && 'basket' in this.near ? 'Get on' : 'Get in'
    if (pr.hidden === !!show) pr.hidden = !show
    if (show && pr.lastChild?.textContent !== get) pr.innerHTML = `<kbd>E</kbd>${get}`
    if (this.input.touch)
      for (const [does, says] of [
        ['use', this.car ? 'Get out' : this.bike ? 'Get off' : get],
        ['jump', ridden ? 'Brake' : 'Jump'],
      ]) {
        const b = $(`#pads [data-do=${does}]`)
        if (b.textContent !== says) b.textContent = says
      }
    if ((this.hudT -= dt) < 0) {
      this.hudT = 0.06
      this.atlas.drawMini(sp)
      if (this.atlas.arrived()) {
        this.note('You are there')
        this.atlas.clearRoute()
      }
    }
    if ((this.streetT -= dt) < 0) {
      this.streetT = 0.5
      const b = w.blockAt(e, n)
      let name = '',
        best = 95
      for (const r of b?.roads ?? []) {
        if (!r.n) continue
        const x = (e - b!.e) * 100,
          y = (n - b!.n) * 100
        for (let i = 0; i + 3 < r.p.length; i += 2) {
          const dx = r.p[i + 2] - r.p[i],
            dy = r.p[i + 3] - r.p[i + 1],
            t = Math.max(0, Math.min(1, ((x - r.p[i]) * dx + (y - r.p[i + 1]) * dy) / (dx * dx + dy * dy || 1))),
            d = Math.hypot(r.p[i] + dx * t - x, r.p[i + 1] + dy * t - y) / 100
          if (d < best) {
            best = d
            name = r.n
          }
        }
      }
      $('#street').textContent = name || b?.meta.title || this.s.index.name
      this.leafy = [SURFACE_CODE.grass, SURFACE_CODE.forest].includes(w.surfaceAt(e, n) as any) ? 1 : 0.25
      if (b && b.id !== this.lastBlock) {
        this.lastBlock = b.id
        const el = $('#sheet'),
          open = b.meta.stage === 'raw',
          t = document.createElement('b'),
          q = document.createElement('span')
        t.textContent = b.meta.title ?? `Block ${b.id.replaceAll('_', ' ')}`
        q.textContent = open
          ? 'Grown from survey data. Nobody has built this block yet.'
          : b.meta.by?.length
            ? `Built by ${b.meta.by.join(', ')} · ${modelLabel(b.meta.agents)}`
            : 'Built by the community'
        el.replaceChildren(t, q)
        el.classList.toggle('open', open)
        el.classList.add('on')
        this.toast = 5
      }
    }
    if (this.toast > 0 && (this.toast -= dt) <= 0) $('#sheet').classList.remove('on')
    if (this.noteT > 0 && (this.noteT -= dt) <= 0) $('#note').classList.remove('on')
  }
  /** Gives up pixels before it gives up frames. */
  private adapt(dt: number) {
    const max = sharpness(this.s.q)
    this.ft += (dt * 1000 - this.ft) * 0.04
    if ((this.dprT += dt) < 1.6) return
    this.dprT = 0
    const now = max * this.s.share
    let to = now
    if (this.ft > 23 && now > 0.7) to = Math.max(0.7, now * 0.86)
    else if (this.ft < 17.2 && now < max && this.t > 12 && this.calm++ > 6) {
      to = Math.min(max, now * 1.1)
      this.calm = 0
    }
    if (to !== now) {
      if (to < now) this.calm = -12
      this.s.share = to / max
      this.s.resize()
    }
  }
  private calm = 0
}
