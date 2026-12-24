// Questions about solid things: what is under a point, and how to push a ball or a capsule out of a wall.
import * as THREE from 'three'
import { Line3 } from 'three'
import type { Block, World } from './world.ts'

const ray = new THREE.Ray(),
  box = new THREE.Box3(),
  seg = new Line3(),
  a = new THREE.Vector3(),
  b = new THREE.Vector3(),
  n = new THREE.Vector3(),
  local = new THREE.Vector3()
export type Hit = { y: number; normal: THREE.Vector3; dist: number }
export class Physics {
  world: World
  constructor(world: World) {
    this.world = world
  }
  /** Loaded blocks with something solid within `r` of a point. Buildings may stand across a border, so neighbours count too. */
  private near(x: number, z: number, r: number): Block[] {
    const e = x + this.world.origin[0],
      m = this.world.origin[1] - z,
      out: Block[] = []
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) {
        const k = this.world.blockAt(e + i * 250, m + j * 250),
          q = k?.reach
        if (k?.bvh && q && x > q.min.x - r && x < q.max.x + r && z > q.min.z - r && z < q.max.z + r) out.push(k)
      }
    return out
  }
  /** First solid surface along a ray, in scene coordinates. */
  cast(from: THREE.Vector3, dir: THREE.Vector3, far: number, normal?: THREE.Vector3): number | null {
    let best: number | null = null
    const seen = new Set<Block>()
    for (let t = 0; ; t = Math.min(far, t + 120)) {
      for (const k of this.near(from.x + dir.x * t, from.z + dir.z * t, 2)) {
        if (seen.has(k)) continue
        seen.add(k)
        const o = this.world.pos(k.e, k.n)
        ray.origin.copy(from).sub(o)
        ray.direction.copy(dir)
        const h = k.bvh!.raycastFirst(ray, THREE.DoubleSide, 0, far) as any
        if (h && (best === null || h.distance < best)) {
          best = h.distance
          if (normal) {
            normal.copy(h.face.normal)
            if (normal.dot(dir) > 0) normal.negate()
          }
        }
      }
      if (t >= far) return best
    }
  }
  down(x: number, y: number, z: number, far: number): Hit | null {
    const nm = new THREE.Vector3(),
      d = this.cast(a.set(x, y, z).clone(), new THREE.Vector3(0, -1, 0), far, nm)
    return d === null ? null : { y: y - d, normal: nm, dist: d }
  }
  /** Pushes a capsule out of everything solid. Moves `p` (its foot) and returns the total push; `touch` receives every contact normal.
   *  `flat`: only sideways, never up or down. */
  capsule(p: THREE.Vector3, height: number, r: number, touch?: (n: THREE.Vector3, depth: number) => void, flat = false): THREE.Vector3 {
    const total = new THREE.Vector3()
    for (const k of this.near(p.x, p.z, r + 0.2)) {
      const o = this.world.pos(k.e, k.n)
      local.copy(p).sub(o)
      seg.start.set(local.x, local.y + r, local.z)
      seg.end.set(local.x, local.y + height - r, local.z)
      box.makeEmpty()
      box.expandByPoint(seg.start)
      box.expandByPoint(seg.end)
      box.min.addScalar(-r)
      box.max.addScalar(r)
      const s0 = seg.start.clone()
      k.bvh!.shapecast({
        intersectsBounds: q => q.intersectsBox(box),
        intersectsTriangle: (t: any) => {
          const d = t.closestPointToSegment(seg, a, b)
          if (d < r) {
            let dep = r - d
            if (d > 1e-5) n.subVectors(b, a).multiplyScalar(1 / d)
            else t.getNormal(n)
            if (flat) {
              const side = Math.hypot(n.x, n.z)
              if (side < 0.05) return false
              dep = Math.sqrt(r * r - (d * n.y) ** 2) - d * side
              n.set(n.x / side, 0, n.z / side)
            }
            touch?.(n, dep)
            seg.start.addScaledVector(n, dep)
            seg.end.addScaledVector(n, dep)
            box.translate(b.copy(n).multiplyScalar(dep))
          }
          return false
        },
      })
      s0.subVectors(seg.start, s0)
      p.add(s0)
      total.add(s0)
    }
    return total
  }
  /** Deepest contact of a ball with the city: push-out direction and depth, or null. */
  ball(c: THREE.Vector3, r: number): { n: THREE.Vector3; depth: number } | null {
    let best: { n: THREE.Vector3; depth: number } | null = null
    for (const k of this.near(c.x, c.z, r)) {
      const o = this.world.pos(k.e, k.n),
        q = c.clone().sub(o)
      box.setFromCenterAndSize(q, a.set(r * 2, r * 2, r * 2))
      const cp = new THREE.Vector3()
      k.bvh!.shapecast({
        intersectsBounds: x => x.intersectsBox(box),
        intersectsTriangle: (t: any) => {
          t.closestPointToPoint(q, cp)
          const d = cp.distanceTo(q)
          if (d < r && (!best || r - d > best.depth)) {
            const m =
              d > 1e-5
                ? q
                    .clone()
                    .sub(cp)
                    .multiplyScalar(1 / d)
                : t.getNormal(new THREE.Vector3())
            best = { n: m, depth: r - d }
          }
          return false
        },
      })
    }
    return best
  }
}
