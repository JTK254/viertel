import { BLOCK, blockIdAt, blockOrigin } from '../pipeline/geo.ts'
import type { Point } from './route.ts'

/** Local metres, measured east and north from the block's south-west corner.
 * Keep a point just inside a boundary from rounding into the next block. */
export function locationOf({ e, n }: Point) {
  const block = blockIdAt(e, n)
  const [west, south] = blockOrigin(block)
  const x = Math.min(e - west, BLOCK - 0.01).toFixed(2)
  const y = Math.min(n - south, BLOCK - 0.01).toFixed(2)
  return { block, x, y, east: (west + Number(x)).toFixed(2), north: (south + Number(y)).toFixed(2) }
}

/** Plain text for an agent, plus a link that opens the same spot in Play. */
export function locationText(p: Point, city: string, play: string, bearing?: number) {
  const { block, x, y, east, north } = locationOf(p)
  const view = bearing === undefined ? '' : ', looking ' + bearing + '° from north'
  const link = new URL(play)
  link.search = link.hash = ''
  if (city !== 'nw/muenster') link.searchParams.set('city', city)
  const at = [east, north, bearing].filter(v => v !== undefined).join(',')
  return [
    `Viertel · ${city} · block ${block} · ${bearing === undefined ? 'map pin' : 'player'}${view}`,
    `x=${x} m east, y=${y} m north of the block’s southwest corner (EPSG:25832 E ${east}, N ${north}).`,
    link.href + (link.search ? '&' : '?') + 'at=' + at,
  ].join('\n')
}
