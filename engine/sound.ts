// Every sound is synthesised, so there is nothing to license or download.
export class Sound {
  ctx: AudioContext | null = null
  private out!: GainNode
  private noise!: AudioBuffer
  private eng?: { osc: OscillatorNode[]; gain: GainNode; filter: BiquadFilterNode; rumble: GainNode }
  private tyre?: { g: GainNode; f: BiquadFilterNode }
  private wind?: { g: GainNode; f: BiquadFilterNode }
  private hornG?: GainNode
  volume = 0.8
  private bird = 3
  start() {
    if (this.ctx) {
      void this.ctx.resume()
      return
    }
    const C = window.AudioContext ?? (window as any).webkitAudioContext
    if (!C) return
    const c = (this.ctx = new C())
    this.out = c.createGain()
    this.out.gain.value = this.volume
    const comp = c.createDynamicsCompressor()
    this.out.connect(comp).connect(c.destination)
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const d = this.noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    this.wind = this.loop('lowpass', 420, 0.4)
    this.tyre = this.loop('bandpass', 900, 2.4)
    const g = c.createGain(),
      f = c.createBiquadFilter(),
      rumble = c.createGain()
    f.type = 'lowpass'
    f.frequency.value = 500
    g.gain.value = 0
    const osc = [1, 0.5, 2.01].map((k, i) => {
      const o = c.createOscillator()
      o.type = i === 1 ? 'square' : 'sawtooth'
      o.frequency.value = 40 * k
      const q = c.createGain()
      q.gain.value = [0.42, 0.3, 0.1][i]
      o.connect(q).connect(f)
      o.start()
      return o
    })
    const nz = c.createBufferSource()
    nz.buffer = this.noise
    nz.loop = true
    const nf = c.createBiquadFilter()
    nf.type = 'lowpass'
    nf.frequency.value = 180
    rumble.gain.value = 0.5
    nz.connect(nf).connect(rumble).connect(f)
    nz.start()
    f.connect(g).connect(this.out)
    this.eng = { osc, gain: g, filter: f, rumble }
    const hg = (this.hornG = c.createGain())
    hg.gain.value = 0
    hg.connect(this.out)
    for (const h of [415, 523]) {
      const o = c.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = h
      const lf = c.createBiquadFilter()
      lf.type = 'lowpass'
      lf.frequency.value = 2100
      const q = c.createGain()
      q.gain.value = 0.22
      o.connect(lf).connect(q).connect(hg)
      o.start()
    }
  }
  private loop(type: BiquadFilterType, freq: number, q: number) {
    const c = this.ctx!,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain()
    s.buffer = this.noise
    s.loop = true
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    g.gain.value = 0
    s.connect(f).connect(g).connect(this.out)
    s.start()
    return { g, f }
  }
  setVolume(v: number) {
    this.volume = v
    if (this.ctx) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05)
  }
  private burst(type: BiquadFilterType, freq: number, q: number, vol: number, len: number, when = 0) {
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
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0004, t + len)
    s.connect(f).connect(g).connect(this.out)
    s.start(t, Math.random() * 1.5, len + 0.05)
  }
  private tone(f0: number, f1: number, vol: number, len: number, when = 0, type: OscillatorType = 'sine') {
    const c = this.ctx
    if (!c) return
    const o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + when
    o.type = type
    o.frequency.setValueAtTime(f0, t)
    o.frequency.exponentialRampToValueAtTime(f1, t + len)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + len * 0.15)
    g.gain.linearRampToValueAtTime(0, t + len)
    o.connect(g).connect(this.out)
    o.start(t)
    o.stop(t + len + 0.02)
  }
  /** `soft`: grass and soil, `wet`: water. */
  step(kind: 'hard' | 'soft' | 'gravel' | 'wet', k: number) {
    if (kind === 'hard') {
      this.burst('bandpass', 1500 + Math.random() * 500, 1.2, 0.07 * k, 0.06)
      this.burst('lowpass', 190, 1, 0.16 * k, 0.07)
    } else if (kind === 'soft') this.burst('lowpass', 620, 0.6, 0.09 * k, 0.12)
    else if (kind === 'gravel') {
      this.burst('highpass', 2300, 0.5, 0.06 * k, 0.11)
      this.burst('bandpass', 800, 0.8, 0.07 * k, 0.09)
    } else {
      this.burst('bandpass', 700, 1.2, 0.16 * k, 0.25)
      this.burst('highpass', 2600, 0.5, 0.04 * k, 0.2)
    }
  }
  door(open: boolean) {
    this.burst('lowpass', 260, 1.1, 0.5, 0.13, open ? 0 : 0.06)
    this.burst('bandpass', 1300, 3, 0.07, 0.05, open ? 0.02 : 0)
  }
  crash(k: number) {
    this.burst('lowpass', 420, 0.8, 0.75 * k, 0.28)
    this.burst('bandpass', 2300, 1, 0.28 * k, 0.22)
    this.tone(130, 45, 0.4 * k, 0.2, 0, 'triangle')
  }
  horn(on: boolean) {
    if (this.ctx && this.hornG) this.hornG.gain.setTargetAtTime(on ? 0.35 : 0, this.ctx.currentTime, 0.012)
  }
  /** Every frame: car (null on foot), speed in m/s, tyre noise 0…1. */
  frame(dt: number, car: { rpm: number; gas: number; speed: number; skid: number } | null, speed: number, leafy: number) {
    const c = this.ctx
    if (!c || !this.eng || !this.wind || !this.tyre) return
    const t = c.currentTime
    if (car) {
      const f = car.rpm / 60
      this.eng.osc.forEach((o, i) => o.frequency.setTargetAtTime(f * [2, 1, 4.02][i], t, 0.03))
      this.eng.filter.frequency.setTargetAtTime(260 + car.rpm * 0.2 + Math.abs(car.gas) * 700, t, 0.05)
      this.eng.gain.gain.setTargetAtTime(0.075 + Math.abs(car.gas) * 0.06 + car.rpm / 90000, t, 0.06)
    } else this.eng.gain.gain.setTargetAtTime(0, t, 0.12)
    this.tyre.g.gain.setTargetAtTime(car ? car.skid * 0.3 : 0, t, 0.04)
    this.tyre.f.frequency.setTargetAtTime(760 + Math.min(500, speed * 14), t, 0.08)
    this.wind.g.gain.setTargetAtTime(0.018 + Math.min(0.16, speed ** 1.4 * 0.0022), t, 0.3)
    this.wind.f.frequency.setTargetAtTime(320 + speed * 22, t, 0.3)
    this.bird -= dt
    if (this.bird < 0) {
      this.bird = 1.5 + (Math.random() * 6) / (0.3 + leafy)
      if (Math.random() < 0.35 + leafy) {
        const b = 2600 + Math.random() * 2200,
          n = 2 + Math.floor(Math.random() * 5)
        for (let i = 0; i < n; i++)
          this.tone(
            b * (0.9 + Math.random() * 0.25),
            b * (0.8 + Math.random() * 0.5),
            0.012 + 0.02 * leafy * Math.random(),
            0.07 + Math.random() * 0.08,
            i * (0.11 + Math.random() * 0.05),
          )
      }
    }
  }
}
