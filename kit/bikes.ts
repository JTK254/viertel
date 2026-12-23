// Bicycles, the way Münster moves. Facing south (−y), origin on the ground below the middle of the frame.
import { Mesh, type Paint, type V3 } from './mesh.ts'
import { box, lathe, random, tube } from './shapes.ts'

export const BIKE_KINDS = ['holland', 'trekking', 'diamond'] as const
export type BikeKind = typeof BIKE_KINDS[number]
const FRAME: Paint = { mat: 'lacquer', tint: '#ffffff' }, RUBBER: Paint = { mat: 'paint', tint: '#191a1a' }, STEEL: Paint = { mat: 'metal', tint: '#9ca2a4' }, SADDLE: Paint = { mat: 'plain', tint: '#33261d' }
export function bikeOf(seed: number) { const r = random(`bike${seed}`); return { kind: r.weighted<BikeKind>([['holland', 5], ['trekking', 4], ['diamond', 2]]), paint: r.weighted([['#17191a', 8], ['#23324a', 3], ['#5c6163', 3], ['#7d1f1d', 2], ['#2d4a38', 2], ['#c9ccc9', 2], ['#33718a', 1], ['#d8c9a0', 1]] as [string, number][]), basket: r.chance(.28) } }

export function bikeModel(kind: BikeKind, detail: 0 | 1 | 2, basket = false): Mesh {
  const m = new Mesh(), R = .345, F = .56, B = -.5, fine = detail === 2, sides = fine ? 6 : 3; m.solid = false
  const p = (f: number, z: number, x = 0): V3 => [x, -f, z], rod = (l: V3[], r: number, c: Paint, s = sides) => tube(m, l, r, s, c)
  for (const f of [F, B]) {
    const n = fine ? 26 : detail ? 12 : 8, ring = (r: number, t: number, c: Paint, s: number) => rod(Array.from({ length: n + 1 }, (_, i) => p(f + Math.cos((i / n) * 6.2832) * r, R + Math.sin((i / n) * 6.2832) * r)), t, c, s)
    ring(R - .018, .018, RUBBER, fine ? 6 : 3); if (fine) { ring(R - .04, .01, STEEL, 4); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832; rod([p(f + Math.cos(a) * .02, R + Math.sin(a) * .02, i % 2 ? .025 : -.025), p(f + Math.cos(a + .5) * (R - .045), R + Math.sin(a + .5) * (R - .045))], .0014, STEEL, 3) } rod([p(f, R, -.05), p(f, R, .05)], .02, STEEL) }
    if (detail && kind !== 'diamond') { const a0 = f > 0 ? .35 : .1, a1 = f > 0 ? 2.5 : 3.1; m.paint(kind === 'holland' ? { mat: 'lacquer', tint: '#17191a' } : { mat: 'lacquer', tint: '#767c7e' }); const k = fine ? 9 : 4; m.sheet(k, 2, (i, c) => { const a = a0 + ((a1 - a0) * i) / (k - 1), r = R + .022; return { p: p(f + Math.cos(a) * r, R + Math.sin(a) * r, c ? .027 : -.027), n: [0, -Math.cos(a), Math.sin(a)], u: i * .1, v: c * .05 } }); m.sheet(k, 2, (i, c) => { const a = a0 + ((a1 - a0) * i) / (k - 1), r = R + .02; return { p: p(f + Math.cos(a) * r, R + Math.sin(a) * r, c ? .027 : -.027), n: [0, Math.cos(a), -Math.sin(a)], u: i * .1, v: c * .05 } }, true) }
  }
  const bb = p(-.05, .29), head0 = p(.36, .66), head1 = p(.31, .86), seat = p(-.27, .82), rear = p(B, R), r = fine ? .017 : .02
  if (kind === 'holland') rod([head0, p(.2, .5), p(.06, .38), bb], r * 1.15, FRAME); else rod([p(.37, .64), bb], r * 1.1, FRAME)
  if (kind === 'trekking') rod([p(.34, .78), p(-.17, .55)], r, FRAME); if (kind === 'diamond') rod([p(.325, .83), p(-.245, .79)], r, FRAME)
  rod([bb, seat], r, FRAME); rod([head0, head1], r * 1.2, FRAME)
  for (const x of fine ? [-.05, .05] : [0]) { rod([bb, p(B, R, x)], .009, FRAME); rod([p(-.22, .72), p(B, R, x)], .008, FRAME); rod([p(.375, .64, x * .7), p(F, R, x)], .012, FRAME) }
  rod([seat, p(-.3, .93)], .012, STEEL); if (detail) { box(m, [0, .3, .93], .15, .25, .045, 0, SADDLE, true); box(m, [0, .16, .94], .05, .12, .035, 0, SADDLE, true) }
  rod([head1, p(.28, 1.02)], .012, STEEL); const hb = kind === 'diamond' ? [p(.3, 1.0, -.29), p(.33, 1.02, 0), p(.3, 1.0, .29)] : [p(.02, 1.04, -.28), p(.18, 1.06, -.24), p(.3, 1.04, 0), p(.18, 1.06, .24), p(.02, 1.04, .28)]; rod(hb, .011, STEEL)
  if (fine) {
    for (const s of [-1, 1]) { const a = hb[s < 0 ? 0 : hb.length - 1], b = hb[s < 0 ? 1 : hb.length - 2]; rod([a, [a[0] + (b[0] - a[0]) * .5, a[1] + (b[1] - a[1]) * .5, a[2] + (b[2] - a[2]) * .5]], .016, SADDLE); rod([p(-.05, .29, s * .05), p(-.05 + s * .15, .29 - s * .07, s * .08)], .009, STEEL); box(m, p(-.05 + s * .16, .27 - s * .07, s * .12), .09, .06, .02, 0, RUBBER, true) }
    box(m, p(-.24, .23, .055), .012, .46, .09, 0, kind === 'holland' ? RUBBER : STEEL, true)
    lathe(m, p(.47, .78), [[.01, -.03], [.04, 0], [.035, .04], [0, .05]], 8, { mat: 'lacquer', tint: '#c9ced0' }); box(m, p(B - .33, .62), .05, .02, .04, 0, { mat: 'lacquer', tint: '#8c1512' }, true)
    if (kind !== 'diamond') { for (const x of [-.05, .05]) rod([p(-.3, .74, x), p(-.74, .74, x)], .006, STEEL); for (const f of [-.36, -.5, -.64, -.74]) rod([p(f, .74, -.05), p(f, .74, .05)], .005, STEEL); for (const x of [-.055, .055]) rod([p(B, R, x), p(-.6, .74, x)], .005, STEEL) }
    rod([p(-.14, .29, .06), p(-.2, .01, .17)], .008, STEEL)
  } else if (detail && kind !== 'diamond') box(m, p(-.52, .73), .11, .44, .02, 0, STEEL, true)
  if (basket && detail) { const w: Paint = { mat: 'wood', tint: '#7a5a38' }, z = .8, f = .52; for (const [x, y, a, b] of [[0, -.13, .36, .012], [0, .13, .36, .012], [-.18, 0, .012, .27], [.18, 0, .012, .27]]) box(m, [x, -f + y, z], a, b, .22, 0, w, true); box(m, [0, -f, z], .36, .27, .012, 0, w, true) }
  return m
}
