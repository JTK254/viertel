// A round hut of the Botanical Garden: twelve sides, a black tent roof with pale ribs. The laser survey gives it two spikes at the eaves, so it is drawn afresh here.
import { front, holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const WALL: Paint = { mat: 'plaster', tint: '#d8ccb0' }, ROOF: Paint = { mat: 'roof-flat', tint: '#2f3033' }, RIB: Paint = { mat: 'metal', tint: '#b9bcbd' }, WOOD: Paint = { mat: 'wood', tint: '#6b4a30' }, N = 12
const ring = (r: number): V2[] => Array.from({ length: N }, (_, i) => { const a = -Math.PI / 2 - Math.PI / N + (i / N) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r] })

export default landmark({
  title: 'Rundes Gartenhaus', sources: ['official survey and aerial picture, Geobasis NRW', 'colours from OpenStreetMap; doors and windows are a guess'],
  at: [58.81, 201], bearing: 30,
  build({ fine }) {
    const out = new Part(), m = out.m, foot = ring(2.95), win = stoneWindow({ w: .85, h: .95, surround: .07, proud: .02, sill: .05, trim: { mat: 'paint', tint: '#efece2' } }, fine)
    const door = new Part(); front().block(door.m, -.5, 0, .5, 1.98, -.12, -.06, WOOD); for (const u of [-.25, 0, .25]) front().block(door.m, u - .008, .04, u + .008, 1.94, -.06, -.05, { mat: 'wood', tint: '#4a3221' })
    for (let i = 0; i < N; i++) { const L = Math.hypot(foot[1][0] - foot[0][0], foot[1][1] - foot[0][1]), set: Opening[] = i === 0 ? [{ u: L / 2, v: .02, part: door, ring: holeOf(1, 1.98) }] : i % 3 === 0 ? [{ u: L / 2, v: .95, part: win, ring: holeOf(.85, .95) }] : []; wall(out, foot[i], foot[(i + 1) % N], 0, 2.2, WALL, set, fine) }
    sweep(m, foot, [[0, 0], [.04, 0], [.04, .22], [0, .24]], 0, { mat: 'concrete', tint: '#8b877e' }, true); sweep(m, foot, [[0, 0], [.17, .03], [.17, .12]], 2.13, { mat: 'paint', tint: '#e9e6da' }, true)
    const eave = ring(3.14); for (let i = 0; i < N; i++) { const a = eave[i], b = eave[(i + 1) % N]; m.face([[a[0], a[1], 2.24], [b[0], b[1], 2.24], [0, 0, 3.86]], ROOF); if (fine) tube(m, [[a[0], a[1], 2.25], [0, 0, 3.87]] as V3[], .028, 5, RIB) }
    lathe(m, [0, 0, 3.72], [[.3, 0], [.3, .14], [.12, .26], [0, .28]], fine ? 12 : 6, RIB); prism(out.hit, foot, 0, 3); return out
  },
})
