import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick-fine', tint: '#70524a' },
  STONE: Paint = { mat: 'dressed', tint: '#b7ad9a' },
  ZINC: Paint = { mat: 'metal', tint: '#7b807e' },
  TILE: Paint = { mat: 'roof-tile', tint: '#54423a' },
  FRAME: Paint = { mat: 'metal', tint: '#c1caca' }

// The surveyed middle bay preserves the heights. The DOP shows both ends
// of the curved wing, which follow the bend of Krummer Timpen.
const west: V2[] = [
    [123.3, 92.9],
    [127.78, 121.79],
    [133.89, 144.67],
    [139.7, 161.45],
  ],
  east: V2[] = [
    [139.45, 91.85],
    [143.04, 118.78],
    [148.7, 140.05],
    [154.45, 155.8],
  ],
  ridges: V3[] = [
    [132.12, 99.8, 18.05],
    [135.36, 120.32, 18.05],
    [141.11, 142.46, 18.05],
    [144.32, 151.8, 18.05],
  ],
  eave = 14.85

function portal(fine: boolean) {
  const part = new Part(),
    m = part.m
  // Local y increases towards the building. A double-height glass lobby opens to the garden.
  box(part.hit, [0, 4.6, -0.6], 5.4, 9.2, 6.12)
  const glass = stoneWindow(
    { w: 4.08, h: 5.02, sashes: 4, transom: 0.49, bars: [1, 1], frame: '#9ea9ad', deep: 0.08, surround: 0, sill: 0, room: 'hall' },
    fine,
  )
  const panel = stoneWindow(
    { w: 3.88, h: 4.92, sashes: 3, transom: 0.49, bars: [1, 1], deep: 0.05, frame: '#abb5b3', surround: 0, sill: 0, room: 'hall' },
    fine,
  )
  part.put(glass, [0, 0, 0.03])
  for (const s of [-1, 1]) {
    box(m, [s * 2.39, 0.38, -0.74], 0.7, 1.05, 6.1, 0, STONE)
    const f = new Face([s * 2.66, 4.88, 0], [s, 0, 0])
    for (const a of [-2, 2]) part.on(f, panel, a, 0.13)
    for (const a of [-4, 0, 4]) f.block(m, a - 0.08, -0.3, a + 0.08, 5.25, -0.17, 0.08, FRAME)
    f.block(m, -4.1, -0.8, 4.1, 0.14, -0.25, 0.04, STONE)
    if (fine) {
      box(m, [s * 0.14, -0.05, 1], 0.035, 0.13, 0.66, 0, ZINC)
      box(m, [s * 2.39, -0.18, 0.74], 0.51, 0.06, 0.22, 0, { mat: 'metal', tint: '#b08b49' })
    }
  }
  box(m, [0, 0.15, -0.68], 4.15, 0.85, 0.72, 0, STONE)
  box(m, [0, 4.18, 5.05], 6, 10.36, 0.38, 0, STONE, true)
  box(m, [0, 4.18, 5.43], 6.1, 10.45, 0.12, 0, ZINC)
  return part
}

export default landmark({
  title: 'Evangelisch-Theologische Fakultät',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OJV',
    'https://www.wms.nrw.de/geobasis/wms_nw_dop?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=nw_dop_rgb&STYLES=&CRS=EPSG:25832&BBOX=405090,5757585,405180,5757675&WIDTH=1400&HEIGHT=1400&FORMAT=image/jpeg',
    'https://commons.wikimedia.org/wiki/File:Universitaetsstr13-17_EvTheolFakultaet_A_IMG_9782a.jpg',
  ],
  at: [0, 0],
  z: 55.79,
  bearing: 180,
  build({ fine }) {
    const part = new Part(),
      m = part.m
    const windows = [1, 2.15, 2.1, 2.05].map((h, i) =>
      stoneWindow(
        {
          w: 1.17,
          h,
          sashes: 1,
          transom: 0,
          bars: [1, 1],
          surround: 0,
          sill: 0.05,
          fw: 0.075,
          deep: 0.16,
          trim: { mat: 'paint', tint: '#c4c2b9' },
          frame: '#eceeea',
          seed: i + 6,
        },
        fine,
      ),
    )
    const outline = [...east, ...[...west].reverse()]
    prism(part.hit, outline, -1, eave)
    const roofLight = new Part(),
      light = new Face([0, 0, 0], [0, -0.377, 0.926])
    light.block(roofLight.m, -0.57, 0, 0.57, 1.31, -0.17, 0.105, ZINC)
    light.panel(roofLight.m, -0.48, 0.08, 0.48, 1.22, 0.119, { mat: 'metal', tint: '#495362' })
    const facade = (a: V2, b: V2, axes: readonly number[], entry = false) => {
      const list: Opening[] = [],
        length = Math.hypot(b[1] - a[1], b[0] - a[0])
      for (const axis of axes) {
        for (const s of [-1, 1]) {
          const u = axis + s * 0.78
          for (const [k, v] of [0.72, 3.85, 7.42, 10.9].entries()) {
            if (entry && k < 2 && Math.abs(u - length * 0.6) < 3.35) continue
            list.push({ u, v, part: windows[k], ring: holeOf(1.17, [1, 2.15, 2.1, 2.05][k]) })
          }
        }
      }
      const f = wall(part, a, b, -1, eave, BRICK, list, fine)
      if (fine) {
        f.block(m, 0, -0.8, length, 0.24, 0, 0.09, STONE)
        tube(m, [f.at(0.25, -0.4, 0.09), f.at(0.25, 14.7, 0.09)], 0.069, 8, ZINC)
      }
      if (entry) part.on(f, portal(fine), 13.3, 0, 8.75)
      return f
    }
    for (let i = 0; i < 3; i++) {
      // Pairs of windows every 3.95 m, counted back from the corner at Universitätsstraße. The garden side has no photo.
      const n = [6, 5, 4][i],
        a = facade(
          east[i],
          east[i + 1],
          [
            [1.9, 5.8, 9.7, 13.6, 17.5, 21.4, 25.3],
            [3, 6.95, 10.9, 14.85, 18.8],
            [1.75, 5, 8.8, 12.62],
          ][i],
          i === 1,
        ),
        b = facade(
          west[i + 1],
          west[i],
          [
            [2, 5.9, 9.8, 13.7, 17.6, 21.5, 25.4],
            [2, 5.9, 9.8, 13.7, 17.6, 21.5],
            [2.4, 6.6, 10.8, 15],
          ][i],
        )
      for (const [f, points, k] of [
        [a, east, i],
        [b, west, i + 1],
      ] as const) {
        const j = f === a ? i + 1 : i
        const u: V3 = [...points[k], eave],
          v: V3 = [...points[j], eave]
        m.face([u, v, ridges[j]], TILE)
        m.face([u, ridges[j], ridges[k]], TILE)
        const length = Math.hypot(v[0] - u[0], v[1] - u[1])
        if (fine)
          for (let idx = 0; idx < n; idx++) {
            const x = ((idx + 0.5) * length) / n
            if ((i === 0 && (f === a ? idx === 0 : idx === n - 1)) || (i === 2 && (f === a ? idx === n - 1 : idx === 0))) continue
            part.on(f, roofLight, x, 15.18, -0.78)
          }
      }
      if (fine) tube(m, [ridges[i], ridges[i + 1]], 0.09, 7, TILE)
    }
    for (const i of [0, 3]) {
      const a = i ? east[i] : west[i],
        b = i ? west[i] : east[i]
      const L = Math.hypot(a[0] - b[0], a[1] - b[1]),
        tall = L - 7.2,
        /** Floors of the staircase. */ steps = [0.72, 3.85, 7.3, 10.75]
      // French windows light the stairs of each short end, with three small panes beside them.
      const f = wall(
        part,
        a,
        b,
        -1,
        eave,
        BRICK,
        steps.map(v => ({ u: tall, v, part: windows[1], ring: holeOf(1.17, 2.15) })),
        fine,
      )
      m.face([[...a, eave], [...b, eave], ridges[i]], TILE)
      if (fine) {
        for (const v of steps) for (const z of [0.45, 0.95]) f.block(m, tall - 0.64, v + z, tall + 0.64, v + z + 0.04, 0.02, 0.06, ZINC)
        for (const v of [4.4, 7.7, 11]) f.block(m, L - 3.6, v, L - 3.1, v + 1, 0, 0.03, { mat: 'metal', tint: '#39424a' })
      }
    }
    sweep(
      m,
      outline,
      [
        [0, 0],
        [0.68, 0.03],
        [0.68, 0.26],
        [0, 0.27],
      ],
      eave - 0.26,
      ZINC,
      true,
    )
    return part
  },
})
