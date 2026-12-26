// The shops along the passages of the Arkaden: shallow rooms behind clear glass, each with one kind of goods that one
// knows at a glance: jugs, clocks, lavender and soap, lamps, ice cream. They are light on purpose, as there are many of
// them and one only walks past: the back wall stands two metres behind the glass. All goods are made up.
//
// Coordinates of a room: x along the glass, y = 0 at the glass and into the shop, z = 0 at the floor.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, type Random, random, tube } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'

export type Kind = 'krug' | 'uhr' | 'lavendel' | 'lampe' | 'eis'
/** Windows and doors of the shop: from u0 to u1. A door has no goods standing behind it. */
export type Bay = { u0: number; u1: number; door: boolean }

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  OAK = paint('#9c7a53'),
  PALE = paint('#d8d3c7'),
  GREY = paint('#777a7b'),
  INK = paint('#2c2c2d'),
  glow = (tint: string, k = 1): Paint => ({ mat: 'glow', tint, k })
type Look = { wall: string; floor: string; plinth: string; board: Paint; lamps: boolean }
const LOOKS: Record<Kind, Look> = {
  krug: { wall: '#cfd0c8', floor: '#8c8273', plinth: '#bdb8ab', board: OAK, lamps: true },
  uhr: { wall: '#56605f', floor: '#5d4a38', plinth: '#3c4342', board: paint('#6b4c33'), lamps: true },
  lavendel: { wall: '#b9bda9', floor: '#8a7559', plinth: '#cfcabb', board: PALE, lamps: true },
  lampe: { wall: '#8f8a80', floor: '#5f5a53', plinth: '#d2cec4', board: PALE, lamps: false },
  eis: { wall: '#d9cfb8', floor: '#8b6c4d', plinth: '#c8b48f', board: OAK, lamps: true },
}
const pick = <T>(r: Random, l: readonly T[]): T => l[Math.min(l.length - 1, Math.floor(r() * l.length))]
const lit = (make: (m: Mesh) => void): Part => {
  const p = new Part()
  make(p.m)
  return shine(p)
}

// ---- goods, each a part of its own --------------------------------------------------------------------
const GLAZE = ['#3f5f86', '#8aa08a', '#b3603f', '#c79f52', '#dcd6c8', '#5d6a70'] as const
/** Jug with a handle; `s` sides. */
const jug = (tint: string, h: number, s: number) =>
  lit(m => {
    lathe(m, [0, 0, 0], [[0.055, 0], [0.1, h * 0.38], [0.05, h * 0.78], [0.065, h]], s, paint(tint)) // prettier-ignore
    if (s > 6) tube(m, [[0.05, 0, h * 0.9], [0.13, 0, h * 0.8], [0.095, 0, h * 0.42]], 0.012, 3) // prettier-ignore
  })
const bowl = (tint: string, s: number) =>
  lit(m => {
    lathe(m, [0, 0, 0], [[0.045, 0], [0.135, 0.09]], s, paint(tint)) // prettier-ignore
    lathe(m, [0, 0, 0], [[0.13, 0.088], [0.001, 0.02]], s, PALE) // prettier-ignore
  })
/** Plate on its edge, leaning against the wall. */
const plate = (tint: string) =>
  lit(m => {
    const ring = (r: number, d: number): V3[] => Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2
      return [Math.cos(a) * r, -d + Math.sin(a) * r * 0.2, 0.135 + Math.sin(a) * r]
    }) // prettier-ignore
    m.face(ring(0.135, 0.02), PALE)
    m.face(ring(0.095, 0.026), paint(tint))
    m.face(ring(0.06, 0.032), PALE)
  })
/** Dial with two hands at half past something: seen from −y, its middle is the origin. */
function dial(m: Mesh, r: number, at: V3, rim: string, hour: number, sides = 12) {
  const f = new Face(at, [0, -1, 0]),
    ring = (q: number, d: number) => Array.from({ length: sides }, (_, i) => f.at(Math.cos((i / sides) * Math.PI * 2) * q, Math.sin((i / sides) * Math.PI * 2) * q, d)) // prettier-ignore
  m.face(ring(r, 0.03), paint(rim))
  m.face(ring(r * 0.86, 0.036), paint('#e3dfd2'))
  for (const [a, l, w] of [
    [hour * 0.5236, 0.48, 0.05],
    [hour * 6.283, 0.74, 0.035],
  ]) {
    const [s, c] = [Math.sin(a), Math.cos(a)]
    m.face([f.at(-c * w * r, s * w * r, 0.042), f.at(s * l * r - c * w * 0.6 * r, c * l * r + s * w * 0.6 * r, 0.042), f.at(s * l * r + c * w * 0.6 * r, c * l * r - s * w * 0.6 * r, 0.042), f.at(c * w * r, -s * w * r, 0.042)].reverse(), INK) // prettier-ignore
  }
}
const wallClock = (r: number, rim: string, hour: number) =>
  lit(m => {
    dial(m, r, [0, 0, 0], rim, hour)
  })
const mantelClock = (tint: string, hour: number) =>
  lit(m => {
    box(m, [0, 0, 0], 0.24, 0.12, 0.05, 0, paint(tint))
    box(m, [0, 0, 0.05], 0.19, 0.09, 0.21, 0)
    dial(m, 0.075, [0, -0.02, 0.16], '#b8934a', hour, 8)
  })
/** Long-case clock, two metres tall, with a brass pendulum behind its door. */
const tallClock = (tint: string, hour: number) =>
  lit(m => {
    box(m, [0, 0, 0], 0.46, 0.28, 0.42, 0, paint(tint))
    box(m, [0, 0, 0.42], 0.33, 0.22, 1.05, 0)
    box(m, [0, 0, 1.47], 0.47, 0.29, 0.46, 0)
    const f = new Face([0, -0.111, 0], [0, -1, 0])
    f.panel(m, -0.1, 0.52, 0.1, 1.38, 0.003, INK)
    f.panel(m, -0.008, 0.72, 0.008, 1.36, 0.006, paint('#c9a552'))
    m.face(Array.from({ length: 8 }, (_, i) => f.at(Math.cos(i * 0.7854) * 0.06, 0.7 + Math.sin(i * 0.7854) * 0.06, 0.008)))
    dial(m, 0.165, [0, -0.12, 1.71], '#c9a552', hour, 10)
  })
const bunch = (turned: number) =>
  lit(m => {
    lathe(m, [0, 0, 0], [[0.022, 0], [0.036, 0.2]], 4, paint('#7c8a66'), turned, turned + Math.PI * 2) // prettier-ignore
    lathe(m, [0, 0, 0], [[0.05, 0.19], [0.064, 0.28], [0.012, 0.4]], 5, paint('#7e6a9e'), turned, turned + Math.PI * 2) // prettier-ignore
  })
const bottle = (tint: string, h: number) =>
  lit(m => {
    lathe(m, [0, 0, 0], [[0.042, 0], [0.042, h * 0.66], [0.014, h * 0.8]], 5, paint(tint)) // prettier-ignore
    lathe(m, [0, 0, 0], [[0.018, h * 0.8], [0.016, h]], 4, INK) // prettier-ignore
  })
/** Shade of a hanging lamp, its bright inside and the cord up to the ceiling. */
const hanging = (tint: string, r: number, h: number, cord: number) =>
  lit(m => {
    lathe(m, [0, 0, 0], [[r, 0], [r * 0.25, h]], 10, paint(tint)) // prettier-ignore
    lathe(m, [0, 0, 0], ([[r * 0.24, h - 0.01], [r * 0.97, 0.002]] as V2[]).reverse(), 10, glow('#ffe2ad', 0.9)) // prettier-ignore
    lathe(m, [0, 0, 0], [[0.001, 0.03], [0.05, 0.05]], 6, glow('#fff3d6')) // prettier-ignore
    tube(
      m,
      [
        [0, 0, h],
        [0, 0, h + cord],
      ],
      0.007,
      3,
      INK,
    )
  })
const standing = (tint: string, foot: string, h: number, r: number) =>
  lit(m => {
    lathe(m, [0, 0, 0], [[r * 0.75, 0], [r * 0.7, 0.02], [0.016, 0.035], [0.016, h]], 7, paint(foot)) // prettier-ignore
    lathe(m, [0, 0, h], [[r, 0], [r * 0.68, r * 1.25]], 10, glow(tint, 0.62)) // prettier-ignore
    lathe(m, [0, 0, h], ([[0.001, 0.01], [r * 0.96, 0.01]] as V2[]).reverse(), 10, glow('#fff0cf', 0.95)) // prettier-ignore
  })
const table = () =>
  lit(m => {
    lathe(m, [0, 0, 0], [[0.21, 0], [0.03, 0.03], [0.025, 0.7]], 6, INK) // prettier-ignore
    lathe(m, [0, 0, 0], [[0.3, 0.7], [0.3, 0.735], [0.001, 0.736]], 10, PALE) // prettier-ignore
  })
const stool = (tint: string) =>
  lit(m => {
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) tube(m, [[x * 0.17, y * 0.17, 0], [x * 0.12, y * 0.12, 0.44]], 0.013, 3, INK) // prettier-ignore
    lathe(m, [0, 0, 0], [[0.16, 0.43], [0.18, 0.46], [0.001, 0.48]], 8, paint(tint)) // prettier-ignore
  })
const cone = (scoop: string) =>
  lit(m => {
    lathe(m, [0, 0, 0], [[0.004, 0], [0.035, 0.13]], 6, paint('#c08a4c')) // prettier-ignore
    lathe(m, [0, 0, 0], [[0.042, 0.12], [0.044, 0.165], [0.001, 0.2]], 6, paint(scoop)) // prettier-ignore
  })
const ICE = ['#e8d8b0', '#c98a8a', '#7a4a36', '#b8c79a', '#e3b46a', '#d6d2c6', '#a58ab0'] as const

// ---- the room -----------------------------------------------------------------------------------------
/** Fills a shop `L` wide and `H` high. Everything in it shines a little by itself, as lamps light nothing in the game. */
export function goods(kind: Kind, L: number, H: number, bays: Bay[], seed: number): Part {
  const p = new Part(),
    m = p.m,
    r = random(`arkaden-${kind}-${seed}`),
    look = LOOKS[kind],
    [Y0, Y1] = [0.04, kind === 'eis' ? 2.9 : 2.05],
    [x0, x1] = [Math.max(0.05, bays[0].u0 - 0.25), Math.min(L - 0.05, bays[bays.length - 1].u1 + 0.25)],
    shade = (q: V3) => 0.62 + 0.38 / (1 + Math.max(0, q[1]) * 0.55),
    wall: Paint = { mat: 'plaster', tint: look.wall },
    q = (x: number, y: number, z: number): V3 => [x, y, z]
  m.face([q(x0, Y0, 0), q(x1, Y0, 0), q(x1, Y1, 0), q(x0, Y1, 0)], paint(look.floor), [], shade)
  m.face([q(x0, Y1, H), q(x1, Y1, H), q(x1, Y0, H), q(x0, Y0, H)], { mat: 'plaster', tint: '#d9d6cd' }, [], shade)
  m.face([q(x0, Y1, 0), q(x1, Y1, 0), q(x1, Y1, H), q(x0, Y1, H)], wall, [], shade)
  m.face([q(x0, Y0, 0), q(x0, Y1, 0), q(x0, Y1, H), q(x0, Y0, H)], wall, [], shade)
  m.face([q(x1, Y1, 0), q(x1, Y0, 0), q(x1, Y0, H), q(x1, Y1, H)], wall, [], shade)
  if (look.lamps) for (let x = x0 + 0.55; x < x1 - 0.2; x += 1.25) for (const y of [0.55, 1.45]) lathe(m, [x, y, H - 0.012], [[0.001, 0], [0.07, 0]], 7, glow('#ffdca4')) // prettier-ignore
  const windows = bays.filter(b => !b.door),
    /** Places along a stretch, about `step` apart. */ along = (a: number, b: number, step: number) => {
      const n = Math.max(1, Math.round((b - a) / step))
      return Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n)
    },
    boards = (zs: number[], deep: number) => {
      for (const z of zs) box(m, [(x0 + x1) / 2, Y1 - deep / 2, z - 0.035], x1 - x0 - 0.04, deep, 0.035, 0, look.board, true)
      for (const x of along(x0, x1, 1.3).slice(1).map((v, i, l) => v - (x1 - x0) / (l.length + 1) / 2)) box(m, [x, Y1 - deep / 2, 0], 0.035, deep - 0.01, zs[zs.length - 1], 0, look.board) // prettier-ignore
    }
  // a low plinth in every window
  if (kind !== 'eis') for (const b of windows) box(m, [(b.u0 + b.u1) / 2, 0.42, 0], b.u1 - b.u0, 0.7, 0.2, 0, paint(look.plinth))
  if (kind === 'krug') {
    boards([0.6, 1.2, 1.8], 0.32)
    for (const z of [0.6, 1.2, 1.8]) for (const x of along(x0 + 0.1, x1 - 0.1, 0.5)) p.put(r() < 0.4 ? plate(pick(r, GLAZE)) : r() < 0.45 ? bowl(pick(r, GLAZE), 7) : jug(pick(r, GLAZE), r.range(0.2, 0.34), 6), [x + r.range(-0.05, 0.05), Y1 - 0.17, z]) // prettier-ignore
    for (const b of windows)
      along(b.u0 + 0.1, b.u1 - 0.1, 0.42).forEach((x, i) => {
        const [h, y] = [[0.12, 0.42, 0.24, 0.58][(i + seed) % 4], 0.4 + (i % 2) * 0.14]
        box(m, [x, y, 0.2], 0.27, 0.27, h, 0, PALE)
        p.put(i % 3 === 1 ? bowl(pick(r, GLAZE), 10) : jug(pick(r, GLAZE), r.range(0.24, 0.4), 9), [x, y, 0.2 + h], r.range(-1, 1))
      })
  } else if (kind === 'uhr') {
    const wood = ['#5d3d28', '#7a5a3b', '#8f7c62', '#33302e', '#a8894e'] as const
    let h = seed
    for (const [z, step, size] of [[2.25, 0.62, 0.15], [1.72, 0.78, 0.2], [1.15, 0.66, 0.16]]) for (const x of along(x0 + 0.1, x1 - 0.1, step)) p.put(wallClock(size * r.range(0.8, 1.15), pick(r, wood), (h += 1.37) % 12), [x + r.range(-0.06, 0.06), Y1 - 0.01, z + r.range(-0.05, 0.05)]) // prettier-ignore
    for (const b of bays) p.put(tallClock(pick(r, wood), (h += 2.1) % 12), [b.door ? b.u1 - 0.1 : (b.u0 + b.u1) / 2 + 0.5, Y1 - 0.2, 0])
    for (const b of windows)
      along(b.u0 + 0.05, b.u1 - 0.05, 0.48).forEach((x, i) => {
        const g = [0.16, 0.5, 0.3][i % 3]
        box(m, [x, 0.42, 0.2], 0.3, 0.24, g, 0, paint('#59615f'))
        p.put(mantelClock(pick(r, wood), (h += 1.71) % 12), [x, 0.42, 0.2 + g], r.range(-0.2, 0.2))
      })
  } else if (kind === 'lavendel') {
    boards([0.5, 0.95, 1.4, 1.85], 0.3)
    const cloth = ['#cfc3a4', '#a9b08c', '#9a86ae', '#d8cfc0', '#c9a06a'] as const
    for (const [n, z] of [0.5, 0.95, 1.4, 1.85].entries())
      for (const x of along(x0 + 0.08, x1 - 0.08, n % 2 ? 0.34 : 0.4))
        if (n % 2) p.put(bottle(pick(r, ['#6d5a86', '#8a9a72', '#b98a4a', '#cdc6b2'] as const), r.range(0.2, 0.26)), [x, Y1 - 0.16, z])
        else box(m, [x, Y1 - 0.16, z], r.range(0.16, 0.26), 0.18, r.range(0.07, 0.2), 0, paint(pick(r, cloth)))
    for (const b of windows)
      for (const x of along(b.u0 + 0.1, b.u1 - 0.1, 0.62)) {
        // crates with bunches standing in them, a small heap of soap between them
        box(m, [x, 0.46, 0.2], 0.42, 0.3, 0.2, 0, OAK)
        for (const [i, k] of [-0.14, 0, 0.14].entries()) p.put(bunch(i), [x + k, 0.42 + (i % 2) * 0.1, 0.28], r.range(0, 3))
        for (const i of [0, 1])
          box(m, [x + 0.31, 0.3, 0.2 + i * 0.05], 0.11 - i * 0.02, 0.08, 0.05, i * 0.4, paint(cloth[(i * 2 + seed) % 5]))
      }
  } else if (kind === 'lampe') {
    const tints = ['#c9543a', '#e0ddd2', '#3a4a52', '#c79a3e', '#7f9488', '#2f2f30'] as const
    let i = seed
    for (const x of along(x0 + 0.15, x1 - 0.15, 0.62)) {
      const [cord, h] = [[0.35, 0.8, 0.55][i % 3], 0.2 + (i % 2) * 0.08]
      p.put(hanging(tints[i++ % 6], r.range(0.15, 0.24), h, cord), [x, [0.55, 1.35, 0.95][i % 3], H - cord - h])
    }
    for (const b of windows) for (const x of along(b.u0 + 0.15, b.u1 - 0.15, 0.95)) {
      box(m, [x, 0.42, 0.2], 0.36, 0.36, 0.14 + (i % 2) * 0.22, 0, PALE)
      p.put(standing(['#f2dcae', '#e8c08a', '#dfe3d6'][i % 3], tints[i % 6], 0.24 + (i % 2) * 0.1, 0.16), [x, 0.42, 0.34 + (i++ % 2) * 0.22])
    } // prettier-ignore
    for (const x of along(x0 + 0.2, x1 - 0.2, 1.9)) p.put(standing('#f0dcb4', '#2f2f30', 1.35, 0.2), [x, Y1 - 0.35, 0])
  } else {
    // counter with its tubs under glass, a dark board with coloured dots behind it, tables in the windows
    const [c0, c1] = [x0 + 0.3, x1 - 0.3],
      Y = 1.75
    box(m, [(c0 + c1) / 2, Y, 0], c1 - c0, 0.7, 0.92, 0, paint('#e0d8c6'))
    box(m, [(c0 + c1) / 2, Y - 0.36, 0.06], c1 - c0 - 0.1, 0.03, 0.72, 0, paint('#c9836d'))
    box(m, [(c0 + c1) / 2, Y - 0.02, 0.92], c1 - c0, 0.62, 0.05, 0, GREY)
    along(c0 + 0.1, c1 - 0.1, 0.42).forEach((x, i) => {
      for (const y of [-0.17, 0.13]) box(m, [x, Y + y, 0.96], 0.34, 0.24, 0.035 + ((i + (y > 0 ? 1 : 0)) % 3) * 0.02, 0, paint(ICE[(i * 3 + (y > 0 ? 2 : 0) + seed) % 7])) // prettier-ignore
    })
    const back = new Face([0, Y1, 0], [0, -1, 0])
    back.panel(m, c0 + 0.2, 1.45, c1 - 0.2, 2.35, 0.02, paint('#3a332d'))
    along(c0 + 0.35, c1 - 0.35, 0.62).forEach((x, i) => {
      for (const [k, z] of [2.08, 1.66].entries()) {
        p.put(cone(ICE[(i + k * 3 + seed) % 7]), [x - 0.09, Y1 - 0.06, z - 0.1])
        back.panel(m, x + 0.0, z - 0.01, x + 0.2, z + 0.025, 0.03, paint('#b9b2a2'))
      }
    })
    for (const x of along(c0, c1, 1.7)) p.put(hanging('#c9836d', 0.19, 0.18, 0.7), [x, Y - 0.1, H - 0.88])
    for (const b of windows)
      for (const x of along(b.u0 + 0.2, b.u1 - 0.2, 1.35)) {
        p.put(table(), [x, 0.62, 0])
        for (const s of [-1, 1]) p.put(stool(s > 0 ? '#c9836d' : '#8a9a86'), [x + s * 0.48, 0.62 + s * 0.08, 0], s)
      }
  }
  shine(p)
  return p
}
