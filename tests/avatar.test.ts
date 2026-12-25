// The two people one can play, from their real files: do they run on their feet, and do they sit in the cars the way people sit?
import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { MeshBVH } from 'three-mesh-bvh'
import { Avatar } from '../engine/avatar.ts'
import { PACE, type Who } from '../engine/pace.ts'
import { Physics } from '../engine/physics.ts'
import { Walker } from '../engine/walker.ts'
import type { World } from '../engine/world.ts'
import { CARS, cockpitOf, type CarKind } from '../kit/cars.ts'
import { readFigure } from '../pipeline/figure.ts'
import { place, soles } from '../pipeline/motion.ts'

const WHO: Who[] = ['man', 'woman'],
  KINDS = Object.keys(CARS) as CarKind[],
  DT = 1 / 60,
  V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  /** From car axes to the scene's. */
  scene = (p: readonly [number, number, number]) => V(p[0], p[2], -p[1]),
  file = (who: Who) => new URL(`../public/people/${who}.glb`, import.meta.url).pathname,
  read = async (who: Who) => {
    const b = fs.readFileSync(file(who)),
      g = await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer, '')
    // body, head and opacity, as the game names them when it gives them their textures
    g.scene.traverse(o => {
      const m = o as THREE.Mesh
      if (m.isMesh) m.name = (m.material as THREE.Material).name
    })
    return g
  },
  person = async (who: Who) => {
    const a = new Avatar()
    // everybody breathes from the same moment on, or a test passes today and fails tomorrow
    ;(a as unknown as { t: number }).t = 0
    return a.fit(await read(who), who)
  },
  /** Where a joint is, in metres. */
  joint = (a: Avatar, name: string) => {
    a.rig.solve()
    a.root.updateMatrixWorld(true)
    return a.rig.p[a.rig.id(name)].clone().applyMatrix4(a.root.children[0].matrixWorld)
  },
  /** Highest or lowest point of what one sees of somebody. */
  reach = (a: Avatar, up: 1 | -1, parts: string[]) => {
    let y = -1e9
    a.root.updateMatrixWorld(true)
    a.root.traverse(o => {
      const m = o as THREE.SkinnedMesh,
        v = V()
      if (!m.isSkinnedMesh || !parts.includes(m.name)) return
      m.skeleton.update()
      for (let i = 0; i < m.geometry.attributes.position.count; i++)
        y = Math.max(y, m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).y * up)
    })
    return y * up
  },
  deg = (r: number) => (r * 180) / Math.PI

test('both files have every clip the game asks for', async () => {
  for (const who of WHO)
    assert.deepEqual((await read(who)).animations.map(c => c.name).sort(), ['idle', 'jog', 'run', 'sit', 'sprint', 'walk'], who)
})
for (const who of WHO)
  test(`${who === 'man' ? 'Jan' : 'Lena'} drives every kind of car`, async () => {
    const a = await person(who)
    for (const kind of KINDS)
      for (const turn of [0, 0.6, -0.6, 1.9, -1.9]) {
        const seat = cockpitOf(kind),
          at = `${who} in the ${kind}, wheel at ${turn}`,
          p = (n: string) => joint(a, n)
        for (let i = 0; i < 40; i++) a.update(DT, 0, false, { seat, turn, v: 5 })
        // hips in the seat; short legs bring them forward and up
        const hip = p('L_Thigh').add(p('R_Thigh')).multiplyScalar(0.5).sub(scene(seat.hip))
        assert.ok(
          Math.abs(hip.x) < 0.01 && hip.y > -0.045 && hip.y < 0.035 && hip.z > -0.01 && hip.z < 0.065,
          `${at}: hips off by ${hip.toArray()}`,
        )
        // back and bottom touch the seat, whose shape hangs on the same hip point: see seat() in kit/carcabin.ts
        if (!turn) {
          const body = shell(a, ['body']),
            o = scene(seat.hip),
            gap = (p: THREE.Vector3, d: THREE.Vector3, seatAt: number) => {
              const hits = body.raycast(new THREE.Ray(p, d), THREE.DoubleSide).map(h => h.distance)
              return hits.length ? seatAt - Math.min(...hits) : 9
            },
            rest = [0.05, 0.15, 0.25, 0.35].map(y => {
              const z = 0.02 - y * Math.tan(0.37)
              return gap(o.clone().add(V(0.03, y, z)), V(0, 0, -1), z + 0.106 + Math.tan(0.385) * y)
            }),
            sit = gap(o.clone().add(V(0.09, 0.03, 0.1)), V(0, -1), 0.115)
          assert.ok(
            Math.min(...rest) > -0.045 && Math.max(...rest) < 0.03,
            `${at}: back ${rest.map(g => (g * 100).toFixed(1))} cm off the backrest`,
          )
          assert.ok(sit > -0.045 && sit < 0.005, `${at}: ${(sit * 100).toFixed(1)} cm above the cushion`)
        }
        // trunk leans back, head looks ahead
        const up = p('Neck').sub(p('L_Thigh').add(p('R_Thigh')).multiplyScalar(0.5)),
          back = deg(Math.atan2(-up.z, up.y))
        assert.ok(back > 9 && back < 26 && (turn || back > 19), `${at}: leans back ${back.toFixed(0)}°`)
        const face = p('LEye').add(p('REye')).multiplyScalar(0.5).sub(p('Head'))
        assert.ok(deg(Math.atan2(Math.abs(face.x), face.z)) < 25, `${at}: looks ${deg(Math.atan2(face.x, face.z)).toFixed(0)}° to the side`)
        // both fists around the rim, where they took hold of it
        const w = seat.wheel,
          mid = scene(w.at),
          rise = V(0, Math.cos(w.lean), Math.sin(w.lean)),
          rim = (q: THREE.Vector3) => {
            const d = q.clone().sub(mid),
              x = d.x,
              y = d.dot(rise),
              out = d.addScaledVector(V(1), -x).addScaledVector(rise, -y).length()
            return { off: Math.hypot(Math.hypot(x, y) - w.r, out), a: Math.atan2(y, x) }
          }
        for (const s of ['L', 'R']) {
          const tips = [1, 2, 3].map(f => rim(p(`${s}_Finger${f}2`)).off),
            palm = rim(p(`${s}_Finger2`).lerp(p(`${s}_Finger21`), 0.5)),
            want = (s === 'L' ? 0 : Math.PI) - turn,
            apart = Math.abs(((palm.a - want + 9 * Math.PI) % (2 * Math.PI)) - Math.PI)
          assert.ok(Math.max(...tips) < 0.032 && palm.off < 0.045, `${at}: ${s} hand ${(palm.off * 100).toFixed(1)} cm, fingers ${tips.map(t => (t * 100).toFixed(1))} cm from the rim`) // prettier-ignore
          assert.ok(apart < 0.45, `${at}: ${s} hand ${deg(apart).toFixed(0)}° from its place`)
          // elbows bent, and inside the door
          const [sh, el, ha] = ['UpperArm', 'Forearm', 'Hand'].map(n => p(`${s}_${n}`)),
            bend = 180 - deg(el.clone().sub(sh).angleTo(ha.clone().sub(el)))
          assert.ok(bend > 65 && bend < 150, `${at}: ${s} elbow at ${bend.toFixed(0)}°`)
          assert.ok(Math.abs(el.x) + 0.05 < CARS[kind].W / 2 - 0.07, `${at}: ${s} elbow at ${el.x.toFixed(2)} m, in the door`)
        }
        // feet: the right one on the accelerator, heels on the carpet, knees bent and below the rim's lower edge
        for (const [i, s] of [
          [0, 'R'],
          [1, 'L'],
        ] as const) {
          const ball = p(`${s}_Toe0`),
            to = scene(seat.feet[i]),
            knee =
              180 -
              deg(
                p(`${s}_Calf`)
                  .sub(p(`${s}_Thigh`))
                  .angleTo(p(`${s}_Foot`).sub(p(`${s}_Calf`))),
              )
          assert.ok(ball.distanceTo(to) < 0.06, `${at}: ${s} foot ${(ball.distanceTo(to) * 100).toFixed(1)} cm from its place`)
          assert.ok(knee > 85 && knee < 160, `${at}: ${s} knee at ${knee.toFixed(0)}°`)
        }
        const sole = reach(a, -1, ['body']) - seat.floor
        assert.ok(sole > -0.015 && sole < 0.04, `${at}: soles ${(sole * 100).toFixed(1)} cm above the floor`)
        // breathing in is what brings a head closest to the roof
        for (let k = 0; k < 4; k++) {
          for (let i = 0; i < 11; i++) a.update(0.1, 0, false, { seat, turn, v: 5 })
          const free = seat.roof - reach(a, 1, ['head', 'opacity'])
          assert.ok(free > 0.025, `${at}: head ${(free * 100).toFixed(1)} cm below the headlining`)
        }
      }
    // out again: no trace of the seat
    a.update(DT, 0)
    for (let i = 0; i < 60; i++) a.update(DT, 0)
    assert.ok(Math.abs(reach(a, -1, ['body'])) < 0.012, 'stands on the ground')
    const h = reach(a, 1, ['head', 'opacity'])
    assert.ok(h > 1.62 && h < 1.92, `stands ${h.toFixed(2)} m tall`)
    assert.ok(joint(a, 'L_Hand').y < 1 && joint(a, 'R_Hand').y < 1, 'lets the arms hang')
  })

/** Everything one sees of somebody as they are now, for rays. */
function shell(a: Avatar, parts: string[]) {
  const at: number[] = [],
    v = V()
  a.root.updateMatrixWorld(true)
  a.root.traverse(o => {
    const m = o as THREE.SkinnedMesh
    if (!m.isSkinnedMesh || !parts.includes(m.name)) return
    m.skeleton.update()
    for (const i of m.geometry.index!.array) at.push(...m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).toArray())
  })
  return new MeshBVH(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(at, 3)))
}
/** How much of a person, seen from all around, is a look through a gap at the inside of cloth or skin. */
function gaps(a: Avatar) {
  const tree = shell(a, ['body', 'head']),
    mid = tree.getBoundingBox(new THREE.Box3()).getCenter(V()),
    ray = new THREE.Ray()
  let seen = 0,
    into = 0
  for (const up of [-20, 10, 40])
    for (let around = 0; around < 360; around += 45) {
      const d = V(0, 0, 1).applyEuler(new THREE.Euler((up * Math.PI) / 180, (around * Math.PI) / 180, 0, 'YXZ')),
        side = V(0, 1).cross(d).normalize(),
        rise = d.clone().cross(side)
      for (let y = -1; y < 1; y += 0.01)
        for (let x = -0.7; x < 0.7; x += 0.01) {
          ray.origin.copy(mid).addScaledVector(d, -3).addScaledVector(side, x).addScaledVector(rise, y)
          ray.direction.copy(d)
          const first = tree.raycastFirst(ray, THREE.DoubleSide)
          if (!first) continue
          seen++
          // the game draws what faces the eye; something hidden right in front of that does no harm
          if (first.face!.normal.dot(d) > 0.02 && !tree.raycast(ray, THREE.FrontSide).some(h => h.distance < first.distance + 0.01)) into++
        }
    }
  return { seen, part: into / seen }
}
test('nobody can look into them, standing or at full speed', async () => {
  for (const who of WHO) {
    const a = await person(who)
    for (const speed of [0, PACE[who].fast]) {
      for (let i = 0; i < 80; i++) {
        a.root.position.z += speed * DT
        a.update(DT, speed)
      }
      const { seen, part } = gaps(a)
      assert.ok(seen > 40000 && part < 1e-4, `${who} at ${speed} m/s: ${(part * 1000).toFixed(2)} per mille of ${seen}`)
    }
  }
})
test("from the wheel one sees neither face nor hair of one's own, from outside both", async () => {
  for (const who of WHO) {
    const a = await person(who),
      chin = a.rig.rp[a.rig.id('Head')].y,
      drawn = () => {
        const out = { corners: 0, tail: 0, top: -1e9 }
        a.root.traverse(o => {
          const m = o as THREE.SkinnedMesh
          if (!m.isSkinnedMesh || !m.visible || m.name === 'body') return
          const { index, attributes, drawRange } = m.geometry
          for (let k = 0; k < Math.min(drawRange.count, index!.count); k++) {
            const i = index!.getX(k)
            out.corners++
            if (/Tail/.test(m.skeleton.bones[attributes.skinIndex.getX(i)].name)) out.tail++
            out.top = Math.max(out.top, attributes.position.getY(i))
          }
        })
        return out
      },
      whole = drawn()
    assert.ok(whole.top > chin + 15 && whole.tail > 0 === (who === 'woman'), `${who}: ${JSON.stringify(whole)}`)
    a.faceless = true
    const neck = drawn()
    assert.ok(neck.corners > 0 && neck.tail === 0 && neck.top < chin, `${who}: ${JSON.stringify(neck)}`)
    a.faceless = false
    assert.deepEqual(drawn(), whole, who)
  }
})

/** Goes ahead at `speed(t)`, really moving through the world, and keeps an eye on the soles. */
async function go(a: Avatar, seconds: number, speed: (t: number) => number) {
  const under = soles(await readFigure(file(a.who)), a.rig),
    out: { t: number; v: number; step: number; fall: boolean; feet: THREE.Vector3[][]; low: number[] }[] = []
  let z = 0
  for (let t = 0; t < seconds; t += DT) {
    const v = speed(t),
      was = a.step
    z += v * DT
    a.root.position.set(0, 0, z)
    a.update(DT, v)
    a.rig.solve()
    a.root.updateMatrixWorld(true)
    const feet = under.map(f => f.map(p => place(a.rig, p).applyMatrix4(a.root.children[0].matrixWorld)))
    out.push({ t, v, step: a.step, fall: a.footfall(was), feet, low: feet.map(f => Math.min(...f.map(p => p.y))) })
  }
  return out
}
for (const who of WHO)
  test(`${who === 'man' ? 'Jan' : 'Lena'} runs without sliding`, async () => {
    const a = await person(who),
      P = PACE[who]
    for (const v of [P.walk, 3, P.run, 6.5, P.fast]) {
      const r = (await go(a, 5, () => v)).slice(120),
        falls = r.filter(q => q.fall).length / (r.length * DT),
        slide: number[] = []
      // the point that touches the ground in two frames running must not have moved
      for (let i = 1; i < r.length; i++)
        for (const s of [0, 1]) {
          if (r[i].low[s] > 0.012 || r[i - 1].low[s] > 0.012) continue
          const ways = r[i].feet[s].flatMap((p, k) => (p.y < r[i].low[s] + 0.006 && r[i - 1].feet[s][k].y < 0.02 ? [p.clone().sub(r[i - 1].feet[s][k]).setY(0).length()] : [])) // prettier-ignore
          if (ways.length) slide.push(Math.min(...ways) / DT)
        }
      slide.sort((x, y) => x - y)
      const [mid, most] = [0.5, 0.85].map(k => slide[Math.floor(slide.length * k)])
      assert.ok(
        slide.length > 40 && mid < 0.05 && most < 0.12 * v,
        `${v} m/s: planted feet move at ${mid?.toFixed(2)}, at times ${most?.toFixed(2)} m/s`,
      )
      assert.ok(falls > (v < 2 ? 1.8 : 2.3) && falls < 4.45, `${v} m/s: ${falls.toFixed(1)} steps a second`)
      // long enough on the ground to carry somebody, and a walk has both feet down between two steps
      const down = (r.reduce((n, q) => n + q.low.filter(y => y < 0.01).length, 0) / r.length / falls) * 1000,
        both = r.filter(q => Math.max(...q.low) < 0.01).length / r.length
      if (v >= P.run) assert.ok(down > (v > P.run ? 95 : 135), `${v} m/s: a foot is down for ${down.toFixed(0)} ms`)
      if (v === P.walk) assert.ok(both > 0.1, `${v} m/s: both feet down ${(both * 100).toFixed(0)} % of the time`)
      // the sound of a step comes when a foot does
      r.forEach((q, i) => {
        if (q.fall && i > 3 && i < r.length - 3)
          assert.ok(Math.min(...r.slice(i - 3, i + 4).flatMap(k => k.low)) < 0.012, `${v} m/s: a step sounds in the air`)
      })
    }
    // from standing to full speed and back: always forwards, never one leg through the other
    const plan: [t: number, v: number][] = [[0, 0], [0.5, 0], [0.9, P.run], [2, P.run], [2.2, P.fast], [4, P.fast], [4.4, 0], [9, 0]], // prettier-ignore
      r = await go(a, 6, t => {
        const i = plan.findIndex(p => p[0] > t),
          [[t0, v0], [t1, v1]] = [plan[i - 1], plan[i]]
        return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)
      })
    for (let i = 1; i < r.length; i++) {
      const on = ((r[i].step - r[i - 1].step + 1.5) % 1) - 0.5
      // while standing the step may start from either leg
      if (r[i - 1].v > 0.3) assert.ok(on > -1e-6 && on < 0.06, `${r[i].t.toFixed(2)} s: the step jumps by ${on.toFixed(2)}`)
      const [l, q] = r[i].feet.map(f => f.reduce((x, p) => x + p.x, 0) / f.length)
      assert.ok(l - q > 0, `${r[i].t.toFixed(2)} s: the legs cross by ${((q - l) * 100).toFixed(1)} cm`)
    }
    const end = r.at(-1)!
    assert.ok(Math.max(...end.low) < 0.02 && Math.abs(end.feet[0][0].z - end.feet[1][0].z) < 0.3, 'comes to rest on both feet')
  })

/** Somebody on an empty square, moved by the keys as in the game. */
async function square(who: Who) {
  const bvh = new MeshBVH(mergeGeometries([new THREE.BoxGeometry(250, 1, 250).translate(125, -0.5, -125)])),
    block = { e: 0, n: 0, bvh, reach: new THREE.Box3(V(0, -20, -250), V(250, 20, 0)) },
    world = {
      origin: [0, 0],
      blockAt: (e: number, n: number) => (e >= 0 && e < 250 && n >= 0 && n < 250 ? block : undefined),
      pos: (e: number, n: number, h = 0) => V(e, h, -n),
      map: (p: THREE.Vector3) => [p.x, -p.z],
      heightAt: () => 0,
      surfaceUnder: () => 0,
    } as unknown as World,
    a = await person(who),
    w = new Walker(a, new Physics(world), world, { around: () => [] } as unknown as ConstructorParameters<typeof Walker>[3])
  return {
    a,
    /** Stands, then goes ahead for `n` frames. */
    ahead(n: number, pace: number) {
      w.place(V(125, 0.01, -125), 0)
      for (let i = 0; i < 24; i++) w.update(DT, V(), 0, false)
      for (let i = 0; i < n; i++) w.update(DT, V(0, 0, 1), pace, false)
    },
    /** One frame towards `way` degrees, or none. */
    frame(way: number | undefined, pace: number) {
      const r = ((way ?? 0) * Math.PI) / 180
      w.update(DT, way === undefined ? V() : V(Math.sin(r), 0, Math.cos(r)), way === undefined ? 0 : pace, false)
      a.rig.solve()
      return (n: string) => a.rig.p[a.rig.id(n)]
    },
  }
}
test('whoever turns back never puts one leg through the other', async () => {
  for (const who of WHO) {
    const { ahead, frame } = await square(who),
      P = PACE[who]
    for (const pace of [P.walk, P.run, P.fast])
      for (const way of [180, 90, -135])
        for (let k = 0; k < 6; k++) {
          ahead(72 + k * 5, pace)
          for (let i = 0; i < 50; i++) {
            const p = frame(way, pace),
              apart = p('L_Foot').x - p('R_Foot').x
            assert.ok(apart > 0, `${who}, ${pace} m/s, ${way}°, ${i} frames on: ankles cross by ${(-apart).toFixed(1)} cm`)
          }
        }
  }
})
test('whoever stops lets the arms fall and stands on one straight leg', async () => {
  for (const who of WHO) {
    const { ahead, frame } = await square(who)
    for (let k = 0; k < 6; k++) {
      ahead(72 + k * 5, PACE[who].run)
      let stiff = 0,
        knees: number[] = []
      for (let i = 0; i < 120; i++) {
        const p = frame(undefined, 0),
          bend = (a: string, b: string, c: string) =>
            deg(
              p(b)
                .clone()
                .sub(p(a))
                .angleTo(p(c).clone().sub(p(b))),
            )
        // a forearm held out level with an open elbow
        if (['L', 'R'].some(s => p(`${s}_Hand`).y > p(`${s}_Forearm`).y - 10 && p(`${s}_Hand`).z > p(`${s}_UpperArm`).z + 25 && bend(`${s}_UpperArm`, `${s}_Forearm`, `${s}_Hand`) < 80)) stiff++ // prettier-ignore
        knees = ['L', 'R'].map(s => bend(`${s}_Thigh`, `${s}_Calf`, `${s}_Foot`))
      }
      assert.ok(stiff <= 2, `${who} points ahead for ${stiff} frames`)
      assert.ok(Math.min(...knees) < 12, `${who} stands with knees bent by ${knees.map(b => b.toFixed(0))}°`)
    }
  }
})
