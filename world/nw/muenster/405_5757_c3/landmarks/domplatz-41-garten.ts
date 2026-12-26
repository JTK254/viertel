// The raised garden between the bank and Michaelisplatz 6: a low granite wall with a rail of flat steel, a wide stone
// basin with an empty plinth, and on the corner a plain block. The block stands for the bronze model of the city and the
// empty plinth for the figure of the fountain, both works whose makers' rights last. Wall, rail and block measured on the
// photo of 2020 with a solved camera (5 cm); the basin's place is the crossing of its direction with its height (about 0.5 m).
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { lathe, type Face } from '../../../../../kit/shapes.ts'
import { edge, rail } from './domplatz-41-teile.ts'
import { sheet, up } from './rothenburg-plan.ts'

const GRANITE: Paint = { mat: 'plaster', tint: '#99958d' },
  CAP: Paint = { mat: 'plaster', tint: '#a8a49c' },
  STEEL = { mat: 'paint', tint: '#34373e' } satisfies Paint,
  BRONZE: Paint = { mat: 'metal', tint: '#443d35' },
  BASIN: Paint = { mat: 'plaster', tint: '#a99c86' },
  EARTH: Paint = { mat: 'forest', tint: '#4a4433' }
/** Metres of the block: the corner, the end beside No 6, the end beside the porch, the middle of the basin. */
const CORNER: V2 = [172.63, 197.78],
  EAST: V2 = [181.35, 194.47],
  PORCH: V2 = [174.85, 205.65],
  MIDDLE: V2 = [177.9, 200.2]
const [TOP, RAIL, BED] = [0.5, 0.875, 0.44]

/** Rail of flat steel on feet, set back from the face of the wall. */
function fence(p: Part, f: Face, a: number, b: number) {
  const m = p.m,
    d = -0.2,
    n = Math.round((b - a) / 0.115)
  m.paint(STEEL)
  f.block(m, a, RAIL - 0.035, b, RAIL, d - 0.05, d + 0.02)
  rail(m, a, TOP + 0.075, b, TOP + 0.105, d - 0.045, d + 0.012, true, false, f)
  const one = new Part()
  one.m.paint(STEEL)
  edge(one.m, 0, TOP + 0.1, RAIL - 0.03, -0.02, 0.021)
  for (let i = 0; i <= n; i++) p.on(f, one, a + ((b - a) * i) / n, 0, d + 0.005)
  for (let u = a + 0.4; u < b; u += 1.55) f.block(m, u - 0.06, TOP, u + 0.06, TOP + 0.08, d - 0.07, d + 0.03)
}
export function garden(out: Part, here: (q: V2) => V2, fine: boolean) {
  const m = out.m,
    street = sheet(here(CORNER), here(EAST), 0),
    side = sheet(here(PORCH), here(CORNER), 0),
    c = here(MIDDLE)
  for (const { f, L } of [street, side]) {
    f.panel(m, 0, -0.75, L, fine ? TOP - 0.13 : TOP, 0, GRANITE)
    if (fine) {
      const [a, b] = f === street.f ? [-0.03, L] : [0, L + 0.03]
      m.paint(CAP)
      rail(m, a, TOP - 0.13, b, TOP, -0.45, 0.03, true, true, f)
      for (let u = 2.4; u < L - 0.5; u += 2.4) f.panel(m, u, -0.75, u + 0.012, TOP - 0.13, 0.003, { mat: 'concrete', tint: '#5f5c56' })
      out.stain('ledge', f, 0, -0.6, L, TOP - 0.13, 0.7)
    } else f.panel(m, 0, TOP + 0.1, L, RAIL, -0.2, { ...STEEL, tint: '#4b5047' })
    f.panel(out.hit, 0, -0.75, L, RAIL, 0)
  }
  // the bed behind the wall: earth under the hedge and the shrubs, which belong to the recipe of the block
  const [a, b, e] = [CORNER, EAST, PORCH].map(here),
    inner = here([176.6, 199.4])
  m.face([up(a, BED), up(b, BED), up(here([181.9, 195.9]), BED), up(inner, BED), up(here([176.2, 205.6]), BED), up(e, BED)].reverse(), EARTH) // prettier-ignore
  // the plain block on the corner, with a slope to the street where the real one has its map
  const [u0, u1, d0, d1, z0, z1] = [0.14, 1.72, -1.28, -0.07, TOP, 0.95],
    f = street.f,
    q = (u: number, d: number, z: number): V3 => f.at(u, z, d)
  m.paint(BRONZE)
  m.face([q(u0, d1, z0), q(u1, d1, z0), q(u1, d1, z1 - 0.1), q(u0, d1, z1 - 0.1)])
  m.face([q(u0, d1, z1 - 0.1), q(u1, d1, z1 - 0.1), q(u1, d1 - 0.3, z1), q(u0, d1 - 0.3, z1)])
  m.face([q(u0, d1 - 0.3, z1), q(u1, d1 - 0.3, z1), q(u1, d0, z1), q(u0, d0, z1)])
  m.face([q(u0, d0, z0), q(u0, d1, z0), q(u0, d1, z1 - 0.1), q(u0, d1 - 0.3, z1), q(u0, d0, z1)])
  m.face([q(u1, d1, z0), q(u1, d0, z0), q(u1, d0, z1), q(u1, d1 - 0.3, z1), q(u1, d1, z1 - 0.1)])
  if (!fine) {
    lathe(m, up(c, 0.3), [[1.2, 0], [1.55, 0.5], [1.5, 0.87]], 8, BASIN) // prettier-ignore
    return
  }
  // four blunt corners stand out of the block and a little above it
  for (const [u, d] of [[u0 + 0.12, d1 - 0.42], [u1 - 0.12, d1 - 0.42], [u0 + 0.12, d0 + 0.12], [u1 - 0.12, d0 + 0.12]]) f.block(m, u - 0.15, z0, u + 0.15, z1 + 0.07, d - 0.14, d + 0.14, BRONZE) // prettier-ignore
  fence(out, street.f, 1.82, street.L - 0.1)
  fence(out, side.f, 0.05, side.L - 0.2)
  // the basin on its foot, the plinth in the middle, and the low kerb round it
  lathe(m, up(c, 0.35), [[0.85, 0], [0.62, 0.32], [1.2, 0.42], [1.5, 0.52], [1.58, 0.66], [1.53, 0.79], [1.4, 0.82], [1.3, 0.76], [1.26, 0.66]], 20, BASIN) // prettier-ignore
  const ring = Array.from({ length: 12 }, (_, i): V3 => [
    c[0] + Math.cos((i / 6) * Math.PI) * 1.3,
    c[1] + Math.sin((i / 6) * Math.PI) * 1.3,
    1.04,
  ])
  m.face(ring, { mat: 'lacquer', tint: '#4b5a52' })
  lathe(m, up(c, 0.95), [[0.32, 0], [0.26, 1.0], [0.23, 1.06], [0.001, 1.07]], 12, BASIN) // prettier-ignore
  lathe(m, up(c, 0.3), [[2.32, 0], [2.32, 0.26], [2.05, 0.26]], 14, GRANITE) // prettier-ignore
}
