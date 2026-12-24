// The engine and the gearbox that follow the car: what a driver would notice at once if it were wrong.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { engineOf, GEARS, Motor } from '../engine/motor.ts'
import type { CarKind } from '../kit/cars.ts'
import { random } from '../kit/shapes.ts'

const DT = 1 / 60,
  CARS: [CarKind, number][] = [
    ['small', 3],
    ['hatch', 4],
    ['hatch', 6],
    ['estate', 9],
    ['saloon', 12],
    ['suv', 4],
    ['suv', 6],
    ['van', 20],
  ],
  each = (f: (kind: CarKind, plate: number) => void) => CARS.forEach(([k, p]) => f(k, p)),
  kmh = (v: number) => v / 3.6
/** A car whose engine has settled, standing still. */
function idling(kind: CarKind, plate: number) {
  const m = new Motor(engineOf(kind, plate))
  m.start()
  for (let i = 0; i < 240; i++) m.update(DT, 0, 0)
  return m
}
/** Drives `m` for `seconds`; speed and pedal may change with time. Returns every gear it went through. */
function drive(m: Motor, seconds: number, gas: number | ((t: number) => number), speed: number | ((t: number) => number), free = false) {
  const gears = [m.gear]
  for (let t = 0; t < seconds; t += DT) {
    m.update(DT, typeof gas === 'number' ? gas : gas(t), typeof speed === 'number' ? speed : speed(t), free)
    if (m.gear !== gears.at(-1)) gears.push(m.gear)
  }
  return gears
}

test('every kind of car has an engine, and the number plate decides about its small faults', () => {
  each((kind, plate) => {
    const e = engineOf(kind, plate)
    assert.deepEqual(engineOf(kind, plate), e)
    assert.notDeepEqual(engineOf(kind, plate + 2), e)
    assert.equal(e.header.length, e.fire.length)
  })
  assert.equal(engineOf('small', 3).fire.length, 3)
  assert.equal(engineOf('saloon', 3).fire.length, 6)
  for (const kind of ['estate', 'van'] as const) assert.ok(engineOf(kind, 3).diesel)
})

test('turning the key: the starter turns it, it catches, flares up once and settles', () => {
  each((kind, plate) => {
    const m = new Motor(engineOf(kind, plate)),
      phases: string[] = []
    m.start(0.5)
    let top = 0,
      ran = 0
    for (let t = 0; t < 4; t += DT) {
      const before = m.rpm
      m.update(DT, 0, 0)
      assert.ok(Math.abs(m.rpm - before) < 190, `${kind} jumped from ${before} to ${m.rpm}`)
      if (m.phase !== phases.at(-1)) phases.push(m.phase)
      if (m.phase === 'run' && !ran) ran = t
      top = Math.max(top, m.rpm)
    }
    assert.deepEqual(phases, ['wait', 'crank', 'run'])
    assert.ok(ran > 1 && ran < 1.4, `${kind} caught after ${ran.toFixed(2)} s`)
    assert.ok(top > 1250 && top < 1550, `${kind} flared to ${top.toFixed(0)}`)
    assert.ok(m.rpm > 745 && m.rpm < 905, `${kind} idles at ${m.rpm.toFixed(0)}`)
  })
})

test('with the foot down already, the engine is there in half the time', () => {
  const m = new Motor(engineOf('hatch', 4))
  m.start(0.95)
  let t = 0
  while (m.phase !== 'run') {
    m.update(DT, 1, 0)
    t += DT
  }
  assert.ok(t < 0.7, `${t.toFixed(2)} s`)
})

test('no hunting: at constant speed and pedal the gear stays', () => {
  each((kind, plate) => {
    for (const pedal of [0, 0.15, 0.4, 0.7, 1])
      for (let v = 5; v <= 130; v += 5) {
        const m = idling(kind, plate)
        // getting there, then five seconds to make up its mind
        drive(m, 4, pedal || 0.2, t => kmh((v * t) / 4))
        drive(m, 5, pedal, kmh(v))
        const gears = drive(m, 8, pedal, kmh(v))
        assert.equal(gears.length, 1, `${kind} at ${v} km/h, pedal ${pedal}: ${gears}`)
      }
  })
})

test('the engine stays within its limits and never jumps, whatever the driver does', () => {
  each((kind, plate) => {
    const m = idling(kind, plate),
      e = m.engine,
      dice = random(plate + 5)
    let v = 0,
      gas = 0,
      free = false,
      last = m.rpm
    for (let i = 0; i < 60 * 120; i++) {
      if (dice() < 0.02) gas = [-1, 0, 0, 0.4, 1, 1][Math.floor(dice() * 6)]
      if (dice() < 0.01) free = !free && dice() < 0.3
      // roughly what the car does with it
      v += (gas * v < 0 ? gas * 9 : gas * 4 - v * 0.09) * DT
      m.update(DT, gas, v, free)
      assert.ok(m.rpm > e.idle * 0.69 && m.rpm <= e.top + 250, `${kind}: ${m.rpm}`)
      assert.ok(Math.abs(m.rpm - last) < 11000 * DT + 1, `${kind} jumped from ${last} to ${m.rpm}`)
      assert.ok(m.load >= -1 && m.load <= 1)
      assert.ok(m.gear === -1 || (m.gear >= 1 && m.gear <= GEARS.length))
      last = m.rpm
    }
  })
})

test('changes up early when driven gently and at the top when floored; diesels sooner', () => {
  each((kind, plate) => {
    const peak = (pedal: number, pull: number) => {
        const m = idling(kind, plate)
        let top = 0,
          gear = 1
        for (let t = 0; m.gear < 3 && t < 40; t += DT) {
          m.update(DT, pedal, pull * t)
          if (m.gear === gear) top = Math.max(top, m.rpm)
          gear = m.gear
        }
        assert.equal(m.gear, 3, `${kind} never reached third`)
        return top
      },
      e = engineOf(kind, plate),
      less = e.diesel ? 1000 : 0
    const gentle = peak(0.3, 1.2),
      hard = peak(1, 3)
    assert.ok(gentle > 1500 && gentle < 2700 - less / 2, `${kind} gently: ${gentle.toFixed(0)}`)
    assert.ok(hard > 5500 - less * 1.3 && hard < 6200 - less, `${kind} flat out: ${hard.toFixed(0)}`)
  })
})

test('a gear change takes the load off for a moment and lets the engine drop', () => {
  const m = idling('hatch', 4)
  let t = 0
  for (; m.gear < 2; t += DT) m.update(DT, 1, 3.2 * t)
  const before = m.rpm
  let low = 1
  for (let k = 0; k < 0.5; k += DT, t += DT) {
    m.update(DT, 1, 3.2 * t)
    low = Math.min(low, m.load)
  }
  assert.ok(low < 0, `load fell to ${low}`)
  assert.ok(m.load > 0.9, 'and came back')
  assert.ok(m.rpm < before - 1500, `${before.toFixed(0)} to ${m.rpm.toFixed(0)}`)
})

test('floored at 50 it changes down, and braking to a stop ends in first', () => {
  each((kind, plate) => {
    const m = idling(kind, plate)
    drive(m, 6, 0.3, t => kmh(Math.min(50, 10 * t)))
    const gear = m.gear,
      rpm = m.rpm
    assert.ok(gear >= 3, `${kind} cruises in ${gear}`)
    drive(m, 1.5, 1, kmh(50))
    assert.ok(
      m.gear < gear && m.rpm > rpm + (m.engine.diesel ? 400 : 1000),
      `${kind}: ${gear} at ${rpm.toFixed(0)}, then ${m.gear} at ${m.rpm.toFixed(0)}`,
    )
    const down = drive(m, 4, -1, t => Math.max(0.7, kmh(50) - 5 * t))
    down.reduce((a, b) => (assert.ok(b < a, `${kind} changed ${down}`), b))
    drive(m, 2, 0, 0)
    assert.equal(m.gear, 1)
    assert.ok(Math.abs(m.rpm - m.engine.idle) < 40)
  })
})

test('lifting off is engine braking, and quieter the slower it gets', () => {
  const m = idling('hatch', 4)
  drive(m, 5, 1, t => 4 * t)
  drive(m, 0.6, 0, 19)
  assert.ok(m.load < -0.6, `${m.load}`)
  drive(m, 6, 0, 2)
  assert.ok(m.load > -0.2, `${m.load}`)
})

test('reverse', () => {
  each((kind, plate) => {
    const m = idling(kind, plate)
    drive(m, 1.5, -1, t => -2 * t)
    assert.equal(m.gear, -1)
    assert.ok(m.rpm > 1400, `${kind}: ${m.rpm}`)
    drive(m, 1, 1, t => Math.min(0, -3 + 8 * t))
    drive(m, 1, 1, t => 3 * t)
    assert.ok(m.gear >= 1)
  })
})

test('as fast as it goes backwards no engine reaches its limiter, and without gas nothing cuts it off', () => {
  each((kind, plate) => {
    const m = idling(kind, plate)
    drive(m, 4, -1, t => Math.max(-11, -3 * t))
    assert.ok(m.rpm < m.engine.top - 100, `${kind}: ${m.rpm.toFixed(0)} of ${m.engine.top}`)
    // far too fast, as down a hill, with the foot off: steady engine braking
    drive(m, 1.5, 0, -14)
    for (let t = 0; t < 1; t += DT) {
      m.update(DT, 0, -14)
      assert.ok(m.load < -0.6, `${kind}: load ${m.load.toFixed(2)}`)
    }
  })
})

test('letting go of the reverse key just as the car stands changes gear once, not twice', () => {
  each((kind, plate) => {
    // the pedal is let go up to a quarter of a second after the car has come to stand
    for (let late = 0; late <= 0.5; late += 0.05) {
      const m = idling(kind, plate)
      drive(m, 4, 0.4, t => 2 * t)
      const gears: [number, number][] = []
      for (let t = 0; t < 3; t += DT) {
        const { gear } = m,
          stood = 8 / 6
        m.update(DT, t < stood + late ? -1 : 0, Math.max(0, 8 - 6 * t))
        if (m.gear !== gear) gears.push([t, m.gear])
      }
      for (let i = 1; i < gears.length; i++)
        assert.ok(
          gears[i][0] - gears[i - 1][0] > 0.6 || gears[i][1] > 0 === gears[i - 1][1] > 0,
          `${kind}, ${late.toFixed(2)} s late: ${gears}`,
        )
    }
  })
})

test('whoever brakes to a stop does not mean reverse yet', () => {
  each((kind, plate) => {
    const m = idling(kind, plate)
    drive(m, 5, 0.4, t => 2 * t)
    // the pedal stays down for a fifth of a second longer than it takes to stop
    const down = drive(m, 1.8, -1, t => Math.max(0, 10 - 6 * t))
    assert.ok(!down.includes(-1), `${kind}: ${down}`)
    assert.ok(drive(m, 0.6, -1, 0).includes(-1), `${kind} never goes backwards`)
  })
})

test('a keyboard knows only all or nothing, and still the gearbox keeps calm', () => {
  each((kind, plate) => {
    const m = idling(kind, plate),
      changes: number[] = []
    let v = 0,
      gas = 1
    for (let t = 0; t < 45; t += DT) {
      if (v < kmh(46)) gas = 1
      else if (v > kmh(52)) gas = 0
      v += (gas ? 3.4 - v * 0.08 : -0.7) * DT
      const { gear } = m
      m.update(DT, gas, v)
      if (m.gear !== gear && t > 10) changes.push(t)
    }
    assert.ok(changes.length < 14, `${kind} changed ${changes.length} times`)
    for (let i = 1; i < changes.length; i++)
      assert.ok(changes[i] - changes[i - 1] > 0.8, `${kind}: twice within ${(changes[i] - changes[i - 1]).toFixed(2)} s`)
  })
})

test('wheels in the air run up to the limiter and bounce off it', () => {
  each((kind, plate) => {
    const m = idling(kind, plate),
      { top } = m.engine
    drive(m, 1.6, 1, 8, true)
    let hi = 0,
      lo = 1e9
    for (let t = 0; t < 1; t += DT) {
      m.update(DT, 1, 8, true)
      hi = Math.max(hi, m.rpm)
      lo = Math.min(lo, m.rpm)
    }
    assert.ok(hi > top - 60 && hi < top + 250, `${kind}: up to ${hi.toFixed(0)}, limiter at ${top}`)
    assert.ok(lo < hi - 60, `${kind} hangs at ${lo.toFixed(0)}`)
  })
})

test('switched off it runs down to nothing', () => {
  const m = idling('van', 20)
  m.stop()
  let t = 0,
    last = m.rpm
  while (m.phase !== 'off') {
    m.update(DT, 1, 5)
    assert.ok(m.rpm <= last)
    last = m.rpm
    t += DT
  }
  assert.ok(t > 0.3 && t < 1.2, `${t.toFixed(2)} s`)
  assert.equal(m.rpm, 0)
})
