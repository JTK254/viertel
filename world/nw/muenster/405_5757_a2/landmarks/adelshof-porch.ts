// The arch and the recessed entrance at Georgskommende 7. RoxFuchs, Adelshof B, IMG 0767:
// two stones either side of the key, two iron lanterns, a low threshold and three steps.
// The depth and the parts of the wooden door hidden in shadow are inferred.
import { front, hole } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, tube } from '../../../../../kit/shapes.ts'

const R = 1.07,
  SPRING = 2.2,
  BACK = -1.72,
  STONE: Paint = { mat: 'stone', tint: '#d9c599' },
  LIME: Paint = { mat: 'plaster', tint: '#e6e3d9' },
  IRON: Paint = { mat: 'paint', tint: '#313131' },
  OAK: Paint = { mat: 'wood', tint: '#523626' }

/** The two lanterns hang from short brackets on the returns either side of the stair. */
function lantern() {
  const part = new Part(),
    m = part.m,
    f = front(),
    at = (z: number) => f.at(0, z, 0.175)
  f.block(m, -0.045, -0.08, 0.045, 0.08, 0, 0.028, IRON)
  tube(m, [f.at(0, 0.035, 0.025), f.at(0, 0.035, 0.13), at(0), at(-0.05)], 0.014, 6, IRON)
  lathe(
    m,
    at(-0.13),
    [
      [0, 0],
      [0.135, 0],
      [0.135, 0.018],
      [0.04, 0.09],
      [0, 0.09],
    ],
    6,
    IRON,
  )
  lathe(
    m,
    at(-0.31),
    [
      [0.073, 0],
      [0.114, 0.18],
    ],
    6,
    { mat: 'lacquer', tint: '#afa995' },
  )
  lathe(
    m,
    at(-0.34),
    [
      [0, 0],
      [0.081, 0.017],
      [0.081, 0.034],
      [0, 0.034],
    ],
    6,
    IRON,
  )
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      bar = (z: number, r: number): V3 => [at(z)[0] + r * Math.cos(a), at(z)[1] + r * Math.sin(a), z]
    tube(m, [bar(-0.31, 0.074), bar(-0.13, 0.115)], 0.008, 4, IRON)
  }
  return part
}

/** The door sits behind the second pair of jambs. The opening narrows at the stair. */
function entrance(out: Part, f: Face) {
  const m = out.m,
    lamp = lantern(),
    slab: Paint = { mat: 'stone', tint: '#baa98b' },
    edge: Paint = { mat: 'stone', tint: '#cbbda3' }
  for (const side of [-1, 1]) {
    const u = side * 0.9
    // The returns die into the barrel vault. Cut their tops along its curve.
    const top = (j: number, d: number) => f.at(side * R * Math.cos((j * Math.PI) / 96), SPRING + R * Math.sin((j * Math.PI) / 96), d)
    const cheek = [
      f.at(side * R, -0.15, -0.73),
      ...Array.from({ length: 26 }, (_, j) => top(j, -0.73)),
      f.at(side * 0.73, 2.978, -0.73),
      f.at(side * 0.73, -0.15, -0.73),
    ]
    m.face(side > 0 ? cheek : cheek.reverse(), LIME, [], p => (p[2] > SPRING ? 0.64 : 1))
    const edge = [
      f.at(side * 0.73, -0.15, -0.73),
      f.at(side * 0.73, 2.978, -0.73),
      f.at(side * 0.73, 2.978, BACK),
      f.at(side * 0.73, -0.15, BACK),
    ]
    m.face(side > 0 ? edge : edge.reverse(), LIME)
    f.block(out.hit, u - 0.17, -0.15, u + 0.17, 2.2, BACK, -0.73)
    out.on(f, lamp, u, 2.08, -0.73)
  }
  // The bottom slab stands just proud of the paving. Each nose projects 22 mm beyond its riser.
  for (let i = 0; i < 4; i++) {
    const half = i ? 0.73 : R,
      z = 0.065 + 0.155 * i,
      d = -0.38 - 0.32 * i
    f.block(m, -half, i ? z - 0.155 : -0.15, half, z - 0.042, BACK, d - 0.022, slab)
    f.block(m, -half, z - 0.042, half, z, BACK, d, edge)
    f.block(out.hit, -half, -0.15, half, z, BACK, d)
  }
  // A dark glazed light over a timber panel, with the latch to the left.
  const door = BACK - 0.105,
    brass: Paint = { mat: 'metal', tint: '#b99b62' }
  f.panel(m, -0.47, 0.53, 0.47, 2.58, door, OAK)
  for (const u of [-0.5, 0.5]) f.block(m, u - 0.04, 0.53, u + 0.04, 2.65, door, BACK + 0.015, OAK)
  f.block(m, -0.46, 2.57, 0.46, 2.65, door, BACK + 0.015, OAK)
  f.block(m, -0.46, 0.48, 0.46, 0.53, door, BACK, edge)
  f.panel(m, -0.364, 1.3, 0.364, 2.44, door + 0.005, { mat: 'lacquer', tint: '#394040' })
  f.block(m, -0.36, 0.67, 0.36, 1.19, door, door + 0.024, { mat: 'wood', tint: '#5e402d' })
  tube(m, [f.at(-0.41, 1.48, door), f.at(-0.41, 1.48, door + 0.08)], 0.029, 8, brass, true)
  f.block(m, 0.59, 1.42, 0.68, 1.79, BACK, BACK + 0.017, IRON)
  // Blank letter box on the left return.
  f.block(m, -1.052, 0.95, -0.748, 1.31, -0.73, -0.61, LIME)
  f.block(m, -1.058, 1.275, -0.742, 1.31, -0.61, -0.585, 'metal')
  f.panel(m, -1.025, 1.25, -0.775, 1.267, -0.605, IRON)
}

/** The calling wall leaves a semicircle of 24 segments above u = ±1.07 at v = 2.2. */
export function porch(out: Part, f: Face, fine: boolean) {
  const m = out.m,
    arc = (i: number, r: number, d: number) => f.at(r * Math.cos((i * Math.PI) / 24), SPRING + r * Math.sin((i * Math.PI) / 24), d),
    rear = [f.at(-R, -0.15, BACK), f.at(R, -0.15, BACK)]
  for (let i = 0; i <= 24; i++) rear.push(arc(i, R, BACK))
  for (const side of [-1, 1]) {
    const u = side * (R + 0.14)
    if (!fine) {
      f.block(m, u - 0.14, -0.15, u + 0.14, SPRING, BACK, 0.065, STONE)
      continue
    }
    f.block(m, u - 0.14, -0.15, u + 0.14, 2.08, -0.22, 0.065, STONE)
    f.block(m, u - 0.16, 2.08, u + 0.16, 2.165, -0.22, 0.09, STONE)
    f.block(m, u - 0.19, 2.165, u + 0.19, SPRING, -0.22, 0.117, STONE)
    f.block(m, u - 0.14, -0.15, u + 0.14, SPRING, BACK, -0.22, LIME)
    f.block(out.hit, u - 0.14, -0.15, u + 0.14, SPRING, BACK, 0.065)
  }
  // The plaster vault continues in from the inner edge of the projecting sandstone.
  for (let i = 0; i < 24; i++) {
    const stone = i < 5 || i >= 19 ? STONE : ({ mat: 'stone', tint: '#decb9f' } as const)
    // A narrow bevel where the springer meets the upper voussoir.
    const joint = (j: number) => fine && (j === 5 || j === 19)
    const a = i + (joint(i) ? 0.035 : 0),
      b = i + 1 - (joint(i + 1) ? 0.035 : 0)
    const band = (l: number, ld: number, r: number, rd: number) =>
      m.face([arc(l, R, ld), arc(l, 1.35, ld), arc(r, 1.35, rd), arc(r, R, rd)], stone)
    band(a, 0.065, b, 0.065)
    if (joint(i)) band(i, 0.061, a, 0.065)
    if (joint(i + 1)) band(b, 0.065, i + 1, 0.061)
    const lining = (a: number, b: number) => [arc(i, R, a), arc(i, R, b), arc(i + 1, R, b), arc(i + 1, R, a)]
    if (fine) {
      m.face([arc(i, 1.35, 0.065), arc(i, 1.35, 0), arc(i + 1, 1.35, 0), arc(i + 1, 1.35, 0.065)], stone)
      m.face(lining(-0.22, 0.065), stone)
      out.hit.face(lining(BACK, 0.065))
      // Give the vault a solid outer skin above the plaster. Carry it past the
      // rear wall so the sun cannot leak in along their joint.
      const outer = (j: number, d: number) => arc(j, R + 0.14, d)
      m.face([outer(i, -0.02), outer(i, BACK - 0.25), outer(i + 1, BACK - 0.25), outer(i + 1, -0.02)], STONE)
      m.face(lining(BACK - 0.25, BACK), LIME)
      const cove = lining(BACK, BACK + 0.16)
      m.face(cove, LIME, [], q => (q === cove[0] || q === cove[3] ? 0.61 : 1))
      m.face(lining(BACK + 0.16, -0.22), LIME)
    } else m.face(lining(BACK, 0.065), LIME)
  }
  if (!fine) {
    m.face(rear, LIME)
    return
  }
  // Contact shade in the last handbreadth of the vault. The small inner
  // radius leaves a continuous ring for the turn onto the back wall.
  const ring = (radius: number) => [rear[0], rear[1], ...Array.from({ length: 25 }, (_, i) => arc(i, radius, BACK))]
  const middle = ring(R - 0.069),
    inside = ring(R - 0.145)
  for (let i = 0; i < 24; i++) {
    const a = rear[i + 2],
      b = rear[i + 3]
    const c = middle[i + 2],
      d = middle[i + 3]
    m.face([a, b, d, c], LIME, [], q => (q === a || q === b ? 0.25 : 0.45))
    m.face([c, d, inside[i + 3], inside[i + 2]], LIME, [], q => (q === c || q === d ? 0.45 : 0.84))
  }
  inside.splice(2, 0, rear[2])
  inside.push(rear[26])
  m.face(inside, LIME, [hole(new Face(f.at(0, 0, BACK), f.n), 0, 0.53, 1.06, 2.11)], q => (q[2] > 2.85 ? 0.84 : 0.94))
  out.hit.face(rear)
  // A plain projecting key in place of the relief.
  const key = [f.at(-0.149, 3.23, 0.128), f.at(0.149, 3.23, 0.128), f.at(0.193, 3.61, 0.128), f.at(-0.193, 3.61, 0.128)]
  m.face(key, STONE)
  const inset = (v: V3) => f.at(...f.uv(v), 0.001)
  m.face(key.map(inset).reverse(), STONE)
  for (let i = 0; i < key.length; i++) {
    const a = key[i],
      b = key[(i + 1) % key.length]
    m.face([a, inset(a), inset(b), b], STONE)
  }
  entrance(out, f)
}
