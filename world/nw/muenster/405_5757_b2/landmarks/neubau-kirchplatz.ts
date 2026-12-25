// New two-storey building on the former car park north of St. Aegidii. It is in no survey and on no map yet; the official
// aerial picture of 27 February 2026 shows it finished, with a pale metal roof that falls towards a sunken middle.
//
// Outline and roof: that picture. Height: from shadows in it. The church gable (26.6 m) throws its tip onto this roof 34 m
// away, and the ridge gives the angle of the sun on the neighbour's roof of known height: about 7 m.
// ASSUMED: all fronts. No picture from the ground was found; plain light walls with even windows stand in for them.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism } from '../../../../../kit/shapes.ts'
import { ccw, evenly, local, pane, volume } from './teile.ts'

const AT = [194, 223] as const,
  WALL: Paint = { mat: 'plaster', tint: '#d6d3ca' },
  FOOT: Paint = { mat: 'concrete', tint: '#8f8e89' },
  ROOF: Paint = { mat: 'metal', tint: '#a9b6b6' },
  GREEN: Paint = { mat: 'grass', tint: '#5f5a40' }

export default landmark({
  title: 'New building at Aegidiikirchplatz',
  sources: ['Geobasis NRW: DOP of 27 February 2026, DGM, dl-de/zero-2-0'],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: 59.8,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      ring = ccw(
        local(
          [
            [176.1, 230.2],
            [201.2, 204.7],
            [205.8, 208.8],
            [202.6, 213.4],
            [212.2, 223.7],
            [195.2, 240.8],
            [184.9, 230.8],
            [180.4, 234.5],
          ],
          AT,
        ),
      ),
      win = pane(fine, 1.3, 1.6, { frame: '#5b5f61', room: 'office', deep: 0.2 }),
      low = pane(fine, 1.3, 2.1, { frame: '#5b5f61', room: 'office', deep: 0.2 }),
      EDGE = 7.1
    volume(out, ring, -0.8, EDGE, WALL, null, fine, (_, L) => (L > 5 ? evenly(L, 2.7, 1.7).flatMap(u => [low(u, 0.75), win(u, 4.3)]) : []))
    prism(out.hit, ring, -0.8, EDGE)
    const inner = ccw(
        local(
          [
            [195.2, 232.3],
            [203.2, 224],
            [197.5, 217.8],
            [189.5, 226.3],
          ],
          AT,
        ),
      ),
      z = (q: V2, h: number): V3 => [q[0], q[1], h]
    // each roof plane falls from the edge to the sunken middle; planes are drawn as triangles towards the nearest inner corner
    const near = (q: V2) =>
      inner.reduce((b, p, i) => (Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(inner[b][0] - q[0], inner[b][1] - q[1]) ? i : b), 0)
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length],
        j = near(a),
        k = near(b)
      m.face([z(a, EDGE + 0.12), z(b, EDGE + 0.12), z(inner[j], EDGE - 0.5)], ROOF)
      if (j !== k) m.face([z(b, EDGE + 0.12), z(inner[k], EDGE - 0.5), z(inner[j], EDGE - 0.5)], ROOF)
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n: V2 = [(b[1] - a[1]) / L, (a[0] - b[0]) / L],
        o = (q: V2, d: number, h: number): V3 => [q[0] + n[0] * d, q[1] + n[1] * d, h]
      m.face([o(a, 0.12, EDGE - 0.3), o(b, 0.12, EDGE - 0.3), o(b, 0.12, EDGE + 0.13), o(a, 0.12, EDGE + 0.13)], ROOF)
      m.face([o(a, 0.12, EDGE + 0.13), o(b, 0.12, EDGE + 0.13), o(b, 0, EDGE + 0.13), o(a, 0, EDGE + 0.13)], ROOF)
      if (fine) {
        const f = [o(a, 0.05, -0.8), o(b, 0.05, -0.8), o(b, 0.05, 0.45), o(a, 0.05, 0.45)]
        m.face(f, FOOT)
      }
    })
    m.face(
      inner.map(q => z(q, EDGE - 0.5)),
      ROOF,
    )
    // ASSUMED too: a glazed entrance under a thin roof in the middle of the long side towards the church trees
    {
      const [a, b] = local(
          [
            [176.1, 230.2],
            [201.2, 204.7],
          ],
          AT,
        ),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0]),
        u = l / 2
      f.block(m, u - 1.7, 0.2, u + 1.7, 3, 0, 0.06, { mat: 'metal', tint: '#2b3033' })
      f.block(m, u - 2.2, 3.05, u + 2.2, 3.2, 0, 1.5, { mat: 'metal', tint: '#6b7072' })
      if (fine)
        out.panes.add(
          f,
          u - 1.6,
          0.3,
          u + 1.6,
          2.95,
          0.075,
          { w: 3.2, h: 2.65, sill: 0, sashes: 3, transom: 0.8, bars: [1, 1], frame: '#5b5f61', fw: 0.08, deep: 0, arch: 0, room: 'office' },
          0.4,
        )
    }
    if (fine) {
      const bed = (r: V2[]) =>
        m.face(
          ccw(local(r, AT)).map(q => z(q, EDGE - 0.44)),
          GREEN,
        )
      bed([
        [195.3, 223.5],
        [198.9, 219.7],
        [197.4, 218.1],
        [193.4, 221.8],
      ])
      bed([
        [201.7, 225.4],
        [203.1, 223.9],
        [199.2, 220.1],
        [197.7, 221.6],
      ])
      box(m, [193.5 - AT[0], 228.6 - AT[1], EDGE - 0.5], 1.5, 1.5, 0.5, 0.8, { mat: 'metal', tint: '#e6e9e9' })
    }
    return out
  },
})
