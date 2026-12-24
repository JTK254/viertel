import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bikeModel, BIKE_KINDS } from '../kit/bikes.ts'
import * as parts from '../kit/carparts.ts'
import { CAR_KINDS, carModel, CARS, cockpitOf } from '../kit/cars.ts'
import { broken, insideOut } from '../kit/lint.ts'
import { Mesh, type Packed } from '../kit/mesh.ts'
import { PROPS } from '../kit/props.ts'
import { random } from '../kit/shapes.ts'
import { SPECIES } from '../kit/species.ts'
import { growTree } from '../kit/trees.ts'

const sound = (name: string, p: Packed) => {
  assert.equal(broken(p), 0, `${name} has vertices that are not numbers`)
  const r = insideOut(p)
  assert.equal(r.bad, 0, `${name}: ${r.bad} of ${r.all} triangles are inside out, the first at ${r.at?.map(v => v.toFixed(2))}`)
}
test('props are closed the right way round', () => {
  for (const [k, p] of Object.entries(PROPS) as [string, any][]) {
    const m = new Mesh()
    m.solid = false
    p.make(m, random(k))
    sound(k, m.pack())
  }
})
test('trees', () => {
  for (const k of SPECIES)
    for (const d of [0, 1] as const) {
      const t = growTree(k, 0, d)
      sound(k, t.wood.pack())
      assert.ok(t.leaves.pos.length > 0, `${k} has no leaves`)
      assert.ok(!Array.from(t.leaves.pos).some(v => !Number.isFinite(v)), `${k} leaves`)
    }
})
test('cars', () => {
  for (const k of CAR_KINDS)
    for (const d of [0, 1, 2, 3] as const) {
      sound(`${k} ${d}`, carModel(k, d).body.pack())
      const c = carModel(k, d, false) // the one somebody drives
      sound(`${k} ${d} without wheels`, c.body.pack())
      sound(`${k} ${d} glass`, c.glass.pack())
      for (const [l, m] of Object.entries(c.lamps!)) sound(`${k} ${d} ${l} lamp`, m.pack())
    }
})
test('parts of cars', () => {
  for (const d of [0, 1, 2, 3] as const) {
    for (const k of CAR_KINDS) {
      const { R } = CARS[k]
      for (const front of [true, false]) {
        sound(`wheel ${k} ${d}`, parts.wheel(R, d, k, front).pack())
        const b = parts.brake(R, d, front)
        sound(`brake disc ${k} ${d}`, b.disc.pack())
        sound(`caliper ${k} ${d}`, b.caliper.pack())
      }
      for (const on of [true, false]) {
        const m = new Mesh()
        m.solid = false
        parts.cabin(m, k, d, on)
        sound(`cabin ${k} ${d}`, m.pack())
      }
      sound(`steering wheel ${k} ${d}`, parts.steeringWheel(cockpitOf(k).wheel.r, d).pack())
    }
    sound(`mirror ${d}`, parts.mirror(d).pack())
    sound(`wiper ${d}`, parts.wiper(0.33, 0.56, d).pack())
    sound(`tow hook cover ${d}`, parts.towCover(d).pack())
    for (const a of ['rod', 'fin'] as const) sound(`aerial ${a} ${d}`, parts.aerial(a, d).pack())
    for (const e of ['round', 'oval'] as const) sound(`exhaust ${e} ${d}`, parts.exhaust(e, d).pack())
  }
  for (const k of CAR_KINDS) sound(`hands ${k}`, parts.hands(k).mesh.pack())
})
test('bikes', () => {
  for (const k of BIKE_KINDS)
    for (const d of [0, 1, 2] as const) {
      const b = bikeModel(k, d, true) as any
      sound(`${k} ${d}`, (b.body ?? b).pack())
    }
})
