// Listens to the car with a measuring instrument: the same code that runs on the audio thread, filled into arrays.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CarSound, MASTER } from '../engine/carsound.ts'
import { DIAL, GROUNDS, type Dial, type News } from '../engine/dials.ts'
import { engineOf } from '../engine/motor.ts'
import { EngineSound, LOADS, plan, SPEEDS } from '../engine/motorsound.ts'
import type { CarKind } from '../kit/cars.ts'
import { random } from '../kit/shapes.ts'

const FS = 48000,
  BLOCK = 128,
  ALL: [CarKind, number][] = [
    ['small', 3],
    ['hatch', 4],
    ['hatch', 6],
    ['estate', 9],
    ['saloon', 12],
    ['suv', 4],
    ['suv', 6],
    ['van', 20],
  ]
const rms = (x: ArrayLike<number>, a = 0, b = x.length) => {
    let s = 0
    for (let i = a; i < b; i++) s += x[i] ** 2
    return Math.sqrt(s / (b - a))
  },
  peak = (x: ArrayLike<number>, a = 0, b = x.length) => {
    let p = 0
    for (let i = a; i < b; i++) p = Math.max(p, Math.abs(x[i]))
    return p
  },
  db = (v: number) => 20 * Math.log10(v + 1e-12)
/** What is left above `hz`. */
function above(x: ArrayLike<number>, hz: number) {
  const k = 1 - Math.exp((-2 * Math.PI * hz) / FS),
    out = new Float64Array(x.length)
  let a = 0,
    b = 0
  for (let i = 0; i < x.length; i++) {
    a += (x[i] - a) * k
    const y = x[i] - a
    b += (y - b) * k
    out[i] = y - b
  }
  return out
}

/** What a loudspeaker passes on that has nothing below `hz`: twelve decibels less with every octave. */
function speaker(x: Float32Array, hz: number) {
  const w = (2 * Math.PI * hz) / FS,
    a = Math.sin(w) / Math.SQRT2,
    c = Math.cos(w),
    b = (1 + c) / 2 / (1 + a),
    out = new Float32Array(x.length)
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0
  for (let i = 0; i < x.length; i++) {
    const y = b * (x[i] - 2 * x1 + x2) + (2 * c * y1 - (1 - a) * y2) / (1 + a)
    x2 = x1
    x1 = x[i]
    y2 = y1
    y1 = out[i] = y
  }
  return out
}
/** Loudness of both ears together, LUFS: ITU-R BS.1770 at 48 kHz, without its gates. */
function lufs(...ears: Float32Array[]) {
  let sum = 0
  for (const x of ears) {
    const y = Float64Array.from(x)
    for (const [b0, b1, b2, a1, a2] of [
      [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585],
      [1, -2, 1, -1.99004745483398, 0.99007225036621],
    ]) {
      let x1 = 0,
        x2 = 0,
        y1 = 0,
        y2 = 0
      for (let i = 0; i < y.length; i++) {
        const v = y[i],
          o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2 = x1
        x1 = v
        y2 = y1
        y1 = y[i] = o
      }
    }
    sum += rms(y, FS * 0.1) ** 2
  }
  return 10 * Math.log10(sum + 1e-12) - 0.691
}
/** The hardest bend in the curve from one sample to the next two: what an ear hears as a click. */
const click = (x: Float32Array) => {
  let p = 0
  for (let i = 2; i < x.length; i++) p = Math.max(p, Math.abs(x[i] - 2 * x[i - 1] + x[i - 2]))
  return p
}

type Part = 'tail' | 'mouth' | 'block'
/** The bare engine at one speed. Also gives the crank angle, in turns, at every sample. */
function engine(kind: CarKind, plate: number, rpm: number, load: number, seconds = 1.5) {
  const e = new EngineSound(engineOf(kind, plate), FS),
    warm = Math.round((0.6 * FS) / BLOCK),
    blocks = Math.round((seconds * FS) / BLOCK),
    out = { tail: [] as number[], mouth: [] as number[], block: [] as number[], turns: [] as number[] }
  e.rpm = rpm
  e.load = load
  e.fuel = true
  let turns = 0
  for (let b = 0; b < warm + blocks; b++) {
    e.run(BLOCK)
    if (b < warm) continue
    for (const p of ['tail', 'mouth', 'block'] as Part[]) out[p].push(...e[p])
    for (const w of e.spin) out.turns.push((turns += w / (2 * Math.PI) / FS))
  }
  return out
}
/** How strong one order is: a tone that swings `order` times per turn of the crank, however unevenly it turns. */
function order(x: number[], turns: number[], order: number) {
  let re = 0,
    im = 0,
    sum = 0
  for (let i = 0; i < x.length; i++) {
    const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / x.length),
      a = 2 * Math.PI * order * turns[i]
    re += x[i] * w * Math.cos(a)
    im += x[i] * w * Math.sin(a)
    sum += w
  }
  return (2 * Math.hypot(re, im)) / sum
}

/** A whole car. `at` is called before every block and may turn dials and send news. */
function car(kind: CarKind, plate: number, fs = FS) {
  const s = new CarSound(fs),
    set = (d: Partial<Record<Dial, number>>) => {
      for (const k in d) s.dial[DIAL[k as Dial]] = d[k as Dial]!
    },
    l = new Float32Array(BLOCK),
    r = new Float32Array(BLOCK)
  s.tell(['car', kind, plate])
  set({ noseAt: 9, tailAt: 6, behind: 1, height: 2, wallL: 9, wallR: 12, touch: 1, gear: 1 })
  return {
    sound: s,
    set,
    tell: (...n: News) => s.tell(n),
    /** `also`: what else is to be heard there, steps for example, sample by sample. */
    play(seconds: number, at: (t: number) => void = () => {}, also?: (i: number) => number) {
      const blocks = Math.ceil((seconds * fs) / BLOCK),
        left = new Float32Array(blocks * BLOCK),
        right = new Float32Array(blocks * BLOCK)
      for (let b = 0; b < blocks; b++) {
        at((b * BLOCK) / fs)
        s.render(l, r, also && Float32Array.from(l, (_, i) => also(b * BLOCK + i)))
        left.set(l, b * BLOCK)
        right.set(r, b * BLOCK)
      }
      return { left, right }
    },
  }
}
const run = (rpm: number, load: number) => ({ rpm, load, fuel: 1 })

test('the exhaust beats with every firing, and half orders tell the cylinders apart', () => {
  const uneven: Record<string, number> = {}
  for (const [kind, plate, fires] of [
    ['small', 3, 1.5],
    ['hatch', 4, 2],
    ['saloon', 12, 3],
    ['van', 20, 2],
  ] as [CarKind, number, number][]) {
    const { tail, turns } = engine(kind, plate, 1600, 0.6),
      at = (o: number) => db(order(tail, turns, o)),
      firing = Math.max(at(fires), at(2 * fires))
    // 1600 turns a minute: the pitch is what the crank says
    const seconds = tail.length / FS
    assert.ok(Math.abs((turns.at(-1)! - turns[0]) / seconds / (1600 / 60) - 1) < 0.02)
    // it beats with its own number of cylinders, not with another one's
    for (const other of [1.5, 2, 2.5, 3.5, 4.5, 5].filter(o => o % fires))
      assert.ok(firing > at(other) + 10, `${kind}: order ${other} at ${at(other).toFixed(0)} dB, firing at ${firing.toFixed(0)}`)
    const half = [0.5, 1, 1.5, 2, 2.5, 3, 3.5].filter(o => o % fires).map(at)
    uneven[kind] = Math.max(...half) - firing
    // between two half orders there is only noise
    const gap = [0.75, 1.25, 1.75, 2.25, 2.75].map(at).reduce((a, b) => a + b) / 5
    assert.ok(Math.max(...half) > gap + 6, `${kind}: half orders ${half.map(v => v.toFixed(0))}, between them ${gap.toFixed(0)}`)
  }
  assert.ok(uneven.saloon < uneven.hatch && uneven.saloon < uneven.small, `six cylinders run smoothest: ${JSON.stringify(uneven)}`)
})

test('no two firings are alike, and still the engine runs evenly', () => {
  const { tail } = engine('hatch', 4, 800, 0.06, 4),
    beat = FS / (800 / 30),
    each = Array.from({ length: 90 }, (_, k) => rms(tail, Math.round(k * beat), Math.round((k + 1) * beat))),
    mean = each.reduce((a, b) => a + b) / each.length,
    spread = Math.sqrt(each.reduce((a, b) => a + (b - mean) ** 2, 0) / each.length) / mean
  assert.ok(spread > 0.02 && spread < 0.4, `${spread}`)
})

test('full load is louder and brighter than rolling out at the same speed', () => {
  for (const [kind, plate] of ALL) {
    const c = car(kind, plate)
    c.set(run(3000, 1))
    c.play(1)
    const full = c.play(1).left
    c.set(run(3000, -0.9))
    c.play(1)
    const off = c.play(1).left,
      more = db(rms(full)) - db(rms(off)),
      bright = db(rms(above(full, 1500))) - db(rms(above(off, 1500)))
    assert.ok(more > 3 && more < 14, `${kind}: ${more.toFixed(1)} dB louder`)
    assert.ok(bright > 3, `${kind}: ${bright.toFixed(1)} dB brighter`)
  }
})

test('two cars of a kind are related, but not the same, and a diesel knocks', () => {
  const shape = (plate: number) => {
      const { tail, turns } = engine('hatch', plate, 2000, 0.5)
      return [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6].map(o => db(order(tail, turns, o)))
    },
    a = shape(4),
    b = shape(8)
  assert.ok(Math.abs(a[3] - b[3]) < 6, 'the firing itself is as loud')
  assert.ok(Math.max(...a.map((v, i) => Math.abs(v - b[i]))) > 3, 'but the faults are their own')
  assert.deepEqual(shape(4), a, 'the same car sounds the same tomorrow')
  const knock = (kind: CarKind, plate: number) => db(rms(engine(kind, plate, 800, 0.06).block))
  assert.ok(knock('estate', 9) > knock('hatch', 4) + 2, `${knock('estate', 9)} against ${knock('hatch', 4)}`)
})

/** By how many decibels an engine is louder than planned where the camera stands behind a car, and how far its sound is off the middle. */
function offPlan(kind: CarKind, plate: number) {
  const { loud } = engineOf(kind, plate),
    c = car(kind, plate)
  c.set({ noseAt: 9.2, tailAt: 5.4, height: 2.3, wallR: 9, gear: 3 })
  return (rpm: number, load: number) => {
    c.set(run(rpm, load))
    c.play(0.5)
    const { left, right } = c.play(0.9)
    return [lufs(left, right) - loud - plan(rpm, load) - db(MASTER), left.reduce((a, b) => a + b, 0) / left.length]
  }
}
test('every engine is as loud as planned at every speed and load, and has no steady offset', () => {
  for (const [kind, plate] of ALL) {
    const { level, top } = engineOf(kind, plate),
      at = offPlan(kind, plate)
    let worst = 0
    const better = LOADS.map((load, n) =>
      SPEEDS.map((rpm, i) => {
        const [off, offset] = at(rpm, load)
        if (rpm <= top) worst = Math.max(worst, Math.abs(off))
        assert.ok(Math.abs(offset) < 2e-3, `${kind}: offset ${offset}`)
        return +(level[n][i] + off).toFixed(1)
      }),
    )
    assert.ok(worst < 2.6, `${kind} is ${worst.toFixed(1)} dB beside the plan. In motor.ts, level: ${JSON.stringify(better)}`)
  }
})

test('the loudspeakers of a laptop, which have nothing below 200 Hz, still carry an engine that pulls', () => {
  for (const [kind, plate] of ALL) {
    const c = car(kind, plate)
    for (const rpm of [1600, 2500, 4000]) {
      c.set({ ...run(rpm, 1), noseAt: 9.2, tailAt: 5.4, height: 2.3, gear: 3 })
      c.play(0.5)
      const { left, right } = c.play(1),
        lost = lufs(speaker(left, 200), speaker(right, 200)) - lufs(left, right)
      // the van fires only 53 times a second down there, and most of its pull is lower still
      assert.ok(lost > (kind === 'van' && rpm < 2000 ? -5.9 : -5), `${kind} ${plate} at ${rpm}: ${lost.toFixed(1)} LU`)
    }
  }
})

test('at full gas an engine beats and has a pitch, and does not hiss: what clatters is over before the next cylinder fires', () => {
  for (const [kind, plate] of [...ALL, ['van', 7], ['hatch', 10]] as [CarKind, number][]) {
    const c = car(kind, plate)
    for (const rpm of [2500, 3900]) {
      c.set({ ...run(rpm, 1), noseAt: 9.2, tailAt: 5.4, height: 2.3, gear: 3 })
      c.play(0.5)
      // about what an ear makes of it, which takes little notice of low notes
      const x = speaker(c.play(2).left, 500),
        hiss = (rms(speaker(speaker(x, 2000), 2000)) / rms(x)) ** 2,
        cycle = (120 / rpm) * FS
      let alike = 0
      for (let lag = Math.floor(cycle * 0.985); lag < cycle * 1.015; lag++) {
        let sum = 0
        for (let i = lag; i < x.length; i++) sum += x[i] * x[i - lag]
        alike = Math.max(alike, sum / (x.length - lag) / rms(x) ** 2)
      }
      assert.ok(hiss < 0.23, `${kind} ${plate} at ${rpm}: ${(100 * hiss).toFixed(0)} % above two kilohertz`)
      assert.ok(alike > 0.24, `${kind} ${plate} at ${rpm}: one cycle is like the next by ${alike.toFixed(2)} only`)
    }
  }
})

test('with closed eyes one tells apart who pulls away; the diesels are relatives, but not twins', () => {
  // what is in every third of an octave from 50 Hz to 10 kHz, against the whole
  const colour = (kind: CarKind, plate: number) => {
      const c = car(kind, plate)
      c.set({ ...run(3500, 1), noseAt: 9.2, tailAt: 5.4, height: 2.3, gear: 3 })
      c.play(0.5)
      const { left, right } = c.play(1),
        x = speaker(
          left.map((v, i) => (v + right[i]) / 2),
          200,
        ),
        whole = rms(above(x, 60))
      return Array.from({ length: 23 }, (_, i) => {
        const f = 56 * 2 ** (i / 3),
          w = (2 * Math.PI * f) / FS,
          a = Math.sin(w) / 8.6
        let y1 = 0,
          y2 = 0,
          x1 = 0,
          x2 = 0,
          sum = 0
        for (const v of x) {
          const y = (a * (v - x2) + 2 * Math.cos(w) * y1 - (1 - a) * y2) / (1 + a)
          x2 = x1
          x1 = v
          y2 = y1
          y1 = y
          sum += y * y
        }
        return Math.max(-45, db(Math.sqrt(sum / x.length) / whole))
      })
    },
    // the louder a band is in either of them, the more it counts
    apart = (a: number[], b: number[]) => {
      let sum = 0,
        all = 0
      a.forEach((v, i) => {
        const w = 10 ** (Math.max(v, b[i]) / 20)
        sum += w * Math.abs(v - b[i])
        all += w
      })
      return sum / all
    },
    who = ALL.map(([kind, plate]) => ({
      name: `${kind} ${plate}`,
      van: kind === 'van',
      diesel: engineOf(kind, plate).diesel,
      c: colour(kind, plate),
    }))
  who.forEach((a, i) => {
    for (const b of who.slice(0, i)) {
      const d = apart(a.c, b.c)
      assert.ok(d > (a.van && !b.diesel ? 2.8 : 1.5), `${a.name} and ${b.name}: only ${d.toFixed(1)} dB`)
    }
  })
})

test('lifting off is no fall into a hole: between the loads of the table engines keep to the plan as well', () => {
  for (const [kind, plate] of [
    ['hatch', 6],
    ['van', 20],
  ] as [CarKind, number][]) {
    const at = offPlan(kind, plate)
    for (const rpm of [1200, 2700])
      for (const load of [-0.7, -0.35, 0.15, 0.6]) {
        const [off] = at(rpm, load)
        assert.ok(Math.abs(off) < 2.6, `${kind} at ${rpm} and load ${load}: ${off.toFixed(1)} dB beside the plan`)
      }
  }
})

test('no car is louder than its twins only because of its number plate', () => {
  for (const kind of ['small', 'suv'] as CarKind[])
    for (const plate of [10, 15, 42, 44]) {
      const at = offPlan(kind, plate)
      for (const [rpm, load] of [
        [800, 0.06],
        [1800, -0.1],
        [2700, 1],
      ]) {
        const [off] = at(rpm, load)
        assert.ok(Math.abs(off) < 3, `${kind} ${plate} at ${rpm} and load ${load}: ${off.toFixed(1)} dB beside the plan`)
      }
    }
})

test('silent when off: before the key turns, and again after it has run down', () => {
  const c = car('hatch', 4)
  assert.equal(peak(c.play(0.5).left), 0)
  c.set(run(820, 0.06))
  assert.ok(rms(c.play(1).left) > 0.01)
  c.play(0.7, t => c.set({ rpm: Math.max(0, 820 - 1300 * t), load: 0, fuel: 0 }))
  c.play(1)
  assert.ok(peak(c.play(0.5).left) < 1e-4, 'something keeps humming')
  c.play(3)
  assert.equal(peak(c.play(0.5).left), 0)
})

test('the first turn of the crank is no bang', () => {
  for (const kind of ['small', 'saloon', 'van'] as CarKind[]) {
    const c = car(kind, 4)
    c.set({ starter: 1 })
    const { left } = c.play(0.6, t => c.set({ rpm: 245 * (1 - Math.exp(-14 * t)) }))
    assert.ok(peak(left) < 0.3, `${kind}: ${peak(left)}`)
    assert.ok(rms(left, FS * 0.2) > 0.003, `${kind}: the starter is not to be heard`)
  }
})

test('whoever stands behind the car hears the starter about as loud as the engine that then idles', () => {
  for (const [kind, plate] of ALL) {
    const c = car(kind, plate)
    c.set({ rpm: 230, fuel: 0, load: 0, starter: 1 })
    c.play(0.15)
    const crank = c.play(0.3)
    c.set({ ...run(engineOf(kind, plate).idle, 0.06), starter: 0 })
    c.play(1.5)
    const idle = c.play(1),
      more = lufs(crank.left, crank.right) - lufs(idle.left, idle.right)
    assert.ok(more > -3.5 && more < 5, `${kind} ${plate}: ${more.toFixed(1)} LU`)
  }
})

test('whatever happens there are only sound numbers, never beyond the limit, at any sample rate', () => {
  for (const fs of [44100, 48000])
    for (const [kind, plate] of [
      ['small', 3],
      ['hatch', 6],
      ['saloon', 12],
      ['van', 20],
    ] as [CarKind, number][]) {
      const c = car(kind, plate, fs),
        dice = random(plate)
      let rpm = 800
      const { left, right } = c.play(6, t => {
        if (dice() < 0.05) {
          rpm = 700 + 6500 * dice()
          c.set({
            ...run(rpm, 2 * dice() - 1),
            gear: dice() < 0.2 ? -1 : 3,
            speed: dice() < 0.2 ? 0 : 55 * dice(),
            ground: Math.floor(dice() * GROUNDS.length),
            front: dice() < 0.3 ? 1 : 0,
            rear: dice() < 0.3 ? 1 : 0,
            brake: dice() < 0.3 ? 1 : 0,
            hand: dice() < 0.5 ? 1 : 0,
            touch: dice() < 0.2 ? 0 : 1,
            joltF: 2 * dice() - 1,
            joltR: 2 * dice() - 1,
            scrape: dice() < 0.2 ? 1 : 0,
            inside: dice() < 0.4 ? 1 : 0,
            noseAt: 30 * dice(),
            tailAt: 30 * dice(),
            nosePan: 2 * dice() - 1,
            tailPan: 2 * dice() - 1,
            behind: 2 * dice() - 1,
            wallL: 60 * dice(),
            wallR: 60 * dice(),
          })
          if (dice() < 0.3) c.tell('crash', dice(), 2 * dice() - 1, dice() < 0.5)
          if (dice() < 0.3) c.tell('door', dice() < 0.5, 0.3 * dice())
          if (dice() < 0.3) c.tell('horn', dice() < 0.5)
        }
        if (t > 3 && t < 3.003) c.tell('car', kind, plate + 2)
      })
      for (const x of [left, right]) {
        assert.ok(x.every(Number.isFinite), `${kind} at ${fs}: not a number`)
        assert.ok(peak(x) <= 0.9, `${kind} at ${fs}: ${peak(x)}`)
        assert.ok(rms(x) > 0.01)
      }
    }
})

test('whatever breaks in there falls silent and starts again, and never gets out', () => {
  const c = car('hatch', 6),
    usual = { ...run(2500, 0.6), speed: 12, ground: 1, front: 0.5, inside: 0, noseAt: 9, tailAt: 6 }
  c.set(usual)
  c.play(1)
  const before = db(rms(c.play(0.5).left)),
    heals = (what: string) => {
      const { left, right } = c.play(1)
      for (const x of [left, right]) assert.ok(x.every(Number.isFinite) && peak(x) <= 0.9, `${what}: up to ${peak(x)}`)
      const after = db(rms(c.play(0.4).left))
      assert.ok(Math.abs(after - before) < 3, `${what}: ${after.toFixed(1)} dB afterwards, ${before.toFixed(1)} before`)
    }
  // the game sends rubbish
  for (const dial of ['rpm', 'load', 'speed', 'noseAt', 'inside'] as Dial[])
    for (const v of [NaN, Infinity, 1e30, -1e30]) {
      c.set({ [dial]: v })
      const { left } = c.play(0.03)
      assert.ok(left.every(Number.isFinite) && peak(left) <= 0.9)
      c.set(usual)
      heals(`${dial} ${v}`)
    }
  // something in the sum goes wrong
  const { engine, road, echo } = c.sound as unknown as Record<string, Record<string, Float64Array | number>>
  ;(engine.gas as Float64Array)[1] = NaN
  heals('pressure')
  ;(engine.gas as Float64Array)[1] = 1e12
  heals('explosion')
  road.v = NaN
  heals('road')
  ;(echo.near as Float64Array)[0] = NaN
  heals('echo')
})

test('one car turns into another without a click', () => {
  const c = car('hatch', 4)
  c.set(run(2200, 0.5))
  c.play(1)
  const usual = click(c.play(1).left)
  c.tell('car', 'van', 20)
  // its diesel knocks harder than the petrol engine before it, so only the change itself is compared, and then the van with itself
  const turn = c.play(0.5).left
  assert.ok(click(turn.subarray(0, FS * 0.04)) < usual * 1.3)
  assert.ok(click(turn) < click(c.play(1).left) * 1.3)
  // it is the other one now, and still makes itself heard
  assert.equal(c.sound['engine'].spec.fire.length, 4)
  assert.ok(rms(c.play(0.5).left) > 0.01)
})

test('houses throw back what sounds between them: a narrow street more than a square', () => {
  const answer = (wall: number, shut: number) => {
      const c = car('hatch', 4)
      c.set({ wallL: wall, wallR: wall, shut })
      c.play(1.5, undefined, () => 1e-6)
      // a step: three milliseconds of noise, dry
      const dice = random(5)
      return c.play(0.7, undefined, i => (i > 0 && i < 150 ? dice() - 0.5 : 1e-6)).left
    },
    street = answer(4, 0.6),
    square = answer(45, 0.12),
    // sound needs 23 milliseconds to a wall four metres away and back; the player keeps everything for one block
    first = Math.round(((2 * 4) / 343) * FS) + BLOCK
  assert.ok(peak(street, 0, first * 0.9) < 0.1 * peak(street), 'an answer before the wall was reached')
  assert.ok(db(rms(street)) > db(rms(square)) + 9, `${db(rms(street)).toFixed(1)} and ${db(rms(square)).toFixed(1)} dB`)
  assert.ok(db(rms(street, FS * 0.4)) < db(rms(street, 0, FS * 0.1)) - 15, 'and it dies away')
})

test('every ground sounds different, louder the faster one drives, and nothing rolls while the car stands', () => {
  const heard = GROUNDS.map((_, ground) => {
    const c = car('hatch', 4)
    c.set({ ground, speed: 0 })
    assert.equal(peak(c.play(0.3).left), 0)
    const at = (speed: number) => {
      c.set({ speed })
      c.play(0.6)
      const { left } = c.play(1)
      return [db(rms(left)), db(rms(above(left, 1500)))]
    }
    const slow = at(5),
      fast = at(20)
    // water splashes at walking pace already
    assert.ok(
      fast[0] > slow[0] + (GROUNDS[ground] === 'water' ? 1 : 4),
      `${GROUNDS[ground]}: ${slow[0].toFixed(1)} and ${fast[0].toFixed(1)} dB`,
    )
    return slow
  })
  const [smooth, sett, slab, gravel] = heard
  assert.ok(sett[0] > smooth[0] + 4 && sett[0] > slab[0] + 3, `setts are the loudest pavement: ${heard.map(h => h[0].toFixed(1))}`)
  assert.ok(gravel[1] > smooth[1] + 6, 'gravel crunches')
})

test('tyres, horn, knocks and doors are heard on top of an idling engine', () => {
  const c = car('hatch', 4)
  c.set(run(820, 0.06))
  c.play(1)
  const idle = rms(c.play(1).left),
    louder = (what: string, k: number, f: () => void, end = () => {}) => {
      f()
      const v = rms(c.play(0.3).left)
      assert.ok(v > idle * k, `${what}: ${(db(v) - db(idle)).toFixed(1)} dB over idle`)
      end()
      c.play(2)
    }
  louder(
    'squeal',
    2,
    () => c.set({ speed: 14, front: 1, rear: 1 }),
    () => c.set({ speed: 0, front: 0, rear: 0 }),
  )
  louder(
    'horn',
    3,
    () => c.tell('horn', true),
    () => c.tell('horn', false),
  )
  louder('hard crash', 3, () => c.tell('crash', 1, 0, true))
  louder('kerb', 1.3, () => c.set({ joltF: 0.8 }))
  louder('door', 1.2, () => c.tell('door', true, 0))
})

test('a wall one scrapes along is heard over full gas, outside and inside, the more the harder and faster, and comes and goes softly', () => {
  for (const [kind, plate] of [ALL[1], ALL[7]])
    for (const inside of [0, 1]) {
      const c = car(kind, plate),
        // what lies above one kilohertz
        high = (x: Float32Array) => db(rms(speaker(speaker(x, 1000), 1000))),
        at = (scrape: number, speed: number) => {
          c.set({ scrape, speed })
          c.play(0.5)
          return high(c.play(1).left)
        }
      c.set({ ...run(3000, 1), inside, gear: 2, speed: 11 })
      c.play(1)
      const free = c.play(1).left,
        begins = c.play(0.3, () => c.set({ scrape: 0.4 })).left,
        slow = at(0.2, 5),
        hard = at(0.4, 11),
        ends = c.play(0.6, () => c.set({ scrape: 0 })).left,
        name = `${kind} ${inside ? 'inside' : 'outside'}`
      assert.ok(hard > high(free) + 2, `${name}: ${(hard - high(free)).toFixed(1)} dB more`)
      assert.ok(hard > slow + 1, `${name}: ${hard.toFixed(1)} dB fast, ${slow.toFixed(1)} dB slowly`)
      // it takes some hundredths of a second to be there, and more to be gone
      const early = high(begins.subarray(0, FS * 0.01)) - high(begins.subarray(FS * 0.15))
      assert.ok(early < 1, `${name}: starts ${early.toFixed(1)} dB louder than it goes on`)
      assert.ok(Math.abs(high(ends.subarray(FS * 0.45)) - high(free)) < 1.5, `${name}: does not end`)
    }
  // and by itself: no step at the start, silence at the end
  const c = car('hatch', 4)
  c.set({ scrape: 0.5, speed: 11 })
  const { left } = c.play(0.2),
    whole = rms(left, FS * 0.15)
  assert.ok(rms(left, BLOCK, 3 * BLOCK) < 0.4 * whole, 'it is there at once')
  c.set({ scrape: 0, speed: 0 })
  c.play(3)
  assert.ok(peak(c.play(0.5).left) < 1e-4, 'it goes on while the car stands')
})

test('inside it is duller, and changing the view is smooth', () => {
  const c = car('hatch', 4)
  c.set({ ...run(3000, 0.8), speed: 15 })
  c.play(1)
  const out = c.play(1).left
  c.set({ inside: 1 })
  const change = c.play(0.5).left,
    inside = c.play(1).left
  const share = (x: Float32Array) => db(rms(above(x, 1500))) - db(rms(x))
  assert.ok(share(inside) < share(out) - 4, `${share(inside).toFixed(1)} and ${share(out).toFixed(1)} dB`)
  // no hole and no bump on the way
  const usual = [rms(out), rms(inside)]
  for (let t = 0; t < 0.4; t += 0.05) {
    const v = rms(change, Math.round(t * FS), Math.round((t + 0.05) * FS))
    assert.ok(v > Math.min(...usual) * 0.55 && v < Math.max(...usual) * 1.7, `${db(v)} between ${usual.map(db)}`)
  }
})

test('low notes are as loud at one ear as at the other, and high ones are all around', () => {
  const ears = (inside: number, [kind, plate]: [CarKind, number], from: number, to: number) => {
    const c = car(kind, plate)
    c.set({ ...run(1200, 1), inside })
    c.play(0.5)
    const o = c.play(4, t => c.set({ rpm: 1200 + 700 * t })),
      only = (x: Float32Array) => {
        const high = above(x, from),
          rest = above(high, to)
        return high.map((v, i) => v - rest[i])
      }
    return [only(o.left), only(o.right)]
  }
  for (const inside of [0, 1])
    for (const which of [ALL[1], ALL[3], ALL[4]]) {
      const [l, r] = ears(inside, which, 30, 150),
        name = `${which[0]} ${inside ? 'inside' : 'outside'}`
      for (let a = 0; a < l.length; a += FS / 2) {
        const b = Math.min(l.length, a + FS / 2),
          more = db(rms(r, a, b) / rms(l, a, b))
        assert.ok(Math.abs(more) < 3, `${name}, after ${a / FS} s: ${more.toFixed(1)} dB more on the right`)
      }
      // a single loudspeaker gets both
      const one = l.map((v, i) => (v + r[i]) / 2),
        loss = db(rms(one) / Math.hypot(rms(l), rms(r))) + 3
      assert.ok(loss > -0.6, `${name}: ${loss.toFixed(1)} dB on a single loudspeaker`)
      const [p, q] = ears(inside, which, 900, 3000),
        both = p.reduce((s, v, i) => s + v * q[i], 0) / p.length / (rms(p) * rms(q))
      assert.ok(both > 0.2 && both < 0.9, `${name}: high notes are ${both.toFixed(2)} alike`)
    }
})
