// Deilmann's stepped office wings. LoD2 fits one long pitch over several flat roofs
// and mistakes narrow bays for towers. Use their spacing and the DOP roof breaks.
import { front, holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick', tint: '#984d3a' },
  white: Paint = { mat: 'paint', tint: '#d9dad6' },
  roof: Paint = { mat: 'roof-flat', tint: '#b2a898' },
  joint: Paint = { mat: 'metal', tint: '#626166' },
  skylight: Paint = { mat: 'lacquer', tint: '#758e9b' }

// Local metres from the survey. All levels below refer to the forecourt.
const storey = 3.02,
  base = 4.65,
  deck = (n: number) => base + n * storey + 0.24
const west: V2 = [203.61, 104.58],
  neck: V2 = [206.11, 127.49],
  elbow: V2 = [223.97, 128],
  bend: V2 = [221.56, 115.52],
  corner: V2 = [227.56, 109.67],
  shoulder: V2 = [241.96, 91.66],
  step: V2 = [248.84, 83.07],
  returnWall: V2 = [206.52, 100.93],
  foot: V2 = [247.83, 55.95]
const tower: V2[] = [west, returnWall, [218.34, 86.12], [227.9, 85.3], [230.2, 106.37], corner, bend, elbow, [218, 135.3], neck]
const middle: V2[] = [west, returnWall, [230.35, 71.25], [240.85, 70.23], shoulder, corner, bend, elbow, [218, 135.3], neck]
const lower: V2[] = [west, returnWall, [242.42, 62.12], [247.49, 66.43], step, shoulder, corner, bend, elbow, [218, 135.3], neck]
const outline: V2[] = [
  west,
  returnWall,
  foot,
  [247.07, 48.88],
  [255.59, 47.96],
  [255.82, 50.09],
  [260.48, 53.84],
  [261.93, 66.74],
  step,
  shoulder,
  corner,
  bend,
  elbow,
  [229.87, 133.21],
  [252.68, 132.78],
  [257.12, 137.09],
  [257.28, 145.66],
  [254.93, 145.7],
  [254.96, 147.13],
  [250.88, 147.21],
  [250.73, 139.41],
  [242.43, 139.48],
  [242.54, 145.27],
  [223.89, 145.61],
  [223.77, 139.03],
  [216.36, 139.17],
  [216.5, 146.95],
  [211.77, 147.08],
  [211.09, 142.55],
  [207.8, 142.91],
  neck,
]
const hall: V2[] = [
  [188.3, 64.77],
  [193.95, 57.71],
  [197.22, 60.34],
  [201.09, 55.5],
  [199.45, 54.19],
  [204.56, 47.8],
  [208.49, 47.36],
  [210.82, 49.21],
  [214.21, 48.83],
  [216.08, 46.51],
  [219.97, 46.09],
  [226.32, 51.2],
  [225, 52.84],
  [230.26, 57.07],
  [241.06, 55.81],
  [245.24, 59.17],
  [210.03, 97.28],
  [202.09, 91.43],
  [204.71, 88.13],
  [199.86, 84.27],
  [197.25, 87.54],
  [190.18, 81.91],
  [189.88, 79.21],
  [193.59, 74.57],
  [193.22, 71.2],
  [188.6, 67.48],
]
const length = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1])
const sheet = (a: V2, b: V2) => new Face([...a, 0], [(b[1] - a[1]) / length(a, b), (a[0] - b[0]) / length(a, b), 0])

// White cross windows above folded sheet-metal aprons, brick reveals and soldier courses.
function bay(fine: boolean, tall: boolean, seed: number) {
  const h = tall ? 3.78 : 1.57,
    w = 1.54,
    deep = 0.2,
    part = stoneWindow(
      {
        w,
        h,
        deep,
        sill: 0,
        surround: 0,
        trim: brick,
        arch: 0,
        sashes: 2,
        transom: tall ? 0 : 0.56,
        bars: [1, tall ? 5 : 1],
        fw: 0.093,
        frame: '#dcddd9',
        room: 'office',
        seed,
      },
      fine,
    ),
    f = front(),
    m = part.m,
    x = w / 2,
    z = tall ? -0.4 : -0.56
  if (fine) {
    const a = f.at(-x, z, 0.105),
      b = f.at(x, z, 0.105),
      c = f.at(x, 0, 0.015),
      d = f.at(-x, 0, 0.015)
    m.face([a, b, c, d], white)
    m.face([a, d, f.at(-x, z, -deep)], white)
    m.face([b, f.at(x, z, -deep), c], white)
    f.block(m, -x, z - 0.033, x, z, -deep, 0.105, white)
    f.block(m, -x, h, x, h + 0.19, -0.02, 0.009, brick)
    if (!tall) part.stain('sill', f, -x - 0.025, z - 0.5, x + 0.025, z - 0.04, 0.64)
  } else f.panel(m, -x, z, x, 0, 0.026, white)
  return { part, ring: holeOf(w, h) }
}

export default landmark({
  title: 'Landgericht Münster',
  sources: [
    'Geobasis NRW LoD2 and DOP, dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:Muenster_Landgericht_05.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Landgericht_4616.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Landgericht_Amtsgericht_4610.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: 58,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      windows = Array.from({ length: 6 }, (_, i) => bay(fine, false, i + 4)),
      high = bay(fine, true, 11)
    const cap = (ring: V2[], z: number, above?: V2[]) => {
      m.face(
        ring.map(q => [...q, z - 0.08] as V3),
        roof,
      )
      // Only exposed roof edges get the folded white fascia.
      const profile: V2[] = fine
        ? [
            [0, -0.55],
            [0.08, -0.55],
            [0.08, -0.49],
            [-0.045, 0],
            [-0.32, 0],
            [-0.32, -0.09],
          ]
        : [
            [0.04, -0.55],
            [0.04, 0],
            [-0.25, 0],
          ]
      if (!above) {
        sweep(m, ring, profile, z, white, true)
        return
      }
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length],
          next = above.indexOf(a)
        if (next >= 0 && above[(next + 1) % above.length] === b) continue
        sweep(m, [a, b], profile, z, white)
      }
    }
    const run = (ring: V2[], start: number, stop: number) => {
      const first = start === 0,
        bottom = first ? -2.65 : deck(start) - 0.1,
        top = deck(stop)
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length],
          L = length(a, b),
          n = Math.min(Math.round(L / 2.1), Math.floor(L / 1.94)),
          blank = first && i >= 17 && i <= 27,
          colonnade = first && ((i >= 13 && i <= 15) || i === 6 || i === 7),
          // The covered walk turns the chamfer in the north wing.
          f = sheet(a, b),
          list: Opening[] = []
        if (!blank)
          for (let k = 0; k < n; k++) {
            const u = ((k + 0.5) * L) / n
            for (let floor = start; floor < stop; floor++)
              list.push({ u, v: base + floor * storey + 1.02, ...windows[(i + k + floor * 5) % windows.length] })
            if (first && !colonnade) list.push({ u, v: 0.55, ...high })
          }
        wall(out, a, b, colonnade ? base : bottom, top - 0.09, brick, list, fine)
        if (colonnade) {
          const depth = 2.15,
            p = f.at(0, 0, -depth),
            q = f.at(L, 0, -depth),
            ground: Opening[] = []
          for (let k = 0; k < n; k++) ground.push({ u: ((k + 0.5) * L) / n, v: 0.55, ...high })
          wall(out, [p[0], p[1]], [q[0], q[1]], bottom, base, brick, ground, fine)
          for (let k = 0; k <= n; k++) {
            const l = k === 0 ? 0 : (L * k) / n - 0.27,
              r = k === n ? L : (L * k) / n + 0.27
            f.block(m, l, bottom, r, base, -0.72, 0.005, brick)
            f.block(out.hit, l, bottom, r, base, -0.72, 0)
          }
          m.face([f.at(0, base), f.at(0, base, -depth), f.at(L, base, -depth), f.at(L, base)], brick)
          for (const k of [0, L]) {
            const ps = [f.at(k, bottom), f.at(k, bottom, -depth), f.at(k, base, -depth), f.at(k, base)]
            m.face(k ? ps.reverse() : ps, brick)
            out.hit.face(ps)
            out.hit.face(ps.reverse())
          }
          f.panel(out.hit, 0, bottom, L, base, -depth)
        } else if (first) f.panel(out.hit, 0, bottom, L, base, 0)
        if (fine && L > 8) {
          for (let k = 1; k < n; k++) f.panel(m, (L * k) / n - 0.012, Math.max(bottom, base), (L * k) / n + 0.012, top - 0.54, 0.012, joint)
        }
      }
      cap(ring, top, stop === 3 ? lower : stop === 4 ? middle : stop === 5 ? tower : undefined)
    }
    run(outline, 0, 3)
    run(lower, 3, 4)
    run(middle, 4, 5)
    run(tower, 5, 7)

    // The DOP shows a further setback on the top deck, with louvres visible from the east.
    const crown: V2[] = [
      [210.7, 106.55],
      [223.2, 90.6],
      [226.1, 90.1],
      [228.25, 105.6],
      [219.4, 116.15],
      [211.65, 116.82],
    ]
    const top = deck(7)
    prism(m, crown, top - 0.12, 28.01, brick, false)
    cap(crown, 28.1)
    for (const i of [2, 3]) {
      const f = sheet(crown[i], crown[i + 1]),
        L = length(crown[i], crown[i + 1])
      for (let j = 0; j < 3; j++) {
        const u = ((j + 0.5) * L) / 3
        f.panel(m, u - 1.42, top + 0.08, u + 1.42, 27.56, 0.016, joint)
        if (fine) for (let z = top + 0.13; z < 27.56; z += 0.115) f.block(m, u - 1.42, z, u + 1.42, z + 0.055, 0.017, 0.09, white)
      }
    }

    // Lower west range and four repeated glazed ridges above the hall.
    prism(m, hall, -2.65, 6.2, { mat: 'concrete', tint: '#a9a69d' }, { mat: 'roof-flat', tint: '#737163' })
    prism(out.hit, hall, -2.65, 6.2)
    for (let i = 0; i < hall.length; i++) {
      if (i === 15) continue
      const a = hall[i],
        b = hall[(i + 1) % hall.length],
        f = sheet(a, b),
        L = length(a, b)
      for (const z of [0.64, 3.54]) {
        f.panel(m, 0, z, L, z + 2.32, 0.022, skylight)
        f.block(m, 0, z - 0.2, L, z, 0.015, 0.15, white)
        if (fine)
          for (let k = 0; k < Math.round(L / 1.2); k++) {
            const u = (k * L) / Math.round(L / 1.2)
            f.block(m, u, z, u + 0.067, z + 2.32, 0.024, 0.15, white)
          }
      }
      f.block(m, 0, 5.86, L, 6.25, 0, 0.14, white)
    }
    const xAxis: V2 = [0.781, 0.625],
      yAxis: V2 = [-0.625, 0.781],
      point = (x: number, y: number, z: number): V3 => [215 + x * xAxis[0] + y * yAxis[0], 72 + x * xAxis[1] + y * yAxis[1], z]
    for (let j = 0; j < 4; j++)
      for (const d of [-1, 1]) {
        const x = -6 + 4 * j,
          lo = (y: number) => point(x + d * 2, y, 6.24),
          hi = (y: number) => point(x, y, 7.17),
          side = [lo(-6.3), lo(6.3), hi(6.3), hi(-6.3)]
        m.face(d === 1 ? side : side.reverse(), skylight)
        if (fine) {
          for (let k = -6; k <= 6; k++) tube(m, [lo(k), hi(k)], 0.055, 4, white)
          tube(m, [hi(-6.3), hi(6.3)], 0.09, 5, white)
        }
      }
    // Freestanding brick faces at the edge of the low roof. The court's
    // sensitive ground-level details and works of art are intentionally omitted.
    const drum: V2[] = [
      [248.84, 83.07],
      [254.5, 87.6],
      [255.2, 93.76],
      [248.54, 102.09],
      [242.39, 102.77],
      [236.56, 98.05],
    ]
    prism(m, drum, -2.65, 5.85, brick, joint)
    prism(out.hit, drum, -2.65, 5.85)
    sweep(
      m,
      drum,
      [
        [0.02, -0.1],
        [0.02, 0.04],
        [-0.18, 0.04],
      ],
      5.85,
      white,
      true,
    )
    return out
  },
})
