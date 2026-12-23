// Bogenstraße 15 and 16, the corner house that closes the view down Roggenmarkt.
//
// The survey gives this house sloping wall tops, 3 m lower at the back than at the street. A photo from Drubbel shows level
// eaves, a hipped tile roof with flat dormers, a stone ground floor with shop windows and pairs of windows in stone frames.
// Outline: survey. Height of the eaves: the mean of the survey along the street. Flat top of the roof: aerial picture.
// ASSUMED: the front to Bogenstraße, of which no photo was found, follows the east front; so does the back.
import { building, type Out } from '../../../../../kit/building.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'

const SW: V2 = [157.81, 175.14],
  SE: V2 = [180.39, 166.63],
  NE: V2 = [190.6, 182.96],
  N1: V2 = [180.34, 189.32],
  NW: V2 = [165.49, 194.92],
  FOOT: V2[] = [SW, SE, NE, N1, NW],
  FLOOR = 55.2,
  EAVE = 70.6,
  TOP = 74.7

/** z = a·x + b·y + c */
type Slope = readonly [number, number, number]
/** Roof slope that rises from the eave between a and b to the left of it, `k` metres per metre. */
const rise = (a: V2, b: V2, k: number): Slope => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: V2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
  return [n[0] * k, n[1] * k, EAVE - k * (n[0] * a[0] + n[1] * a[1])]
}
const SLOPES: Slope[] = [rise(SW, SE, 0.66), rise(SE, NE, 0.66), rise(NE, N1, 1.1), rise(N1, NW, 1.1)],
  FLAT: Slope = [0, 0, TOP],
  zOf = (s: Slope, [x, y]: V2) => s[0] * x + s[1] * y + s[2],
  cm = (v: number) => Math.round(v * 100)
/** The part of `ring` where plane a is not above plane b. */
const under = (ring: V2[], a: Slope, b: Slope): V2[] =>
  ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length],
      d = zOf(b, p) - zOf(a, p),
      e = zOf(b, q) - zOf(a, q),
      cut: V2[] =
        (d > 1e-9 && e < -1e-9) || (d < -1e-9 && e > 1e-9)
          ? [[p[0] + ((q[0] - p[0]) * d) / (d - e), p[1] + ((q[1] - p[1]) * d) / (d - e)]]
          : []
    return d > -1e-6 ? [p, ...cut] : cut
  })
const PLANES = [...SLOPES, FLAT],
  low = (p: V2) => Math.min(...PLANES.map(s => zOf(s, p))),
  facets = PLANES.map((s, i) => PLANES.reduce((r, t, j) => (i === j ? r : under(r, s, t)), FOOT).map(p => [...p.map(cm), cm(zOf(s, p))]))

const PAIR = { w: 2.15, h: 1.55, sashes: 2, bars: [1, 1] as [number, number], transom: 0, frame: '#efece4', fw: 0.09 },
  LOOK: BuildingEdit = {
    style: 'town-brick',
    wall: { mat: 'brick', tint: '#87594a' },
    base: { mat: 'dressed', tint: '#cbbd9d' },
    baseH: 3.95,
    trim: { mat: 'stone', tint: '#cfc1a0' },
    roof: { mat: 'roof-tile', tint: '#b0623f' },
    ground: 4.3,
    storey: 3.45,
    floors: 4,
    bay: 3.85,
    edge: 1.6,
    win: PAIR,
    winGround: { w: 2.7, h: 2.75, sill: 0.45, sashes: 2, bars: [1, 1], transom: 0, frame: '#3f3b38', fw: 0.07, room: 'shop' },
    surround: 'frame',
    course: 'ground',
    cornice: 'simple',
    dormers: 'flat',
    chimneys: 0,
    door: 'glass',
    sides: { S: { doors: [{ at: 12.07, kind: 'glass', w: 1.9, h: 3.55 }] } },
  }
/** Bogenstraße 14, wall to wall on the west side. */
const NEXT: V2[] = [[151.41, 180.58], [150.43, 177.92], SW, NW, [157.69, 197.85]],
  inside = (x: number, y: number, r: V2[]) =>
    r.every((p, i) => {
      const q = r[(i + 1) % r.length]
      return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) > 0
    })
const away = (x: number, y: number, a: V2, b: V2) => {
  const d: V2 = [b[0] - a[0], b[1] - a[1]],
    t = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)))
  return Math.hypot(a[0] + d[0] * t - x, a[1] + d[1] * t - y)
}

export default landmark({
  title: 'Bogenstraße 15 and 16',
  sources: [
    'Geobasis NRW, building models and aerial picture (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Muenster-100725-16259-Drubbel.jpg',
  ],
  at: [174, 180],
  bearing: 180, // the program works in the block's own axes
  z: 0,
  build({ fine }) {
    const out = new Part(),
      body = new Part(),
      to: Out = { notes: [], fine, m: body.m, panes: body.panes, clear: body.clear, hit: body.hit, signs: body.signs, plants: [] },
      p3 = (p: V2, z: number) => [cm(p[0]), cm(p[1]), cm(z)]
    building(
      {
        id: 'bogenstrasse-15',
        cls: 31001,
        rt: 1000,
        h: cm(TOP - FLOOR),
        z: cm(FLOOR),
        t: { building: 'office', 'addr:housenumber': '15' },
        foot: [FOOT.flatMap(p => p.map(cm))],
        walls: FOOT.map((a, i) => {
          const b = FOOT[(i + 1) % FOOT.length],
            // towards the neighbour the wall follows the hip: up to the flat top and down again
            bends =
              i === 4
                ? PLANES.slice(0, 4)
                    .map(s => (TOP - zOf(s, a)) / (zOf(s, b) - zOf(s, a)))
                    .filter(t => t > 0.001 && t < 0.999)
                    .map((t): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
                    .filter(p => Math.abs(low(p) - TOP) < 0.01)
                    .sort((p, q) => q[1] - p[1])
                : []
          return [...p3(a, FLOOR), ...p3(b, FLOOR), ...[b, ...bends.reverse(), a].flatMap(p => p3(p, low(p)))]
        }),
        roofs: facets.filter(r => r.length > 2).map(r => [r.flat()]),
      },
      LOOK,
      {
        ground: (x: number, y: number) => 0.01157 * x - 0.02806 * y + 58.89, // the pavement round the house, from the terrain
        taken: (x, y, z, self) => self !== 'next' && z < 69.2 && inside(x, y, NEXT),
        street: (x, y) => ({ name: 'Bogenstraße', d: Math.min(away(x, y, [156, 171], [182, 161]), away(x, y, [186, 164], [195, 180])) }),
        dense: true,
      },
      to,
    )
    return out.put(body, [-174, -180, 0])
  },
})
