// Parts of three street fronts the kit cannot grow: the white concrete balconies of the orange-red house, the windows in
// the curved fronts of the white house, and the mouth of the garage. The walls behind them still come from the recipe.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const CONCRETE: Paint = { mat: 'concrete', tint: '#c6c3b8' },
  DARK: Paint = { mat: 'metal', tint: '#2f3133' },
  RAIL: Paint = { mat: 'metal', tint: '#8f9391' }
const GLASS: WindowLook = {
  w: 2,
  h: 2,
  sill: 0,
  arch: 0,
  deep: 0.1,
  sashes: 2,
  transom: 0,
  bars: [1, 1],
  frame: '#4a4c4d',
  fw: 0.06,
  room: 'home',
}

/** The wall from a to b, a on the left when you stand in front of it. */
function wall(a: V2, b: V2, z: number): { f: Face; l: number } {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t: V3 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, 0]
  return { f: new Face([a[0], a[1], z], [t[1], -t[0], 0], t), l }
}

export default landmark({
  title: 'Street fronts of the Annette-Allee',
  at: [0, 0],
  bearing: 180,
  z: 59,
  sources: [
    'Mapillary, sequence by "ramap", 11 April 2020: balconies, white band, frame on the roof terrace, mouth of the garage, white house',
    'Survey (LoD2): walls and heights',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m
    // Orange-red house, front to the avenue
    const { f, l } = wall([121.31, 223.94], [132.38, 230.78], 0.02)
    /** A balcony with a solid parapet between u0 and u1, its floor at v. */
    const balcony = (u0: number, u1: number, v: number, deep: number) => {
      f.block(m, u0, v - 0.25, u1, v, 0, deep, CONCRETE)
      f.block(m, u0, v, u1, v + 1, deep - 0.16, deep, CONCRETE)
      f.block(m, u0, v, u0 + 0.16, v + 1, 0, deep - 0.16, CONCRETE)
      f.block(m, u1 - 0.16, v, u1, v + 1, 0, deep - 0.16, CONCRETE)
    }
    balcony(-0.4, 7.4, 3, 1.7)
    balcony(4.2, l - 0.25, 6, 1.7)
    f.block(m, 5.8, -0.6, 7.4, 5.75, 0, 1.3, CONCRETE) // the broad pier between them
    f.block(m, -0.1, 8.75, l + 0.1, 10.1, 0, 0.1, CONCRETE) // band in front of the roof terrace
    f.block(m, l - 6.6, 11.75, l + 0.1, 12.35, 0, 0.1, CONCRETE)
    f.block(m, l - 0.6, 10.1, l + 0.1, 11.75, 0, 0.1, CONCRETE)
    f.block(m, l - 6.6, 10.1, l - 6.1, 11.75, 0, 0.1, CONCRETE)
    out.panes.add(f, l - 6.1, 10.1, l - 0.6, 11.75, 0.03, { ...GLASS, sashes: 4 }, 0.3)

    // Curved white fronts: a tall window with a rail every three metres, on three floors
    const fronts: [V2, V2][] = [
      [[21.05, 161.6], [19.95, 160.67]], [[18.4, 159.48], [17.2, 158.66]], [[15.65, 157.7], [14.4, 156.99]],
      [[1.45, 174.21], [2.55, 175.15]], [[4.1, 176.33], [5.25, 177.13]], [[6.85, 178.12], [8.05, 178.81]],
    ] // prettier-ignore
    fronts.forEach(([a, b], k) => {
      const seen = k < 3 ? ([b, a] as const) : ([b, a] as const), // both outlines run clockwise, so the left end comes last
        w = wall(seen[0], seen[1], 0.72)
      for (let i = 0; i < 3; i++) {
        const v = 0.3 + (i ? 2.8 + (i - 1) * 2.85 : 0)
        w.f.block(m, -0.05, v - 0.06, w.l + 0.05, v + 2.1, -0.1, 0.05, { mat: 'plaster', tint: '#b9b6ad' })
        out.panes.add(w.f, 0.03, v, w.l - 0.03, v + 2.02, 0.06, GLASS, (k * 0.37 + i * 0.21) % 1)
        if (fine && i) for (const h of [0.35, 0.65, 0.95]) w.f.block(m, 0, v + h, w.l, v + h + 0.03, 0.12, 0.15, RAIL)
      }
    })

    // Mouth of the garage. The ground of the game cannot dip, so the drive ends at a dark gate under the white beam.
    const at: V3 = [135.6, 241.6, -0.7],
      turn = 0.5411
    box(m, at, 6.4, 1.2, 2.3, turn, DARK)
    box(m, [at[0], at[1], at[2] + 2.3], 8, 1.5, 0.75, turn, CONCRETE, true)
    for (const s of [-3.6, 3.6]) box(m, [at[0] + Math.cos(turn) * s, at[1] + Math.sin(turn) * s, at[2]], 0.8, 1.5, 2.3, turn, CONCRETE)
    box(out.hit, at, 8, 1.5, 3, turn)
    return out
  },
})
