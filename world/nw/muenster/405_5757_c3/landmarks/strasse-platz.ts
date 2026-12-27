// What the Domplatz has of its own: small stones laid in arcs, the two stairs of the underground toilets and the long glass shelter of the bus stop.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'
import type { Field } from './strasse-pflaster.ts'

/** Lays a field of small stones (10 cm) in arches side by side, their crowns to the east, just above the ground (photos of 2014 and 2020). */
export function stoneArcs(m: Mesh, f: Field, at: (x: number, y: number, z: number) => V3) {
  const STEPS = 6, // pieces per arch
    RISE = 0.21,
    n = f.arcs * STEPS,
    cols = f.rows[0].length - 1
  m.paint({ mat: 'cobbles', tint: '#77736c', uv: 1.7 })
  let along = 0
  const lines = f.rows.map((row, i) => {
    const mid = (r: Field['rows'][0]) => [(r[0][0] + r[cols][0]) / 2, (r[0][1] + r[cols][1]) / 2]
    if (i) along += Math.hypot(mid(row)[0] - mid(f.rows[i - 1])[0], mid(row)[1] - mid(f.rows[i - 1])[1])
    const wide = Math.hypot(row[cols][0] - row[0][0], row[cols][1] - row[0][1])
    return Array.from({ length: n + 1 }, (_, k) => {
      const s = k / n,
        c = Math.min(cols - 1, Math.floor(s * cols)),
        t = s * cols - c,
        [a, b] = [row[c], row[c + 1]],
        arch = (((s * f.arcs + f.half) % 1) - 0.5) * 2,
        q = at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + 0.018)
      return { p: q, n: [0, 0, 1] as V3, u: s * wide, v: along - RISE * (1 - arch * arch) }
    })
  })
  const solid = m.solid
  m.solid = false
  m.sheet(lines.length, n + 1, (r, c) => lines[r][c], true)
  m.solid = solid
}

const IRON: Paint = { mat: 'paint', tint: '#57504a' },
  KERB: Paint = { mat: 'concrete', tint: '#8f8880' }
/** One stair of the underground toilets: a kerb of washed concrete open at the far end, iron bars, the lettered box over the near end. The stair goes down towards the
 *  letters. Origin: middle of the near (lettered) end, which faces −y; the stair lies towards +y. The pit is painted: the ground cannot be opened. */
export function toiletStair(text: string, long: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    W = 1.76, // outer width of the kerb
    R = 1.48, // between the railings
    K = 0.33, // width of the kerb
    H = 0.17,
    TOP = 1.13
  box(m, [0, K / 2, -0.05], W, K, H + 0.05, 0, KERB)
  for (const s of [-1, 1]) box(m, [(s * (W - K)) / 2, K + (long - K) / 2, -0.05], K, long - K, H + 0.05, 0, KERB)
  // the pit: steps of brick that grow darker towards the letters
  const x = W / 2 - K,
    N = fine ? 9 : 2
  for (let i = 0; i < N; i++) {
    const a = K + ((long - K) * i) / N,
      b = K + ((long - K) * (i + 1)) / N,
      k = 0.05 + 0.75 * ((i + 0.5) / N) ** 3,
      nose = b - (fine ? 0.07 : 0)
    m.face([[-x, a, 0.09], [x, a, 0.09], [x, nose, 0.09], [-x, nose, 0.09]], { mat: 'brick', tint: '#7d5748', k }) // prettier-ignore
    if (fine) m.face([[-x, nose, 0.09], [x, nose, 0.09], [x, b, 0.09], [-x, b, 0.09]], { mat: 'concrete', tint: '#a39c92', k: Math.min(1, k * 1.25) }) // prettier-ignore
  }
  const rail = (y0: number, y1: number, x0: number, x1: number, z: number, w: number, h: number) =>
    box(m, [(x0 + x1) / 2, (y0 + y1) / 2, z], Math.abs(x1 - x0) + w, Math.abs(y1 - y0) + w, h, 0, IRON, true)
  const near = (W - R) / 2,
    r = R / 2,
    far = long - 0.12
  for (const z of fine ? [H + 0.09, TOP - 0.1, TOP - 0.02] : [TOP - 0.06]) {
    rail(near, near, -r, r, z, 0.03, 0.02)
    for (const s of [-1, 1]) rail(near, far, s * r, s * r, z, 0.03, 0.02)
  }
  if (fine) {
    for (const s of [-1, 1]) for (const y of [near, far]) box(m, [s * r, y, H], 0.055, 0.055, TOP - H - 0.02, 0, IRON)
    const bar = (px: number, py: number, along: boolean) =>
      box(m, [px, py, H + 0.05], along ? 0.018 : 0.045, along ? 0.045 : 0.018, TOP - 0.1 - H - 0.05, 0, IRON)
    for (let i = 1; i < 9; i++) bar(-r + (R * i) / 9, near, false)
    const n = Math.round((far - near) / 0.166)
    for (let i = 1; i < n; i++) for (const s of [-1, 1]) bar(s * r, near + ((far - near) * i) / n, true)
  } else
    for (const s of [-1, 1]) {
      // from afar the bars are a thin grey veil
      box(m, [s * r, (near + far) / 2, H + 0.09], 0.012, far - near, 0.35, 0, IRON)
    }
  box(m, [0, near, TOP], R + 0.04, 0.1, 0.22, 0, { mat: 'paint', tint: '#5f5953' }, true)
  if (fine)
    out.signs.push({
      text,
      at: [text.length > 6 ? 0.1 : 0.12, near - 0.056, TOP + 0.11],
      bearing: 180,
      w: 0.88,
      h: 0.135,
      kind: 'letters',
      fg: '#e8dfae',
    })
  box(out.hit, [0, near, 0], R + 0.1, 0.12, TOP + 0.2, 0, 'plain')
  for (const s of [-1, 1]) box(out.hit, [s * r, long / 2, 0], 0.12, long, TOP, 0, 'plain')
  return out
}

/** The shelter of the bus stop: three glass boxes under one curved metal edge, dark posts, a lit band at each end (photo by night of 2014). Its open side faces −y. */
export function busShelter(long: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    DARK: Paint = { mat: 'paint', tint: '#3f4245' },
    D = 1.45,
    H = 2.42,
    N = fine ? 10 : 3,
    y0 = -D / 2,
    y1 = D / 2
  // roof: a flat glass sheet in a deep rounded frame
  box(m, [0, y0 - 0.12, H], long + 0.3, 0.09, 0.24, 0, { mat: 'metal', tint: '#8c9194' }, true)
  box(m, [0, y1 + 0.05, H], long + 0.3, 0.09, 0.24, 0, { mat: 'metal', tint: '#8c9194' }, true)
  for (const s of [-1, 1]) box(m, [s * (long / 2 + 0.11), -0.035, H], 0.09, D + 0.2, 0.24, 0, { mat: 'metal', tint: '#c9ccca' }, true)
  const T = H + 0.16,
    a = long / 2 + 0.1
  out.clear.face([[-a, y0 - 0.1, T], [a, y0 - 0.1, T], [a, y1, T], [-a, y1, T]], 'plain') // prettier-ignore
  out.clear.face([[-a, y1, T], [a, y1, T], [a, y0 - 0.1, T], [-a, y0 - 0.1, T]], 'plain') // prettier-ignore
  for (let i = 0; i <= N; i++) {
    const x = -long / 2 + (long * i) / N
    box(m, [x, y1, 0], 0.07, 0.07, H, 0, DARK)
    if (fine) box(m, [x, (y0 + y1) / 2, H + 0.04], 0.05, D, 0.08, 0, DARK, true)
    if (i % 5 === 0 || !fine) box(m, [x, y0, 0], 0.07, 0.07, H, 0, DARK)
  }
  if (fine) box(m, [0, y1, 0.12], long, 0.04, 0.05, 0, DARK, true)
  const pane = (p: V3, q: V3) => {
    const up = (v: V3, z: number): V3 => [v[0], v[1], z]
    out.clear.face([up(p, 0.17), up(q, 0.17), up(q, H - 0.05), up(p, H - 0.05)], 'plain')
    out.clear.face([up(q, 0.17), up(p, 0.17), up(p, H - 0.05), up(q, H - 0.05)], 'plain')
  }
  pane([-long / 2, y1, 0], [long / 2, y1, 0])
  for (const s of [-1, 1]) pane([(s * long) / 2, y0, 0], [(s * long) / 2, y1, 0])
  // a bench along the back and the timetable
  for (const s of [-1, 1]) {
    box(m, [s * long * 0.26, y1 - 0.34, 0.42], long * 0.2, 0.36, 0.05, 0, { mat: 'metal', tint: '#6d7276' }, true)
    if (fine) for (const e of [-1, 1]) box(m, [s * long * 0.26 + e * long * 0.08, y1 - 0.34, 0], 0.06, 0.3, 0.42, 0, DARK)
  }
  box(m, [-long / 2 + 0.75, y1 - 0.09, 0.62], 1.15, 0.07, 1.5, 0, { mat: 'paint', tint: '#3d6184' }, true)
  box(out.hit, [0, y1, 0], long, 0.12, H, 0, 'plain')
  for (const s of [-1, 1]) box(out.hit, [(s * long) / 2, 0, 0], 0.12, D, H, 0, 'plain')
  return out
}
