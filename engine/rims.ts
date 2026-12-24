// The rims of the car somebody drives. From a few turns a second on, every picture shows the spokes at quite another place than the last one,
// and a wheel seems to flicker or to run backwards. So the spokes fade, and rings take their place that are as dense and as bright as the
// spokes are at that distance from the hub: what an eye sees of a fast wheel.
import * as THREE from 'three'
import { wheelDust } from '../kit/carpack.ts'
import { ONLY } from '../kit/cars.ts'
import { LAYER, rgb } from '../kit/materials.ts'
import type { Fleet } from './fleet.ts'

const RINGS = 32,
  STEPS = 120,
  ROUND = 60,
  /** Turns per second at which the spokes begin to fade, and at which they are gone. */ FADE = [3.5, 8],
  codes = ONLY.rim.map(w => Math.round((w - 1) * 127)),
  codeOf = (g: THREE.BufferGeometry) => (g.getAttribute('wear') as THREE.InterleavedBufferAttribute).data.array,
  place = new THREE.Matrix4(),
  turn = new THREE.Matrix4(),
  flip = new THREE.Matrix4().makeRotationY(Math.PI)

/** Tells which corners of a wheel belong to a rim, or to the rim of one design. A wheel that comes in one design only has no marks: there it is
 *  whatever is made of lacquer. */
function rimOf(wheel: THREE.BufferGeometry, designs = codes) {
  const mark = codeOf(wheel),
    tint = wheel.getAttribute('tint').array,
    marked = wheel.index!.array.some(v => codes.includes(mark[v * 4 + 3]))
  return (v: number) => (marked ? designs.includes(mark[v * 4 + 3]) : tint[v * 4 + 3] === LAYER.lacquer)
}
/** Part of a wheel: only its rims, or everything else, which looks the same however fast it turns. */
export function partOf(wheel: THREE.BufferGeometry, rims: boolean) {
  const g = new THREE.BufferGeometry(),
    rim = rimOf(wheel),
    idx = wheel.index!.array
  for (const n in wheel.attributes) g.setAttribute(n, wheel.attributes[n])
  return g.setIndex(Array.from(idx).filter((_, i) => rim(idx[i - (i % 3)]) === rims))
}

export class Rims {
  group = new THREE.Group()
  private spokes: THREE.InstancedMesh
  private rings: THREE.InstancedMesh
  private fleet: Fleet
  /** `wheel` stands upright with the axle along x and looks towards +x, as in kit/cars.ts. `front`: which of the four are in front. */
  constructor(wheel: THREE.BufferGeometry, R: number, paint: string, look: number, fleet: Fleet, front = [true, true, false, false]) {
    this.fleet = fleet
    const { r, g, b } = new THREE.Color(paint),
      // the wheel that was handed in comes from the front, where more dust from the brakes sticks
      less = wheelDust(true, false) / wheelDust(true, true),
      looks = front.flatMap(f => [r, g, b, Math.floor(look) + (look % 1) * (f ? 1 : less)])
    this.spokes = this.four(partOf(wheel, true), fleet.carMat, looks)
    this.rings = this.four(ringsOf(wheel, R, paint, codes[(look >> 1) & 1]), fleet.ringMat, looks)
    this.rings.visible = false
    // on the shade of the ground, under the panes
    this.spokes.renderOrder = 2.4
    this.rings.renderOrder = 2.5
  }
  private four(g: THREE.BufferGeometry, mat: THREE.Material, looks: number[]) {
    g.setAttribute('veil', new THREE.InstancedBufferAttribute(new Float32Array(4).fill(1), 1))
    g.setAttribute('ipaint', new THREE.InstancedBufferAttribute(Float32Array.from(looks), 4))
    const m = new THREE.InstancedMesh(g, mat, 4)
    m.frustumCulled = false
    m.receiveShadow = true
    this.group.add(m)
    return m
  }
  /** Wheel number `i`: its hub in the car, on which side, how far it has turned (radians) and how fast it does (turns a second). */
  set(i: number, hub: THREE.Object3D, left: boolean, turned: number, fast: number) {
    const gone = THREE.MathUtils.smoothstep(Math.abs(fast), FADE[0], FADE[1])
    hub.updateMatrix()
    this.put(this.spokes, i, hub, left, turned, 1 - gone)
    // the rings turn too, but slowly enough for the eye to follow
    this.put(this.rings, i, hub, left, turned * 0.12, gone)
  }
  private put(m: THREE.InstancedMesh, i: number, hub: THREE.Object3D, left: boolean, angle: number, much: number) {
    place.copy(hub.matrix).multiply(turn.makeRotationX(angle))
    m.setMatrixAt(i, left ? place : place.multiply(flip))
    const veil = m.geometry.getAttribute('veil'),
      all = veil.array
    all[i] = much
    veil.needsUpdate = m.instanceMatrix.needsUpdate = true
    if (i < 3) return
    m.visible = Math.max(all[0], all[1], all[2], all[3]) > 0
    if (m === this.spokes) m.material = Math.min(all[0], all[1], all[2], all[3]) < 1 ? this.fleet.rimMat : this.fleet.carMat
  }
}

/** A disc of rings with the average colour of the spokes. How much of each ring the spokes fill becomes how solid it is. */
function ringsOf(wheel: THREE.BufferGeometry, R: number, paint: string, design: number) {
  const pos = wheel.getAttribute('position').array,
    tint = wheel.getAttribute('tint').array,
    rim = rimOf(wheel, [design]),
    idx = wheel.index!.array,
    body = rgb(paint),
    // what lies farthest out in every ring and direction: where, and its colour
    out = new Float32Array(RINGS * STEPS).fill(-1),
    colour = new Float32Array(RINGS * STEPS * 3)
  for (let t = 0; t < idx.length; t += 3) {
    if (!rim(idx[t])) continue
    const a = idx[t] * 3,
      b = idx[t + 1] * 3,
      c = idx[t + 2] * 3,
      q = idx[t] * 4,
      own = tint[q + 3] === LAYER.lacquer && tint[q] + tint[q + 1] + tint[q + 2] === 765,
      skin = [0, 1, 2].map(k => ((own ? body[k] : tint[q + k]) / 255) ** 2.2),
      long = Math.max(
        Math.hypot(pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]),
        Math.hypot(pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]),
      ),
      // points on the triangle, close enough together to meet every ring
      n = Math.ceil((long / R) * RINGS) + 1
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= n - i; j++) {
        const f = i / n,
          g = j / n,
          e = 1 - f - g,
          x = pos[a] * e + pos[b] * f + pos[c] * g,
          y = pos[a + 1] * e + pos[b + 1] * f + pos[c + 1] * g,
          z = pos[a + 2] * e + pos[b + 2] * f + pos[c + 2] * g,
          r = Math.floor((Math.sqrt(y * y + z * z) / R) * RINGS),
          o = r * STEPS + Math.floor(((Math.atan2(z, y) / (2 * Math.PI) + 1) % 1) * STEPS)
        if (r >= RINGS || x <= out[o]) continue
        out[o] = x
        colour.set(skin, o * 3)
      }
  }
  const rings: { r: number; x: number; full: number; c: number[] }[] = []
  for (let r = 0; r < RINGS; r++) {
    const sum = [0, 0, 0, 0]
    let n = 0
    for (let o = r * STEPS; o < (r + 1) * STEPS; o++) {
      if (out[o] < 0) continue
      n++
      sum[3] += out[o]
      for (let k = 0; k < 3; k++) sum[k] += colour[o * 3 + k]
    }
    if (n)
      rings.push({
        r: ((r + 0.5) / RINGS) * R,
        x: sum[3] / n + 0.004,
        full: n / STEPS,
        c: sum.slice(0, 3).map(v => (v / n) ** (1 / 2.2) * 255),
      })
  }
  // closed in the middle, and out to the very edge
  if (rings.length) rings.unshift({ ...rings[0], r: 0 })
  const row = ROUND + 1,
    p = new Float32Array(rings.length * row * 3),
    nor = new Int8Array(rings.length * row * 4),
    col = new Uint8Array(rings.length * row * 4),
    shade = new Uint8Array(rings.length * row * 4),
    index: number[] = []
  rings.forEach((o, i) => {
    const [u, v] = [rings[Math.max(0, i - 1)], rings[Math.min(rings.length - 1, i + 1)]],
      slope = (v.x - u.x) / Math.max(0.005, v.r - u.r),
      l = Math.hypot(1, slope)
    for (let j = 0; j < row; j++) {
      const a = (j / ROUND) * 2 * Math.PI,
        k = i * row + j,
        // a trace of the spokes stays, or nobody could see that the wheel turns
        streak = 1 + 0.14 * Math.cos(5 * a) + 0.08 * Math.cos(3 * a + 1)
      p.set([o.x, Math.cos(a) * o.r, Math.sin(a) * o.r], k * 3)
      nor.set([127 / l, ((-slope * Math.cos(a)) / l) * 127, ((-slope * Math.sin(a)) / l) * 127, 0], k * 4)
      col.set([...o.c, LAYER.lacquer], k * 4)
      shade.set([64, 255 * (1 - Math.min(1, o.full * streak)), 255, wheelDust(true, true) * 255], k * 4)
      if (i + 1 < rings.length && j < ROUND) index.push(k, k + row, k + 1, k + 1, k + row, k + row + 1)
    }
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(p, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true))
  g.setAttribute('tint', new THREE.BufferAttribute(col, 4, true))
  g.setAttribute('shade', new THREE.BufferAttribute(shade, 4, true))
  return g.setIndex(index)
}
