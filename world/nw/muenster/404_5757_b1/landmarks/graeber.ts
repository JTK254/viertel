// The graves of the old part of the central cemetery: kerbs, soil or low green, a stone, a box ball or two, a lantern, some flowers.
// Nobody's real grave is modelled and no stone bears a name. The rows follow the fields, paths and calm lawns of the aerial picture;
// which of the kinds below lies where is drawn by lot. Every kind is stored once and used many times (graeber-list.ts).
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random } from '../../../../../kit/shapes.ts'
import { GRAVES } from './graeber-list.ts'

const KERBS = ['#6f6a62', '#4a4a4b', '#7d766a', '#5c4a44', '#66645f', '#3f4042', '#827a6c', '#6a5148']
const STONES = ['#3a3a3c', '#5f5b55', '#7a4f43', '#77705f', '#4a4d4c', '#8a8170', '#2f3032', '#6b5a50']
const stone = (tint: string): Paint => ({ mat: 'stone', tint })
const LEAF = ['#33421f', '#3c4a22', '#2c3a1d', '#46502a']
const BLOOM = ['#a8323a', '#c9a227', '#b8628a', '#d8d2c4', '#7a4a90']

/** A kerb round the plot: outer faces and the top, 16 triangles. It reaches into the ground so that slopes leave no gap. */
function kerb(m: Mesh, w: number, d: number, h: number, t: number, p: Paint) {
  m.paint(p)
  const o: [number, number][] = [
      [-w / 2, -d / 2],
      [w / 2, -d / 2],
      [w / 2, d / 2],
      [-w / 2, d / 2],
    ],
    i = o.map(([x, y]): [number, number] => [x - Math.sign(x) * t, y - Math.sign(y) * t])
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4,
      v = (q: [number, number], z: number): V3 => [q[0], q[1], z]
    m.face([v(o[k], -0.35), v(o[n], -0.35), v(o[n], h), v(o[k], h)])
    m.face([v(o[k], h), v(o[n], h), v(i[n], h), v(i[k], h)])
  }
}
function lid(m: Mesh, w: number, d: number, z: number, p: Paint, y = 0) {
  m.paint(p)
  m.face([
    [-w / 2, y - d / 2, z],
    [w / 2, y - d / 2, z],
    [w / 2, y + d / 2, z],
    [-w / 2, y + d / 2, z],
  ])
}
/** Clipped box ball. */
const ball = (m: Mesh, x: number, y: number, r: number, tint: string) =>
  lathe(
    m,
    [x, y, 0.02],
    [
      [r * 0.65, 0],
      [r, r * 0.6],
      [r * 0.8, r * 1.35],
      [0, r * 1.78],
    ],
    6,
    { mat: 'foliage', tint },
  )

type Shape = 'slab' | 'round' | 'cross' | 'low' | 'wide' | 'pillar' | 'rough'
/** The stone stands at the back of the plot and looks to −y. */
function monument(m: Mesh, kind: Shape, y: number, tint: string) {
  const p = stone(tint)
  if (kind === 'slab') box(m, [0, y, -0.2], 0.55, 0.16, 1.25, 0, p)
  else if (kind === 'wide') {
    box(m, [0, y, -0.2], 1.25, 0.18, 1.05, 0, p)
    box(m, [0, y - 0.02, -0.1], 1.4, 0.3, 0.3, 0, p)
  } else if (kind === 'low') box(m, [0, y, -0.2], 0.75, 0.2, 0.78, 0, p)
  else if (kind === 'pillar') {
    box(m, [0, y, -0.2], 0.62, 0.42, 0.5, 0, p)
    box(m, [0, y, 0.3], 0.46, 0.3, 1.15, 0, p)
    box(m, [0, y, 1.45], 0.58, 0.4, 0.12, 0, p, true)
  } else if (kind === 'cross') {
    box(m, [0, y, -0.2], 0.5, 0.32, 0.5, 0, p)
    box(m, [0, y, 0.3], 0.17, 0.14, 1.05, 0, p)
    box(m, [0, y, 0.85], 0.62, 0.13, 0.17, 0, p, true)
  } else if (kind === 'round') {
    // straight sides and a bowed top, 0.7 m wide
    const top: V3[] = [
        [0.36, y - 0.09, 0.85],
        [0.2, y - 0.09, 1.02],
        [0, y - 0.09, 1.07],
        [-0.2, y - 0.09, 1.02],
        [-0.36, y - 0.09, 0.85],
      ],
      ring: V3[] = [[-0.36, y - 0.09, -0.2], [0.36, y - 0.09, -0.2], ...top]
    m.paint(p)
    m.face(ring)
    m.face(ring.map(([a, b, c]): V3 => [a, b + 0.18, c]).reverse())
    for (let k = 1; k < ring.length; k++) {
      const a = ring[k],
        b = ring[(k + 1) % ring.length]
      m.face([a, [a[0], a[1] + 0.18, a[2]], [b[0], b[1] + 0.18, b[2]], b])
    }
  } else
    lathe(
      m,
      [0, y, -0.2],
      [
        [0.42, 0],
        [0.4, 0.55],
        [0.27, 0.95],
        [0, 1.08],
      ],
      6,
      { mat: 'rustic', tint },
    )
}
function lantern(m: Mesh, x: number, y: number) {
  box(m, [x, y, 0], 0.12, 0.12, 0.23, 0, { mat: 'metal', tint: '#5f5340' })
}
function flowers(m: Mesh, r: ReturnType<typeof random>, x: number, y: number) {
  const tint = r.pick(BLOOM)
  box(m, [x, y, 0], 0.2, 0.2, 0.16, 0.4, { mat: 'plain', tint: '#4a3a32' })
  lathe(
    m,
    [x, y, 0.13],
    [
      [0.13, 0],
      [0.17, 0.09],
      [0, r.range(0.17, 0.26)],
    ],
    6,
    { mat: 'foliage', tint },
  )
}

function grave(kind: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    r = random('grab' + kind)
  if (kind === 20) {
    // the small equal stones that stand in rows on two lawns
    const h = 0.72
    box(m, [0, 0, -0.2], 0.42, 0.14, h + 0.2, 0, stone('#7b7364'))
    box(out.hit, [0, 0, -0.2], 0.42, 0.16, h + 0.2, 0)
    return out
  }
  const double = kind >= 8 && kind < 16,
    urn = kind >= 16,
    k = kind % 8,
    w = double ? 2.2 : urn ? 0.9 : 1,
    d = double ? 2.2 : urn ? 1 : 2,
    back = d / 2 - 0.3,
    shape: Shape = double
      ? (['wide', 'pillar', 'wide', 'cross', 'round', 'wide', 'rough', 'slab'] as const)[k]
      : urn
        ? 'low'
        : (['slab', 'round', 'low', 'cross', 'slab', 'rough', 'round', 'low'] as const)[k],
    h = r.range(0.09, 0.15),
    t = double ? 0.12 : 0.09,
    tint = STONES[(k * 3 + (double ? 1 : 0)) % 8]
  if (!fine) {
    monument(m, shape === 'round' || shape === 'rough' ? 'slab' : shape === 'pillar' || shape === 'wide' ? 'low' : shape, back, tint)
    return out
  }
  kerb(m, w, d, h, t, stone(KERBS[(k * 5 + (double ? 2 : 0)) % 8]))
  // what lies inside: soil, small leaves or fine gravel; now and then a stone plate
  const fill = (['soil', 'leaf', 'soil', 'leaf', 'gravel', 'soil', 'leaf', 'soil'] as const)[k]
  lid(
    m,
    w - t * 2,
    d - t * 2,
    h - 0.012,
    fill === 'soil'
      ? { mat: 'soil', tint: '#46362a' }
      : fill === 'leaf'
        ? { mat: 'foliage', tint: LEAF[k % 4] }
        : { mat: 'gravel', tint: '#7a7266' },
  )
  monument(m, shape, back, tint)
  if (k === 2 || k === 7) box(m, [0, -d * 0.12, 0], w * 0.45, d * 0.32, 0.13, 0, stone(tint))
  if (double) {
    ball(m, -0.75, back - 0.05, r.range(0.24, 0.36), LEAF[k % 4])
    if (k % 3 === 1) ball(m, 0.78, back - 0.12, r.range(0.2, 0.42), LEAF[(k + 1) % 4])
    if (k % 2)
      lathe(
        m,
        [r.range(-0.3, 0.3), -0.35, 0],
        [
          [0.5, 0],
          [0.42, 0.13],
          [0, 0.17],
        ],
        6,
        { mat: 'foliage', tint: LEAF[(k + 2) % 4] },
      )
    if (k % 2) lantern(m, 0.35, back - 0.42)
    flowers(m, r, -0.3, back - 0.5)
  } else if (urn) flowers(m, r, 0.22, 0.05)
  else {
    if (k % 2) ball(m, 0.24, -0.35, 0.2, LEAF[k % 4])
    if (k % 3 === 2) lantern(m, -0.28, back - 0.35)
    if (k % 2 === 0) flowers(m, r, 0.2, back - 0.4)
  }
  // Only the stones stop a walker; kerbs are low enough to step over.
  if (shape === 'wide' || shape === 'pillar') box(out.hit, [0, back, -0.2], shape === 'wide' ? 1.3 : 0.62, 0.4, 1.2, 0)
  else box(out.hit, [0, back, -0.2], 0.7, 0.25, 1, 0)
  return out
}

export default landmark({
  title: 'Graves of the old central cemetery',
  at: [0, 0],
  bearing: 180,
  z: 59,
  sources: [
    'Geobasis NRW aerial picture: fields, direction and spacing of the rows, calm lawns, the two fields of small equal stones',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Zentralfriedhof,_Alter_Teil,_Grabst%C3%A4tte_Hittorf_--_2021_--_7269.jpg and 7268 (Dietmar Rabich, CC BY-SA 4.0): kerbs, stones, planting',
    'https://commons.wikimedia.org/wiki/File:Grabmal_Bolte.jpg (Cosmo3null, CC BY-SA 4.0): stones and kerbs in the background',
  ],
  build({ fine }) {
    const out = new Part(),
      kinds = Array.from({ length: 21 }, (_, k) => grave(k, fine))
    // From afar only every seventh stone is left: they are specks between the trees there.
    GRAVES.forEach(([x, y, z, kind, turn], i) => {
      if (fine || i % 7 === 0) out.put(kinds[kind], [x / 100, y / 100, z / 100], turn / 100)
    })
    return out
  },
})
