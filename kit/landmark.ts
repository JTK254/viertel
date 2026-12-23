// Hand-modelled buildings and monuments: what the survey cannot know.
//
// A landmark is a small program that runs once, when the city is built, never in a visitor's browser. It returns a
// tree of Parts. Anything used more than once (a window, a capital, a statue) is a Part of its own that gets `put`
// in many places and is stored and downloaded once.
//
// Model it the way you would face it: front towards −y, x to the right, z up, metres, z = 0 at the ground.
import { Panes } from './glass.ts'
import { Mesh, type V3 } from './mesh.ts'
import type { Face } from './shapes.ts'
import type { StainKind, StainQuad, Stains } from './stains.ts'
import type { Sign } from './types.ts'

export class Part {
  /** What you see. */ m = new Mesh()
  /** What you bump into. Keep it to a few big, plain faces. */ hit = new Mesh()
  /** Clear glass and other see-through things. */ clear = new Mesh()
  /** Windows, one quad each (kit/glass.ts). */ panes = new Panes()
  signs: Sign[] = []
  /** Streaks and dirt in exact places (kit/stains.ts); `stain` adds one. General wear comes by itself. */ stains: StainQuad[] = []
  uses: { part: Part; at: V3; turn: number }[] = []
  constructor() {
    this.m.solid = false
  }
  /** Places a finished part: `at` is where its origin goes, `turn` rotates it counter-clockwise (radians). */
  put(part: Part, at: V3, turn = 0): this {
    this.uses.push({ part, at, turn })
    return this
  }
  /** Marks a wall from u0, v0 up to u1, v1: 'ledge' for streaks below a cornice, 'sill' below a window, 'damp' at a downpipe. */
  stain(kind: StainKind, f: Face, u0: number, v0: number, u1: number, v1: number, strength = 1, d = 0.012): this {
    const p: StainQuad['p'] = [f.at(u0, v0, d), f.at(u1, v0, d), f.at(u1, v1, d), f.at(u0, v1, d)]
    if (u1 - u0 > 0.05 && v1 - v0 > 0.05) this.stains.push({ kind, p, w: u1 - u0, h: v1 - v0, strength })
    return this
  }
  /** Places a part on a wall, `u` to the right and `v` up. The part is modelled with the wall as its y = 0 plane. */
  on(f: Face, part: Part, u: number, v: number, d = 0): this {
    return this.put(part, f.at(u, v, d), Math.atan2(f.t[1], f.t[0]))
  }
}
export type Context = { /** False for the light version seen from far away: at most 8,000 triangles, better 3,000. */ fine: boolean }
export type Landmark = {
  title: string
  /** Where the shapes and sizes come from: links, plans, own photos. */ sources: string[]
  /** Block-local metres of the origin, and the compass bearing the front looks to. */ at: [number, number]
  bearing: number
  /** Height of z = 0 above sea level; the ground at `at` when left out. */ z?: number
  build: (c: Context) => Part
}
export const landmark = (l: Landmark): Landmark => l

type Target = { m: Mesh; hit: Mesh; clear: Mesh; panes: Panes; signs: Sign[]; stains?: Stains }
/** Writes a part and everything put into it to a block. */
export function place(p: Part, out: Target, at: V3 = [0, 0, 0], turn = 0) {
  const c = Math.cos(turn),
    s = Math.sin(turn),
    to = (q: V3): V3 => [at[0] + q[0] * c - q[1] * s, at[1] + q[0] * s + q[1] * c, at[2] + q[2]]
  out.m.append(p.m, at, turn)
  out.hit.append(p.hit, at, turn)
  out.clear.append(p.clear, at, turn)
  out.panes.append(p.panes, at, turn)
  for (const q of p.signs) out.signs.push({ ...q, at: to([q.at[0], q.at[1], q.at[2]]), bearing: q.bearing - (turn * 180) / Math.PI })
  for (const q of p.stains) out.stains?.quad(q.kind, q.p.map(to) as StainQuad['p'], q.w, q.h, q.strength * out.m.wear)
  for (const u of p.uses) place(u.part, out, to(u.at), turn + u.turn)
}
/** Triangles once everything is placed. */
export const weigh = (p: Part): number => p.m.tris + p.clear.tris + p.panes.count * 2 + p.uses.reduce((s, u) => s + weigh(u.part), 0)

// ---- file format: a JSON header, then every number split into byte planes of differences, which gzip likes
type MeshHead = [verts: number, inds: number, hards: number, x: number, y: number, z: number, step: number, uvStep: number, worn?: 1]
type Head = {
  v: 1
  parts: {
    m: MeshHead
    hit: MeshHead
    clear: MeshHead
    panes: Record<string, number[]>
    signs: Sign[]
    stains?: StainQuad[]
    uses: [number, number, number, number, number][]
  }[]
}
const tidy = (n: number, k = 1e4) => Math.round(n * k) / k

class Writer {
  list: Uint8Array[] = []
  /** 16-bit differences between neighbours, low bytes first, then high bytes. */
  plane(n: number, at: (i: number) => number, bytes: 1 | 2 | 4 = 2) {
    const o = new Uint8Array(n * bytes)
    let last = 0
    for (let i = 0; i < n; i++) {
      const v = at(i) | 0,
        d = v - last
      last = v
      for (let k = 0; k < bytes; k++) o[k * n + i] = (d >> (8 * k)) & 255
    }
    this.list.push(o)
  }
}
class Reader {
  b: Uint8Array
  p = 0
  constructor(b: Uint8Array) {
    this.b = b
  }
  plane(n: number, put: (i: number, v: number) => void, bytes: 1 | 2 | 4 = 2) {
    const { b, p } = this,
      s = 32 - 8 * bytes
    let last = 0
    for (let i = 0; i < n; i++) {
      let d = 0
      for (let k = 0; k < bytes; k++) d |= b[p + k * n + i] << (8 * k)
      last = ((last + d) << s) >> s
      put(i, last)
    }
    this.p += n * bytes
  }
}
function writeMesh(w: Writer, m: Mesh, plain: boolean): MeshHead {
  const n = m.verts,
    lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9]
  let big = 0,
    worn = false
  for (let i = 0; i < n; i++) worn ||= m.nor[i * 4 + 3] !== 0
  for (let i = 0; i < n * 3; i++) {
    lo[i % 3] = Math.min(lo[i % 3], m.pos[i])
    hi[i % 3] = Math.max(hi[i % 3], m.pos[i])
  }
  for (let i = 0; i < n * 2; i++) big = Math.max(big, Math.abs(m.uv[i]))
  const c = n ? lo.map((v, k) => tidy((v + hi[k]) / 2)) : [0, 0, 0],
    step = n ? Math.max(1e-4, Math.max(...hi.map((v, k) => v - lo[k])) / 65000) : 1,
    uvStep = Math.max(1e-5, big / 32000)
  for (let k = 0; k < 3; k++) w.plane(n, i => Math.round((m.pos[i * 3 + k] - c[k]) / step))
  if (!plain) {
    for (let k = 0; k < (worn ? 4 : 3); k++) w.plane(n, i => m.nor[i * 4 + k], 1)
    for (let k = 0; k < 2; k++) w.plane(n, i => Math.round(m.uv[i * 2 + k] / uvStep))
    for (let k = 0; k < 4; k++) w.plane(n, i => m.col[i * 4 + k], 1)
    w.plane(m.inds, i => m.idx[i], 4)
  }
  w.plane(m.hards, i => m.hard[i], 4)
  const head: MeshHead = [n, plain ? 0 : m.inds, m.hards, c[0], c[1], c[2], step, uvStep]
  if (worn && !plain) head[8] = 1
  return head
}
function readMesh(r: Reader, [n, inds, hards, x, y, z, step, uvStep, worn]: MeshHead, plain: boolean): Mesh {
  const m = new Mesh(),
    c = [x, y, z]
  m.verts = n
  m.inds = inds
  m.hards = hards
  m.pos = new Float32Array(Math.max(3, n * 3))
  m.nor = new Int8Array(Math.max(4, n * 4))
  m.uv = new Float32Array(Math.max(2, n * 2))
  m.col = new Uint8Array(Math.max(4, n * 4))
  m.idx = new Uint32Array(Math.max(3, inds))
  m.hard = new Uint32Array(Math.max(3, hards))
  for (let k = 0; k < 3; k++)
    r.plane(n, (i, v) => {
      m.pos[i * 3 + k] = c[k] + v * step
    })
  if (!plain) {
    for (let k = 0; k < (worn ? 4 : 3); k++)
      r.plane(
        n,
        (i, v) => {
          m.nor[i * 4 + k] = v
        },
        1,
      )
    for (let k = 0; k < 2; k++)
      r.plane(n, (i, v) => {
        m.uv[i * 2 + k] = v * uvStep
      })
    for (let k = 0; k < 4; k++)
      r.plane(
        n,
        (i, v) => {
          m.col[i * 4 + k] = v
        },
        1,
      )
    r.plane(
      inds,
      (i, v) => {
        m.idx[i] = v
      },
      4,
    )
  }
  r.plane(
    hards,
    (i, v) => {
      m.hard[i] = v
    },
    4,
  )
  return m
}
export function encode(root: Part): Uint8Array {
  const all: Part[] = [],
    no = new Map<Part, number>(),
    walk = (p: Part) => {
      if (no.has(p)) return
      no.set(p, all.length)
      all.push(p)
      p.uses.forEach(u => walk(u.part))
    }
  walk(root)
  const w = new Writer(),
    head: Head = {
      v: 1,
      parts: all.map(p => ({
        m: writeMesh(w, p.m, false),
        hit: writeMesh(w, p.hit, true),
        clear: writeMesh(w, p.clear, false),
        panes: Object.fromEntries(
          (['pos', 'nor', 'uv', 'dim', 'spec', 'frame', 'idx'] as const).map(k => [k, p.panes[k].map(v => tidy(v))]),
        ),
        signs: p.signs,
        ...(p.stains.length
          ? {
              stains: p.stains.map(q => ({
                ...q,
                p: q.p.map(v => v.map(n => tidy(n))) as unknown as StainQuad['p'],
                w: tidy(q.w),
                h: tidy(q.h),
              })),
            }
          : {}),
        uses: p.uses.map(u => [no.get(u.part)!, tidy(u.at[0]), tidy(u.at[1]), tidy(u.at[2]), tidy(u.turn, 1e6)]),
      })),
    }
  const j = new TextEncoder().encode(JSON.stringify(head)),
    size = w.list.reduce((s, a) => s + a.length, 0),
    o = new Uint8Array(4 + j.length + size)
  new DataView(o.buffer).setUint32(0, j.length, true)
  o.set(j, 4)
  let q = 4 + j.length
  for (const a of w.list) {
    o.set(a, q)
    q += a.length
  }
  return o
}
export function decode(b: Uint8Array): Part {
  const n = new DataView(b.buffer, b.byteOffset).getUint32(0, true),
    head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))) as Head
  if (head.v !== 1) throw new Error('unknown landmark file version')
  const r = new Reader(b.subarray(4 + n)),
    all = head.parts.map(h => {
      const p = new Part()
      p.m = readMesh(r, h.m, false)
      p.hit = readMesh(r, h.hit, true)
      p.clear = readMesh(r, h.clear, false)
      Object.assign(p.panes, h.panes)
      p.panes.count = h.panes.idx.length / 6
      p.signs = h.signs
      p.stains = h.stains ?? []
      return p
    })
  head.parts.forEach((h, i) => {
    all[i].uses = h.uses.map(([k, x, y, z, turn]) => ({ part: all[k], at: [x, y, z], turn }))
  })
  return all[0]
}
