// The paper side of the game: minimap in the corner, full map on M, both drawn from the same sheets.
import type { World } from './world.ts'
type Label = { t: string; e: number; n: number; a?: number; k: number; kind?: string }
export type Mark = { e: number; n: number; t: string }
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!
const STAGE: Record<string, string> = { finished: 'Finished', draft: 'Being built', raw: 'Still open: grown from survey data only' }

export class Atlas {
  sheets = new Map<string, HTMLImageElement>()
  streets: Label[] = []
  places: Label[] = []
  mark: Mark | null = null
  open = false
  private world: World
  private mini = $<HTMLCanvasElement>('#mini canvas')
  private big = $<HTMLCanvasElement>('#atlas canvas')
  private cx = 0
  private cy = 0
  private s = 1.6
  private picked: Mark | null = null
  me = { e: 0, n: 0, yaw: 0, car: false }
  onTravel: (m: Mark) => void = () => {}
  onClose: () => void = () => {}
  constructor(world: World) {
    this.world = world
  }
  async load(dir: string) {
    const l = await fetch(`${dir}/map/labels.json`).then(r => r.json())
    this.streets = l.streets
    this.places = l.places
    for (const t of this.world.index.tiles) {
      const i = new Image()
      i.onload = () => {
        if (this.open) this.draw()
      }
      i.src = `${dir}/map/${t}.webp`
      this.sheets.set(t, i)
    }
    this.wire()
  }
  /** Paints the sheets so that map point (e, n) lands on the origin, `s` pixels per metre. */
  private paint(g: CanvasRenderingContext2D, e: number, n: number, s: number, r: number) {
    g.imageSmoothingQuality = 'high'
    for (const [t, i] of this.sheets) {
      if (!i.complete || !i.naturalWidth) continue
      const [te, tn] = t.split('_').map(v => +v * 1000),
        x = (te - e) * s,
        y = -(tn + 1000 - n) * s
      if (x > r || y > r || x + 1000 * s < -r || y + 1000 * s < -r) continue
      g.drawImage(i, x, y, 1000 * s + 0.6, 1000 * s + 0.6)
    }
  }
  private arrow(g: CanvasRenderingContext2D, r: number) {
    g.beginPath()
    g.moveTo(0, -r * 1.25)
    g.lineTo(r * 0.85, r)
    g.lineTo(0, r * 0.5)
    g.lineTo(-r * 0.85, r)
    g.closePath()
    g.fillStyle = '#1a6d9c'
    g.strokeStyle = '#fff'
    g.lineWidth = r * 0.34
    g.lineJoin = 'round'
    g.stroke()
    g.fill()
  }
  private flag(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
    g.beginPath()
    g.arc(x, y - r * 2, r, Math.PI * 0.82, Math.PI * 2.18)
    g.lineTo(x, y)
    g.closePath()
    g.fillStyle = '#9c3f2b'
    g.strokeStyle = '#fff'
    g.lineWidth = r * 0.3
    g.stroke()
    g.fill()
    g.beginPath()
    g.arc(x, y - r * 2, r * 0.36, 0, 7)
    g.fillStyle = '#fff'
    g.fill()
  }
  /** Heading-up minimap. */
  drawMini(speed: number) {
    const c = this.mini,
      g = c.getContext('2d')!,
      W = c.width,
      H = c.height,
      s = 1.55 / (1 + Math.min(1.1, Math.max(0, speed - 5) / 22)),
      { e, n, yaw } = this.me,
      turn = yaw - Math.PI // yaw 0 looks south
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillStyle = '#e9ecdf'
    g.fillRect(0, 0, W, H)
    g.translate(W / 2, H * 0.62)
    g.rotate(turn)
    this.paint(g, e, n, s, W)
    if (this.mark) {
      const dx = (this.mark.e - e) * s,
        dy = -(this.mark.n - n) * s,
        a = Math.atan2(dy, dx) + turn
      let X = Math.cos(a) * Math.hypot(dx, dy),
        Y = Math.sin(a) * Math.hypot(dx, dy)
      const hx = W / 2 - 18,
        k = Math.min(1, hx / Math.abs(X || 1), (Y > 0 ? H * 0.38 - 8 : H * 0.62 - 44) / Math.abs(Y || 1))
      X *= k
      Y *= k
      g.setTransform(1, 0, 0, 1, W / 2, H * 0.62)
      this.flag(g, X, Y, 11)
    }
    g.setTransform(1, 0, 0, 1, W / 2, H * 0.62)
    this.arrow(g, 13)
    const el = $('#north'),
      a = turn - Math.PI / 2,
      hx = W / 4,
      cy = H * 0.31,
      x = Math.cos(a),
      y = Math.sin(a),
      k = Math.min(hx / Math.abs(x || 1e-6), (y < 0 ? cy : H / 2 - cy) / Math.abs(y || 1e-6)),
      z = this.mini.clientWidth / (W / 2)
    el.style.transform = `translate(${6 + (hx + x * k) * z}px,${6 + (cy + y * k) * z}px)`
  }
  show(on: boolean) {
    this.open = on
    $('#atlas').hidden = !on
    if (on) {
      this.cx = this.me.e
      this.cy = this.me.n
      this.s = Math.max(1.1, innerWidth / 1100)
      this.pick(null)
      this.draw()
    }
  }
  draw() {
    const c = this.big,
      d = Math.min(2, devicePixelRatio),
      W = innerWidth,
      H = innerHeight
    if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) {
      c.width = Math.round(W * d)
      c.height = Math.round(H * d)
    }
    const g = c.getContext('2d')!,
      s = this.s,
      X = (e: number) => W / 2 + (e - this.cx) * s,
      Y = (n: number) => H / 2 - (n - this.cy) * s
    g.setTransform(d, 0, 0, d, 0, 0)
    g.fillStyle = '#e9ecdf'
    g.fillRect(0, 0, W, H)
    g.save()
    g.translate(W / 2, H / 2)
    this.paint(g, this.cx, this.cy, s, Math.max(W, H))
    g.restore()
    if ($<HTMLInputElement>('#grid').checked)
      for (const b of this.world.blocks.values()) {
        const x = X(b.e),
          y = Y(b.n + 250),
          w = 250 * s,
          st = b.meta.stage
        if (st !== 'raw') {
          g.fillStyle = st === 'finished' ? 'rgb(26 109 156 / .16)' : 'rgb(196 96 74 / .2)'
          g.fillRect(x, y, w, w)
        }
        g.strokeStyle = 'rgb(29 31 32 / .42)'
        g.lineWidth = 1
        g.strokeRect(x, y, w, w)
        if (w > 150) {
          g.font = '600 11px Archivo, sans-serif'
          g.fillStyle = 'rgb(29 31 32 / .72)'
          g.textAlign = 'left'
          g.fillText(b.id, x + 6, y + 15)
        }
      }
    const boxes: number[][] = [],
      free = (x: number, y: number, w: number, h: number) => {
        if (x + w < 0 || y + h < 0 || x > W || y > H) return false
        for (const q of boxes) if (x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + h > q[1]) return false
        boxes.push([x, y, w, h])
        return true
      }
    g.textAlign = 'center'
    g.lineJoin = 'round'
    g.strokeStyle = 'rgb(255 255 255 / .9)'
    for (const l of this.streets) {
      const size = Math.max(10.5, Math.min(15, 8 + s * 2))
      g.font = `600 ${size}px Archivo, sans-serif`
      const w = g.measureText(l.t).width
      if (w > l.k * s * 1.12) continue
      const x = X(l.e),
        y = Y(l.n),
        a = ((l.a ?? 0) * Math.PI) / 180,
        bw = Math.abs(Math.cos(a)) * w + size,
        bh = Math.abs(Math.sin(a)) * w + size
      if (!free(x - bw / 2, y - bh / 2, bw, bh)) continue
      g.save()
      g.translate(x, y)
      g.rotate(a)
      g.lineWidth = 3.4
      g.strokeText(l.t, 0, size * 0.34)
      g.fillStyle = '#33383a'
      g.fillText(l.t, 0, size * 0.34)
      g.restore()
    }
    if (s > 1.9)
      for (const l of this.places) {
        g.font = '400 12px Archivo, sans-serif'
        const w = g.measureText(l.t).width,
          x = X(l.e),
          y = Y(l.n)
        if (!free(x - w / 2, y - 16, w, 22)) continue
        g.fillStyle = '#9c3f2b'
        g.beginPath()
        g.arc(x, y + 3, 2.4, 0, 7)
        g.fill()
        g.lineWidth = 3
        g.strokeText(l.t, x, y - 4)
        g.fillText(l.t, x, y - 4)
      }
    for (const m of [this.mark, this.picked]) if (m) this.flag(g, X(m.e), Y(m.n), 11)
    g.save()
    g.translate(X(this.me.e), Y(this.me.n))
    g.rotate(Math.PI - this.me.yaw)
    this.arrow(g, 11)
    g.restore()
    const L = [50, 100, 200, 500].find(v => v * s > 70) ?? 500
    g.fillStyle = '#1d1f20'
    g.fillRect(W - 30 - L * s, H - 26, L * s, 3)
    g.font = '600 12px Archivo, sans-serif'
    g.textAlign = 'right'
    g.lineWidth = 3
    g.strokeText(`${L} m`, W - 30, H - 32)
    g.fillText(`${L} m`, W - 30, H - 32)
  }
  private pick(m: Mark | null) {
    this.picked = m
    const el = $('#pick')
    el.hidden = !m
    if (!m) return
    const b = this.world.blockAt(m.e, m.n),
      h = document.createElement('h2'),
      p = document.createElement('p'),
      d = document.createElement('div')
    h.textContent = m.t || b?.meta.title || 'This spot'
    const km = Math.hypot(m.e - this.me.e, m.n - this.me.n)
    p.textContent = `${km < 950 ? `${Math.round(km / 10) * 10} m` : `${(km / 1000).toFixed(1)} km`} from you${b ? `. Block ${b.id}: ${STAGE[b.meta.stage] ?? b.meta.stage}${b.meta.by?.length ? `, by ${b.meta.by.join(', ')}` : ''}.` : '. Outside the surveyed area.'}`
    const mk = (t: string, f: () => void) => {
      const q = document.createElement('button')
      q.textContent = t
      q.onclick = f
      d.append(q)
    }
    if (b) {
      mk('Set destination', () => {
        this.mark = m
        this.show(false)
        this.onClose()
      })
      mk('Go there now', () => {
        this.show(false)
        this.onTravel(m)
      })
    }
    el.replaceChildren(h, p, d)
  }
  private wire() {
    const c = this.big,
      at = (x: number, y: number): [number, number] => [this.cx + (x - innerWidth / 2) / this.s, this.cy - (y - innerHeight / 2) / this.s],
      zoom = (k: number, x = innerWidth / 2, y = innerHeight / 2) => {
        const [e, n] = at(x, y)
        this.s = Math.max(0.35, Math.min(9, this.s * k))
        this.cx = e - (x - innerWidth / 2) / this.s
        this.cy = n + (y - innerHeight / 2) / this.s
        this.draw()
      }
    const ptr = new Map<number, [number, number]>()
    let moved = 0
    c.addEventListener('pointerdown', e => {
      ptr.set(e.pointerId, [e.clientX, e.clientY])
      moved = 0
      c.setPointerCapture(e.pointerId)
    })
    c.addEventListener('pointermove', e => {
      const p = ptr.get(e.pointerId)
      if (!p) return
      const o = [...ptr.values()].find(q => q !== p)
      if (o) {
        const a = Math.hypot(p[0] - o[0], p[1] - o[1]),
          b = Math.hypot(e.clientX - o[0], e.clientY - o[1])
        ptr.set(e.pointerId, [e.clientX, e.clientY])
        if (a > 5) zoom(b / a, (e.clientX + o[0]) / 2, (e.clientY + o[1]) / 2)
        moved = 99
        return
      }
      this.cx -= (e.clientX - p[0]) / this.s
      this.cy += (e.clientY - p[1]) / this.s
      moved += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1])
      ptr.set(e.pointerId, [e.clientX, e.clientY])
      this.draw()
    })
    c.addEventListener('pointerup', e => {
      ptr.delete(e.pointerId)
      if (moved < 6) {
        const [E, N] = at(e.clientX, e.clientY),
          near = this.places.map(l => ({ l, d: Math.hypot(l.e - E, l.n - N) * this.s })).sort((a, b) => a.d - b.d)[0]
        this.pick(near && near.d < 16 && this.s > 1.9 ? { e: near.l.e, n: near.l.n, t: near.l.t } : { e: E, n: N, t: '' })
        this.draw()
      }
    })
    c.addEventListener('pointercancel', e => ptr.delete(e.pointerId))
    c.addEventListener(
      'wheel',
      e => {
        e.preventDefault()
        zoom(Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY)
      },
      { passive: false },
    )
    addEventListener('resize', () => this.open && this.draw())
    $('#grid').addEventListener('change', () => this.draw())
    $('#atlas .tools').addEventListener('click', e => {
      const d = (e.target as HTMLElement).dataset?.do
      if (d === 'in') zoom(1.5)
      if (d === 'out') zoom(1 / 1.5)
      if (d === 'me') {
        this.cx = this.me.e
        this.cy = this.me.n
        this.draw()
      }
      if (d === 'close') {
        this.show(false)
        this.onClose()
      }
    })
    const f = $<HTMLFormElement>('#atlas form'),
      q = f.querySelector('input')!,
      u = f.querySelector('ul')!,
      norm = (s: string) =>
        s
          .toLowerCase()
          .normalize('NFD')
          .replace(/\p{M}/gu, '')
          .replace(/ß/g, 'ss')
          .replace(/str\.?$/, 'strasse')
    const list = () => {
      const t = norm(q.value.trim())
      u.replaceChildren()
      if (t.length < 2) return
      const all = [...this.places, ...this.streets]
          .filter(l => norm(l.t).includes(t))
          .sort((a, b) => norm(a.t).indexOf(t) - norm(b.t).indexOf(t)),
        seen = new Set<string>()
      for (const l of all) {
        if (seen.has(l.t) || seen.size > 7) continue
        seen.add(l.t)
        const li = document.createElement('li'),
          b = document.createElement('button')
        b.type = 'button'
        b.textContent = l.t
        b.onclick = () => {
          u.replaceChildren()
          q.value = l.t
          this.cx = l.e
          this.cy = l.n
          this.s = Math.max(this.s, 2.4)
          this.pick({ e: l.e, n: l.n, t: l.t })
          this.draw()
        }
        li.append(b)
        u.append(li)
      }
      if (!seen.size) {
        const li = document.createElement('li')
        li.textContent = 'Nothing by that name in this part of the city'
        li.style.padding = '10px 14px'
        u.append(li)
      }
    }
    q.addEventListener('input', list)
    f.addEventListener('submit', e => {
      e.preventDefault()
      u.querySelector('button')?.click()
    })
  }
}
