// Every sound is synthesised, so there is nothing to license or download. Steps, wind and birds are made here, the car on the audio thread.
import * as THREE from 'three'
import workletUrl from './soundworklet.ts?worker&url'
import { DIAL, DIALS, GROUNDS, type Dial, type Ground, type News } from './dials.ts'
import { wander } from './dsp.ts'
import { CARS } from '../kit/cars.ts'
import { SURFACE_CODE } from '../kit/ground.ts'
import type { Bike } from './cycle.ts'
import { CycleSound } from './cyclesound.ts'
import type { Car } from './drive.ts'
import type { Physics } from './physics.ts'
import type { View } from './view.ts'

/** Whoever renders the car: the audio thread, or this one in browsers and on pages that have no other. */
type Player = { node: AudioNode; set(dial: number, v: number): void; tell(news: News): void }
/** What wakes a browser that has gone silent. Each of them counts a different one. */
const TOUCHES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']
/** Joules in a tenth of a second at which a wall is as loud as it gets: at 40 km/h somebody who steers into it with all his might. */
const RUB = 17e3
const GROUND: number[] = Array(16).fill(0)
for (const [k, list] of Object.entries({
  sett: ['sett'],
  slab: ['paving'],
  gravel: ['gravel'],
  soft: ['grass', 'dirt', 'forest', 'scrub', 'soil'],
  water: ['water'],
  plank: ['wood', 'metal'],
} as Record<Ground, (keyof typeof SURFACE_CODE)[]>))
  for (const s of list) GROUND[SURFACE_CODE[s]] = GROUNDS.indexOf(k as Ground)

const f = new THREE.Vector3(),
  r = new THREE.Vector3(),
  d = new THREE.Vector3(),
  o = new THREE.Vector3()

export class Sound {
  ctx: AudioContext | null = null
  volume = 0.8
  /** Volume, and the hand that turns everything down while a menu is open. */
  private out!: GainNode
  private hand!: GainNode
  /** Steps on their way to the houses, which throw them back. */ private yard!: GainNode
  private noise!: AudioBuffer
  private wind?: { g: GainNode; f: BiquadFilterNode }
  private gust = 0
  private player: Player | null = null
  /** News from before the audio thread was ready. */ private early: News[] = []
  /** Where every dial stands. */ private dials = new Float32Array(DIALS.length).fill(NaN)
  /** The car one sits in or has just left. */ private car: Car | null = null
  private sits = false
  /** The bicycle one rides. */ private bike: Bike | null = null
  private cycle: CycleSound | null = null
  private t = 0
  /** For each axle the last blow: how hard, and its sign, which tells one from the next. */
  private blow = [0, 0]
  private sign = [1, 1]
  /** When it last hit something, and how hard. */ private struck = -9
  private last = 0
  /** How much it slides along a wall, 0 … 1. */ private scrape = 0
  private honks = false
  private wall = 0
  /** Metres to the next house in eight directions, from the right hand on, and which one comes next. */
  private houses = new Float64Array(8).fill(40)
  private side = 0
  private bird = 3
  /** Which foot comes next, −1 or 1. */ private left = 1
  /** A menu is open. */ private shut = false
  private rest = 0
  /** When somebody last tried to wake the browser, seconds. */ private woken = -9
  /** The clock of the sound card, and for how long it has stood still. */
  private clock = -1
  private stuck = 0

  start() {
    if (!this.ctx) this.open()
    this.hush(false)
  }
  private open() {
    const C = window.AudioContext ?? (window as any).webkitAudioContext
    if (!C) return
    let c: AudioContext = new C({ latencyHint: 'balanced' })
    // nobody hears more than 48 kHz, but it would cost two or four times as much
    if (c.sampleRate > 48000) {
      void c.close()
      c = new C({ latencyHint: 'balanced', sampleRate: 48000 })
    }
    this.ctx = c
    this.out = c.createGain()
    this.out.gain.value = this.volume
    this.hand = c.createGain()
    this.hand.gain.value = 0
    this.hand.connect(this.out).connect(c.destination)
    this.yard = c.createGain()
    // one's own feet are nearer than the car the echo is measured for
    this.yard.gain.value = 0.4
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const x = this.noise.getChannelData(0)
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1
    this.wind = this.wail(c)
    // browsers stay silent until somebody has pressed something, and a phone call or a pulled plug silences them again
    for (const e of TOUCHES) window.addEventListener(e, () => this.wake(), { capture: true, passive: true })
    c.onstatechange = () => this.wake()
    void this.hire(c)
  }
  private wake() {
    const c = this.ctx!
    if (this.shut || c.state === 'running' || c.state === 'closed') return
    this.woken = performance.now() / 1000
    void Promise.resolve(c.resume()).catch(() => {})
  }
  /** Somebody new renders the car, and hears how everything stands. */
  private async hire(c: AudioContext, worklet = true) {
    const p = (worklet && (await this.thread(c))) || (await this.script(c)),
      { car } = this
    this.player?.node.disconnect()
    this.yard.disconnect()
    this.yard.connect(p.node).connect(this.hand)
    this.dials.fill(NaN)
    this.player = p
    if (!this.early.some(n => n[0] === 'car') && car) p.tell(['car', car.kind, car.plate])
    for (const n of this.early) p.tell(n)
    this.early = []
  }
  private async thread(c: AudioContext): Promise<Player | null> {
    try {
      await c.audioWorklet.addModule(workletUrl)
      const node = new AudioWorkletNode(c, 'car', { outputChannelCount: [2], channelCount: 1, channelCountMode: 'explicit' }),
        knobs = DIALS.map(k => node.parameters.get(k)!)
      node.onprocessorerror = () => void this.hire(c, false)
      return {
        node,
        set: (i, v) => {
          knobs[i].value = v
        },
        tell: n => node.port.postMessage(n),
      }
    } catch {
      return null
    }
  }
  private async script(c: AudioContext): Promise<Player> {
    const { CarSound } = await import('./carsound.ts'),
      s = new CarSound(c.sampleRate),
      // the picture is drawn on the same thread: twice as long a piece leaves half as many holes, and comes a twentieth of a second later
      node = c.createScriptProcessor(2048, 1, 2)
    node.onaudioprocess = ({ inputBuffer: i, outputBuffer: o }) => s.render(o.getChannelData(0), o.getChannelData(1), i.getChannelData(0))
    return {
      node,
      set: (i, v) => {
        s.dial[i] = v
      },
      tell: n => s.tell(n),
    }
  }
  private tell(...n: News) {
    const c = this.ctx
    if (!c) return
    // doors and knocks nobody could hear would all come at once when the browser wakes up
    if ((n[0] === 'door' || n[0] === 'crash') && c.state !== 'running' && performance.now() / 1000 - this.woken > 1) return
    if (this.player) this.player.tell(n)
    else this.early.push(n)
  }
  private set(dial: Dial, v: number) {
    const i = DIAL[dial]
    if (this.dials[i] === Math.fround(v) || !this.player || !Number.isFinite(v)) return
    this.dials[i] = v
    this.player.set(i, v)
  }
  /** The wind out of doors, another one at either ear. They repeat after eleven and thirteen seconds, both together after more than two
   *  minutes. All of it is so low that eight thousand samples a second are enough. */
  private wail(c: AudioContext) {
    const f = c.createBiquadFilter(),
      g = c.createGain(),
      both = c.createChannelMerger(2)
    for (const ear of [0, 1]) {
      const s = c.createBufferSource(),
        b = (s.buffer = c.createBuffer(1, 8000 * (11 + 2 * ear), 8000)),
        x = b.getChannelData(0)
      for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1
      s.loop = true
      s.connect(both, 0, ear)
      s.start()
    }
    f.type = 'lowpass'
    f.Q.value = 0.4
    g.gain.value = 0
    both.connect(f).connect(g).connect(this.hand)
    return { g, f }
  }
  setVolume(v: number) {
    this.volume = v
    if (this.ctx) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05)
  }
  /** A menu or the map is open: everything fades out, and comes back afterwards. */
  hush(on: boolean) {
    this.shut = on
    if (on) this.horn(false)
    const c = this.ctx
    if (!c) return
    clearTimeout(this.rest)
    this.hand.gain.setTargetAtTime(on ? 0 : 1, c.currentTime, on ? 0.04 : 0.06)
    if (on) this.rest = window.setTimeout(() => void c.suspend(), 300)
    else this.wake()
  }
  private burst(type: BiquadFilterType, freq: number, q: number, vol: number, len: number, when = 0, to: AudioNode = this.hand) {
    const c = this.ctx
    if (!c) return
    const s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      t = c.currentTime + when
    s.buffer = this.noise
    s.playbackRate.value = 0.8 + Math.random() * 0.4
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    // a new gain stands at 1, and the noise may start a sample before the first event: that would be a click
    g.gain.value = 0
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0004, t + len)
    s.connect(f).connect(g).connect(to)
    g.connect(this.yard)
    s.start(t, Math.random() * 1.5, len + 0.05)
  }
  private tone(f0: number, f1: number, vol: number, len: number, when: number, to: AudioNode) {
    const c = this.ctx
    if (!c) return
    const o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + when
    o.frequency.setValueAtTime(f0, t)
    o.frequency.exponentialRampToValueAtTime(f1, t + len)
    g.gain.value = 0
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + len * 0.15)
    g.gain.linearRampToValueAtTime(0, t + len)
    o.connect(g).connect(to)
    o.start(t)
    o.stop(t + len + 0.02)
  }
  /** `soft`: grass and soil, `wet`: water. `k`: about 0.4 walking, 1 and more running. */
  step(kind: 'hard' | 'soft' | 'gravel' | 'wet', k: number) {
    const heavy = Math.max(0, k - 0.6),
      any = () => 0.75 + 0.5 * Math.random(),
      // no step is quite like the last one; the heel comes first, the toes follow, sooner the faster one goes
      v = 2.4 * k * any(),
      toes = Math.max(0.045, 0.16 - 0.1 * k) * any(),
      foot = this.ctx?.createStereoPanner?.()
    if (foot) {
      foot.pan.value = 0.14 * (this.left *= -1)
      foot.connect(this.hand)
    }
    const at = (type: BiquadFilterType, freq: number, q: number, vol: number, len: number, when = 0) =>
      this.burst(type, freq * any(), q, vol * v, len, when, foot)
    if (kind === 'hard') {
      at('bandpass', 1500, 1.3, 0.1, 0.05)
      at('lowpass', 180, 1, 0.3, 0.08)
      at('bandpass', 2600, 1, 0.05, 0.07, toes)
      at('bandpass', 420, 1, 0.07, 0.06, toes)
      at('highpass', 3800, 0.5, 0.014, 0.11, toes)
    } else if (kind === 'soft') {
      at('lowpass', 560, 0.6, 0.15, 0.13)
      at('bandpass', 1900, 0.5, 0.03, 0.16, toes * 0.6)
    } else if (kind === 'gravel') {
      at('bandpass', 700, 0.8, 0.1, 0.09)
      // stones give way one after the other
      for (let i = 0; i < 5; i++) at('bandpass', 2900, 1.4, 0.075, 0.035, toes * 1.4 * Math.random())
      at('highpass', 2600, 0.5, 0.035, 0.12, toes * 0.5)
    } else {
      at('bandpass', 700, 1.2, 0.18, 0.25)
      at('highpass', 2600, 0.5, 0.05, 0.2, toes * 0.5)
    }
    // whoever runs comes down with more weight
    if (heavy) at('lowpass', 115, 1.1, 0.4 * heavy, 0.09)
  }
  // ---- cars
  getIn(car: Car) {
    this.car = car
    this.sits = true
    this.tell('car', car.kind, car.plate)
    this.tell('door', false, 0)
    // whoever has the foot down already hears the engine catch after 0.45 seconds
    this.tell('door', true, 0.4)
  }
  getOut() {
    this.car?.motor.stop()
    this.sits = false
    this.horn(false)
    this.tell('door', false, 0.3)
    this.tell('door', true, 0.95)
  }
  // ---- bicycles
  getOn(bike: Bike) {
    this.bike = bike
    this.burst('bandpass', 1900, 2, 0.05, 0.06)
    this.burst('bandpass', 950, 3, 0.07, 0.07, 0.05)
  }
  getOff() {
    this.bike = null
    this.cycle?.stop()
    this.cycle = null
    // the stand snaps down
    this.burst('bandpass', 2400, 3, 0.09, 0.05, 0.16)
    this.burst('bandpass', 700, 2, 0.06, 0.08, 0.17)
  }
  ring() {
    this.cycle?.ring()
  }
  /** Wheels over a kerb, or the whole of it against a wall: a thud, and everything on it rattles. `k`: 0 … 1. */
  rattle(k: number, wall = false) {
    if (k < 0.08 || this.t - this.struck < 0.09) return
    this.struck = this.t
    this.burst('lowpass', wall ? 210 : 150, 1, 0.5 * k, 0.11)
    this.burst('bandpass', 520, 1, 0.13 * k, 0.09, 0.01)
    for (let i = 0; i < 3 + 4 * k; i++) this.burst('bandpass', 2200 + 2600 * Math.random(), 7, 0.11 * k, 0.05, 0.015 + 0.14 * Math.random())
  }
  /** The body of the car hit something hard, `k` 0 … 1. */
  hit(k: number, at: THREE.Vector3, camera: THREE.Camera, car = false) {
    if (k < 0.05 || (this.t - this.struck < 0.35 && k < this.last * 1.4)) return
    this.struck = this.t
    this.last = k
    r.setFromMatrixColumn(camera.matrixWorld, 0)
    this.tell('crash', k, 0.7 * d.copy(at).sub(camera.position).normalize().dot(r), car)
  }
  horn(on: boolean) {
    if (on !== this.honks) this.tell('horn', (this.honks = on))
  }
  /** Every frame. `walk`: how fast one walks, m/s. `leafy`: how much bird song belongs here, 0 … 1. */
  frame(dt: number, view: View, camera: THREE.Camera, phys: Physics, walk: number, leafy: number) {
    const c = this.ctx
    if (!c || !this.wind) return
    this.t += dt
    this.listen(c, dt)
    // a dozen times a second one glance at the houses around
    if ((this.wall -= dt) < 0) {
      this.wall = 0.08
      this.look(phys, this.car ? o.copy(this.car.pos) : o.copy(camera.position).setY(camera.position.y - 1), camera)
    }
    if (this.car) this.drive(dt, this.car, view.inside && this.sits, camera)
    const { bike } = this
    if (bike) {
      this.cycle ??= new CycleSound(c, { buffer: this.noise, to: this.hand, yard: this.yard })
      this.cycle.frame(bike.speed, bike.effort > 0.12, bike.grounded, bike.surface)
      this.rattle(bike.jolt)
      bike.jolt = 0
    }
    const t = c.currentTime,
      shut = this.sits ? (view.inside ? 0.15 : 0.7) : 1
    // it comes and goes
    this.gust = wander(this.gust, Math.min(0.1, dt), 2.2, 2 * Math.random() - 1)
    const g = Math.exp(0.45 * Math.max(-1.6, Math.min(1.6, this.gust)))
    this.wind.g.gain.setTargetAtTime((0.036 * g + Math.min(0.16, walk ** 1.4 * 0.0022)) * shut, t, 0.3)
    this.wind.f.frequency.setTargetAtTime(320 * g ** 0.5 + walk * 22, t, 0.3)
    this.bird -= dt
    if (this.bird > 0) return
    this.bird = 1.5 + (Math.random() * 6) / (0.3 + leafy)
    if (Math.random() > 0.35 + leafy) return
    // every one sits in another tree, some of them far off
    const b = 2600 + Math.random() * 2200,
      n = 2 + Math.floor(Math.random() * 5),
      near = 0.35 + 0.9 * Math.random() ** 2,
      p = c.createStereoPanner?.()
    if (p) {
      p.pan.value = 1.8 * Math.random() - 0.9
      p.connect(this.hand)
    }
    for (let i = 0; i < n; i++)
      this.tone(
        b * (0.9 + Math.random() * 0.25),
        b * (0.8 + Math.random() * 0.5),
        (0.04 + 0.05 * leafy * Math.random()) * near * shut,
        0.07 + Math.random() * 0.08,
        i * (0.11 + Math.random() * 0.05),
        p ?? this.hand,
      )
  }
  /** The clock of a sound card that is gone stands still, whatever the browser says. Then it has to look for another one, and to try again
   *  now and then. A clock that has never moved waits for somebody's first touch. */
  private listen(c: AudioContext, dt: number) {
    const now = c.currentTime
    if (now !== this.clock || !now || this.shut) this.stuck = 0
    else if ((this.stuck += dt) > 2) {
      this.stuck = -4
      if (c.state === 'running') void c.suspend().then(() => this.wake())
      else this.wake()
    }
    this.clock = now
  }
  private drive(dt: number, car: Car, inside: boolean, camera: THREE.Camera) {
    const m = car.motor,
      S = CARS[car.kind],
      speed = this.sits ? car.speed : 0,
      // over the ground, whichever way the car points: sliding sideways it has none of the other
      over = this.sits ? Math.hypot(car.v.x, car.v.z) : 0,
      gas = this.sits ? car.pedals.gas : 0
    // the engine of a car one has left still runs down
    if (!this.sits) m.update(dt, 0, 0)
    this.set('rpm', m.rpm)
    this.set('load', m.load)
    this.set('fuel', m.phase === 'run' ? 1 : 0)
    this.set('starter', m.phase === 'crank' ? 1 : 0)
    this.set('gear', m.gear)
    this.set('speed', over)
    this.set('ground', GROUND[car.surface] ?? 0)
    this.set('brake', gas * speed < 0 && Math.abs(speed) > 0.6 ? Math.abs(gas) : 0)
    this.set('hand', this.sits && car.pedals.hand ? 1 : 0)
    let touch = 0
    for (let a = 0; a < 2; a++) {
      let bump = 0,
        drag = 0
      for (const w of car.wheels) {
        if (w.front !== !a) continue
        if (w.touch) touch += 0.25
        bump = Math.max(bump, w.bump)
        drag = Math.max(drag, w.drag)
        w.bump = 0
      }
      this.set(a ? 'rear' : 'front', this.sits ? drag : 0)
      // a spring takes a while to come to rest: only what is harder than the last blow by then is a new one
      const k = this.sits ? Math.min(1, (bump - 0.5) / 4) : 0
      this.blow[a] *= Math.exp(-dt / 0.07)
      if (k > 0.03 && k > this.blow[a] * 1.3) {
        this.set(a ? 'joltR' : 'joltF', k * (this.sign[a] *= -1))
        this.blow[a] = k
      }
    }
    this.set('touch', touch)
    // a car bounces along a wall, touching it now harder and now less: what counts is the mean of a tenth of a second
    this.scrape = this.sits ? Math.min(1, this.scrape * Math.exp(-dt / 0.1) + car.rub / RUB) : 0
    car.rub = 0
    this.set('scrape', this.scrape)
    // where the listener is
    const at = camera.position
    r.setFromMatrixColumn(camera.matrixWorld, 0)
    car.forward(f)
    const nose = S.base / 2 + S.nose - 0.6
    this.hear('noseAt', 'nosePan', o.copy(car.pos).addScaledVector(f, nose), at)
    this.hear('tailAt', 'tailPan', o.copy(car.pos).addScaledVector(f, nose + 0.9 - S.L), at)
    d.copy(at).sub(car.pos).setY(0)
    this.set('behind', d.lengthSq() > 0.01 ? -d.normalize().dot(f) : 0)
    this.set('height', Math.max(0.6, at.y - car.pos.y + 0.5))
    this.set('inside', inside ? 1 : 0)
    if (!this.sits && m.phase === 'off') this.car = null
  }
  private hear(at: Dial, pan: Dial, from: THREE.Vector3, ear: THREE.Vector3) {
    d.copy(from).sub(ear)
    const l = d.length()
    this.set(at, l)
    this.set(pan, l > 0.01 ? d.dot(r) / l : 0)
  }
  /** How far it is to the houses, one direction after the other. What is close on either side answers first; how close everything is together
   *  decides how much the place rings. */
  private look(phys: Physics, from: THREE.Vector3, camera: THREE.Camera) {
    const { houses } = this,
      k = (this.side = (this.side + 1) & 7),
      a = (k * Math.PI) / 4
    r.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize()
    // over the roofs of parked cars
    from.y += 2.2
    d.set(r.x * Math.cos(a) + r.z * Math.sin(a), 0, r.z * Math.cos(a) - r.x * Math.sin(a))
    houses[k] = phys.cast(from, d, 60) ?? 90
    let shut = 0
    for (let i = 0; i < 8; i++) shut += 1 / (8 + houses[i] ** 2 / 10)
    this.set('wallR', Math.min(houses[0], houses[1], houses[7]))
    this.set('wallL', Math.min(houses[4], houses[3], houses[5]))
    this.set('shut', shut)
  }
}
