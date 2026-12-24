// Cuts the motion clips of the Rocketbox library for one person: a step cycle that begins when the left foot touches down and has the right
// one down exactly half way, the same on both sides, with feet that stay where they stand.
import * as THREE from 'three'
import { legsOf, Rig, roll } from '../engine/rig.ts'
import { readFbx, type Clip, type Figure } from './figure.ts'

type Sole = { j: number; p: THREE.Vector3 }
/** One moment: rotations relative to the parents and the place of the hips. */
type Pose = { q: THREE.Quaternion[]; hip: THREE.Vector3 }
const mod = (i: number, n: number) => ((i % n) + n) % n,
  swap = (n: string) => n.replace(/_([LR])(?=_|[A-Z])/, (_, s) => (s === 'L' ? '_R' : '_L'))

/** Points under both feet: heel, ball and tip, inside and outside. */
export function soles(f: Figure, rig: Rig): [Sole[], Sole[]] {
  return ['L', 'R'].map(s => {
    const foot = rig.id(`${s}_Foot`),
      toe = rig.id(`${s}_Toe0`),
      bins = new Map<string, { y: number; s: Sole }>()
    for (let i = 0; i < f.pos.length / 3; i++) {
      const [x, y, z] = f.pos.slice(i * 3, i * 3 + 3),
        j = f.ji[i * 4]
      if ((j !== foot && j !== toe) || y > 3) continue
      const key = `${j},${Math.round(z / 3)},${x > rig.rp[toe].x}`,
        old = bins.get(key)
      if (!old || y < old.y) bins.set(key, { y, s: { j, p: new THREE.Vector3(x, y, z) } })
    }
    return [...bins.values()].map(b => b.s)
  }) as [Sole[], Sole[]]
}
export const place = (rig: Rig, s: Sole, out = new THREE.Vector3()) =>
  out.copy(s.p).sub(rig.rp[s.j]).applyQuaternion(rig.turned(s.j, new THREE.Quaternion())).add(rig.p[s.j])
export const put = (rig: Rig, p: Pose) => {
  p.q.forEach((q, i) => rig.q[i].copy(q))
  rig.hip.copy(p.hip)
  rig.solve()
}
/** A clip at `n` even steps, the last one a step before the end. */
export function sample(file: string, rig: Rig, n: number, from = 0, to?: number) {
  const o = readFbx(file),
    c = o.animations[0],
    mixer = new THREE.AnimationMixer(o),
    end = to ?? c.duration,
    nodes = rig.bones.map(b => o.getObjectByName(b.name))
  mixer.clipAction(c).play()
  return {
    dur: end - from,
    poses: Array.from({ length: n }, (_, i): Pose => {
      mixer.setTime(Math.min(from + ((end - from) * i) / n, c.duration - 1e-4))
      return { q: nodes.map((b, k) => (b ? b.quaternion.clone() : rig.bones[k].q.clone())), hip: nodes[0]!.position.clone() }
    }),
    way: way(c),
  }
}
const way = (c: THREE.AnimationClip) => {
  const v = c.tracks.find(t => t.name === 'Bip01.position')!.values
  return v[v.length - 1] - v[2]
}
const blend = (a: Pose, b: Pose, t: number): Pose => ({
  q: a.q.map((q, i) => q.clone().slerp(b.q[i], t)),
  hip: a.hip.clone().lerp(b.hip, t),
})
/** The cycle at any phase; `poses` walk on the spot. */
const between = (poses: Pose[], phase: number) => {
  const f = mod(phase, 1) * poses.length,
    i = Math.floor(f)
  return blend(poses[i % poses.length], poses[(i + 1) % poses.length], f - i)
}
/** The same moment seen in a mirror. */
function mirrored(rig: Rig, p: Pose): Pose {
  put(rig, p)
  const d = rig.bones.map((_, i) => rig.turned(i, new THREE.Quaternion())),
    other = rig.bones.map(b => rig.bones.findIndex(o => o.name === swap(b.name)))
  rig.hip.set(-p.hip.x, p.hip.y, p.hip.z)
  rig.bones.forEach((b, i) => {
    const o = d[other[i] < 0 ? i : other[i]]
    if (b.parent >= 0) rig.p[i].copy(b.t).applyQuaternion(rig.w[b.parent]).add(rig.p[b.parent])
    rig.face(i, new THREE.Quaternion(o.x, -o.y, -o.z, o.w))
  })
  return { q: rig.q.map(q => q.clone()), hip: rig.hip.clone() }
}

export type Gait = {
  name: string
  file: string
  /** Metres a second at which this gait is meant to be seen. */
  pace: number
  /** Metres covered by two steps. Without it the clip decides. */
  stride?: number
  /** How much of the clip's bobbing and swaying stays. */
  bob?: number
  sway?: number
  /** Centimetres the swinging foot stays above the ground. */
  clear?: number
  /** Centimetres the hips are lowered, for longer steps. */
  sink?: number
  /** Centimetres a leaving foot is up in the clip until which it still stands here. */
  stay?: number
  /** Centimetres each foot goes further out, so that the shoes pass each other. */
  wide?: number
  /** Centimetres by which the foot, on its last way to the ground, comes from higher up and from further ahead: it lands from above and already on
   *  its way back, instead of skimming the asphalt. */
  land?: [up: number, ahead: number]
  /** Arms and legs swing this much wider than in the clip. */
  swing?: number
  /** In radians: the trunk leans forward, the free knee comes up, the free heel comes up behind, the shin stays folded until the knee is up. */
  lean?: number
  knee?: number
  kick?: number
  tuck?: number
  /** 0 to 1: draws the elbows to a right angle. */
  elbow?: number
  /** Part of the cycle by which each foot leaves the ground sooner. */
  quick?: number
}
const STEPS = 192
export function gait(f: Figure, g: Gait, keys = 32): { clip: Clip; report: string } {
  const rig = new Rig(f.joints),
    feet = soles(f, rig),
    raw = sample(g.file, rig, STEPS),
    low = (s: Sole[]) => Math.min(...s.map(p => place(rig, p).y))
  raw.poses.forEach((p, i) => (p.hip.z -= (raw.way * i) / STEPS))
  // when does each foot come down?
  const heights = raw.poses.map(p => (put(rig, p), feet.map(low))),
    down = [0, 1].map(s => {
      const h = heights.map(x => x[s]),
        floor = Math.min(...h)
      let i = h.indexOf(Math.max(...h))
      while (h[i % STEPS] > floor + 1.2) i++
      return (i % STEPS) / STEPS
    }),
    half = mod(down[1] - down[0], 1),
    // phase to time: both touchdowns where they belong, no jerk in between
    warp = (x: number) => down[0] + x + (half - 0.5) * Math.sin(Math.PI * x) ** 2,
    hurry = (x: number) => x + (g.quick ?? 0) * Math.sin(2 * Math.PI * x) ** 2
  let poses = Array.from({ length: STEPS }, (_, i) => between(raw.poses, warp(i / STEPS)))
  const twin = poses.map(p => mirrored(rig, p))
  poses = poses.map((p, i) => blend(p, twin[(i + STEPS / 2) % STEPS], 0.5))
  const even = poses
  if (g.quick) poses = poses.map((_, i) => between(even, hurry(i / STEPS)))
  const report = plant(rig, poses, feet, g),
    clip: Clip = {
      name: g.name,
      t: [],
      joints: rig.bones.filter(b => !/Tail/.test(b.name)).map(b => b.name),
      q: [],
      hip: new Float32Array((keys + 1) * 3),
      down: report.down,
    },
    ids = clip.joints.map(n => rig.bones.findIndex(b => b.name === n))
  clip.q = ids.map(() => new Float32Array((keys + 1) * 4))
  for (let k = 0; k <= keys; k++) {
    const p = between(poses, k / keys)
    clip.t.push((k / keys) * (report.stride / g.pace))
    ids.forEach((j, i) => p.q[j].toArray(clip.q[i], k * 4))
    // the way covered: the hips move on evenly
    clip.hip.set([p.hip.x, p.hip.y, p.hip.z + (k / keys) * report.stride * 100], k * 3)
  }
  return { clip, report: `${g.name}: ${report.text}, ${((2 * g.pace) / report.stride).toFixed(2)} steps/s at ${g.pace} m/s` }
}
/** Makes more of a clip than was recorded: a fast run becomes a sprint. */
function exaggerate(rig: Rig, poses: Pose[], g: Gait) {
  if (!g.swing && !g.lean && !g.knee && !g.kick && !g.tuck && !g.elbow) return
  const n = poses.length,
    X = new THREE.Vector3(1, 0, 0),
    turn = (a: number) => new THREE.Quaternion().setFromAxisAngle(X, a),
    limbs = ['L', 'R'].flatMap(s => ['UpperArm', 'Forearm', 'Thigh', 'Calf'].map(b => rig.id(`${s}_${b}`))),
    all = poses.map(p => (put(rig, p), rig.bones.map((_, j) => rig.turned(j, new THREE.Quaternion())))),
    middle = limbs.map(j => {
      const m = new THREE.Quaternion(0, 0, 0, 0)
      for (const a of all) {
        const q = a[j],
          s = q.dot(all[0][j]) < 0 ? -1 : 1
        m.set(m.x + q.x * s, m.y + q.y * s, m.z + q.z * s, m.w + q.w * s)
      }
      return m.normalize()
    }),
    bell = (x: number, at: number, wide: number) => {
      const d = mod(x - at + 0.5, 1) - 0.5
      return Math.abs(d) < wide ? Math.cos((d / wide) * (Math.PI / 2)) ** 2 : 0
    }
  poses.forEach((p, i) => {
    put(rig, p)
    const spine = ['Spine', 'Spine1', 'Spine2'].map(b => rig.id(b)),
      to = all[i].map(q => q.clone())
    limbs.forEach((j, k) => to[j].copy(middle[k]).slerp(all[i][j], g.swing ?? 1))
    ;['L', 'R'].forEach((s, k) => {
      const at = mod(i / n - k / 2, 1),
        up = -(g.knee ?? 0) * bell(at, 0.72, 0.24)
      to[rig.id(`${s}_Thigh`)].premultiply(turn(up))
      to[rig.id(`${s}_Calf`)].premultiply(turn(up * 0.6 + (g.kick ?? 0) * bell(at, 0.47, 0.22) + (g.tuck ?? 0) * bell(at, 0.79, 0.17)))
    })
    // hands, feet and head keep the angle they have to forearm, shin and trunk
    rig.bones.forEach((b, j) => {
      const k = spine.indexOf(j)
      if (k >= 0) {
        rig.solve(j)
        rig.twist(j, turn((g.lean ?? 0) / 3))
      } else if (limbs.includes(j)) {
        if (b.parent >= 0) rig.solve(b.parent)
        rig.face(j, to[j])
      }
    })
    rig.solve()
    for (const s of ['L', 'R']) {
      const [a, b, c] = ['UpperArm', 'Forearm', 'Hand'].map(n => rig.p[rig.id(`${s}_${n}`)]),
        upper = b.clone().sub(a),
        fore = c.clone().sub(b),
        hinge = upper.clone().cross(fore).normalize(),
        j = rig.id(`${s}_Forearm`)
      rig.twist(j, new THREE.Quaternion().setFromAxisAngle(hinge, (1.6 - upper.angleTo(fore)) * (g.elbow ?? 0)))
    }
    rig.solve()
    // the eyes stay on the road
    const neck = rig.id('Neck')
    rig.twist(neck, turn(-(g.lean ?? 0) * 0.6))
    rig.solve()
    p.q = rig.q.map(q => q.clone())
    p.hip.copy(rig.hip)
  })
}
/** Standing or sitting: a stretch of a clip that ends where it began. `only` names the joints that matter. */
export function loop(f: Figure, name: string, file: string, o: { to?: number; fps?: number; only?: RegExp } = {}): Clip {
  const rig = new Rig(f.joints),
    { to, fps = 12, only = /./ } = o,
    whole = sample(file, rig, 1).dur,
    dur = to ?? whole,
    n = Math.round(dur * fps),
    s = sample(file, rig, n, 0, dur).poses,
    // cut out of a longer clip: what comes after the end fades into the beginning
    fade = to ? Math.round(0.8 * fps) : 0,
    after = to ? sample(file, rig, fade, dur, dur + 0.8).poses : [],
    poses = s.map((p, i) => (i < fade ? blend(after[i], p, i / fade) : p)),
    joints = rig.bones.filter(b => !/Tail/.test(b.name) && only.test(b.name)),
    clip: Clip = {
      name,
      t: [],
      joints: joints.map(b => b.name),
      q: joints.map(() => new Float32Array((n + 1) * 4)),
      hip: new Float32Array((n + 1) * 3),
    }
  for (let i = 0; i <= n; i++) {
    const p = poses[i % n]
    clip.t.push((i / n) * dur)
    joints.forEach((b, k) => p.q[rig.bones.indexOf(b)].toArray(clip.q[k], i * 4))
    p.hip.toArray(clip.hip, i * 3)
  }
  return clip
}
/** Values known for some samples of a cycle, carried on smoothly through the others. */
function bridge(v: number[]): number[] {
  const n = v.length,
    known = v.map((x, i) => (Number.isNaN(x) ? -1 : i)).filter(i => i >= 0)
  if (!known.length) return v.map(() => 0)
  const slope = (i: number, d: number) => {
    // seen from the end of a known stretch, looking back into it
    const o = v[mod(i - 4 * d, n)]
    return Number.isNaN(o) ? 0 : (v[mod(i, n)] - o) / 4
  }
  return v.map((x, i) => {
    if (!Number.isNaN(x)) return x
    let a = i,
      b = i
    while (Number.isNaN(v[mod(a, n)])) a--
    while (Number.isNaN(v[mod(b, n)])) b++
    const h = b - a,
      t = (i - a) / h,
      [p, q] = [v[mod(a, n)], v[mod(b, n)]],
      [m0, m1] = [slope(a, 1) * h, -slope(b, -1) * h]
    return (1 + 2 * t) * (1 - t) ** 2 * p + t * (1 - t) ** 2 * m0 + t * t * (3 - 2 * t) * q + t * t * (t - 1) * m1
  })
}
/** Nails the standing foot to the ground while the hips move on evenly, and works out how long the stride is. */
function plant(rig: Rig, poses: Pose[], feet: [Sole[], Sole[]], g: Gait) {
  const n = poses.length,
    mean = poses.reduce((s, p) => s.add(p.hip), new THREE.Vector3()).divideScalar(n),
    X = new THREE.Vector3(1, 0, 0),
    turn = (a: number) => new THREE.Quaternion().setFromAxisAngle(X, a)
  // the hips: even forward motion, less bobbing if asked for
  poses.forEach(p => {
    p.hip.x = mean.x + (p.hip.x - mean.x) * (g.sway ?? 1)
    p.hip.z -= mean.z
    p.hip.y = mean.y + (p.hip.y - mean.y) * (g.bob ?? 1)
  })
  exaggerate(rig, poses, g)
  const legs = legsOf(rig).map((l, k) => ({ ...l, sole: feet[k] })),
    look = poses.map(p => {
      put(rig, p)
      return legs.map(l => ({
        low: Math.min(...l.sole.map(q => place(rig, q).y)),
        ball: place(rig, { j: l.foot, p: l.ball }),
        ankle: rig.p[l.foot].clone(),
        foot: rig.turned(l.foot, new THREE.Quaternion()),
        toe: rig.turned(l.toe, new THREE.Quaternion()),
      }))
    }),
    // ground level: what the feet reach on average while they stand
    lows = look.map(l => Math.min(l[0].low, l[1].low)),
    order = [...lows].sort((a, b) => a - b),
    floor = order[Math.floor(n * 0.12)]
  // from touchdown (phase 0 or a half) until the foot leaves the ground for good
  const stands = legs.map((_, s) => {
    const from = Math.round((s * n) / 2)
    let last = 0
    for (let k = 0; k < n * 0.72; k++)
      if (look[(from + k) % n][s].low < floor + (g.stay ?? 1.3)) last = k
      else if (k > n * 0.1) break
    return { from, last }
  })
  const speed = legs.map((_, s) => {
      const { from, last } = stands[s],
        a = Math.round(last * 0.2),
        b = Math.round(last * 0.8)
      return ((look[(from + a) % n][s].ball.z - look[(from + b) % n][s].ball.z) / (b - a)) * n
    }),
    stride = g.stride ?? (speed[0] + speed[1]) / 200,
    fix = legs.map((_, s) => {
      const { from, last } = stands[s],
        dx = Array<number>(n).fill(NaN),
        dy = dx.slice(),
        dz = dx.slice(),
        mid = from + last / 2,
        inside = Array.from({ length: last + 1 }, (_, k) => look[(from + k) % n][s].ball),
        x = inside.reduce((a, b) => a + b.x, 0) / inside.length,
        z = inside.reduce((a, b) => a + b.z, 0) / inside.length
      for (let k = 0; k <= last; k++) {
        const i = (from + k) % n,
          o = look[i][s]
        dx[i] = x - o.ball.x
        dy[i] = floor - o.low
        dz[i] = z - (stride * 100 * (from + k - mid)) / n - o.ball.z
      }
      return [dx, dy, dz].map(bridge)
    })
  let worst = 0
  poses.forEach((p, i) => {
    put(rig, p)
    rig.hip.y -= floor + (g.sink ?? 0)
    rig.solve()
    legs.forEach((l, s) => {
      const o = look[i][s],
        to = o.ankle.clone().add(new THREE.Vector3(fix[s][0][i], fix[s][1][i] - floor, fix[s][2][i])),
        k = mod(i - stands[s].from, n),
        free = (k - stands[s].last) / (n - stands[s].last)
      to.x += (s ? -1 : 1) * (g.wide ?? 0)
      const q = o.foot.clone()
      if (free < 0) {
        roll(rig, l, to, q)
        worst = Math.max(worst, rig.p[l.thigh].distanceTo(to) / l.long)
      }
      // the swinging foot keeps clear of the ground
      else {
        to.y += Math.max(0, (g.clear ?? 3) * Math.sin(Math.PI * free) - (o.low + fix[s][1][i] - floor))
        const last = Math.sin(Math.PI * Math.max(0, (free - 0.58) / 0.42))
        to.y += (g.land?.[0] ?? 0) * last
        to.z += (g.land?.[1] ?? 0) * last
      }
      rig.bend(l.thigh, l.calf, l.foot, to)
      rig.face(l.foot, q)
      rig.solve(l.foot)
      rig.face(l.toe, o.toe)
      rig.solve(l.toe)
      // the front of the shoe does not dig into the ground when the heel lifts
      for (let t = 0; t < 12; t++) {
        const deep = Math.min(...l.sole.filter(q => q.j === l.toe).map(q => place(rig, q).y))
        if (deep > -0.15) break
        rig.twist(l.toe, turn(-0.05))
        rig.solve(l.toe)
      }
    })
    p.q = rig.q.map(q => q.clone())
    p.hip.copy(rig.hip)
  })
  const ys = poses.map(p => p.hip.y),
    contact = (stands[0].last + stands[1].last) / 2 / n,
    slide = Math.max(...fix.flatMap(f => f[2].map(Math.abs)))
  return {
    stride,
    down: contact,
    text: `stride ${stride.toFixed(2)} m, each foot down ${(contact * 100).toFixed(0)} %, hips ${Math.min(...ys).toFixed(1)} to ${Math.max(...ys).toFixed(1)} cm, feet moved by up to ${slide.toFixed(1)} cm, leg stretched to ${(worst * 100).toFixed(0)} %`,
  }
}
