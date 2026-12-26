// The paper side of the game: minimap in the corner, full map on M, both drawn from the same sheets.
import { blockIdAt, tileOf } from '../pipeline/geo.ts'
import { blockLabels, gridLabel } from '../site/grid.ts'
import { modelLabel } from '../site/attribution.ts'
import { ALL, COLOUR, LEVELS, levelName, type Level } from '../site/levels.ts'
import { distance, type Directions, type Point, type RequestRoute, type RouteResult } from './route.ts'
import { locationOf, locationText } from './location.ts'
import type { World } from './world.ts'
type Label = { t: string; e: number; n: number; a?: number; k: number; kind?: string }
export type Mark = { e: number; n: number; t: string }
type Plan = { pin: Mark; id: number; car: boolean; from: Point; route?: Directions | null; progress: number }
const format = (m: number) => (m < 995 ? Math.round(m) + ' m' : (m / 1000).toFixed(1) + ' km')
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!
const landmarkName = (l: Label) => (l.t === 'Fürstbischöfliches Schloss' ? 'Schloss' : l.t)
const shade = (level: Level) => COLOUR[LEVELS[level].key]
function detailLabel(level: Level) {
  const label = document.createElement('span')
  label.className = 'detail-level'
  label.style.setProperty('--shade', shade(level))
  label.style.setProperty('--level', String(level))
  label.textContent = levelName(level)
  return label
}

export class Atlas {
  sheets = new Map<string, HTMLImageElement>()
  streets: Label[] = []
  places: Label[] = []
  private landmarks: Label[] = []
  private visiblePlaces: { place: Label; x: number; y: number; half: number }[] = []
  private active: Plan | null = null
  private preview: Plan | null = null
  private router?: Worker
  private routeURL = ''
  private serial = 0
  get mark() {
    return this.active?.pin
  }
  private overview() {
    return Math.max(0.25, Math.min(innerWidth / 2000, innerHeight / 1160))
  }
  private get grid() {
    return $<HTMLInputElement>('#grid').checked
  }
  open = false
  private world: World
  private here = $('#here')
  private statusTimer = 0
  bearing = 0
  private mini = $<HTMLCanvasElement>('#mini canvas')
  private big = $<HTMLCanvasElement>('#atlas canvas')
  private cx = 0
  private cy = 0
  private s = 1
  private picked: Mark | null = null
  me = { e: 0, n: 0, yaw: 0, car: false, bike: false }
  onClose: () => void = () => {}
  constructor(world: World) {
    this.world = world
  }
  async load(dir: string) {
    const l = await fetch(`${dir}/map/labels.json`).then(r => r.json())
    this.routeURL = new URL(dir + '/map/routes.bin', document.baseURI).href
    this.streets = l.streets
    this.places = l.places
    // Keep a few landmarks for orientation before individual places fit.
    this.landmarks = this.places.filter(p =>
      [
        'Botanischer Garten',
        'Fürstbischöfliches Schloss',
        'St.-Paulus-Dom',
        'Überwasserkirche',
        'Historisches Rathaus',
        'St. Ludgeri',
        'Aasee-Wiesen',
      ].includes(p.t),
    )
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
  // Keep the search off the game thread, and ignore results for a previous pin.
  private directions(plan: Plan) {
    plan.id = ++this.serial
    plan.from = { e: this.me.e, n: this.me.n }
    plan.car = this.me.car
    plan.route = undefined
    plan.progress = 0
    const finish = ({ id, route }: RouteResult) => {
      const p = this.preview?.id === id ? this.preview : this.active?.id === id ? this.active : null
      if (!p) return
      p.route = route
      if (this.open) {
        this.describe()
        this.draw()
      }
    }
    try {
      if (!this.router) {
        const worker = new Worker(new URL('./route-worker.ts', import.meta.url), { type: 'module' })
        this.router = worker
        worker.onmessage = ({ data }: MessageEvent<RouteResult>) => finish(data)
        worker.onerror = () => {
          worker.terminate()
          this.router = undefined
          for (const p of [this.active, this.preview]) if (p && p.route === undefined) finish({ id: p.id, route: null })
        }
      }
      this.router.postMessage({ id: plan.id, url: this.routeURL, from: plan.from, to: plan.pin, car: plan.car } satisfies RequestRoute)
    } catch {
      finish({ id: plan.id, route: null })
    }
  }
  clearRoute() {
    this.active = null
    $('#remaining').hidden = true
  }
  arrived() {
    const a = this.active
    if (!a) return false
    const end = a.route?.points.at(-1)
    return distance(this.me, a.pin) < 14 || (!!end && distance(this.me, end) < 7)
  }
  private follow(plan: Plan) {
    if (plan.car !== this.me.car) {
      this.directions(plan)
      return
    }
    const route = plan.route
    if (!route) {
      if (route === null && distance(plan.from, this.me) > 30) this.directions(plan)
      return
    }
    const p = route.points
    let best = Infinity,
      next = plan.progress
    // Only look a little ahead so a street across a canal cannot steal progress.
    for (let i = plan.progress; i < Math.min(p.length, plan.progress + 24); i++) {
      const d = distance(this.me, p[i])
      if (d < best) {
        best = d
        next = i
      }
    }
    if (best > (plan.car ? 18 : 10) && distance(this.me, plan.from) > 6) {
      this.directions(plan)
      return
    }
    for (; plan.progress < next; plan.progress++) route.metres -= distance(p[plan.progress], p[plan.progress + 1])
  }
  private drawRoute(g: CanvasRenderingContext2D, plan: Plan | null, e: number, n: number, s: number, mini = false) {
    if (!plan?.route) return
    const points = plan.route.points
    g.save()
    g.beginPath()
    g.moveTo((this.me.e - e) * s, (n - this.me.n) * s)
    for (let i = plan.progress; i < points.length; i++) {
      const p = points[i],
        q = points[i + 1]
      if (q) g.quadraticCurveTo((p.e - e) * s, (n - p.n) * s, ((p.e + q.e) / 2 - e) * s, (n - (p.n + q.n) / 2) * s)
      else g.lineTo((p.e - e) * s, (n - p.n) * s)
    }
    g.lineJoin = g.lineCap = 'round'
    g.strokeStyle = 'rgba(255,255,255,.94)'
    g.lineWidth = mini ? 14 : 7
    g.stroke()
    g.strokeStyle = '#2379ed'
    g.lineWidth = mini ? 9 : 4.5
    g.stroke()
    g.restore()
  }
  private coordinates(button: HTMLElement, point: Point) {
    const { block, x, y } = locationOf(point)
    const fields = button.querySelectorAll('samp')
    if (fields[0].textContent !== x) fields[0].textContent = x
    if (fields[1].textContent !== y) fields[1].textContent = y
    const label = button === this.here ? $('#block') : button.id === 'player-coords' ? $('#my-place span') : null
    if (label && label.textContent !== block) label.textContent = block
    button.setAttribute(
      'aria-label',
      `Copy ${button.id === 'pin-coords' ? 'map pin' : 'your position'}, block ${block}, X ${x}, Y ${y} metres`,
    )
  }
  private async copyLocation(pin?: Mark) {
    const p = pin ?? { ...this.me }
    if (pin && !this.world.blockAt(p.e, p.n)) return
    const text = locationText(p, this.world.index.id, location.href, pin ? undefined : this.bearing)
    const status = $('#location-status')
    clearTimeout(this.statusTimer)
    status.hidden = true
    try {
      await navigator.clipboard.writeText(text)
      status.textContent = (pin ? 'Pin copied' : 'Location copied') + ' · ' + locationOf(p).block
      status.hidden = false
      this.statusTimer = window.setTimeout(() => (status.hidden = true), 1900)
    } catch {
      const dialog = $<HTMLDialogElement>('#manual-copy'),
        field = $<HTMLTextAreaElement>('#manual-copy textarea')
      field.value = text
      if (document.pointerLockElement) document.exitPointerLock()
      dialog.showModal()
      field.focus()
      field.select()
    }
  }
  /** Heading-up minimap. */
  drawMini(speed: number) {
    this.coordinates(this.here, this.me)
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
    if (this.active) {
      this.follow(this.active)
      this.drawRoute(g, this.active, e, n, s, true)
      const badge = $('#remaining')
      badge.hidden = false
      const { pin, route } = this.active
      const text = route ? format(route.metres) : route === null ? 'Pin only' : 'Routing…'
      if (badge.textContent !== text) badge.textContent = text
      const dx = (pin.e - e) * s,
        dy = -(pin.n - n) * s,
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
      this.coordinates($('#player-coords'), this.me)
      this.cx = this.me.e
      this.cy = this.me.n
      this.s = this.overview()
      if (this.mark) this.fit(this.mark)
      $<HTMLInputElement>('#atlas input[type=search]').value = ''
      $('#atlas ul').replaceChildren()
      this.pick(null)
      this.draw()
    } else {
      this.picked = null
      this.preview = null
    }
  }
  private surveyAt(m?: Mark) {
    if (!m) return
    const id = tileOf(blockIdAt(m.e, m.n))
    const name = this.world.index.surveys?.[id]
    if (name) return { id, name }
  }
  private drawSurveys(g: CanvasRenderingContext2D, X: (e: number) => number, Y: (n: number) => number, selected?: string) {
    const size = 1000 * this.s
    g.save()
    g.textAlign = 'center'
    g.font = '600 13px Archivo, sans-serif'
    for (const [id, name] of Object.entries(this.world.index.surveys ?? {})) {
      const [e, n] = id.split('_').map(Number)
      const x = X(e * 1000),
        y = Y(n * 1000 + 1000)
      if (x + size < 0 || y + size < 0 || x > innerWidth || y > innerHeight) continue
      const active = selected === id
      g.fillStyle = active ? '#dce8ed' : '#e5e7e5'
      g.fillRect(x, y, size, size)
      g.strokeStyle = active ? COLOUR.survey : '#9eb6c1'
      g.lineWidth = active ? 3 : 1
      g.setLineDash(active ? [] : [5, 4])
      g.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3)
      const left = Math.max(x, 0),
        right = Math.min(innerWidth, x + size)
      const top = Math.max(y, 0),
        bottom = Math.min(innerHeight, y + size)
      if (right - left < 72 || bottom - top < 52) continue
      const cx = (left + right) / 2,
        cy = (top + bottom) / 2
      g.fillStyle = active ? COLOUR.survey : '#737c7c'
      g.fillText(name, cx, cy - 4, right - left - 12)
      gridLabel(g, id, cx, cy + 12, 11, 'center')
    }
    g.restore()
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
    const boxes: number[][] = [[X(this.me.e) - 14, Y(this.me.n) - 16, 28, 30]]
    const m = this.picked ?? this.mark
    const survey = this.surveyAt(m)
    const free = (x: number, y: number, w: number, h: number) => {
      if (x + w < 0 || y + h < 0 || x > W || y > H) return false
      for (const q of boxes) if (x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + h > q[1]) return false
      boxes.push([x, y, w, h])
      return true
    }
    // Reserve room for landmarks before placing the block markers.
    this.visiblePlaces.length = 0
    if (m) boxes.push([X(m.e) - 14, Y(m.n) - 36, 28, 38])
    if (s <= 1.9 && s >= 0.2) {
      g.font = '600 12px Archivo, sans-serif'
      for (const l of this.landmarks) {
        const name = landmarkName(l)
        const x = X(l.e),
          y = Y(l.n),
          w = g.measureText(name).width + 8
        if (x < w / 2 || x > W - w / 2 || !free(x - w / 2, y - 22, w, 26)) continue
        this.visiblePlaces.push({ place: l, x, y, half: w / 2 })
      }
    }
    if (this.grid) {
      this.drawSurveys(g, X, Y, survey?.id)
      const w = 250 * s
      g.save()
      g.lineWidth = 1
      for (const b of this.world.blocks.values()) {
        const x = X(b.e),
          y = Y(b.n + 250)
        if (x + w < 0 || y + w < 0 || x > W || y > H) continue
        const level = b.meta.level ?? 1
        g.fillStyle = shade(level)
        if (level > 1) {
          g.globalAlpha = 0.18
          g.fillRect(x, y, w, w)
          g.globalAlpha = 1
        }
        g.strokeStyle = 'rgb(49 39 31 / .18)'
        g.strokeRect(x, y, w, w)
        // The number of ticks gives the same information as the tint.
        if (w < 90 && level === 1) continue
        const step = w < 90 ? 5 : 7,
          inset = w < 90 ? 4 : 6,
          left = Math.round(x + inset),
          top = [Math.round(y + inset), Math.round(y + w - inset - step - 1)].find(t => free(left - 3, t - 3, level * step + 4, step + 7))
        if (top === undefined) continue
        g.beginPath()
        g.roundRect(left - 2, top - 2, level * step + 2, step + 5, 3)
        g.save()
        g.fillStyle = '#fff'
        g.fill()
        g.stroke()
        g.restore()
        for (let i = 0; i < level; i++) g.fillRect(left + i * step, top, step - 2, step + 1)
      }
      g.restore()
      blockLabels(g, this.world.index.tiles, s, X, Y, free)
    }
    g.save()
    g.translate(W / 2, H / 2)
    this.drawRoute(g, this.picked ? this.preview : this.active, this.cx, this.cy, s)
    g.restore()
    g.textAlign = 'center'
    g.lineJoin = 'round'
    g.strokeStyle = 'rgb(255 255 255 / .9)'
    g.font = '600 12px Archivo, sans-serif'
    for (const { place, x, y } of this.visiblePlaces) {
      const name = landmarkName(place)
      g.fillStyle = '#9c3f2b'
      g.lineWidth = 4
      g.strokeText(name, x, y - 7)
      g.fillText(name, x, y - 7)
      g.beginPath()
      g.arc(x, y, 3.8, 0, Math.PI * 2)
      g.lineWidth = 2
      g.stroke()
      g.fill()
    }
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
        this.visiblePlaces.push({ place: l, x, y, half: w / 2 })
        g.fillStyle = '#9c3f2b'
        g.beginPath()
        g.arc(x, y + 3, 2.4, 0, 7)
        g.fill()
        g.lineWidth = 3
        g.strokeText(l.t, x, y - 4)
        g.fillText(l.t, x, y - 4)
      }
    if (m && !(survey && this.grid)) this.flag(g, X(m.e), Y(m.n), 11)
    g.save()
    g.translate(X(this.me.e), Y(this.me.n))
    g.rotate(Math.PI - this.me.yaw)
    this.arrow(g, 11)
    g.restore()
    if (W < 620 && !$('#pick').hidden) return
    const scaleY = W < 780 && this.grid && $('#pick').hidden ? H - 90 : H - 26
    const L = [10, 20, 50, 100, 200, 500, 1000].find(v => v * s >= 70) ?? 500
    g.fillStyle = '#1d1f20'
    g.fillRect(W - 88 - L * s, scaleY, L * s, 3)
    g.font = '600 12px Archivo, sans-serif'
    g.textAlign = 'right'
    g.lineWidth = 3
    g.strokeText(`${L} m`, W - 88, scaleY - 6)
    g.fillText(`${L} m`, W - 88, scaleY - 6)
  }
  private fit(m: Mark) {
    // Leave room for the floating card while keeping both ends of a route visible.
    const top = 84,
      bottom = innerWidth < 720 ? 200 : 96
    const width = Math.max(200, innerWidth - 110),
      height = Math.max(120, innerHeight - top - bottom)
    this.s = Math.min(this.overview() * 1.65, width / (Math.abs(this.me.e - m.e) + 120), height / (Math.abs(this.me.n - m.n) + 120))
    this.cx = (this.me.e + m.e) / 2
    this.cy = (this.me.n + m.n) / 2 + (top - bottom) / (2 * this.s)
  }
  private pick(m: Mark | null) {
    this.picked = m
    this.preview = null
    if (m && this.world.blockAt(m.e, m.n)) {
      this.preview = { pin: m, id: 0, car: this.me.car, from: this.me, progress: 0 }
      this.directions(this.preview)
    }
    this.describe()
  }
  private describe() {
    const plan = this.picked ? this.preview : this.active,
      m = this.picked ?? this.mark
    $('#pick').hidden = !m
    if (!m) return
    const b = this.world.blockAt(m.e, m.n),
      button = $('#pick .destination')
    $('#pin-coords').hidden = !b
    if (b) this.coordinates($('#pin-coords'), m)
    const survey = this.surveyAt(m)
    const task = $<HTMLAnchorElement>('#pick .survey')
    task.hidden = !survey
    if (survey) task.href = '../#tasks/survey:' + survey.id
    $('#pick h2').textContent = survey?.name || m.t || b?.meta.title || 'Map pin'
    const route = plan?.route
    $('#pick p').textContent = survey
      ? 'Unbuilt · 1 km² · ' + survey.id
      : !b
        ? 'Outside the playable area'
        : route === undefined
          ? 'Finding a route…'
          : route === null
            ? 'No route found · Pin only'
            : format(route.metres) + ' · ' + (plan?.car ? 'Driving' : this.me.bike ? 'By bicycle' : 'On foot')
    const info = $('#pick small')
    info.hidden = !b
    if (b && !this.grid) info.textContent = locationOf(m).block
    if (b) {
      if (this.grid) info.replaceChildren(detailLabel(b.meta.level ?? 1), ' detail · ' + b.id)
      if (this.grid && b.meta.by?.length)
        info.append(document.createElement('br'), 'By ' + b.meta.by.join(', ') + ' · ' + modelLabel(b.meta.agents))
    }
    button.hidden = !plan
    button.textContent = this.picked ? 'Set destination' : 'Clear route'
    button.onclick = () => {
      if (!this.picked) {
        this.clearRoute()
        this.pick(null)
        this.draw()
        return
      }
      this.active = this.preview
      this.show(false)
      this.onClose()
    }
  }
  private wire() {
    this.here.onclick = $('#player-coords').onclick = () => void this.copyLocation()
    $('#pin-coords').onclick = () => void this.copyLocation(this.picked ?? this.mark)
    window.addEventListener('keydown', e => {
      if (e.code !== 'KeyL' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return
      if (!$('#menu').hidden || (e.target as HTMLElement)?.closest?.('input,textarea,select,dialog,[contenteditable]')) return
      if (!this.open && $('#hud').hidden) return
      e.preventDefault()
      void this.copyLocation(this.open && !$('#pick').hidden ? (this.picked ?? this.mark) : undefined)
    })
    $('#detail-key').replaceChildren($('#detail-key strong'), ...ALL.map(detailLabel))
    const c = this.big,
      at = (x: number, y: number): [number, number] => [this.cx + (x - innerWidth / 2) / this.s, this.cy - (y - innerHeight / 2) / this.s],
      zoom = (k: number, x = innerWidth / 2, y = innerHeight / 2) => {
        const [e, n] = at(x, y)
        this.s = Math.max(Math.min(innerWidth, innerHeight) / 3400, Math.min(7, this.s * k))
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
          near = this.visiblePlaces.find(p => Math.abs(p.x - e.clientX) < p.half && Math.abs(p.y - 6 - e.clientY) < 14)?.place
        $('#atlas ul').replaceChildren()
        q.value = ''
        this.pick(near ? { e: near.e, n: near.n, t: near.t } : { e: E, n: N, t: '' })
        this.draw()
      }
    })
    c.addEventListener('pointercancel', e => ptr.delete(e.pointerId))
    c.addEventListener(
      'wheel',
      e => {
        e.preventDefault()
        const pixels = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)
        zoom(Math.exp(-Math.max(-0.8, Math.min(0.8, pixels * (e.ctrlKey ? 0.016 : 0.0055)))), e.clientX, e.clientY)
      },
      { passive: false },
    )
    addEventListener('resize', () => this.open && this.draw())
    $('#grid').addEventListener('change', () => {
      this.describe()
      this.draw()
    })
    $('#pick .dismiss').onclick = () => {
      if (this.picked) this.pick(null)
      else $('#pick').hidden = true
      this.draw()
    }
    $('#atlas .tools').addEventListener('click', e => {
      const d = (e.target as Element).closest('button')?.dataset.do
      if (d === 'in') zoom(1.8)
      if (d === 'out') zoom(1 / 1.8)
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
          q.blur()
          this.fit(l)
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
