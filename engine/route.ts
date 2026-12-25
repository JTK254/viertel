// North is up in survey coordinates. The grid has 160 cells per 250 m block.
export const CELL = 250 / 160
export const Ground = { blocked: 0, road: 1, path: 2, open: 3, grass: 4 } as const
export type Point = { e: number; n: number }
export type Directions = { points: Point[]; metres: number }
export type RequestRoute = { id: number; url: string; from: Point; to: Point; car: boolean }
export type RouteResult = { id: number; route: Directions | null; unavailable?: boolean }
export const distance = (a: Point, b: Point) => Math.hypot(a.e - b.e, a.n - b.n)

type Entry = { cell: number; score: number }
class Queue {
  entries: Entry[] = []
  push(entry: Entry) {
    const a = this.entries
    let i = a.length
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (a[parent].score <= entry.score) break
      a[i] = a[parent]
      i = parent
    }
    a[i] = entry
  }
  pop() {
    const a = this.entries,
      first = a[0],
      last = a.pop()!
    if (a.length) {
      let i = 0
      while (i * 2 + 1 < a.length) {
        let child = i * 2 + 1
        if (child + 1 < a.length && a[child + 1].score < a[child].score) child++
        if (a[child].score >= last.score) break
        a[i] = a[child]
        i = child
      }
      a[i] = last
    }
    return first.cell
  }
}

// A* on the surveyed surfaces. Travel costs are per metre. Allow short approaches
// across open ground, but prefer streets when driving and paths when walking.
export class Router {
  private west: number
  private south: number
  private width: number
  private ground: Uint8Array
  private cost: Int32Array
  private back: Uint8Array
  constructor(data: ArrayBuffer) {
    const [west, south, width] = new Int32Array(data, 0, 3)
    this.west = west
    this.south = south
    this.width = width
    this.ground = new Uint8Array(data, 12)
    if (!width || this.ground.length % width) throw new Error('Invalid navigation grid')
    this.cost = new Int32Array(this.ground.length)
    this.back = new Uint8Array(this.ground.length)
  }
  // A pin can be inside a building. Stop at an accessible point on its perimeter.
  private nearest(p: Point) {
    const x = Math.floor((p.e - this.west) / CELL) + 1,
      y = Math.floor((p.n - this.south) / CELL) + 1
    const w = this.width,
      h = this.ground.length / w
    let best = -1,
      d = Infinity
    for (let r = 0; r <= 60 / CELL && r * r <= d; r++) {
      for (let j = Math.max(1, y - r); j <= Math.min(h - 2, y + r); j++)
        for (let i = Math.max(1, x - r); i <= Math.min(w - 2, x + r); i++) {
          if (Math.abs(i - x) !== r && Math.abs(j - y) !== r) continue
          const at = j * w + i,
            q = (i - x) ** 2 + (j - y) ** 2
          if (q < d && this.ground[at]) {
            best = at
            d = q
          }
        }
    }
    return best
  }
  route(from: Point, to: Point, car: boolean): Directions | null {
    const start = this.nearest(from),
      end = this.nearest(to)
    if (start < 0 || end < 0) return null
    const w = this.width,
      land = this.ground,
      cost = this.cost,
      back = this.back,
      x = end % w,
      y = Math.floor(end / w),
      moves = [1, -1, w, -w, w + 1, w - 1, 1 - w, -1 - w],
      prices = car ? [0, 10, 75, 90, 160] : [0, 11, 10, 28, 55],
      queue = new Queue()
    cost.fill(0x7fffffff)
    cost[start] = 0
    queue.push({ cell: start, score: 0 })
    while (queue.entries.length) {
      const i = queue.pop()
      if (cost[i] === -1) continue
      if (i === end) {
        const points: Point[] = []
        let p = end,
          metres = 0
        for (;;) {
          const q = { e: this.west + ((p % w) - 0.5) * CELL, n: this.south + (Math.floor(p / w) - 0.5) * CELL }
          if (points.length) metres += distance(q, points[points.length - 1])
          points.push(q)
          if (p === start) break
          p -= moves[back[p]]
        }
        return { points: points.reverse(), metres }
      }
      const g = cost[i]
      cost[i] = -1
      for (let k = 0; k < moves.length; k++) {
        const j = i + moves[k]
        if (!land[j] || cost[j] === -1) continue
        if (k >= 4 && (!land[i + moves[k % 2]] || !land[i + (k < 6 ? w : -w)])) continue
        const next = g + (k < 4 ? 10 : 14) * (prices[land[i]] + prices[land[j]])
        if (next >= cost[j]) continue
        cost[j] = next
        back[j] = k
        const dx = Math.abs((j % w) - x),
          dy = Math.abs(Math.floor(j / w) - y)
        queue.push({ cell: j, score: next + 200 * Math.max(dx, dy) + 80 * Math.min(dx, dy) })
      }
    }
    return null
  }
}
