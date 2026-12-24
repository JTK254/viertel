// A person as plain numbers: read from a Rocketbox FBX or from one of our own GLB files, written as a compact GLB.
import fs from 'node:fs'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export type V3 = [number, number, number]
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  ss = (a: number, b: number, x: number) => {
    const t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)
  },
  mix = (a: number, b: number, t: number) => a + (b - a) * t,
  bell = (d: number) => Math.exp(-d * d)
/** A joint in its rest pose, relative to its parent. The first one is Bip01, which carries the whole body. */
export type Joint = { name: string; parent: number; t: THREE.Vector3; q: THREE.Quaternion }
export const PARTS = ['body', 'head', 'opacity'] as const
export type Part = (typeof PARTS)[number]
/** Centimetres, y up, facing +z, the person's left is +x. Four joints and weights per corner. */
export type Figure = {
  joints: Joint[]
  pos: number[]
  nor: number[]
  uv: number[]
  ji: number[]
  jw: number[]
  tri: Record<Part, number[]>
}
/** Keys at even steps of the clip's phase; `t` tells when each one is due in seconds. `q` holds four numbers per joint and key, `hip` where
 *  Bip01 is, with the way covered so far in z, `down` for which part of the cycle each foot carries weight. */
export type Clip = { name: string; t: number[]; joints: string[]; q: Float32Array[]; hip: Float32Array; down?: number }

export const jointOf = (f: Figure, name: string) => f.joints.findIndex(j => j.name === `Bip01${name && '_'}${name}`)
/** Where every joint is in the rest pose. */
export function rest(f: Figure): THREE.Matrix4[] {
  const out: THREE.Matrix4[] = []
  for (const j of f.joints) {
    const m = new THREE.Matrix4().compose(j.t, j.q, new THREE.Vector3(1, 1, 1))
    out.push(j.parent < 0 ? m : m.premultiply(out[j.parent]))
  }
  return out
}
const bytes = (file: string) => {
  const b = fs.readFileSync(file)
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer
}
/** Scene and clips of an FBX file. Its pictures are left out: they are read by themselves. */
export function readFbx(file: string): THREE.Group {
  const mgr = new THREE.LoadingManager(),
    none: any = {
      load: () => new THREE.Texture(),
      setPath() {
        return none
      },
    }
  mgr.addHandler(/./, none)
  return new FBXLoader(mgr).parse(bytes(file), '')
}
export async function readFigure(file: string): Promise<Figure> {
  const scene = file.endsWith('.fbx') ? readFbx(file) : (await new GLTFLoader().parseAsync(bytes(file), '')).scene
  scene.updateMatrixWorld(true)
  const f: Figure = { joints: [], pos: [], nor: [], uv: [], ji: [], jw: [], tri: { body: [], head: [], opacity: [] } },
    seen = new Map<string, number>(),
    id = new Map<string, number>(),
    root = scene.getObjectByName('Bip01')!
  const walk = (o: THREE.Object3D, parent: number) => {
    if (id.has(o.name) || !/^Bip01/.test(o.name)) return
    const m = parent < 0 ? o.matrixWorld : o.matrix,
      j: Joint = { name: o.name, parent, t: new THREE.Vector3(), q: new THREE.Quaternion() }
    m.decompose(j.t, j.q, new THREE.Vector3())
    id.set(o.name, f.joints.push(j) - 1)
    for (const c of o.children) walk(c, id.get(o.name)!)
  }
  walk(root, -1)
  const v = new THREE.Vector3(),
    n = new THREE.Vector3()
  scene.traverse(o => {
    const m = o as THREE.SkinnedMesh
    if (!m.isSkinnedMesh) return
    const g = m.geometry,
      A = g.attributes,
      mats = [m.material].flat() as THREE.Material[],
      ix = g.index,
      count = ix ? ix.count : A.position.count,
      groups = g.groups.length ? g.groups : [{ start: 0, count, materialIndex: 0 }],
      // the bind pose: the skin as it is in the file, put where its joints are
      place = m.matrixWorld.clone(),
      turn = new THREE.Matrix3().getNormalMatrix(place),
      joint = m.skeleton.bones.map(b => id.get(b.name)!)
    for (const q of groups) {
      const part = mats[q.materialIndex!].name.split('_').pop() as Part,
        out = f.tri[part]
      for (let k = q.start; k < q.start + q.count; k++) {
        const i = ix ? ix.getX(k) : k
        v.fromBufferAttribute(A.position, i).applyMatrix4(place)
        n.fromBufferAttribute(A.normal, i).applyMatrix3(turn).normalize()
        const w = [0, 1, 2, 3]
            .map(c => [joint[A.skinIndex.getComponent(i, c)], A.skinWeight.getComponent(i, c)])
            .filter(x => x[1] > 1e-3)
            .sort((a, b) => b[1] - a[1] || a[0] - b[0]),
          sum = w.reduce((s, x) => s + x[1], 0),
          key = [...v.toArray(), ...n.toArray(), A.uv.getX(i), A.uv.getY(i), ...w.flat()].map(x => x.toFixed(3)).join()
        let at = seen.get(key)
        if (at === undefined) {
          at = f.pos.length / 3
          seen.set(key, at)
          f.pos.push(...v.toArray())
          f.nor.push(...n.toArray())
          f.uv.push(A.uv.getX(i), A.uv.getY(i))
          for (let c = 0; c < 4; c++) {
            f.ji.push(w[c]?.[0] ?? 0)
            f.jw.push(w[c] ? w[c][1] / sum : 0)
          }
        }
        out.push(at)
      }
    }
  })
  return f
}
/** One corner. */
export const at = (f: Figure, i: number) => new THREE.Vector3(...f.pos.slice(i * 3, i * 3 + 3))
/** Throws away corners that no triangle uses. */
export function tidy(f: Figure): Figure {
  const to = new Map<number, number>(),
    out: Figure = { joints: f.joints, pos: [], nor: [], uv: [], ji: [], jw: [], tri: { body: [], head: [], opacity: [] } }
  for (const p of ['body', 'head', 'opacity'] as const)
    out.tri[p] = f.tri[p].map(i => {
      let k = to.get(i)
      if (k === undefined) {
        to.set(i, (k = out.pos.length / 3))
        out.pos.push(...f.pos.slice(i * 3, i * 3 + 3))
        out.nor.push(...f.nor.slice(i * 3, i * 3 + 3))
        out.uv.push(...f.uv.slice(i * 2, i * 2 + 2))
        out.ji.push(...f.ji.slice(i * 4, i * 4 + 4))
        out.jw.push(...f.jw.slice(i * 4, i * 4 + 4))
      }
      return k
    })
  return out
}
/** Removes the triangles of one material for which `gone` says yes at their middle in the picture. */
export function cut(f: Figure, part: Part, gone: (u: number, v: number, p: V3) => boolean) {
  const T = f.tri[part],
    keep: number[] = []
  for (let k = 0; k < T.length; k += 3) {
    const [a, b, c] = [T[k], T[k + 1], T[k + 2]],
      m = (l: number[], n: number, i: number) => (l[a * n + i] + l[b * n + i] + l[c * n + i]) / 3
    if (!gone(m(f.uv, 2, 0), m(f.uv, 2, 1), [m(f.pos, 3, 0), m(f.pos, 3, 1), m(f.pos, 3, 2)])) keep.push(a, b, c)
  }
  f.tri[part] = keep
}
/** The four strongest joints of one corner, adding up to one. */
export function bind(f: Figure, w: [string, number][]) {
  const all = new Map<string, number>()
  for (const [n, x] of w) all.set(n, (all.get(n) ?? 0) + x)
  w = [...all]
  const l = w
      .filter(x => x[1] > 0.004)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4),
    sum = l.reduce((s, x) => s + x[1], 0)
  for (let c = 0; c < 4; c++) {
    f.ji.push(l[c] ? jointOf(f, l[c][0]) : 0)
    f.jw.push(l[c] ? l[c][1] / sum : 0)
  }
}
/** The nearest spot on some triangles: where, which way it faces, and which joints hold it. */
export function nearest(f: Figure, among: number[], p: THREE.Vector3) {
  const t = new THREE.Triangle(),
    q = new THREE.Vector3(),
    s = new THREE.Vector3(),
    best = { d: 1e9, p: new THREE.Vector3(), k: 0 }
  for (let k = 0; k < among.length; k += 3) {
    t.set(at(f, among[k]), at(f, among[k + 1]), at(f, among[k + 2]))
    const d = t.closestPointToPoint(p, q).distanceToSquared(p)
    if (d < best.d) {
      best.d = d
      best.k = k
      best.p.copy(q)
    }
  }
  const I = [0, 1, 2].map(c => among[best.k + c])
  t.set(at(f, I[0]), at(f, I[1]), at(f, I[2])).getBarycoord(best.p, s)
  const n = new THREE.Vector3(),
    w = new Map<string, number>()
  I.forEach((i, c) => {
    const g = s.getComponent(c)
    n.addScaledVector(new THREE.Vector3(...f.nor.slice(i * 3, i * 3 + 3)), g)
    for (let j = 0; j < 4; j++) {
      const name = f.joints[f.ji[i * 4 + j]].name.slice(6)
      w.set(name, (w.get(name) ?? 0) + g * f.jw[i * 4 + j])
    }
  })
  return { p: best.p, n: n.normalize(), w: [...w] }
}
/** One buffer, one draw per material, quaternions as short integers. Nothing in it needs a glTF extension. */
export function writeGlb(f: Figure, clips: Clip[]): Buffer {
  const bin: Buffer[] = [],
    views: object[] = [],
    accessors: object[] = []
  let at = 0
  const put = (
    a: Float32Array | Int16Array | Uint16Array | Uint8Array,
    type: string,
    count: number,
    more: object = {},
    target?: number,
  ) => {
    const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength),
      pad = (4 - (b.length % 4)) % 4,
      componentType = a instanceof Float32Array ? 5126 : a instanceof Int16Array ? 5122 : a instanceof Uint16Array ? 5123 : 5121
    views.push({ buffer: 0, byteOffset: at, byteLength: b.length, ...(target && { target }) })
    bin.push(b, Buffer.alloc(pad))
    at += b.length + pad
    return accessors.push({ bufferView: views.length - 1, componentType, count, type, ...more }) - 1
  }
  const N = f.pos.length / 3,
    lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9]
  f.pos.forEach((p, i) => {
    lo[i % 3] = Math.min(lo[i % 3], Math.fround(p))
    hi[i % 3] = Math.max(hi[i % 3], Math.fround(p))
  })
  const w = new Uint8Array(N * 4)
  for (let i = 0; i < N; i++) {
    // whole steps that add up to exactly 255: the largest takes the rest
    let left = 255
    for (let c = 3; c > 0; c--) left -= w[i * 4 + c] = Math.round(f.jw[i * 4 + c] * 255)
    w[i * 4] = left
  }
  const attributes = {
      POSITION: put(new Float32Array(f.pos), 'VEC3', N, { min: lo, max: hi }, 34962),
      NORMAL: put(new Float32Array(f.nor), 'VEC3', N, {}, 34962),
      TEXCOORD_0: put(new Float32Array(f.uv), 'VEC2', N, {}, 34962),
      JOINTS_0: put(new Uint8Array(f.ji), 'VEC4', N, {}, 34962),
      WEIGHTS_0: put(w, 'VEC4', N, { normalized: true }, 34962),
    },
    used = PARTS.filter(p => f.tri[p].length),
    primitives = used.map((p, material) => ({
      attributes,
      material,
      indices: put(new Uint16Array(f.tri[p]), 'SCALAR', f.tri[p].length, {}, 34963),
    })),
    inverse = new Float32Array(f.joints.length * 16)
  if (N > 65535) throw new Error('too many corners for short indices')
  rest(f).forEach((m, i) => inverse.set(m.invert().elements, i * 16))
  const animations = clips.map(c => {
    const t = c.t.map(Math.fround),
      input = put(new Float32Array(t), 'SCALAR', t.length, { min: [t[0]], max: [t[t.length - 1]] }),
      samplers: object[] = [{ input, output: put(c.hip, 'VEC3', t.length), interpolation: 'LINEAR' }],
      channels: object[] = [{ sampler: 0, target: { node: 0, path: 'translation' } }]
    c.joints.forEach((name, k) => {
      const q = new Int16Array(c.q[k].length)
      c.q[k].forEach((v, i) => (q[i] = Math.round(v * 32767)))
      channels.push({ sampler: samplers.length, target: { node: f.joints.findIndex(j => j.name === name), path: 'rotation' } })
      samplers.push({ input, output: put(q, 'VEC4', t.length, { normalized: true }), interpolation: 'LINEAR' })
    })
    return { name: c.name, channels, samplers, ...(c.down && { extras: { down: +c.down.toFixed(3) } }) }
  })
  const skinned = f.joints.length,
    round = (a: number[]) => a.map(v => +v.toFixed(5)),
    json = {
      asset: { version: '2.0', generator: 'viertel pipeline/people.ts' },
      scene: 0,
      scenes: [{ nodes: [0, skinned] }],
      nodes: [
        ...f.joints.map((j, i) => {
          const children = f.joints.flatMap((k, n) => (k.parent === i ? [n] : []))
          return { name: j.name, translation: round(j.t.toArray()), rotation: round(j.q.toArray()), ...(children.length && { children }) }
        }),
        { name: 'person', mesh: 0, skin: 0 },
      ],
      skins: [{ joints: f.joints.map((_, i) => i), inverseBindMatrices: put(inverse, 'MAT4', skinned), skeleton: 0 }],
      meshes: [{ name: 'person', primitives }],
      materials: used.map(name => ({ name })),
      animations,
      accessors,
      bufferViews: views,
      buffers: [{ byteLength: at }],
    },
    text = Buffer.from(JSON.stringify(json)),
    head = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)]),
    body = Buffer.concat(bin),
    u32 = (...v: number[]) => Buffer.from(new Uint32Array(v).buffer)
  return Buffer.concat([
    u32(0x46546c67, 2, 28 + head.length + body.length),
    u32(head.length, 0x4e4f534a),
    head,
    u32(body.length, 0x004e4942),
    body,
  ])
}
