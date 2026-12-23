// Street furniture. Every prop is modelled once, standing at the origin and facing south (−y), then placed by bearing.
// To add one: write a function, list it in PROPS with its collision box, and use its name in a recipe.
import { shade } from './materials.ts'
import { Mesh, type Paint, type V3 } from './mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube, type Random } from './shapes.ts'

const STEEL: Paint = { mat: 'metal', tint: '#6a7074' }, DARK: Paint = { mat: 'paint', tint: '#2c3133' }, OLD: Paint = { mat: 'paint', tint: '#24322c' }, SLAT: Paint = { mat: 'wood', tint: '#8a633f' }, CONCRETE: Paint = { mat: 'concrete', tint: '#a9a59b' }, STONE: Paint = { mat: 'stone', tint: '#c2b69b' }
const south = new Face([0, 0, 0], [0, -1, 0])
type Prop = { make: (m: Mesh, r: Random, extra?: number | string) => void; /** Collision box: width, depth, height. */ hit?: [number, number, number]; variants?: number }

export const PROPS: Record<string, Prop> = {
  bench: { hit: [1.8, .6, .8], variants: 2, make: (m, r) => {
    const w: Paint = r.chance(.5) ? SLAT : { mat: 'wood', tint: '#6b4a30' }
    for (let i = 0; i < 4; i++) box(m, [0, -.2 + i * .115, .42 + (i === 0 ? -.012 : 0)], 1.8, .095, .035, 0, w, true)
    for (let i = 0; i < 3; i++) { const f = new Face([-.9, .235 + i * .035, .56 + i * .125], [0, -1, .25]); f.n = [0, -.97, .24]; f.block(m, 0, 0, 1.8, .1, -.03, 0, w) }
    for (const x of [-.62, .62]) { tube(m, [[x, -.22, 0], [x, -.22, .4], [x, .2, .4], [x, .33, .92]], .022, 5, DARK, true); tube(m, [[x, .24, 0], [x, .2, .4]], .022, 5, DARK); tube(m, [[x, -.22, .4], [x, -.24, .62], [x, .22, .64]], .018, 5, DARK) }
  } },
  /** White slatted garden bench with a wooden planter box at each end. */
  'bench-white': { hit: [3.1, .75, .85], make: m => {
    const w: Paint = { mat: 'paint', tint: '#e6e5de' }; for (let i = 0; i < 6; i++) box(m, [0, -.24 + i * .09, .43], 1.9, .068, .03, 0, w, true)
    for (let i = 0; i < 13; i++) box(m, [-.86 + i * .1433, .3, .5], .055, .025, .44, 0, w); box(m, [0, .3, .92], 1.95, .05, .07, 0, w, true); box(m, [0, .3, .47], 1.95, .04, .05, 0, w, true)
    for (const s of [-1, 1]) { box(m, [s * .93, -.26, 0], .06, .06, .68, 0, w); box(m, [s * .93, .3, 0], .06, .06, .99, 0, w); box(m, [s * .93, .02, .66], .07, .66, .035, 0, w, true); box(m, [s * .93, .02, .36], .04, .52, .06, 0, w, true); const x = s * 1.32; box(m, [x, 0, .1], .5, .58, .5, 0, w, true); for (const a of [-1, 1]) for (const b of [-1, 1]) box(m, [x + a * .24, b * .28, 0], .06, .06, .68, 0, w); for (let i = 0; i < 5; i++) box(m, [x - .19 + i * .095, -.296, .14], .012, .008, .42, 0, { mat: 'paint', tint: '#b9b8b0' }); box(m, [x, 0, .59], .44, .52, .02, 0, 'soil') }
  } },
  'bench-flat': { hit: [2, .5, .45], make: m => { for (const x of [-.75, .75]) box(m, [x, 0, 0], .16, .42, .4, 0, CONCRETE); for (let i = 0; i < 4; i++) box(m, [0, -.18 + i * .12, .4], 2, .1, .05, 0, SLAT, true) } },
  bin: { hit: [.45, .45, .95], make: m => { lathe(m, [0, 0, .12], [[.17, 0], [.2, .02], [.215, .55], [.225, .57]], 14, { mat: 'paint', tint: '#3f4a45' }); lathe(m, [0, 0, .69], [[.205, 0], [.205, .16]], 14, DARK, .35, Math.PI * 2 - .9); lathe(m, [0, 0, .85], [[.23, 0], [.23, .03], [.12, .08], [0, .1]], 14, { mat: 'paint', tint: '#3f4a45' }); tube(m, [[0, .2, 0], [0, .2, .95]], .03, 6, DARK, true) } },
  bollard: { hit: [.16, .16, .9], make: m => { lathe(m, [0, 0, 0], [[.058, 0], [.058, .82], [.05, .86], [.03, .88], [0, .885]], 10, { mat: 'paint', tint: '#33393b' }); lathe(m, [0, 0, .68], [[.0605, 0], [.0605, .07]], 10, { mat: 'plain', tint: '#e8e6df' }) } },
  /** Old-town lantern on a cast post. */
  'lamp-old': { hit: [.3, .3, 4], make: m => {
    lathe(m, [0, 0, 0], [[.17, 0], [.17, .1], [.13, .16], [.12, .62], [.085, .7], [.07, .78], [.05, 1.1], [.042, 3.2], [.06, 3.24], [.06, 3.3], [.035, 3.36], [.035, 3.5]], 10, OLD)
    tube(m, [[-.28, 0, 3.18], [.28, 0, 3.18]], .014, 5, OLD, true)
    const a = .13, b = .2, z0 = 3.52, z1 = 3.96; for (let i = 0; i < 4; i++) { const s = [[-1, -1], [1, -1], [1, 1], [-1, 1]], p = s[i], q = s[(i + 1) % 4]; tube(m, [[p[0] * a, p[1] * a, z0], [p[0] * b, p[1] * b, z1]], .013, 4, OLD); m.face([[p[0] * a * .94, p[1] * a * .94, z0], [q[0] * a * .94, q[1] * a * .94, z0], [q[0] * b * .94, q[1] * b * .94, z1], [p[0] * b * .94, p[1] * b * .94, z1]], { mat: 'glow', tint: '#b9b3a0', k: .55 }) }
    lathe(m, [0, 0, z1], [[.3, -.015], [.3, .015], [.13, .19], [.07, .22], [.07, .28], [.03, .32], [0, .36]], 4, OLD, Math.PI / 4, Math.PI * 2.25)
  } },
  /** Tall cast-iron candelabra with five lanterns, as on the forecourt of the palace. */
  'lamp-crown': { hit: [.5, .5, 6], make: m => {
    lathe(m, [0, 0, 0], [[.34, 0], [.34, .14], [.27, .2], [.25, .3], [.2, .36], [.19, .95], [.23, 1.02], [.2, 1.1], [.12, 1.2], [.1, 1.32], [.13, 1.38], [.1, 1.46], [.085, 1.8], [.06, 4.5], [.09, 4.56], [.1, 4.66], [.06, 4.74], [.05, 5.35]], 12, OLD); for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.2832; box(m, [Math.cos(a) * .2, Math.sin(a) * .2, .4], .05, .05, .5, a, OLD) }
    const lantern = (x: number, y: number, z: number) => { lathe(m, [x, y, z], [[.03, -.1], [.09, 0], [.1, .03]], 8, OLD); lathe(m, [x, y, z + .03], [[.09, 0], [.155, .36]], 6, { mat: 'glow', tint: '#d8d3c4', k: .7 }); for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.2832; tube(m, [[x + Math.cos(a) * .095, y + Math.sin(a) * .095, z + .03], [x + Math.cos(a) * .162, y + Math.sin(a) * .162, z + .4]], .009, 4, OLD) } lathe(m, [x, y, z + .39], [[.2, -.01], [.2, .015], [.1, .14], [.06, .16], [.06, .21], [.02, .25], [0, .31]], 6, OLD) }
    lantern(0, 0, 5.42); for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a), P = (r: number, z: number): V3 => [c * r, s * r, z]; tube(m, [P(.05, 4.15), P(.24, 4.12), P(.44, 4.22), P(.58, 4.42), P(.6, 4.62)], .02, 6, OLD); tube(m, [P(.06, 4.5), P(.2, 4.46), P(.3, 4.36), P(.26, 4.26), P(.18, 4.28)], .013, 5, OLD); lantern(c * .6, s * .6, 4.72) }
  } },
  /** Park light: slim post with a frosted drum. */
  'lamp-park': { hit: [.25, .25, 4], make: m => { lathe(m, [0, 0, 0], [[.075, 0], [.075, .9], [.05, .95], [.045, 3.7]], 9, { mat: 'paint', tint: '#4a5053' }); lathe(m, [0, 0, 3.7], [[.09, 0], [.11, .02], [.13, .38]], 14, { mat: 'glow', tint: '#c9c6ba', k: .6 }); lathe(m, [0, 0, 4.08], [[.26, 0], [.27, .02], [.2, .06], [0, .09]], 16, { mat: 'paint', tint: '#4a5053' }) } },
  /** Road light: tall mast, arm over the carriageway. */
  'lamp-road': { hit: [.3, .3, 8], make: m => { tube(m, [[0, 0, 0], [0, 0, 1], [0, 0, 7.2], [0, -.25, 7.8], [0, -1.35, 8.05]], i => [.095, .085, .055, .05, .04][i], 8, { mat: 'metal', tint: '#9aa0a2' }); box(m, [0, -1.62, 7.99], .26, .72, .1, 0, { mat: 'metal', tint: '#7f8587' }); m.face([[-.1, -1.34, 7.985], [-.1, -1.9, 7.985], [.1, -1.9, 7.985], [.1, -1.34, 7.985]], { mat: 'glow', tint: '#d9d6c9', k: .6 }) } },
  signal: { hit: [.25, .25, 3], make: m => {
    tube(m, [[0, .12, 0], [0, .12, 3.5]], .06, 8, { mat: 'metal', tint: '#8d9395' }, true); light(m, 0, 2.35, ['#ff3b22', '#3a3322', '#22352a'], .1)
    tube(m, [[0, .12, 3.5], [0, .12, 5.3], [0, -.4, 5.7], [0, -3.2, 5.75]], .055, 8, { mat: 'metal', tint: '#8d9395' }, true); const n = new Mesh(); n.solid = false; light(n, 0, 0, ['#ff3b22', '#3a3322', '#22352a'], .1); m.append(n, [0, -3.1, 4.95])
  } },
  'signal-ped': { hit: [.2, .2, 2.6], make: m => { tube(m, [[0, .1, 0], [0, .1, 2.95]], .055, 8, { mat: 'metal', tint: '#8d9395' }, true); light(m, 0, 2.2, ['#ff3b22', '#22352a'], .1); box(m, [0, .02, 1], .11, .08, .2, 0, { mat: 'paint', tint: '#d9a514' }) } },
  'lift-gate': { hit: [.4, .4, 1.1], make: (m, _, w) => { const L = Math.max(2.2, (+(w ?? 350)) / 100); box(m, [-L / 2 - .2, 0, 0], .32, .3, 1.05, 0, { mat: 'paint', tint: '#c9cbc6' }); for (let i = 0; i < 8; i++) box(m, [-L / 2 + (L * (i + .5)) / 8, 0, .9], L / 8, .05, .1, 0, { mat: 'paint', tint: i % 2 ? '#c2281f' : '#eceae4' }, true); box(m, [L / 2 + .1, 0, 0], .08, .08, .95, 0, STEEL) } },
  flagpole: { hit: [.2, .2, 7], make: (m, r) => {
    lathe(m, [0, 0, 0], [[.14, 0], [.14, .05], [.06, .08], [.05, 3], [.035, 8.2], [.05, 8.22], [.05, 8.3], [0, 8.34]], 9, { mat: 'metal', tint: '#d5d8d8' })
    const c = r.pick([['#e2b21b', '#c8252c', '#f1efe9'], ['#f1efe9', '#1f5f9e', '#f1efe9'], ['#f1efe9', '#4d8a3c', '#f1efe9']]) // hanging banner in three stripes, softly folded
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) m.sheet(9, 5, (v, u) => { const x = .06 + (i + u / 4) * .4, z = 8.05 - v * .42, w = Math.sin(x * 7 + v * .5) * .05 * (v / 8 + .3); return { p: [x * (1 - v * .012), w, z], n: [0, -s, .05], u: x, v: z } }, (m.paint({ mat: 'plain', tint: c[i] }), s > 0))
  } },
  cabinet: { hit: [1.25, .4, 1.35], make: m => { box(m, [0, 0, 0], 1.25, .38, .12, 0, CONCRETE); box(m, [0, 0, .12], 1.2, .34, 1.15, 0, { mat: 'paint', tint: '#9ba19b' }); box(m, [0, 0, 1.27], 1.26, .4, .05, 0, { mat: 'paint', tint: '#8a908a' }); south.block(m, -.012, .16, .012, 1.22, .165, .182, { mat: 'paint', tint: '#7c827c' }) } },
  postbox: { hit: [.5, .4, 1.5], make: m => { tube(m, [[0, .05, 0], [0, .05, 1]], .045, 7, STEEL); box(m, [0, 0, .85], .5, .36, .62, 0, { mat: 'paint', tint: '#e3b112' }, true); prism(m, [[-.25, -.18], [.25, -.18], [.25, .18], [-.25, .18]], 1.47, 1.5, { mat: 'paint', tint: '#e3b112' }); south.block(m, -.17, 1.3, .17, 1.34, .18, .2, DARK); south.block(m, -.13, .98, .13, 1.18, .18, .186, { mat: 'plain', tint: '#efeee8' }) } },
  /** Bus stop: shelter with bench, timetable case and the round green-on-yellow H sign. */
  'bus-stop': { hit: [.2, .2, 2.8], make: m => {
    tube(m, [[2.4, 0, 0], [2.4, 0, 2.95]], .035, 7, STEEL, true); for (const s of [-1, 1]) { const f = new Face([2.4, 0, 2.62], [0, s, 0]), ring = (R: number, d: number, p: Paint) => m.face(Array.from({ length: 22 }, (_, i) => f.at(Math.cos((i / 22) * Math.PI * 2) * R, Math.sin((i / 22) * Math.PI * 2) * R, d)), p); ring(.24, .012, { mat: 'plain', tint: '#f0b81a' }); ring(.215, .014, { mat: 'plain', tint: '#1f7a43' }); ring(.18, .016, { mat: 'plain', tint: '#f0b81a' }); for (const q of [[-.09, -.11, -.045, .11], [.045, -.11, .09, .11], [-.05, -.02, .05, .025]]) f.panel(m, q[0], q[1], q[2], q[3], .02, { mat: 'plain', tint: '#1f7a43' }) }
    for (const s of [-1, 1]) new Face([2.4, 0, 1.2], [0, s, 0]).block(m, -.2, 0, .2, .6, 0, .02, { mat: 'plain', tint: '#e9e8e2' })
    for (const x of [-1.8, 0, 1.8]) box(m, [x, 1.05, 0], .07, .07, 2.35, 0, STEEL); box(m, [0, .55, 2.35], 3.9, 1.4, .09, 0, { mat: 'metal', tint: '#7d8385' }, true); for (let i = 0; i < 3; i++) box(m, [0, .72 + i * .13, .45], 2.6, .1, .035, 0, SLAT, true); for (const x of [-1, 1]) box(m, [x, .85, 0], .05, .3, .45, 0, STEEL)
  } },
  /** Litfaßsäule. */
  'ad-column': { hit: [1.3, 1.3, 3.6], variants: 3, make: (m, r) => { lathe(m, [0, 0, 0], [[.72, 0], [.72, .3], [.66, .36], [.63, .4]], 20, CONCRETE); const c = ['#c9402f', '#e8dfc8', '#2f5f86', '#e2b53a', '#5d8a5a', '#d9d4c6', '#8a3f6a', '#274b4a'], n = 7; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = r.range(1.4, 1.9); lathe(m, [0, 0, .4], [[.63, 0], [.63, k]], 4, { mat: 'plain', tint: r.pick(c) }, a, a + (Math.PI * 2) / n); lathe(m, [0, 0, .4 + k], [[.63, 0], [.63, 2.7 - k]], 4, { mat: 'plain', tint: r.pick(c) }, a, a + (Math.PI * 2) / n) } lathe(m, [0, 0, 3.1], [[.63, 0], [.76, .06], [.76, .16], [.6, .3], [.25, .46], [0, .5]], 20, { mat: 'paint', tint: '#3e4a45' }) } },
  'info-board': { hit: [1.3, .15, 2], variants: 2, make: (m, r) => { for (const x of [-.6, .6]) box(m, [x, 0, 0], .07, .07, 2.05, 0, DARK); box(m, [0, 0, .85], 1.16, .06, 1.1, 0, DARK, true); south.panel(m, -.54, .9, .54, 1.9, .035, { mat: 'plain', tint: '#efece1' }); south.panel(m, -.48, 1.2, .1, 1.72, .038, { mat: 'plain', tint: r.pick(['#a9c08a', '#b7c9d4']) }); for (let i = 0; i < 7; i++) south.panel(m, .15, 1.68 - i * .075, .15 + r.range(.18, .34), 1.7 - i * .075, .038, { mat: 'plain', tint: '#6b6a64' }); south.panel(m, -.48, 1.78, .3, 1.85, .038, { mat: 'plain', tint: '#7d2f2a' }) } },
  memorial: { hit: [1, 1, 2], make: m => { box(m, [0, 0, 0], 1.3, 1.3, .22, 0, STONE); box(m, [0, 0, .22], .8, .8, .12, 0, STONE); box(m, [0, 0, .34], .62, .62, 1.25, 0, STONE); box(m, [0, 0, 1.59], .78, .78, .12, 0, STONE); south.block(m, -.2, .8, .2, 1.2, .31, .325, { mat: 'metal', tint: '#6d5a3a' }); const b: Paint = { mat: 'copper', tint: '#5f7f6c' }; lathe(m, [0, 0, 1.71], [[.16, 0], [.14, .08], [.08, .14], [.24, .22], [.27, .34], [.2, .44], [.08, .5], [.075, .56], [.12, .64], [.135, .76], [.1, .88], [0, .94]], 14, b) } },
  'ticket-machine': { hit: [.4, .3, 1.7], make: m => { box(m, [0, 0, 0], .32, .24, 1.62, 0, { mat: 'paint', tint: '#5b6b78' }); south.panel(m, -.11, 1.1, .11, 1.32, .125, { mat: 'lacquer', tint: '#1b2422' }); south.panel(m, -.12, .5, .12, .9, .125, { mat: 'paint', tint: '#c9ccca' }); box(m, [0, 0, 1.62], .42, .06, .42, 0, { mat: 'plain', tint: '#1f58a5' }); south.panel(m, -.06, 1.7, -.02, 1.96, .034, { mat: 'plain', tint: '#f1f1ee' }); south.panel(m, -.02, 1.92, .07, 1.96, .034, { mat: 'plain', tint: '#f1f1ee' }); south.panel(m, .035, 1.82, .075, 1.96, .034, { mat: 'plain', tint: '#f1f1ee' }); south.panel(m, -.02, 1.8, .07, 1.84, .034, { mat: 'plain', tint: '#f1f1ee' }) } },
  hydrant: { make: m => { box(m, [0, 0, 0], .3, .2, .02, 0, { mat: 'paint', tint: '#2f5aa0' }) } },
  /** Leaning hoop for bicycles. */
  hoop: { hit: [.8, .08, .8], make: m => { tube(m, [[0, -.4, 0], [0, -.4, .68], [0, -.32, .78], [0, .32, .78], [0, .4, .68], [0, .4, 0]], .024, 6, { mat: 'metal', tint: '#a4aaab' }) } },
  /** Large planter with shrubs. */
  planter: { hit: [1.2, 1.2, .9], make: m => { box(m, [0, 0, 0], 1.2, 1.2, .55, 0, CONCRETE); lathe(m, [0, 0, .5], [[.55, 0], [.68, .25], [.6, .55], [.3, .75], [0, .8]], 10, { mat: 'foliage', tint: '#4f6e34' }) } },
  /** Boulder for rock gardens; the extra number is its width in centimetres. */
  rock: { hit: [.8, .7, .4], variants: 9, make: (m, r, w) => {
    const R = (+(w ?? 90)) / 200, H = R * r.range(.7, 1.15), N = 7, turn = r() * 6.283, flat = r.range(.62, .9), k = [1.02, .96, r.range(.5, .75)].map(q => Array.from({ length: N }, () => q * r.range(.78, 1.14)))
    const ring = [-.3, r.range(.3, .5), 1].map((h, i) => Array.from({ length: N }, (_, j): V3 => { const a = turn + ((j + r.range(-.22, .22)) / N) * 6.283; return [Math.cos(a) * R * k[i][j], Math.sin(a) * R * k[i][j] * flat, H * (h + (i ? r.range(-.13, .13) : 0))] })), t = r.pick(['#8f8a7d', '#9b9483', '#7f7c72', '#b3a789', '#a89c80', '#c0b596'])
    for (let i = 0; i < 2; i++) for (let j = 0; j < N; j++) { const q = (j + 1) % N, a = ring[i][j], b = ring[i][q], c = ring[i + 1][q], d = ring[i + 1][j]; m.face([a, b, c], { mat: 'concrete', tint: shade(t, r.range(.86, 1.08)) }); m.face([a, c, d]) } // hard edges: broken stone, not pebbles
    const top: V3 = [0, 0, H * r.range(.98, 1.12)]; for (let j = 0; j < N; j++) m.face([ring[2][j], ring[2][(j + 1) % N], top], { mat: 'concrete', tint: shade(t, r.range(.98, 1.12)) })
  } },
  /** Wooden tub for palms and laurels; add the plant itself under "trees". */
  tub: { hit: [.75, .75, .62], make: (m, r) => { const w: Paint = { mat: 'wood', tint: '#a8703c' }; box(m, [0, 0, .06], .7, .7, .54, 0, w); for (const x of [-.34, .34]) for (const y of [-.34, .34]) box(m, [x, y, 0], .08, .08, .66, 0, { mat: 'paint', tint: '#4c5a46' }, true); box(m, [0, 0, .58], .62, .62, .03, 0, 'soil'); void r } },
  /** Café table with two chairs. */
  'cafe-table': { hit: [.7, .7, .75], make: m => { lathe(m, [0, 0, 0], [[.2, 0], [.2, .02], [.025, .04], [.025, .72], [.35, .73], [.35, .76], [0, .761]], 14, { mat: 'metal', tint: '#c9ccca' }); for (const s of [-1, 1]) { const x = s * .68; box(m, [x, 0, .43], .4, .42, .03, 0, SLAT, true); box(m, [x + s * .19, 0, .46], .03, .4, .42, 0, SLAT); for (const [a, b] of [[-.17, -.18], [.17, -.18], [-.17, .18], [.17, .18]]) tube(m, [[x + a, b, 0], [x + a, b, .43]], .012, 4, DARK) } } },
  parasol: { make: (m, r) => { tube(m, [[0, 0, 0], [0, 0, 2.55]], .022, 6, { mat: 'metal', tint: '#c9ccca' }); lathe(m, [0, 0, 2.05], [[1.45, 0], [1.42, .03], [0, .5]], 8, { mat: 'plain', tint: r.pick(['#d9cfb8', '#8c2f2b', '#40604f']) }); lathe(m, [0, 0, 2.04], [[0, .47], [1.4, .02]], 8, { mat: 'plain', tint: '#b9b09b' }); box(m, [0, 0, 0], .5, .5, .07, 0, CONCRETE) }, variants: 3 },
}
/** Signal head: a housing with round lenses, listed from the top. */
function light(m: Mesh, y: number, z: number, lamps: string[], r: number) {
  const h = lamps.length * .26 + .06; box(m, [0, y, z], .28, .2, h, 0, { mat: 'paint', tint: '#20282a' }, true)
  lamps.forEach((c, i) => { const f = new Face([0, y, z + h - .16 - i * .26], [0, -1, 0]); m.face(Array.from({ length: 14 }, (_, k): V3 => f.at(Math.cos((k / 14) * Math.PI * 2) * r, Math.sin((k / 14) * Math.PI * 2) * r, .105)), { mat: i === 0 ? 'glow' : 'lacquer', tint: c }); m.sheet(2, 9, (q, k) => { const a = Math.PI * (k / 8), n: V3 = [-Math.cos(a), 0, -Math.sin(a)]; return { p: f.at(Math.cos(a) * (r + .012), Math.sin(a) * (r + .012), q ? .24 : .1), n, u: k / 8, v: q * .14 } }, (m.paint({ mat: 'paint', tint: '#20282a' }), true)); m.sheet(2, 9, (q, k) => { const a = Math.PI * (k / 8), n: V3 = [Math.cos(a), 0, Math.sin(a)]; return { p: f.at(Math.cos(a) * (r + .016), Math.sin(a) * (r + .016), q ? .24 : .1), n, u: k / 8, v: q * .14 } }, false) })
}

const cache = new Map<string, Mesh>()
/** The finished model of a prop; repeated calls share it. */
export function propModel(kind: string, seed: number, extra?: number | string): Mesh {
  const p = PROPS[kind]; if (!p) throw new Error(`there is no prop "${kind}" (${Object.keys(PROPS).join(', ')})`)
  const v = p.variants ? seed % p.variants : 0, key = `${kind}/${v}/${extra ?? ''}`; let m = cache.get(key)
  if (!m) { m = new Mesh(); m.solid = false; p.make(m, random(key), extra); cache.set(key, m) }
  return m
}
void sweep
