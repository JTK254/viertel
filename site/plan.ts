// Draws the plan of a city: every 250 m block in the colour of its state, on the survey grid. Used by the start page and the map page.
import type { Board } from '../tools/board.ts'
import { BLOCK, blockOrigin } from '../pipeline/geo.ts'
import { ALL, LEVELS } from './levels.ts'

type Quality = (typeof LEVELS)[1]['key']

export const COLOUR = {
  none: '#e6e9dc',
  raw: '#f1ded4',
  draft: '#e2a48f',
  hd: '#c4604a',
  fullhd: '#9c3f2b',
  ultrahd: '#5a1f14',
  claimed: '#1a6d9c',
  survey: '#1a6d9c',
  ink: '#1d1f20',
  paper: '#ffffff',
}
/** The state of a square on the plan: a level, or "none" for ground that nobody has surveyed. */
export type State = Quality | 'none'
export const STATE: Record<State, string> = {
  none: 'Not surveyed yet',
  ...(Object.fromEntries(ALL.map(l => [LEVELS[l].key, LEVELS[l].name])) as Record<Quality, string>),
}
const RULER = 22

export class Plan {
  /** Centre in EPSG:25832 and pixels per metre. */ e = 0
  n = 0
  s = 0.03
  canvas: HTMLCanvasElement
  board: Board
  afterPaint?: () => void
  chosen: string | null = null
  over: string | null = null
  shown: Set<string> | null = null
  bounds: [number, number, number, number]
  private g: CanvasRenderingContext2D
  private pictures = new Map<string, HTMLImageElement>()
  private base: string | null
  private queued = false
  private names: { name: string; e: number; n: number; w: number }[]
  constructor(canvas: HTMLCanvasElement, board: Board, /** Where data/ lies; null leaves out the map pictures. */ base: string | null) {
    this.canvas = canvas
    this.g = canvas.getContext('2d')!
    this.board = board
    this.base = base
    const E: number[] = [],
      N: number[] = []
    for (const t in board.tiles) {
      const [e, n] = t.split('_').map(Number)
      E.push(e)
      N.push(n)
    }
    this.bounds = [Math.min(...E) * 1000, Math.min(...N) * 1000, Math.max(...E) * 1000 + 1000, Math.max(...N) * 1000 + 1000]
    this.names = board.districts.map(d => {
      const r = d.rings.reduce((a, b) => (b.length > a.length ? b : a)),
        x = r.map(p => p[0])
      let a = 0,
        cx = 0,
        cy = 0
      const [ox, oy] = r[0]
      for (let i = 0; i < r.length; i++) {
        const p = r[i],
          q = r[(i + 1) % r.length],
          k = (p[0] - ox) * (q[1] - oy) - (q[0] - ox) * (p[1] - oy)
        a += k
        cx += (p[0] + q[0] - 2 * ox) * k
        cy += (p[1] + q[1] - 2 * oy) * k
      }
      return { name: d.name, e: ox + cx / (3 * a), n: oy + cy / (3 * a), w: Math.max(...x) - Math.min(...x) }
    })
    new ResizeObserver(() => this.draw()).observe(canvas)
  }
  get w() {
    return this.canvas.clientWidth
  }
  get h() {
    return this.canvas.clientHeight
  }
  fit([a, b, c, d]: readonly number[] = this.bounds, pad = 14) {
    this.e = (a + c) / 2
    this.n = (b + d) / 2
    this.s = Math.max(0.004, Math.min((this.w - 2 * pad - RULER) / (c - a), (this.h - 2 * pad - RULER) / (d - b)))
    this.draw()
  }
  to(e: number, n: number): [number, number] {
    return [(this.w + RULER) / 2 + (e - this.e) * this.s, (this.h - RULER) / 2 - (n - this.n) * this.s]
  }
  from(x: number, y: number): [number, number] {
    return [this.e + (x - (this.w + RULER) / 2) / this.s, this.n - (y - (this.h - RULER) / 2) / this.s]
  }
  /** Block of the city under a point of the canvas. */
  at(x: number, y: number): string | null {
    const [e, n] = this.from(x, y),
      te = Math.floor(e / 1000),
      tn = Math.floor(n / 1000),
      c = Math.floor((e - te * 1000) / BLOCK),
      r = Math.floor((n - tn * 1000) / BLOCK),
      k = this.board.tiles[`${te}_${tn}`]?.[c * 4 + r]
    return k && k !== '.' ? `${te}_${tn}_${'abcd'[c]}${r + 1}` : null
  }
  state(id: string): State {
    const k = this.board.blocks[id]
    return k ? LEVELS[k.level].key : 'none'
  }
  draw() {
    if (this.queued) return
    this.queued = true
    requestAnimationFrame(() => {
      this.queued = false
      this.paint()
      this.afterPaint?.()
    })
  }
  private picture(t: string) {
    let i = this.pictures.get(t)
    if (!i) {
      i = new Image()
      i.onload = () => this.draw()
      i.src = `${this.base}data/${this.board.city}/map/${t}.webp`
      this.pictures.set(t, i)
    }
    return i.complete && i.naturalWidth ? i : null
  }
  private paint() {
    const { g, w, h, s, board } = this,
      k = Math.min(2, devicePixelRatio || 1)
    if (!w || !h) return
    if (this.canvas.width !== Math.round(w * k) || this.canvas.height !== Math.round(h * k)) {
      this.canvas.width = Math.round(w * k)
      this.canvas.height = Math.round(h * k)
    }
    g.setTransform(k, 0, 0, k, 0, 0)
    g.fillStyle = COLOUR.paper
    g.fillRect(0, 0, w, h)
    const B = BLOCK * s,
      close = B > 34,
      gap = B > 26 ? 1 : B > 5 ? 0.7 : 0.35,
      pictures = this.base !== null && B > 22
    if (pictures)
      for (const t of board.surveyed) {
        const [e, n] = t.split('_').map(Number),
          [x, y] = this.to(e * 1000, n * 1000 + 1000),
          S = 1000 * s
        if (x > w || y > h || x + S < 0 || y + S < 0) continue
        const i = this.picture(t)
        if (i) g.drawImage(i, x, y, S, S)
      }
    for (const t in board.tiles) {
      const [te, tn] = t.split('_').map(Number),
        [X, Y] = this.to(te * 1000, tn * 1000)
      if (X > w || Y < 0 || X + 1000 * s < 0 || Y - 1000 * s > h) continue
      const keys = board.tiles[t],
        real = pictures && board.surveyed.includes(t) && this.pictures.get(t)?.complete
      for (let i = 0; i < 16; i++) {
        if (keys[i] === '.') continue
        const id = `${t}_${'abcd'[i >> 2]}${(i & 3) + 1}`,
          x = X + (i >> 2) * B,
          y = Y - ((i & 3) + 1) * B,
          st = this.state(id)
        g.globalAlpha = this.shown && !this.shown.has(id) ? 0.28 : 1
        if (!real) {
          g.fillStyle = COLOUR[st]
          g.fillRect(x + gap / 2, y + gap / 2, B - gap, B - gap)
        } else {
          g.strokeStyle = 'rgb(29 31 32 / .3)'
          g.lineWidth = 1
          g.strokeRect(x, y, B, B)
          if (st !== 'raw') {
            g.fillStyle = COLOUR[st]
            g.globalAlpha *= 0.34
            g.fillRect(x, y, B, B)
          }
        }
      }
    }
    g.globalAlpha = 1
    g.lineJoin = 'round'
    g.strokeStyle = COLOUR.ink
    g.lineWidth = close ? 1.6 : 0.9
    g.beginPath()
    for (const d of board.districts)
      for (const r of d.rings)
        r.forEach((p, i) => {
          const [x, y] = this.to(p[0], p[1])
          if (i) g.lineTo(x, y)
          else g.moveTo(x, y)
        })
    g.stroke()
    // names of districts, where they fit; bigger ones first
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const used: number[][] = []
    for (const d of [...this.names].sort((a, b) => b.w - a.w)) {
      const size = Math.min(17, Math.max(11, d.w * s * 0.075))
      g.font = `600 ${size}px Archivo, sans-serif`
      const [x, y] = this.to(d.e, d.n),
        W = g.measureText(d.name).width
      if (
        W > d.w * s * 0.96 ||
        x < 0 ||
        y < 0 ||
        x > w ||
        y > h ||
        used.some(u => Math.abs(u[0] - x) < (u[2] + W) / 2 + 4 && Math.abs(u[1] - y) < size + 2)
      )
        continue
      used.push([x, y, W])
      g.lineWidth = 3.5
      g.strokeStyle = 'rgb(255 255 255 / .88)'
      g.strokeText(d.name, x, y)
      g.fillStyle = COLOUR.ink
      g.fillText(d.name, x, y)
    }
    if (B > 84) {
      g.font = '400 11px Archivo, sans-serif'
      g.textAlign = 'left'
      g.textBaseline = 'top'
      for (const id in board.blocks) {
        const [e, n] = blockOrigin(id),
          [x, y] = this.to(e, n + BLOCK)
        if (x > w || y > h || x + B < 0 || y + B < 0) continue
        const t = board.blocks[id].title ?? id.replaceAll('_', ' '),
          W = g.measureText(t).width
        if (W > B - 10) continue
        g.fillStyle = 'rgb(255 255 255 / .82)'
        g.fillRect(x + 2, y + 2, W + 8, 16)
        g.fillStyle = COLOUR.ink
        g.fillText(t, x + 6, y + 5)
      }
    }
    for (const [id, col, lw] of [
      [this.over, COLOUR.ink, 1.5],
      [this.chosen, COLOUR.ink, 3],
    ] as const)
      if (id) {
        const [e, n] = blockOrigin(id),
          [x, y] = this.to(e, n + BLOCK)
        g.strokeStyle = '#fff'
        g.lineWidth = lw + 2.5
        g.strokeRect(x, y, B, B)
        g.strokeStyle = col
        g.lineWidth = lw
        g.strokeRect(x, y, B, B)
      }
    this.ruler()
  }
  /** Kilometre numbers along the edge. They are the same numbers block names are made of. */
  private ruler() {
    const { g, w, h, s } = this,
      step = [1, 2, 5, 10].find(q => q * 1000 * s > 44) ?? 20
    g.fillStyle = COLOUR.paper
    g.fillRect(0, h - RULER, w, RULER)
    g.fillRect(0, 0, RULER, h)
    g.strokeStyle = COLOUR.ink
    g.lineWidth = 1.5
    g.strokeRect(RULER, 0.75, w - RULER - 0.75, h - RULER - 0.75)
    g.fillStyle = '#6d706f'
    g.font = '400 11px Archivo, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineWidth = 1
    g.beginPath()
    const [e0, n0] = this.from(RULER, h - RULER),
      [e1, n1] = this.from(w, 0)
    for (let e = Math.ceil(e0 / 1000 / step) * step; e * 1000 < e1; e += step) {
      const x = this.to(e * 1000, 0)[0]
      if (x < RULER + 16 || x > w - 14) continue
      g.moveTo(x, h - RULER)
      g.lineTo(x, h - RULER + 5)
      g.fillText(String(e), x, h - RULER / 2 + 3)
    }
    for (let n = Math.ceil(n0 / 1000 / step) * step; n * 1000 < n1; n += step) {
      const y = this.to(0, n * 1000)[1]
      if (y < 20 || y > h - RULER - 18) continue
      g.moveTo(RULER - 5, y)
      g.lineTo(RULER, y)
      g.save()
      g.translate(RULER / 2 - 2, y)
      g.rotate(-Math.PI / 2)
      g.fillText(String(n), 0, 0)
      g.restore()
    }
    g.stroke()
  }
}
