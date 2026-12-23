import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bikeModel, BIKE_KINDS } from '../kit/bikes.ts'
import { CAR_KINDS, carModel, wheel } from '../kit/cars.ts'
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
  for (const k of CAR_KINDS) for (const d of [0, 1, 2] as const) sound(`${k} ${d}`, carModel(k, d, false).body.pack())
  sound('wheel', wheel(0.31, 2, 3).pack())
})
test('bikes', () => {
  for (const k of BIKE_KINDS)
    for (const d of [0, 1, 2] as const) {
      const b = bikeModel(k, d, true) as any
      sound(`${k} ${d}`, (b.body ?? b).pack())
    }
})
