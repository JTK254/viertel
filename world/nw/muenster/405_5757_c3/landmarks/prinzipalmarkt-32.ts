// Prinzipalmarkt 32: warm sandstone, three axes, a straight gable under a block with a wide cornice.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { shop } from './markt-laden.ts'
import {
  archStones,
  back,
  type Arch,
  COURSE,
  coping,
  course,
  edges,
  eyeOf,
  F,
  front,
  frontRing,
  hangBoard,
  houseNo,
  lampOf,
  name,
  passage,
  pier,
  pipe,
  roof,
  row,
  site,
  solid,
  spotOf,
  valley,
  windowOf,
} from './markt-parts.ts'

const L = 6.99,
  M = 3.5, // the axis of the gable
  T = 0.45,
  WALL: Paint = { mat: 'dressed', tint: '#b09e7c' },
  COPPER: Paint = { mat: 'copper', tint: '#74ab9f' },
  BLOCK: Paint = { mat: 'plaster', tint: '#ada088' },
  LID: Paint = { mat: 'plain', tint: '#55524c' },
  TILE: Paint = { mat: 'roof-tile', tint: '#a0543e' }, // young tiles, the brightest of the row
  STONE: Paint = { mat: 'stone', tint: '#ac9a78' }

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    arches: Arch[] = [-1, 0, 1].map(i => ({ u0: M + 0.09 + i * 2.35 - 0.87, u1: M + 0.09 + i * 2.35 + 0.87, spring: 2.13 }))
  // ---- ground floor
  passage(out, { L, arches, t: 0.6, D: 3.42, top: 3.6 }, fine)
  shop(
    out,
    {
      L,
      D: 3.42,
      top: 3.6,
      wall: { mat: 'stone', tint: '#8f8a80' },
      goods: 'herren',
      seed: 32,
      bays: [
        { u0: 0.35, u1: 2.5, kind: 'glass', v0: 0.3 },
        { u0: 2.75, u1: 4.4, kind: 'door' },
        { u0: 4.65, u1: 6.65, kind: 'glass', v0: 0.3 },
      ],
    },
    fine,
  )
  const pin = { spring: 2.13, round: true, t: 0.6, p: STONE, head: 0.17 }
  pier(out, { ...pin, u: 0, r: 0.36, side: -1 }, fine)
  pier(out, { ...pin, u: 2.415, r: 0.38 }, fine)
  pier(out, { ...pin, u: 4.765, r: 0.38 }, fine)
  pier(out, { ...pin, u: L, r: 0.24, side: 1 }, fine)

  // ---- the front with its gable
  const foot = 12.5,
    e = 0.1, // the gap to the neighbours' gables
    gable: V2[] = [
      [L, 11],
      [L - e, 11],
      [L - e, foot],
      [M + 2.94, foot],
      [M + 0.87, 17.2],
      [M - 0.87, 17.2],
      [M - 2.94, foot],
      [e, foot],
      [e, 11],
      [0, 11],
    ],
    frame = { p: STONE, frameW: 0.2, frameD: 0.022, rim: [0.05, 0.06] as [number, number], fw: 0.075 },
    big = windowOf({ ...frame, w: 1.17, h: 2.26, bars: [2, 7], rail: 0.42, seed: 1 }, fine),
    mid = windowOf({ ...frame, w: 1.17, h: 1.99, bars: [2, 6], seed: 2 }, fine),
    top = windowOf({ ...frame, w: 0.98, h: 1.44, bars: [2, 5], seed: 3 }, fine),
    eye = eyeOf({ r: 0.27, ring: 0.12, p: STONE, seed: 4 }, fine),
    axes = [M - 1.97, M, M + 1.97]
  front(
    out,
    frontRing(L, arches, gable, fine),
    WALL,
    [...row(big, 4.4, axes), ...row(mid, 8.1, axes), ...row(top, 11.66, [M - 0.9, M + 0.9]), { u: M, v: 15.42, win: eye }],
    fine,
  )
  if (fine) arches.forEach((a, i) => archStones(m, a, { w: 0.28, t: 0.6, p: STONE, n: 8, seed: 32 + i }))
  back(m, gable.slice(1, -1), T, WALL)
  edges(m, gable, T, WALL)
  for (const u of [0, L - e]) valley(m, u, u + e, 10.9, 11.9)

  // ---- cornices and copings
  course(out, 0, L, 4.19, COURSE, STONE, fine)
  course(out, 0, L, 11.14, COURSE, STONE, fine, 0.6)
  coping(
    out,
    [
      [e, foot + 0.05],
      [M - 2.6, foot + 0.05],
    ],
    { T, p: STONE, over: 0.1, h: 0.16, up: 0.05 },
    fine,
  )
  coping(
    out,
    [
      [M + 2.6, foot + 0.05],
      [L - e, foot + 0.05],
    ],
    { T, p: STONE, over: 0.1, h: 0.16, up: 0.05 },
    fine,
  )
  coping(
    out,
    [
      [M - 2.94, foot + 0.1],
      [M - 0.87, 17.2],
    ],
    { T, p: COPPER, over: 0.05, h: 0.09 },
    fine,
  )
  coping(
    out,
    [
      [M + 0.87, 17.2],
      [M + 2.94, foot + 0.1],
    ],
    { T, p: COPPER, over: 0.05, h: 0.09 },
    fine,
  )
  // the block on top is deeper than the wall
  const D = 0.55
  solid(m, M - 0.86, 17.2, M + 0.86, 17.36, -D - 0.06, 0.09, STONE)
  solid(m, M - 0.93, 17.36, M + 0.93, 17.46, -D - 0.1, 0.15, STONE)
  solid(m, M - 0.7, 17.46, M + 0.7, 18.7, -D, 0, BLOCK)
  solid(m, M - 0.75, 18.7, M + 0.75, 18.78, -D - 0.05, 0.05, BLOCK)
  solid(m, M - 0.83, 18.78, M + 0.83, 18.92, -D - 0.11, 0.13, STONE)
  solid(m, M - 0.86, 18.92, M + 0.86, 18.96, -D - 0.13, 0.16, LID)
  if (fine) {
    // sunk panel and fluted strips on the block; the carving in the panel is left out, its maker is not known
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        F.block(m, M + s * 0.52 - 0.095 + i * 0.055, 17.6, M + s * 0.52 - 0.065 + i * 0.055, 18.6, 0, 0.025, STONE)
    F.block(m, M - 0.32, 17.68, M + 0.32, 18.52, 0, 0.03, STONE)
  }

  // ---- roof, pipes, lamps
  roof(
    out,
    {
      left: [
        [0, 0.1, 10.73],
        [0.6, 3.42, 11.9],
      ],
      ridge: [
        [3.6, 0.1, 18.3],
        [3.6, 3.47, 18.3],
      ],
      right: [
        [L, 0.1, 11.39],
        [7.19, 3.54, 10.95],
      ],
      tile: TILE,
    },
    fine,
  )
  pipe(out, L - 0.02, 0.1, 10.45, {}, fine)
  out.on(F, lampOf(fine), 0.02, 3.35)
  const spot = spotOf(fine)
  for (const u of [2.415, 4.765]) out.on(F, spot, u, 2.72)
  name(out, 'Knopf & Kragen', M + 0.05, 3.66, 2.9, 0.36)
  houseNo(out, '32', 2.415, 2.55, 0.035)
  hangBoard(out, 'Knopf & Kragen', 3.6, 2.05, 3.6, { w: 1.25, h: 0.3 }, fine)
  return out
}
export default landmark({
  title: 'Prinzipalmarkt 32',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_6882-9999.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_6859.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([228.89, 205.54], [231.09, 212.17], 60.72),
  build: ({ fine }) => build(fine),
})
