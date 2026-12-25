// Bake just the ground needed for directions. A route may cross blocks that the
// 3D engine has never streamed. Survey coordinates are centimetres from the SW corner.
import { gzipSync } from 'node:zlib'
import { CELL, Ground } from '../engine/route.ts'
import { blockOrigin } from '../pipeline/geo.ts'
import { blockDirs, recipeOf, surveyOf } from './world.ts'
import type { Role, Survey } from '../kit/types.ts'

const surface: Record<Role, number> = {
  road: Ground.road,
  lane: Ground.road,
  walk: Ground.path,
  path: Ground.path,
  green: Ground.grass,
  yard: Ground.open,
  water: Ground.blocked,
}

export function navigationData(city: string) {
  const blocks = blockDirs(city).map(id => ({ id, xy: blockOrigin(id) }))
  const bounds = (axis: number) => {
    const values = blocks.map(b => b.xy[axis])
    return [Math.min(...values), Math.max(...values) + 250]
  }
  const [west, east] = bounds(0),
    [south, north] = bounds(1)
  // One impassable cell around the whole grid keeps neighbour lookups in bounds.
  const width = (east - west) / CELL + 2,
    height = (north - south) / CELL + 2
  const grid = new Uint8Array(width * height)
  const scale = 100 * CELL
  const index = (x: number, y: number) => (1 + (y - south) / CELL) * width + 1 + (x - west) / CELL
  // Even-odd scan conversion at cell centres, including courtyards and islands.
  function fill(origin: number, rings: number[][], value: number) {
    const cuts = new Map<number, number[]>()
    for (const p of rings) {
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const a = p[i + 1] / scale,
          b = p[j + 1] / scale
        for (let y = Math.ceil(Math.min(a, b) - 0.5); y < Math.max(a, b) - 0.5; y++) {
          const x = (p[i] + ((p[j] - p[i]) * (y + 0.5 - a)) / (b - a)) / scale
          let row = cuts.get(y)
          if (!row) cuts.set(y, (row = []))
          row.push(Math.ceil(x - 0.5))
        }
      }
    }
    for (const [y, row] of cuts) {
      row.sort((a, b) => a - b)
      const base = origin % width,
        off = origin - base + y * width
      if (off < width || off >= grid.length - width) continue
      for (let i = 1; i < row.length; i += 2) {
        const start = off + Math.max(1, base + row[i - 1]),
          end = off + Math.min(width - 1, base + row[i])
        if (start < end) grid.fill(value, start, end)
      }
    }
  }
  const bridges: { at: number; deck: Survey['bridges'][number] }[] = []
  const solids: { at: number; foot: number[][] }[] = []
  function ribbon(at: number, p: number[], stride: number, radius: number, kind: number) {
    for (let i = stride; i < p.length; i += stride) {
      const x = p[i - stride],
        y = p[i - stride + 1],
        dx = p[i] - x,
        dy = p[i + 1] - y,
        d = Math.hypot(dx, dy)
      if (!d) continue
      const u = (dx / d) * radius,
        v = (dy / d) * radius
      fill(at, [[x - v - u, y + u - v, x + v - u, y - u - v, p[i] + v + u, p[i + 1] - u + v, p[i] - v + u, p[i + 1] + u + v]], kind)
    }
  }
  for (const {
    id,
    xy: [e, n],
  } of blocks) {
    const s = surveyOf(city, id),
      recipe = recipeOf(city, id),
      at = index(e, n)
    for (let i = 0; i < 250 / CELL; i++) grid.fill(Ground.open, at + i * width, at + i * width + 250 / CELL)
    const paint = (under: boolean) => {
      for (const a of recipe?.paint ?? [])
        if (!!a.under === under)
          fill(
            at,
            [a.p, ...(a.holes ?? [])].map(r => r.flat().map(x => x * 100)),
            surface[a.r],
          )
    }
    paint(true)
    for (const a of s.paint) fill(at, a.p, surface[a.r])
    paint(false)
    // Thin fences can fall entirely between two cells. Give them one cell of clearance.
    for (const l of s.lines) {
      const removed = recipe?.lineEdits?.some(
        edit =>
          edit.h === 0 &&
          (!edit.k || edit.k === l.k) &&
          l.p.some((x, i) => i % 2 === 0 && Math.hypot(x / 100 - edit.at[0], l.p[i + 1] / 100 - edit.at[1]) < edit.r),
      )
      if (!removed && l.h > 50) ribbon(at, l.p, 2, Math.max(scale, l.w) / 2, Ground.blocked)
    }
    for (const l of recipe?.lines ?? [])
      if (l.h > 0.5 && l.k !== 'reeds' && l.k !== 'lilies')
        ribbon(
          at,
          l.p.flat().map(x => x * 100),
          2,
          Math.max(scale, (l.w ?? 0) * 100) / 2,
          Ground.blocked,
        )
    for (const b of s.buildings) if (!recipe?.hide?.includes(b.id) && b.cls !== 51009) solids.push({ at, foot: b.foot })
    // Also those that a recipe takes away (removeBridges): as a rule a landmark or the ground carries the way there instead,
    // and nothing else here knows of it.
    for (const deck of s.bridges) bridges.push({ at, deck })
  }
  // Decks and footprints can extend beyond the block that owns them.
  for (const { at, deck } of bridges) {
    const kind = ['footway', 'path', 'pedestrian', 'cycleway', 'steps', 'track'].includes(deck.k) ? Ground.path : Ground.road
    ribbon(at, deck.p, 3, deck.w / 2, kind)
  }
  for (const { at, foot } of solids) fill(at, foot, Ground.blocked)
  const header = new Int32Array([west, south, width])
  return gzipSync(Buffer.concat([new Uint8Array(header.buffer), grid]))
}
