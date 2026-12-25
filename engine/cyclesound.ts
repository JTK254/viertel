// What one hears of a bicycle: tyres on the ground, the dynamo on the front tyre, the ratchet of a wheel that runs free and a bell. A handful of the
// browser's own building blocks, nothing recorded and nothing that costs anything while nobody rides.
import { SURFACE_CODE } from '../kit/ground.ts'

/** Hum of the tyres on each ground: middle of its tones in Hz at full speed, how narrow, and how loud. */
const HUM: Record<number, [pitch: number, narrow: number, loud: number]> = {
    [SURFACE_CODE.sett]: [420, 0.8, 0.13],
    [SURFACE_CODE.paving]: [760, 0.6, 0.075],
    [SURFACE_CODE.gravel]: [1700, 0.5, 0.12],
    [SURFACE_CODE.dirt]: [520, 0.5, 0.08],
    [SURFACE_CODE.grass]: [430, 0.5, 0.07],
    [SURFACE_CODE.forest]: [640, 0.5, 0.09],
    [SURFACE_CODE.wood]: [300, 1.2, 0.13],
    [SURFACE_CODE.water]: [800, 0.6, 0.16],
  },
  SMOOTH: [number, number, number] = [950, 0.6, 0.055],
  /** Metres from one click of the ratchet to the next, and the tones of the bell with how loud each is. */
  CLICK = 0.12,
  /** Hums of the dynamo per metre: its little wheel turns 14 times and has eight poles that tug at it. */
  POLES = 14 * 4,
  BELL = [
    [2130, 0.05],
    [3480, 0.03],
    [5610, 0.016],
  ]
type Noise = { buffer: AudioBuffer; to: AudioNode; yard: AudioNode }

export class CycleSound {
  private c: AudioContext
  private o: Noise
  private hum: { f: BiquadFilterNode; g: GainNode }
  private free: { o: OscillatorNode; g: GainNode }
  private dynamo: { o: OscillatorNode; g: GainNode }
  private bell: GainNode
  private on: AudioScheduledSourceNode[]
  private rang = -9
  constructor(c: AudioContext, o: Noise) {
    this.c = c
    this.o = o
    const tyre = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      ratchet = c.createOscillator(),
      high = c.createBiquadFilter(),
      k = c.createGain(),
      dynamo = c.createOscillator(),
      soft = c.createBiquadFilter(),
      d = c.createGain()
    tyre.buffer = o.buffer
    tyre.loop = true
    f.type = 'bandpass'
    g.gain.value = k.gain.value = d.gain.value = 0
    tyre.connect(f).connect(g).connect(o.to)
    g.connect(o.yard)
    // a sawtooth without its deep tones is nothing but its edges: clicks
    ratchet.type = 'sawtooth'
    ratchet.frequency.value = 1
    high.type = 'bandpass'
    high.frequency.value = 3400
    high.Q.value = 0.9
    ratchet.connect(high).connect(k).connect(o.to)
    // the dynamo whirs: a note that climbs with the speed, with a few overtones
    dynamo.type = 'triangle'
    dynamo.frequency.value = 1
    soft.type = 'lowpass'
    soft.frequency.value = 1500
    dynamo.connect(soft).connect(d).connect(o.to)
    this.bell = c.createGain()
    this.bell.gain.value = 0
    this.bell.connect(o.to)
    this.bell.connect(o.yard)
    this.hum = { f, g }
    this.free = { o: ratchet, g: k }
    this.dynamo = { o: dynamo, g: d }
    this.on = [
      tyre,
      ratchet,
      dynamo,
      ...BELL.map(([hz, loud]) => {
        const s = c.createOscillator(),
          a = c.createGain()
        s.frequency.value = hz
        a.gain.value = loud
        s.connect(a).connect(this.bell)
        return s
      }),
    ]
    for (const s of this.on) s.start()
  }
  /** Every frame: speed in m/s, whether the legs drive the wheel, whether the tyres touch the ground, and what that is. */
  frame(speed: number, pedals: boolean, touch: boolean, surface: number) {
    const v = Math.min(1, Math.abs(speed) / 12.5),
      t = this.c.currentTime,
      [pitch, narrow, loud] = HUM[surface] ?? SMOOTH
    this.hum.f.frequency.setTargetAtTime(pitch * (0.55 + 0.45 * v), t, 0.08)
    this.hum.f.Q.setTargetAtTime(narrow, t, 0.08)
    this.hum.g.gain.setTargetAtTime(touch ? loud * v ** 1.2 : 0, t, 0.06)
    this.dynamo.o.frequency.setTargetAtTime(Math.max(1, Math.abs(speed) * POLES), t, 0.05)
    this.dynamo.g.gain.setTargetAtTime(0.011 * Math.min(1, Math.abs(speed) / 4), t, 0.08)
    this.free.o.frequency.setTargetAtTime(Math.max(1, Math.abs(speed) / CLICK), t, 0.03)
    this.free.g.gain.setTargetAtTime(!pedals && speed > 0.4 ? 0.016 : 0, t, 0.02)
  }
  /** Ring, ring: the hammer runs over the bowl twice. */
  ring() {
    const { c, bell } = this,
      t = c.currentTime
    if (t - this.rang < 0.5) return
    this.rang = t
    bell.gain.cancelScheduledValues(t)
    for (const [start, blows] of [
      [0, 6],
      [0.27, 8],
    ])
      for (let i = 0; i < blows; i++) {
        const at = t + 0.01 + start + i * 0.031
        bell.gain.setTargetAtTime(0.75 + 0.25 * Math.sin((i / blows) * Math.PI), at, 0.0015)
        bell.gain.setTargetAtTime(i === blows - 1 ? 0 : 0.3, at + 0.008, i === blows - 1 ? 0.2 : 0.03)
      }
  }
  stop() {
    const t = this.c.currentTime
    for (const g of [this.hum.g, this.free.g, this.dynamo.g]) g.gain.setTargetAtTime(0, t, 0.05)
    for (const s of this.on) s.stop(t + 1.2)
  }
}
