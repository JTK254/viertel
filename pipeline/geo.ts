// Coordinates. The whole project lives on the official German survey grid:
// ETRS89 / UTM zone 32N (EPSG:25832), metres. A block is a 250 m quarter-kilometre
// cell of a 1 km tile, named after the same numbers the survey office uses:
//   404_5757_c4  →  tile E 404 km / N 5757 km, column c (500–750 m), row 4 (750–1000 m)
export const BLOCK = 250

export function utm32(lat: number, lon: number): [number, number] {
  const a = 6378137,
    f = 1 / 298.257222101,
    k0 = 0.9996,
    r = Math.PI / 180
  const e2 = f * (2 - f),
    ep2 = e2 / (1 - e2),
    p = lat * r,
    l = lon * r
  const N = a / Math.sqrt(1 - e2 * Math.sin(p) ** 2),
    T = Math.tan(p) ** 2,
    C = ep2 * Math.cos(p) ** 2
  const A = (l - 9 * r) * Math.cos(p)
  const M =
    a *
    ((1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256) * p -
      ((3 * e2) / 8 + (3 * e2 ** 2) / 32 + (45 * e2 ** 3) / 1024) * Math.sin(2 * p) +
      ((15 * e2 ** 2) / 256 + (45 * e2 ** 3) / 1024) * Math.sin(4 * p) -
      ((35 * e2 ** 3) / 3072) * Math.sin(6 * p))
  return [
    k0 * N * (A + ((1 - T + C) * A ** 3) / 6 + ((5 - 18 * T + T * T + 72 * C - 58 * ep2) * A ** 5) / 120) + 500000,
    k0 *
      (M +
        N *
          Math.tan(p) *
          ((A * A) / 2 + ((5 - T + 9 * C + 4 * C * C) * A ** 4) / 24 + ((61 - 58 * T + T * T + 600 * C - 330 * ep2) * A ** 6) / 720)),
  ]
}

export function blockIdAt(e: number, n: number): string {
  const te = Math.floor(e / 1000),
    tn = Math.floor(n / 1000)
  return `${te}_${tn}_${'abcd'[Math.floor((e - te * 1000) / BLOCK)]}${Math.floor((n - tn * 1000) / BLOCK) + 1}`
}
export function blockOrigin(id: string): [number, number] {
  const m = /^(\d+)_(\d+)_([a-d])([1-4])$/.exec(id)
  if (!m) throw new Error(`"${id}" is not a block id (expected e.g. 404_5757_c4)`)
  return [+m[1] * 1000 + 'abcd'.indexOf(m[3]) * BLOCK, +m[2] * 1000 + (+m[4] - 1) * BLOCK]
}
export const tileOf = (id: string) => id.split('_').slice(0, 2).join('_')
export function blocksOfTile(tile: string): string[] {
  return [...'abcd'].flatMap(c => [1, 2, 3, 4].map(r => `${tile}_${c}${r}`))
}
