// Hittorfstraße 62, institutes of the 1960s: a slab of six storeys, bands of white windows between bands of dark red clinker, with flat halls behind it.
// The survey takes the slab for half as wide as it is and puts one great pyramid over all halls. This follows the orthophoto, the height model and an
// aerial photo from the south-west whose camera was solved.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import { ALU, coping, core, DARK, far, inset, lid, PANE, quad, SEAM, side, soffit, STEEL } from './bauteile.ts'
import { groundAt } from './boden.ts'
import { afar } from './ferne.ts'
import { glazed, SLATE, yard } from './hinterhof.ts'
import { deck } from './nachbar.ts'
import { stones } from './rueckseiten.ts'
import { rules, yardLamp } from './schilder.ts'
import { bay as parking } from './bucht.ts'
import { litter } from './laub.ts'
import { slabs } from './platten.ts'
import { fir } from './tanne.ts'
import { ivy } from './wiese.ts'

const O: V2 = [160, 80],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  RED: Paint = { mat: 'brick', tint: '#70413a', uv: 1.27 },
  WHITE: Paint = { mat: 'paint', tint: '#c9ccca' },
  FRAME = '#d3d5d2',
  RIM: Paint = { mat: 'concrete', tint: '#a39c90' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#5d5850' },
  GREEN: Paint = { mat: 'roof-flat', tint: '#909d93' },
  BLUE: Paint = { mat: 'roof-flat', tint: '#606d79' },
  /** The box round every window, and the sheet between the boxes: in the street picture they are .40 and .15 bright, a shutter .21, the clinker .03. */
  BOXED: Paint = { mat: 'paint', tint: '#dcdedc' },
  BETWEEN: Paint = { mat: 'paint', tint: '#8f9291' },
  BLIND: Paint = { mat: 'paint', tint: '#a7abae' },
  /** Clinker under the roof's edge, bleached and grimy. */ WORN: Paint = { mat: 'brick', tint: '#6d584d', uv: 1.27 },
  /** The wall round the top storey. */ GREY: Paint = { mat: 'concrete', tint: '#56524d' },
  SHEET: Paint = { mat: 'paint', tint: '#cbc8ba' },
  CAST: Paint = { mat: 'concrete', tint: '#8f8c84' }
const SLAB_ = [at(134.9, 74.2), at(150.0, 75.5), at(146.7, 112.7), at(131.6, 111.5)],
  [SW, SE, NE, NW] = SLAB_,
  /** The roof's edge in the laser model. */ EDGE = 22.15,
  /** Lower edge of every band of windows, 2.12 high: their distance from the roof's edge is the same in five pictures. */
  BANDS = [1.75, 5.24, 8.72, 12.21, 15.69, 19.18],
  HIGH = 2.12,
  BAY = 1.652,
  /** From where to where the box round a window stands in its bay. */ BOX = [0.126, 1.526],
  /** The ground before the entrance. */ LAND = 0.32,
  /** The gravel behind that edge. */ ROOF = EDGE - 0.12,
  /** The glazed porch under the canopy: from, to along the west front, how far it stands out, its height. */ PORCH = [
    30.6, 36.75, 2.5, 3.77,
  ]

/** A big trunk that was felled and left there: its sawn end, orange like alder in the rain, a hand above the ground, ivy on its back, two limbs and
 *  brushwood towards the north-east. Seen in the aerial photo and in a street picture of February 2026. The stem runs along x. */
function fallen(): Part {
  const p = new Part(),
    m = p.m,
    r = random('fallen'),
    BARK: Paint = { mat: 'bark', tint: '#83776a' },
    LIMB: Paint = { mat: 'bark-smooth', tint: '#9a8a70' },
    n = 16,
    C = 0.6,
    ring = (R: number): V3[] =>
      Array.from({ length: n }, (_, k): V3 => {
        const t = (k / n) * 2 * Math.PI,
          q = R * (1 + 0.05 * Math.sin(2 * t + 1) + 0.03 * Math.sin(3 * t))
        return [0, -Math.cos(t) * q, C + Math.sin(t) * q]
      })
  // the sawn face: bark, a pale ring of sapwood, then the orange heart that darkens towards the middle
  const rings = [0.385, 0.35, 0.29, 0.12].map(ring)
  for (const [k, tint] of ['#5d5248', '#ad8156', '#9c5c37'].entries())
    for (let a = 0; a < n; a++) {
      const b = (a + 1) % n
      m.face([rings[k][a], rings[k][b], rings[k + 1][b], rings[k + 1][a]], { mat: 'paint', tint })
    }
  m.face(rings[3], { mat: 'paint', tint: '#7d4226' })
  tube(m, [[0, 0, C], [1.2, 0.02, C - 0.03], [2.4, 0.05, C - 0.09], [3.3, 0.1, C - 0.16]], i => [0.382, 0.365, 0.33, 0.27][i], n, BARK) // prettier-ignore
  tube(m, [[3, 0.08, C - 0.14], [4.2, -0.22, 0.32], [5.5, -0.55, 0.16]], i => 0.2 - i * 0.045, 9, LIMB, true) // prettier-ignore
  tube(m, [[2.7, 0.14, C - 0.1], [3.7, 0.62, 0.52], [5, 1.05, 0.26]], i => 0.17 - i * 0.04, 9, LIMB, true) // prettier-ignore
  tube(m, [[3.9, 0.7, 0.5], [4.4, 0.62, 0.95], [4.8, 0.66, 1.4]], i => 0.055 - i * 0.012, 6, LIMB, true) // prettier-ignore
  tube(m, [[4.4, -0.27, 0.32], [4.9, -0.1, 0.8], [5, 0.05, 1.15]], i => 0.05 - i * 0.012, 6, LIMB, true) // prettier-ignore
  // stubs where branches were taken off, and what lies about
  for (const [x, a] of [[0.9, 0.5], [1.7, -0.9], [2.2, 1.3]]) // prettier-ignore
    tube(m, [[x, Math.sin(a) * 0.3, C + Math.cos(a) * 0.3], [x + 0.08, Math.sin(a) * 0.52, C + Math.cos(a) * 0.5]], 0.07, 7, LIMB, true) // prettier-ignore
  for (let k = 0; k < 30; k++) {
    const x = r.range(0.5, 5),
      y = r.range(0.25, 1.15) * r.pick([-1, 1]),
      a = r.range(-0.7, 0.7) + (r.chance(0.3) ? 1.6 : 0),
      l = r.range(0.7, 1.9),
      z = r.range(0.02, 0.3),
      e = z + r.range(-0.08, 0.35)
    tube(m, [[x, y, z], [x + Math.cos(a) * l * 0.55, y + Math.sin(a) * l * 0.5, (z + e) / 2 + 0.05], [x + Math.cos(a) * l, y + Math.sin(a) * l, Math.max(0.01, e)]], r.range(0.008, 0.024), 4, r.chance(0.5) ? BARK : LIMB) // prettier-ignore
  }
  for (const [x, y, w, h, t] of [[0.95, 0, 0.42, 0.15, 0], [1.85, 0.05, 0.5, 0.17, 0.03], [2.75, 0.1, 0.46, 0.2, 0.06]]) p.put(ivy(`log ${x}`, w, h), [x, y, C + 0.27 - x * 0.03], t) // prettier-ignore
  p.put(ivy('beside', 0.7, 0.3), [1.5, 0.62, 0], 0.1)
  p.put(ivy('behind', 0.8, 0.34), [2.6, -0.6, 0], -0.1)
  box(p.hit, [1.65, 0.04, 0], 3.3, 0.72, 0.95)
  box(p.hit, [4.2, 0.2, 0], 2.2, 1.3, 0.55)
  return p
}
/** The stump of another one, a good hand high, still pale (aerial picture: 55 cm across, a root in the west torn open). */
function stump(): Part {
  const p = new Part(),
    n = 14,
    H = 0.17,
    ring = (R: number, z: number): V3[] =>
      Array.from({ length: n }, (_, k): V3 => {
        const t = (k / n) * 2 * Math.PI,
          q = R * (1 + 0.09 * Math.sin(2 * t + 0.6) + 0.05 * Math.sin(5 * t))
        return [Math.cos(t) * q, Math.sin(t) * q * 1.15, z]
      }),
    band = (a: V3[], b: V3[], paint: Paint) => a.forEach((_, i) => p.m.face([a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]], paint)),
    rings = [0.295, 0.262, 0.18, 0.06].map(R => ring(R, H))
  band(ring(0.42, -0.03), ring(0.32, 0.07), { mat: 'bark', tint: '#6f6457' })
  band(ring(0.32, 0.07), rings[0], { mat: 'bark', tint: '#83776a' })
  for (const [k, tint] of ['#6a5d50', '#c9a77c', '#b98a5c'].entries()) band(rings[k], rings[k + 1], { mat: 'paint', tint })
  p.m.face(rings[3], { mat: 'paint', tint: '#9a6a45' })
  tube(p.m, [[-0.24, 0.02, 0.08], [-0.5, -0.12, 0.05], [-0.78, -0.2, -0.03]], i => 0.09 - i * 0.02, 7, { mat: 'bark-smooth', tint: '#9c6a48' }) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.5, 0.55, H)
  return p
}
/** One bay: a white frame with the pane in its upper half and a slot for air below it. `shut` is how far the blind has come down. */
function bay(shut: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    [a, b] = BOX,
    [u0, u1] = [a + 0.135, b - 0.135],
    low = shut < 1 ? 0.45 : 0.02,
    down = 1.79 - (1.79 - 0.45) * shut
  if (!fine) return p
  // the box stands out from the sheet as far as the clinker; a shutter that is down covers the lower light and both bars with it
  for (const [l, v0, r, v1] of [
    [a, 0.02, u0, 1.97],
    [u1, 0.02, b, 1.97],
    [u0, 1.79, u1, 1.97],
    ...(shut < 1 ? [[u0, 0.02, u1, 0.12], [u0, 0.31, u1, 0.45]] : []), // prettier-ignore
  ])
    f.block(m, l, v0, r, v1, -0.09, 0.045, BOXED)
  if (shut < 1) {
    m.face(quad(f, u0, 0.12, u1, 0.31, -0.06), DARK)
    p.panes.add(f, u0, low, u1, shut ? down : 1.79, -0.055, { ...PANE, frame: '#a9aeae', fw: 0.07 }, 0.4)
  }
  if (shut > 0) m.face(quad(f, u0, shut < 1 ? down : low, u1, 1.79, -0.02), BLIND)
  return p
}

/** A roof light: a low kerb with a white dome. */
/** A rooflight 1.5 m wide: a white dome, or shut with a sheet (grey, pale, dark) or with the pale green felt of the roof round it. */
function light(kind: string): Part {
  const p = new Part()
  if (kind !== 'W') {
    box(
      p.m,
      [0, 0, 0],
      1.55,
      1.55,
      0.26,
      0,
      kind === 'M' ? GREEN : { mat: 'roof-flat', tint: kind === 'D' ? '#353230' : kind === 'P' ? '#8a8b85' : '#73746f' },
    )
    return p
  }
  box(p.m, [0, 0, 0], 1.55, 1.55, 0.2, 0, ALU)
  lathe(
    p.m,
    [0, 0, 0.2],
    [
      [1, 0],
      [0.68, 0.2],
      [0, 0.27],
    ],
    4,
    { mat: 'paint', tint: '#cdd2d0' },
    Math.PI / 4,
    Math.PI * 2.25,
  )
  return p
}

export default landmark({
  title: 'Institute an der Hittorfstraße 62',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'https://www.mapillary.com/app/?pKey=3601923439945089',
    'Geobasis NRW: orthophoto, DOM1',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: 62.2,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('hittorf'),
      kinds = [0, 0.45, 1].map(s => bay(s, fine))
    // ---- what stands in the grounds
    const on = (x: number, y: number): V3 => [...at(x, y), groundAt(x, y) - 62.2]
    // the footpath of Hittorfstraße passes west of the trunk
    out.put(fir(fine, Math.PI), on(103.55, 19.5))
    if (fine) parking(m, (x, y, z) => [x - O[0], y - O[1], z - 62.2], out.hit)
    // and beside the wood the cycle path and the lay-by of Einsteinstraße
    if (fine) slabs(m, out.hit, (x, y, z) => [x - O[0], y - O[1], z - 62.2], 'south')
    // for the whole block: here is room for its triangles
    if (fine) litter(m, O, 62.2)
    for (const [x, y, b, two] of [
      [113.45, 38.1, 140],
      [109.45, 64.45, 320],
      [127.8, 39.4, 0],
      [122.6, 90.35, 0],
      [106.2, 102.85, 0],
      [160.45, 115.4, 0, 1],
      [172.25, 116.5, 0, 1],
      [183.7, 117.8, 0, 1],
    ])
      // prettier-ignore
      out.put(yardLamp(fine, !!two), on(x, y), ((90 - b) * Math.PI) / 180)
    if (fine) {
      out.put(rules(), on(172.25, 116.5))
      out.put(fallen(), on(115.3, 97.25), 0.6)
      out.put(stump(), on(125.3, 98.55))
    }
    m.wear = 1.15
    // ---- the two long fronts
    for (const [i, f] of [side(NW, SW), side(SE, NE)].entries()) {
      const L = far(NW, SW),
        from = 0.5,
        to = from + 22 * BAY,
        /** In the west the ground floor's band ends at the glass beside the entrance, in the east the halls lean on it. */ last = i
          ? 0
          : 15
      if (i) m.face(quad(f, 0, -0.8, L, BANDS[0]), RED)
      else {
        m.face(quad(f, 0, -0.8, from + last * BAY, BANDS[0]), RED)
        m.face(quad(f, PORCH[0], -0.8, L, BANDS[0] + HIGH), RED)
      }
      for (const [k, z] of BANDS.entries()) {
        const n = k ? 22 : last,
          end = k ? to : from + last * BAY,
          top = k < 5 ? BANDS[k + 1] : EDGE - 0.1
        m.face(quad(f, 0, z + HIGH, L, top), k < 5 ? RED : WORN)
        m.face(quad(f, 0, z, from, z + HIGH), RED)
        if (!n) {
          m.face(quad(f, from, z, L, z + HIGH), RED)
          continue
        }
        if (k || i) m.face(quad(f, end, z, L, z + HIGH), RED)
        /** What hangs in every bay, the same from near and from afar. */
        const shut = Array.from({ length: n }, () =>
          r.weighted([
            [0, k ? 5 : 1],
            [1, 1],
            [2, k ? (k < 3 ? 6 : 3) : 9],
          ] as const),
        )
        if (!fine) {
          // the same colours laid side by side, nothing on top of anything
          const [a, b] = BOX
          m.face(quad(f, from, z + 1.97, end, z + HIGH), BETWEEN)
          m.face(quad(f, from, z + 1.79, end, z + 1.97), BOXED)
          for (const [j, s] of shut.entries()) {
            const u = from + j * BAY,
              [l, h] = [u + a + 0.135, u + b - 0.135],
              top = z + (s === 1 ? 1.19 : 1.79)
            m.face(quad(f, j ? u - BAY + b : u, z, u + a, z + 1.79), BETWEEN)
            m.face(quad(f, u + a, z, l, z + 1.79), BOXED)
            m.face(quad(f, h, z, u + b, z + 1.79), BOXED)
            if (s) m.face(quad(f, l, s === 1 ? top : z, h, z + 1.79), BLIND)
            if (s === 2) continue
            m.face(quad(f, l, z, h, z + 0.45), { ...BOXED, k: 0.66 })
            out.panes.add(f, l, z + 0.45, h, top, 0, { ...PANE, frame: '#a9aeae', fw: 0.07 }, 0.4)
          }
          m.face(quad(f, end - BAY + b, z, end, z + 1.79), BETWEEN)
          continue
        }
        // grey sheet with the holes for the windows, a hand behind the clinker
        const holes = Array.from({ length: n }, (_, j) =>
          quad(f, from + j * BAY + BOX[0] + 0.1, z + 0.05, from + j * BAY + BOX[1] - 0.1, z + 1.9, -0.05),
        )
        m.face(quad(f, from, z, end, z + HIGH, -0.05), BETWEEN, holes)
        m.face([f.at(from, z + HIGH, -0.05), f.at(end, z + HIGH, -0.05), f.at(end, z + HIGH, 0), f.at(from, z + HIGH, 0)], SEAM)
        m.face([f.at(from, z, 0), f.at(from, z, -0.05), f.at(from, z + HIGH, -0.05), f.at(from, z + HIGH, 0)], RED)
        m.face([f.at(end, z, -0.05), f.at(end, z, 0), f.at(end, z + HIGH, 0), f.at(end, z + HIGH, -0.05)], RED)
        f.block(m, from, z - 0.04, end, z + 0.02, -0.05, 0.03, { mat: 'paint', tint: '#6d7170' })
        for (let j = 0; j < n; j++) out.on(f, kinds[shut[j]], from + j * BAY, z, -0.05)
        out.stain('sill', f, from, z - 0.9, end, z - 0.05, 0.5)
      }
      if (!i) entrance(out, f, from + last * BAY, L, fine)
    }
    // ---- the gables: clinker, with three windows on every floor to the south
    const fs = side(SW, SE),
      LS = far(SW, SE),
      rows = [4.58, 8.06, 11.55, 15.03, 18.52],
      cols = [6.4, 8.5, 10.65],
      openings = fine ? rows.flatMap(z => cols.map(u => quad(fs, u + 0.4, z + 0.95, u + 1.5, z + 2.1))) : []
    m.face(quad(fs, 0, -0.8, LS, EDGE - 0.92), RED, openings)
    for (const z of rows)
      for (const u of cols) {
        const [a, b, c, d] = [u + 0.4, u + 1.5, z + 0.95, z + 2.1]
        for (const [u0, v0, u1, v1] of [
          [u, z, u + 1.9, c],
          [u, d, u + 1.9, z + 2.3],
          [u, c, a, d],
          [b, c, u + 1.9, d],
        ])
          fs.block(m, u0, v0, u1, v1, -0.08, 0.03, WHITE)
        out.panes.add(fs, a, c, b, d, fine ? -0.06 : 0.035, { ...PANE, frame: FRAME, fw: 0.04 }, r())
      }
    m.face(quad(side(NE, NW), 0, -0.8, LS, EDGE - 0.92), RED)
    for (const f of [fs, side(NE, NW)]) m.face(quad(f, 0, EDGE - 0.92, LS, EDGE - 0.1), WORN)
    // ---- the roof: a thin edge of pale sheet, and the top storey set back behind a dark wall with a ledge
    coping(m, SLAB_, EDGE - 0.1, EDGE, SHEET, 0.05, 0.25, ROOF, GRAVEL)
    lid(m, inset(SLAB_, 0.25), ROOF, GRAVEL)
    const top = [at(137.2, 77.7), at(148.1, 78.6), at(145.4, 109.1), at(134.6, 108.1)]
    for (let i = 0; i < 4; i++) {
      const f = side(top[i], top[(i + 1) % 4]),
        L = far(top[i], top[(i + 1) % 4])
      if (!(i % 2)) {
        // the ends are closed with pale sheet
        m.face(quad(f, 0, ROOF - 0.1, L, 24.8), { mat: 'paint', tint: '#a5a7a3' })
        continue
      }
      m.face(quad(f, 0, ROOF - 0.1, L, 23.36), GREY)
      f.block(m, 0, 23.36, L, 23.48, -0.32, 0.04, { mat: 'concrete', tint: '#a8a69d' })
      m.face(quad(f, 0, 23.48, L, 24.8, -0.32), { mat: 'paint', tint: '#5f6162' })
      out.panes.add(f, 0.4, 23.6, L - 0.4, 24.6, -0.29, { ...PANE, sashes: 22, frame: '#85898a', fw: 0.05, room: 'dark' }, 0.3)
      for (const e of [0, L - 0.16]) f.block(m, e, 23.48, e + 0.16, 24.8, -0.34, 0, { mat: 'paint', tint: '#a5a7a3' })
    }
    coping(m, top, 24.8, 25.0, { mat: 'paint', tint: '#8d8f8c' }, 0.06, 0.3, 24.95)
    soffit(m, inset(top, -0.06), 24.8, { mat: 'paint', tint: '#8d8f8c' })
    lid(m, inset(top, 0.3), 24.95, { mat: 'paint', tint: '#d9dbd9' })
    // ---- the stairs at the northern end, darker, with a slit of glass on every floor
    const tower = [at(135.92, 111.75), at(141.2, 112.2), at(140.79, 116.84), at(135.52, 116.38)]
    prism(m, tower, -0.8, 22.2, { mat: 'brick', tint: '#5c3b36', uv: 1.27 }, false)
    coping(m, tower, 22.2, 22.5, RIM, 0.05, 0.3, 22.2)
    lid(m, inset(tower, 0.3), 22.2, GRAVEL)
    for (const [p, q] of [
      [tower[3], tower[0]],
      [tower[1], tower[2]],
    ]) {
      const f = side(p, q)
      for (let k = 0; k < 6; k++) {
        f.block(m, 1.1, 1.2 + 3.485 * k, 3.4, 3.7 + 3.485 * k, 0, 0.05, { mat: 'paint', tint: '#66707a' })
        out.panes.add(
          f,
          1.25,
          2.3 + 3.485 * k,
          3.25,
          3.55 + 3.485 * k,
          0.06,
          { ...PANE, sashes: 2, frame: '#8d959b', fw: 0.05, room: 'dark' },
          0.2 + k * 0.13,
        )
      }
    }
    // the slab is hollow: a dark core keeps the sun from falling through its joints and out on the other side
    prism(m, inset(SLAB_, 0.5), -0.8, EDGE - 0.6, { mat: 'paint', tint: '#14161a' })
    prism(out.hit, SLAB_, -1, EDGE)
    prism(out.hit, tower, -1, 22.3)
    halls(out, fine)
    yard(out, at, 62.2, fine)
    stones(out, (x, y, up = 0) => [...at(x, y), groundAt(x, y) - 62.2 + up], fine)
    deck(out, at, 62.2, fine)
    return fine ? out : afar(out)
  },
})

/** The way in: a porch of glass under a white canopy, and beside it glass from floor to ceiling where three bays of windows used to be. Corners of the
 *  canopy from the orthophoto, its heights from the laser model, posts from two street pictures and the aerial photo; the doors are a guess. */
function entrance(out: Part, f: Face, from: number, L: number, fine: boolean) {
  const m = out.m,
    [n, s, deep, top] = PORCH,
    GLASS = { ...PANE, transom: 0.86, frame: '#7f8886', fw: 0.05, room: 'hall' as const },
    POST: Paint = { mat: 'paint', tint: '#c3c6c4' },
    P = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]]
  // beside the porch: a narrow clear pane, then broad ones, with a white post where the clinker ends
  m.face(quad(f, from, -0.8, n, LAND + 0.1, 0.01), CAST)
  for (const [k, [a, b]] of [
    [from + 0.07, from + 0.38],
    [from + 0.38, from + 1.25],
    [from + 1.25, from + 3.1],
    [from + 3.1, n],
  ].entries())
    // prettier-ignore
    out.panes.add(f, a, LAND + 0.1, b, BANDS[0] + HIGH, -0.05, { ...GLASS, sashes: k > 1 ? 2 : 1, room: k ? 'hall' : 'dark' }, 0.15 + 0.23 * k)
  f.block(m, from + 0.004, -0.8, from + 0.07, BANDS[0] + HIGH, -0.12, 0.03, WHITE)
  if (fine)
    m.face(
      [f.at(from, BANDS[0] + HIGH, -0.05), f.at(n, BANDS[0] + HIGH, -0.05), f.at(n, BANDS[0] + HIGH, 0), f.at(from, BANDS[0] + HIGH, 0)],
      SEAM,
    )
  // the porch: fields of glass between white posts on three sides
  const front = [0, 1.02, 2.04, 4.11, 5.13, s - n],
    west = side(P(n, deep), P(s, deep))
  for (let k = 0; k < 5; k++)
    out.panes.add(
      west,
      front[k],
      LAND + 0.1,
      front[k + 1],
      top - 0.1,
      0,
      { ...GLASS, sashes: k === 2 ? 2 : 1, transom: 0.68 },
      0.2 + 0.17 * k,
    )
  for (const [k, g] of [side(P(s, deep), P(s, 0)), side(P(n, 0), P(n, deep))].entries()) {
    out.panes.add(g, 0, LAND + 0.1, deep, top - 0.1, 0, { ...GLASS, sashes: 2, transom: 0.68 }, 0.4 + 0.3 * k)
    for (const u of [0.02, deep / 2 - 0.05, deep - 0.12]) g.block(m, u, -0.5, u + 0.1, top, -0.04, 0.05, POST)
    g.block(m, 0, top - 0.12, deep, top, -0.04, 0.04, POST)
    g.block(m, 0, -0.5, deep, LAND + 0.1, -0.04, 0.03, STEEL)
  }
  for (const u of front) west.block(m, Math.max(0, u - 0.05), -0.5, Math.min(s - n, u + 0.05), top, -0.04, 0.05, POST)
  west.block(m, 0, top - 0.12, s - n, top, -0.04, 0.04, POST)
  for (const [a, b] of [[0, front[2]], [front[3], s - n]]) west.block(m, a, -0.5, b, LAND + 0.1, -0.04, 0.03, STEEL) // prettier-ignore
  west.block(m, front[2], -0.5, front[3], LAND + 0.02, -0.04, 0.03, STEEL)
  const mid = (front[2] + front[3]) / 2
  if (fine) {
    // frames of the two leaves, handles on both, a bar to push at the panes beside them
    for (const [a, b] of [
      [front[2] + 0.05, mid - 0.005],
      [mid + 0.005, front[3] - 0.05],
    ])
      // prettier-ignore
      for (const [u0, v0, u1, v1] of [[a, LAND + 0.03, a + 0.08, 2.72], [b - 0.08, LAND + 0.03, b, 2.72], [a, LAND + 0.03, b, LAND + 0.2], [a, 2.62, b, 2.72]]) // prettier-ignore
        west.block(m, u0, v0, u1, v1, -0.02, 0.035, { mat: 'paint', tint: '#8b918f' })
    for (const u of [mid - 0.14, mid + 0.14]) {
      tube(m, [west.at(u, LAND + 0.75, 0.1), west.at(u, LAND + 1.45, 0.1)], 0.016, 7, STEEL)
      for (const v of [LAND + 0.8, LAND + 1.4]) tube(m, [west.at(u, v, 0.03), west.at(u, v, 0.1)], 0.01, 5, STEEL)
    }
  }
  prism(out.hit, [P(n, 0), P(n, deep), P(s, deep), P(s, 0)], -0.6, top)
  // ---- the canopy: white concrete with an upstand round a felt roof
  const roof = [at(128.95, 74.17), at(134.8, 74.72), at(134.24, 81.2), at(128.37, 80.66)]
  coping(m, roof, top, 4.47, WHITE, 0, 0.14, 4.08, WHITE)
  lid(m, inset(roof, 0.14), 4.08, { mat: 'roof-flat', tint: '#6b6660' })
  soffit(m, roof, top, { mat: 'paint', tint: '#a9aaa6' })
  prism(out.hit, roof, top, 4.47)
  if (fine) {
    for (const [i, e] of [side(roof[3], roof[0]), side(roof[0], roof[1]), side(roof[2], roof[3])].entries()) out.stain('sill', e, 0, top, i ? 5.6 : 6.4, 4.45, 0.35) // prettier-ignore
    box(m, [...at(130.6, 77.5), top - 0.06], 1.1, 0.3, 0.06, 0.087, { mat: 'glow', tint: '#dfe0d6' }, true)
  }
}

/** Rooflights of the halls, twelve in a row and three by three: the first of each row, height of the roof, kinds from west to east. */
const LIGHTS: readonly (readonly [number, number, number, string])[] = [
    [149.77, 92.3, 4.3, 'GGGGWWWGWGDG'],
    [150, 89.17, 4.3, 'GGGWWWPGGDPP'],
    [150.33, 86, 4.3, 'WWGGWWGGGGPP'],
    [150.7, 81.1, 4.3, 'GGGGGGGGGGGG'],
    [152.4, 61.45, 4, 'WMWMWWWWWMWW'],
    [152.9, 56.4, 4, 'WWWWMWWMWWGG'],
    [153.1, 53.3, 4, 'WMWWWWWMWWWM'],
    [153.3, 50.2, 4, 'WMWWWWMWMWWM'],
    [150.1, 46.7, 4, 'W'],
    [150.6, 43.6, 4, 'W'],
    [154, 43.8, 4, 'WW'],
  ],
  /** How far the twelve are from the first. */ STEPS = [0, 2.6, 5.25, 8.42, 11.05, 13.68, 16.63, 19.2, 21.9, 25.06, 27.73, 30.35],
  /** The halls stand five degrees off the grid. */ LEAN = 0.0945

/** The halls: gravel in the north and along the eastern wing, a taller block with shoulders of sheet metal in the middle, a roof of pale green felt in the
 *  south, and the long low wing in the east. Roofs, rooflights and lanterns are traced in the aerial picture, heights are from the surface model. */
function halls(out: Part, fine: boolean) {
  const m = out.m,
    kinds = Object.fromEntries(['W', 'G', 'P', 'D', 'M'].map(k => [k, light(k)])),
    put = (x: number, y: number, z: number, kind: string) => {
      const [a, b] = at(x, y)
      if (fine) out.put(kinds[kind], [a, b, z], 0.087)
      else if (kind !== 'M') m.face([[a - 0.7, b - 0.76, z + 0.35], [a + 0.76, b - 0.7, z + 0.35], [a + 0.7, b + 0.76, z + 0.35], [a - 0.76, b + 0.7, z + 0.35]], kind === 'W' ? SHEET : { mat: 'roof-flat', tint: '#73746f' }) // prettier-ignore
    },
    /** A box on a roof with a roof of its own, middle, size and height. */
    crate = (x: number, y: number, z: number, w: number, d: number, h: number, walls: Paint, top: Paint) => {
      const [c, s] = [Math.cos(0.087), Math.sin(0.087)],
        ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]): V2 => at(x + (u * w * c - v * d * s) / 2, y + (u * w * s + v * d * c) / 2)) // prettier-ignore
      prism(m, ring, z, z + h, walls, top)
    }
  const house = (
    ring: V2[],
    h: number,
    wall: Paint,
    roof: Paint,
    rim: Paint,
    bands: [from: number, z: number, high: number][],
    glass: [edge: number, from: number, pairs: number][] = [],
  ) => {
    const edge = glass.length ? 0.4 : 0.3
    for (let i = 0; i < ring.length; i++) {
      const [p, q] = [ring[i], ring[(i + 1) % ring.length]],
        f = side(p, q),
        L = far(p, q),
        band = bands.find(b => b[0] === i),
        pairs = glass.find(g => g[0] === i)
      if (pairs) {
        glazed(out, side(p, q, 0.08), L, pairs[1], pairs[2], h - edge - 0.08, wall, fine, i === 5)
        continue
      }
      if (!band) {
        m.face(quad(f, 0, -0.8, L, h - edge), wall)
        continue
      }
      const [, z, high] = band,
        n = Math.max(1, Math.floor((L - 1.2) / 1.65)),
        a = (L - n * 1.65) / 2
      m.face(quad(f, 0, -0.8, L, z), wall)
      m.face(quad(f, 0, z + high, L, h - 0.3), wall)
      m.face(quad(f, 0, z, a, z + high), wall)
      m.face(quad(f, a + n * 1.65, z, L, z + high), wall)
      f.block(m, a, z, a + n * 1.65, z + high, -0.03, 0.01, WHITE)
      if (!fine) out.panes.add(f, a, z + 0.25, a + n * 1.65, z + high - 0.2, 0.03, { ...PANE, sashes: n, frame: FRAME, fw: 0.4 }, 0.4)
      else
        for (let k = 0; k < n; k++)
          out.panes.add(
            f,
            a + k * 1.65 + 0.22,
            z + 0.25,
            a + k * 1.65 + 1.43,
            z + high - 0.18,
            0.025,
            { ...PANE, frame: FRAME, fw: 0.05 },
            (k * 0.37 + i * 0.2) % 1,
          )
      if (fine) out.stain('ledge', f, 0, h - 1, L, h - 0.3, 0.7)
    }
    if (glass.length) prism(m, inset(ring, 0.5), -0.4, h - 0.5, DARK)
    else if (fine) core(m, ring, 0.26, -1, h - 0.45)
    coping(m, ring, h - edge, h, rim, 0.05, 0.3, h - 0.3)
    lid(m, inset(ring, 0.3), h - 0.3, roof)
    prism(out.hit, ring, -1, h)
  }
  const north = [at(149.35, 79), at(186.1, 81.2), at(183.95, 104.4), at(147.35, 101.0)],
    south = [at(144.77, 40.79), at(188.9, 44.7), at(186.7, 69), at(151.6, 65.6), at(150.6, 75.6), at(141.8, 74.75)],
    middle = [at(154.35, 63.1), at(180.95, 65.3), at(179.55, 82.1), at(152.95, 79.75)],
    east = [at(189.28, 44.26), at(202.73, 45.45), at(197.41, 105.67), at(183.93, 104.48)]
  house(north, 4.6, RED, GRAVEL, RIM, [[2, 1.0, 2.3]])
  house(
    south,
    4.3,
    RED,
    GREEN,
    SLATE,
    [],
    [
      [0, 15.6, 8],
      [5, 0.47, 10],
    ],
  )
  house(middle, 7.75, { mat: 'concrete', tint: '#8f8b83' }, GRAVEL, RIM, [])
  // its shoulders: a ledge below the roof and a slope down to the flat roofs, both of sheet metal
  for (const [p, q, wide, foot] of [
    [middle[3], middle[0], 1.65, 2.95],
    [middle[1], middle[2], 2.1, 4.1],
  ] as [V2, V2, number, number][]) {
    const f = side(p, q),
      L = far(p, q),
      end = (u: number): V3[] => [f.at(u, 4, 0), f.at(u, 4, foot), f.at(u, 6.2, wide), f.at(u, 6.3, 0)]
    m.face([f.at(0, 6.2, wide), f.at(L, 6.2, wide), f.at(L, 6.3, 0), f.at(0, 6.3, 0)], { mat: 'metal', tint: '#5d615e' })
    m.face([f.at(0, 4, foot), f.at(L, 4, foot), f.at(L, 6.2, wide), f.at(0, 6.2, wide)], { mat: 'metal', tint: '#4b4947' })
    m.face(end(0).reverse(), { mat: 'metal', tint: '#5d615e' })
    m.face(end(L), { mat: 'metal', tint: '#5d615e' })
  }
  // a broad pale parapet in the north, and new felt over the south-western corner of the gravel
  side(middle[2], middle[3]).block(m, 0.1, 7.4, far(middle[2], middle[3]) - 0.1, 7.92, -1.15, -0.04, { mat: 'concrete', tint: '#a19b8b' })
  lid(m, [at(154.75, 63.95), at(164.1, 64.7), at(163.55, 72.4), at(157, 71.85), at(154.2, 70.6)], 7.47, {
    mat: 'roof-flat',
    tint: '#59615d',
  })
  // the gravel goes on between the green roof and the eastern wing
  prism(m, [at(185.35, 44.5), at(188.75, 44.8), at(186.2, 82), at(183, 81.8), at(184.55, 65.7), at(184.45, 61)], 3.8, 4.32, RIM, GRAVEL)
  house(east, 7.25, RED, BLUE, { mat: 'metal', tint: '#6f7f92' }, [
    [0, 4.1, 1.9],
    [1, 4.1, 1.9],
    [2, 4.1, 1.9],
    [3, 4.9, 1.4],
  ])
  // the eastern wing has a second row of windows on the ground floor
  const f = side(east[1], east[2]),
    n = 34
  if (fine)
    for (let k = 0; k < n; k++)
      out.panes.add(f, 1.2 + k * 1.7, 0.95, 2.5 + k * 1.7, 2.6, 0.015, { ...PANE, frame: FRAME, fw: 0.09 }, (k * 0.41) % 1)
  else out.panes.add(f, 1.2, 0.95, 0.8 + n * 1.7, 2.6, 0.03, { ...PANE, sashes: n, frame: FRAME, fw: 0.4 }, 0.4)
  for (const [x, y, z, row] of LIGHTS) for (const [i, k] of [...row].entries()) put(x + STEPS[i], y + STEPS[i] * LEAN, z, k)
  put(171.6, 76.4, 7.45, 'G')
  put(172.3, 67.7, 7.45, 'G')
  // lanterns over the halls, each with two pipes on its outer side
  for (const [x, y, z, s] of [
    [153.9, 96.75, 4.3, 1],
    [161.45, 97.25, 4.3, 1],
    [167.95, 97.95, 4.3, 1],
    [175.4, 98.55, 4.3, 1],
    [158.15, 46.5, 4, -1],
    [165.75, 47.3, 4, -1],
    [172.3, 47.8, 4, -1],
    [179.75, 48.5, 4, -1],
  ]) {
    crate(x, y, z, 4.4, 1.35, 1.35, { mat: 'metal', tint: '#6e7773' }, { mat: 'roof-flat', tint: s > 0 ? '#666a5e' : '#5c665d' })
    if (fine) for (const u of [-1.1, 1.1]) lathe(m, [...at(x + u, y + s * 0.8 + u * 0.09), z] as V3, [[0.08, 0], [0.08, 1.8], [0.15, 1.83], [0.15, 1.95], [0, 1.98]], 8, STEEL) // prettier-ignore
  }
  crate(190.1, 64.95, 6.95, 3.5, 3.4, 1.25, { mat: 'paint', tint: '#5d5148' }, GRAVEL)
  crate(193.3, 71.7, 6.95, 4.5, 15.4, 1.5, { mat: 'paint', tint: '#5d5148' }, GRAVEL)
  box(m, [...at(194.9, 57.6), 6.95], 4.7, 12, 2.1, 0.087, { mat: 'paint', tint: '#cfcfc6' })
  if (!fine) return
  for (const [x, y] of [
    [133.2, 104.5],
    [135.9, 88.9],
    [142.4, 75.9],
    [147.6, 95.2],
  ] as const)
    lathe(
      m,
      [...at(x, y), ROOF] as V3,
      [
        [0.12, 0],
        [0.12, 0.45],
        [0.2, 0.47],
        [0, 0.6],
      ],
      8,
      STEEL,
    )
}
