// The map of the start page: one camera from the streets around the Schloss out to all of Germany, on the survey grid (EPSG:25832).
import type { Board } from '../tools/board.ts'
import type { Area } from '../pipeline/germany.ts'
import { BLOCK, blockIdAt, blockOrigin, tileOf } from '../pipeline/geo.ts'
import { isQuiet, type Taken } from './claims.ts'
import { $, el, n } from './common.ts'
import { COLOUR, gainOf, LEVELS, progressOf, type MapLevel } from './levels.ts'
import { drawModel } from './model.ts'
import { avatar } from './people.ts'

export type Germany = { source: string; land: Area[]; kreis: Area[] }
/** Official keys: the Land that has begun, and its first city. */
export const NRW = '05',
  FIRST = '05515'
export const inNrw = (a: Area) => a.k.startsWith(NRW)
export type Spot = { id: string; x: number; y: number; kind: string; text: string }
export type Stop = { name: string; blocks: number; label: string; e: number; n: number; w: number }
type On = {
  stop: (i: number) => void
  block: (id: string, problem?: number) => void
  kreis: (k: Area) => void
  survey: (tile: string) => void
  bare: (id: string) => void
}
const RULER = 20,
  WIDEST = 905000,
  MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const pips = (l: number) => {
  const p = el(
    'span',
    { className: 'pips', title: `Level ${l} of 5` },
    ...[1, 2, 3, 4, 5].map(i => el('i', { className: i <= l ? 'on' : '' })),
  )
  p.setAttribute('role', 'img')
  p.setAttribute('aria-label', `Level ${l} of 5`)
  return p
}
const short = (v: number) => (v < 1000 ? n(Math.round(v)) : `${(v / 1000).toFixed(1).replace('.0', '')}k`)

export function livingMap(b: Board, de: Germany, spots: Spot[], base: string, on: On) {
  const map = $('#map'),
    world = $('#world'),
    geo = $<HTMLCanvasElement>('#geo'),
    ruler = $<HTMLCanvasElement>('#ruler'),
    crew = $('#crew'),
    hint = $('#hint'),
    calm = matchMedia('(prefers-reduced-motion: reduce)'),
    survey = new Set(b.tasks.filter(t => t.kind === 'survey').map(t => t.key.slice(7))),
    // the surveyed square, and the whole city
    S = b.surveyed.map(t => t.split('_').map(v => +v * 1000)),
    [E0, N0] = [Math.min(...S.map(t => t[0])), Math.min(...S.map(t => t[1]))],
    side = Math.max(...S.map(t => Math.max(t[0] - E0, t[1] - N0))) + 1000,
    T = Object.keys(b.tiles).map(t => t.split('_').map(v => +v * 1000)),
    [E1, E2] = [Math.min(...T.map(t => t[0])), Math.max(...T.map(t => t[0])) + 1000],
    [N1, N2] = [Math.min(...T.map(t => t[1])), Math.max(...T.map(t => t[1])) + 1000],
    mid = [(E1 + E2) / 2, (N1 + N2) / 2],
    progress = progressOf(b.tiles, b.blocks),
    sum = (l: Area[]) => l.reduce((s, a) => s + a.b, 0)
  const nrw = Math.round(sum(de.land.filter(inNrw)) / 1000) * 1000,
    whole = sum(de.land)
  const stops: Stop[] = [
    { name: 'Old town', blocks: S.length * 16, label: n(S.length * 16), e: E0 + side / 2, n: N0 + side / 2, w: side },
    { name: b.name, blocks: progress.total, label: n(progress.total), e: mid[0], n: mid[1], w: Math.max(E2 - E1, N2 - N1) * 1.1 },
    { name: 'NRW', blocks: nrw, label: n(nrw), e: 409500, n: 5689500, w: 270000 },
    { name: 'Germany', blocks: whole, label: `${(whole / 1e6).toFixed(1)} million`, e: 600000, n: 5668000, w: WIDEST },
  ]
  /** Centre and width in metres. */
  let cam = { e: stops[3].e, n: stops[3].n, w: WIDEST },
    stop = -1,
    W = 600,
    flight = 0,
    runs = 0,
    dragged = false,
    over: string | null = null,
    claims: Taken[] = [],
    stale = true,
    queued = false,
    matches: Set<string> | null = null,
    level: MapLevel | null = null,
    target: { e: number; m: number; size: number } | undefined
  const X = (e: number) => ((e - cam.e) / cam.w) * W + W / 2,
    Y = (m: number) => W / 2 - ((m - cam.n) / cam.w) * W,
    /** 0 below a metres of width, 1 above b. */
    fade = (a: number, z: number) => clamp((Math.log(cam.w) - Math.log(a)) / (Math.log(z) - Math.log(a)), 0, 1)

  // ---- what lies on the model: blocks, problems, landmarks
  const place = (e: number, m: number) => ({ left: `${((e - E0) / side) * 100}%`, top: `${100 - ((m - N0) / side) * 100}%` }),
    put = <E extends HTMLElement>(x: E, e: number, m: number) => {
      Object.assign(x.style, place(e, m))
      return x
    }
  const cells = new Map<string, HTMLElement>()
  for (const [id, k] of Object.entries(b.blocks)) {
    const [e, m] = blockOrigin(id),
      c = put(
        el(
          'button',
          { type: 'button', className: 'cell', title: `${k.title ?? id}: ${LEVELS[k.level].name}`, onclick: () => on.block(id) },
          el('span', { className: 'id' }, el('span', { textContent: id.slice(0, -2) }), id.slice(-2)),
          el('em', { textContent: k.level < 5 ? `+${short(gainOf(k))}` : 'Done' }),
          k.level > 1 && pips(k.level),
        ),
        e,
        m + BLOCK,
      )
    c.style.width = c.style.height = `${(BLOCK / side) * 100}%`
    c.setAttribute('aria-label', `${k.title ?? 'Block'} ${id}, ${LEVELS[k.level].name}`)
    cells.set(id, c)
    world.append(c)
  }
  const pins = spots.map((q, i) => {
    const [e, m] = blockOrigin(q.id),
      p = put(
        el(
          'button',
          { type: 'button', className: 'pin', title: q.text, onclick: () => on.block(q.id, i) },
          el('span', { textContent: `${i + 1}` }),
        ),
        e + q.x,
        m + q.y,
      )
    p.setAttribute('aria-label', `Problem ${i + 1}: ${q.text}`)
    world.append(p)
    return p
  })
  const marks = new Map<string, number>()
  for (const t of b.tasks) {
    if (t.kind !== 'landmark' || !t.block) continue
    const [e, m] = blockOrigin(t.block),
      k = marks.get(t.block) ?? 0
    marks.set(t.block, k + 1)
    world.append(
      put(
        el('button', {
          type: 'button',
          className: 'mark',
          data: { block: t.block },
          textContent: t.title.replace(/^Model /, ''),
          onclick: () => on.block(t.block!),
        }),
        e + BLOCK / 2,
        m + BLOCK / 2 - k * 50,
      ),
    )
  }

  // ---- drawing
  const ink = (c: HTMLCanvasElement) => {
    const q = Math.min(2, devicePixelRatio || 1),
      px = Math.round(W * q)
    if (c.width !== px) c.width = c.height = px
    const g = c.getContext('2d')!
    g.setTransform(q, 0, 0, q, 0, 0)
    g.clearRect(0, 0, W, W)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    return g
  }
  const trace = (g: CanvasRenderingContext2D, rings: number[][]) => {
    for (const p of rings) {
      for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](X(p[i] * 10), Y(p[i + 1] * 10))
      g.closePath()
    }
  }
  const borders = (g: CanvasRenderingContext2D) => {
    g.beginPath()
    for (const d of b.districts)
      for (const r of d.rings) {
        r.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])))
        g.closePath()
      }
  }
  /** Writes a name unless it would leave the map or cover another one. */
  function label(g: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, used: number[][], bold = 600) {
    const z = W < 500 ? Math.min(size, 11.5) : size
    g.font = `${bold} ${z}px Archivo, sans-serif`
    const half = g.measureText(t).width / 2 + 3
    if (x - half < 2 || x + half > W - 2 || y < z || y > W - z) return
    if (used.some(u => Math.abs(u[0] - x) < u[2] + half && Math.abs(u[1] - y) < (u[3] + z) / 2 + 3)) return
    used.push([x, y, half, z])
    g.lineWidth = 4
    g.strokeStyle = 'rgb(255 255 255 / .92)'
    g.strokeText(t, x, y)
    g.fillStyle = bold > 600 ? COLOUR.ultra : COLOUR.ink
    g.fillText(t, x, y)
  }
  const names = b.districts
    .map(d => {
      const r = d.rings.reduce((a, q) => (q.length > a.length ? q : a)),
        x = r.map(p => p[0])
      return {
        t: d.name,
        e: x.reduce((a, v) => a + v, 0) / r.length,
        n: r.reduce((a, p) => a + p[1], 0) / r.length,
        w: Math.max(...x) - Math.min(...x),
      }
    })
    .sort((a, z) => z.w - a.w)
  function city(g: CanvasRenderingContext2D, px: number) {
    const B = BLOCK * px,
      gap = B > 5 ? 0.8 : 0.35
    g.fillStyle = '#fff'
    borders(g)
    g.fill()
    for (const t in b.tiles) {
      const [te, tn] = t.split('_').map(Number),
        x0 = X(te * 1000),
        y0 = Y(tn * 1000)
      if (x0 > W || y0 < 0 || x0 + 4 * B < 0 || y0 - 4 * B > W) continue
      for (let i = 0; i < 16; i++) {
        if (b.tiles[t][i] === '.') continue
        const id = `${t}_${'abcd'[i >> 2]}${(i & 3) + 1}`,
          x = x0 + (i >> 2) * B,
          y = y0 - ((i & 3) + 1) * B,
          k = b.blocks[id],
          detail = k?.level ?? 0
        g.fillStyle = level !== null && detail !== level ? '#fafafa' : COLOUR[LEVELS[detail].key]
        g.fillRect(x + gap / 2, y + gap / 2, B - gap, B - gap)
        if (B > 84 && !k) {
          g.fillStyle = '#5f6361'
          g.font = `500 11px ${MONO}`
          g.textAlign = 'left'
          g.fillText(id, x + 6, y + 12)
          g.textAlign = 'center'
        }
      }
    }
    borders(g)
    g.lineWidth = 0.9
    g.strokeStyle = COLOUR.ink
    g.stroke()
    g.strokeStyle = COLOUR.survey
    g.lineWidth = 2
    g.setLineDash([5, 3])
    for (const t of survey) {
      const [e, m] = t.split('_').map(Number)
      if ((level !== null && level !== 0) || (matches && !matches.has(t))) continue
      g.strokeRect(X(e * 1000) + 1, Y(m * 1000 + 1000) + 1, 1000 * px - 2, 1000 * px - 2)
    }
    g.setLineDash([])
  }
  function paint() {
    const g = ink(geo),
      px = W / cam.w,
      used: number[][] = [],
      near = 1 - fade(70000, 150000)
    if (near === 1) {
      g.fillStyle = '#fff'
      g.fillRect(0, 0, W, W)
    } else
      for (const k of de.kreis) {
        const here = inNrw(k)
        g.beginPath()
        trace(g, k.r)
        g.fillStyle = k.k === FIRST ? (near > 0.5 ? '#fff' : COLOUR.medium) : over === k.k ? '#c9d3b4' : here ? '#ffffff' : '#eceee6'
        g.fill('evenodd')
        g.lineWidth = here ? 0.8 : 0.5
        g.strokeStyle = here ? 'rgb(29 31 32 / .42)' : 'rgb(29 31 32 / .2)'
        g.stroke()
      }
    if (near < 1)
      for (const l of de.land) {
        g.beginPath()
        trace(g, l.r)
        g.lineWidth = inNrw(l) ? 2.6 : 1.1
        g.strokeStyle = COLOUR.ink
        g.stroke()
      }
    if (near > 0) {
      g.globalAlpha = near
      city(g, px)
      if (cam.w > 5000 && cam.w < 60000)
        for (const d of names) {
          const size = clamp(d.w * px * 0.075, 11.5, 17)
          g.font = `600 ${size}px Archivo, sans-serif`
          if (g.measureText(d.t).width < d.w * px) label(g, d.t, X(d.e), Y(d.n), size, used)
        }
      g.globalAlpha = 1
    }
    if (cam.w > 70000) {
      const [x, y, r] = [X(mid[0]), Y(mid[1]), Math.max(7, 10500 * px)]
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.lineWidth = 5
      g.strokeStyle = '#fff'
      g.stroke()
      g.lineWidth = 2.5
      g.strokeStyle = COLOUR.ultra
      g.stroke()
      label(g, b.name, x, y - r - 12, 17, used, 800)
    }
    if (cam.w > 480000)
      for (const l of [...de.land].sort((a, z) => z.b - a.b))
        label(g, l.n, X(l.c[0]), Y(l.c[1]) + (inNrw(l) ? 14 : 0), inNrw(l) ? 15 : 13, used)
    else if (cam.w > 70000)
      for (const k of de.kreis.filter(k => inNrw(k) && k.k !== FIRST).sort((a, z) => z.w - a.w))
        if (k.w * px > 34) label(g, k.n, X(k.c[0]), Y(k.c[1]), 12.5, used)
    const size = side * px
    Object.assign(world.style, {
      left: `${X(E0)}px`,
      top: `${Y(N0 + side)}px`,
      width: `${size}px`,
      height: `${size}px`,
      opacity: `${level === null ? 1 - fade(9000, 20000) : 1 - fade(4500, 8000)}`,
      display: size < 60 ? 'none' : 'block',
    })
    world.classList.toggle('mini', size < W * 0.55)
    people()
    edge()
    if (target) {
      const { e, m, size } = target,
        outline = ruler.getContext('2d')!
      outline.lineWidth = 3
      outline.strokeStyle = COLOUR.survey
      outline.strokeRect(X(e), Y(m + size), size * px, size * px)
    }
  }
  /** Kilometre numbers along the edge. They are the same numbers block names are made of. */
  function edge() {
    const g = ink(ruler)
    if (cam.w > 60000) return
    const step = [1000, 2000, 5000].find(q => (q / cam.w) * W > 46) ?? 10000
    g.fillStyle = 'rgb(255 255 255 / .93)'
    g.fillRect(0, W - RULER, W, RULER)
    g.fillRect(0, 0, RULER, W)
    g.fillStyle = '#5f6361'
    g.strokeStyle = COLOUR.ink
    g.lineWidth = 1
    g.font = `500 11px ${MONO}`
    g.beginPath()
    g.moveTo(RULER, 0)
    g.lineTo(RULER, W - RULER)
    g.lineTo(W, W - RULER)
    for (let e = Math.ceil((cam.e - cam.w / 2) / step) * step; e < cam.e + cam.w / 2; e += step) {
      const x = X(e)
      if (x < RULER - 1 || x > W - 16) continue
      g.moveTo(x, W - RULER)
      g.lineTo(x, W - RULER + 5)
      g.fillText(`${e / 1000}`, x, W - 7)
    }
    for (let m = Math.ceil((cam.n - cam.w / 2) / step) * step; m < cam.n + cam.w / 2; m += step) {
      const y = Y(m)
      if (y < 14 || y > W - RULER + 1) continue
      g.moveTo(RULER - 5, y)
      g.lineTo(RULER, y)
      g.save()
      g.translate(8, y)
      g.rotate(-Math.PI / 2)
      g.fillText(`${m / 1000}`, 0, 0)
      g.restore()
    }
    g.stroke()
  }
  const draw = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      paint()
    })
  }

  // ---- who is building: GitHub pictures on their blocks, one label for all of them from afar
  let faces: { box: HTMLElement; e: number; n: number }[] = [],
    pill: HTMLElement | null = null
  function setClaims(l: Taken[], old: boolean) {
    claims = l
    stale = old
    const live = (c: Taken) => !stale && !isQuiet(c.last)
    faces = claims.flatMap(c => {
      const tile = /^survey:(\d+_\d+)$/.exec(c.key)?.[1],
        id = /^(?:block|landmark):(\d+_\d+_[a-d][1-4])/.exec(c.key)?.[1]
      if (!tile && !id) return []
      const [e, m] = blockOrigin(id ?? `${tile}_b2`),
        text = `${c.user} is building in ${id ?? tile}`,
        box = el(
          'button',
          {
            type: 'button',
            className: `face ${live(c) ? 'live' : 'quiet'}`,
            title: text,
            onclick: () => (id ? on.block(id) : on.survey(tile!)),
          },
          avatar(c.user),
        )
      box.setAttribute('aria-label', text)
      return [{ box, e: e + (id ? 212 : BLOCK), n: m + (id ? 42 : BLOCK) }]
    })
    const busy = claims.filter(live)
    pill = busy.length
      ? el(
          'button',
          { type: 'button', className: 'pill', onclick: () => fly(0) },
          el('span', { className: 'face live' }, avatar(busy[0].user)),
          `${busy.length} building now`,
        )
      : null
    crew.replaceChildren(...faces.map(f => f.box), ...(pill ? [pill] : []))
    draw()
  }
  function people() {
    const close = cam.w < 9000
    for (const { box, e, n: m } of faces) {
      box.hidden = !close
      box.style.left = `${X(e)}px`
      box.style.top = `${Y(m)}px`
    }
    if (!pill) return
    pill.hidden = close
    if (close) return
    const [x, y, w] = [X(mid[0]), Y(mid[1]), pill.offsetWidth],
      far = cam.w > 480000,
      some = cam.w > 70000
    pill.style.left = `${far ? Math.max(6, x - w - 14) : clamp(some ? x - w / 2 : X(E0 + side), 6, W - w - 6)}px`
    pill.style.top = `${far ? y : some ? y + Math.max(7, (10500 / cam.w) * W) + 20 : Y(N0 + side)}px`
  }

  // ---- moving
  function sync(force = false) {
    const off = (s: Stop) => Math.abs(Math.log(s.w / cam.w)),
      i = stops.reduce((a, s, k) => (off(s) < off(stops[a]) ? k : a), 0)
    if (i === stop && !force) return
    stop = i
    on.stop(i)
  }
  function fly(i: number, ms?: number) {
    const a = { ...cam },
      z = stops[i],
      r = Math.log(z.w / a.w),
      me = (flight = ++runs),
      t0 = performance.now(),
      time = calm.matches ? 1 : (ms ?? 500 + Math.abs(r) * 330)
    over = null
    const step = (t: number) => {
      if (flight !== me) return
      const u = clamp((t - t0) / time, 0, 1),
        v = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2,
        w = a.w * Math.exp(r * v),
        // the centre moves with the width, so that the place one flies to stays still on the screen
        f = Math.abs(z.w - a.w) < 1 ? 1 - v : (z.w - w) / (z.w - a.w)
      cam = u === 1 ? { e: z.e, n: z.n, w: z.w } : { e: z.e + (a.e - z.e) * f, n: z.n + (a.n - z.n) * f, w }
      sync()
      draw()
      if (u < 1) requestAnimationFrame(step)
      else flight = 0
    }
    requestAnimationFrame(step)
  }
  /** Whoever touches the map takes over from a running flight. */
  const halt = () => {
    if (flight) runs++
    flight = 0
  }
  const at = (e: { clientX: number; clientY: number }) => {
      const r = map.getBoundingClientRect()
      return [e.clientX - r.left - map.clientLeft, e.clientY - r.top - map.clientTop] as [number, number]
    },
    from = (x: number, y: number) => [cam.e + ((x - W / 2) / W) * cam.w, cam.n - ((y - W / 2) / W) * cam.w]
  function zoom(x: number, y: number, f: number) {
    halt()
    const w = clamp(cam.w * f, 600, WIDEST),
      [e, m] = from(x, y)
    cam = { e: e - ((x - W / 2) / W) * w, n: m + ((y - W / 2) / W) * w, w }
    sync()
    draw()
  }
  function hit(x: number, y: number): { kreis?: Area; id?: string; tile?: string } {
    const [e, m] = from(x, y)
    if (cam.w < 70000) {
      const id = blockIdAt(e, m),
        t = tileOf(id),
        k = b.tiles[t]?.['abcd'.indexOf(id.at(-2)!) * 4 + +id.at(-1)! - 1]
      return { id: k && k !== '.' ? id : undefined, tile: survey.has(t) ? t : undefined }
    }
    for (const k of de.kreis) {
      let inside = false
      for (const p of k.r)
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
          const [ya, yb] = [p[i + 1] * 10, p[j + 1] * 10]
          if (ya > m !== yb > m && e < ((p[j] - p[i]) * 10 * (m - ya)) / (yb - ya) + p[i] * 10) inside = !inside
        }
      if (inside) return { kreis: k }
    }
    return {}
  }
  const pts = new Map<number, [number, number]>()
  let grab = { x: 0, y: 0, e: 0, n: 0 },
    spread = 0,
    hintTimer = 0
  map.addEventListener(
    'wheel',
    e => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        zoom(...at(e), Math.exp(clamp(e.deltaY, -60, 60) * 0.012))
        return
      }
      // a plain wheel scrolls the page: nobody should get stuck in the map
      hint.classList.add('on')
      clearTimeout(hintTimer)
      hintTimer = window.setTimeout(() => hint.classList.remove('on'), 900)
    },
    { passive: false },
  )
  map.addEventListener('pointerdown', e => {
    halt()
    dragged = false
    const [x, y] = at(e)
    pts.set(e.pointerId, [x, y])
    spread = 0
    grab = { x, y, e: cam.e, n: cam.n }
  })
  document.addEventListener('pointermove', e => {
    const [x, y] = at(e)
    if (!pts.has(e.pointerId)) {
      if (e.target !== geo || e.pointerType !== 'mouse') return
      const h = hit(x, y),
        o = h.kreis?.k ?? null
      map.title = h.kreis ? `${h.kreis.n}: ${n(h.kreis.b)} blocks` : (h.id ?? '')
      if (o !== over) {
        over = o
        draw()
      }
      return
    }
    pts.set(e.pointerId, [x, y])
    if (pts.size === 2) {
      const [p, q] = [...pts.values()],
        d = Math.hypot(p[0] - q[0], p[1] - q[1])
      if (spread) zoom((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, spread / d)
      spread = d
      dragged = true
    } else if (e.pointerType === 'mouse' && (dragged || Math.hypot(x - grab.x, y - grab.y) > 5)) {
      dragged = true
      map.classList.add('drag')
      cam.e = grab.e - ((x - grab.x) / W) * cam.w
      cam.n = grab.n + ((y - grab.y) / W) * cam.w
      draw()
    }
  })
  const up = (e: PointerEvent) => {
    pts.delete(e.pointerId)
    spread = 0
    map.classList.remove('drag')
    setTimeout(() => {
      dragged = false
    })
  }
  document.addEventListener('pointerup', up)
  document.addEventListener('pointercancel', up)
  map.addEventListener(
    'click',
    e => {
      if (dragged) e.stopPropagation()
    },
    true,
  )
  geo.addEventListener('click', e => {
    const h = hit(...at(e))
    if (h.kreis) h.kreis.k === FIRST ? fly(1) : on.kreis(h.kreis)
    else if (h.id && b.blocks[h.id]) fly(0)
    else if (h.tile) on.survey(h.tile)
    else if (h.id) on.bare(h.id)
  })
  world.addEventListener('click', e => {
    if (world.classList.contains('mini') && e.target === world.firstElementChild) fly(0)
  })
  $('#zin').onclick = () => zoom(W / 2, W / 2, 0.55)
  $('#zout').onclick = () => zoom(W / 2, W / 2, 1.8)

  new ResizeObserver(() => {
    W = map.clientWidth || W
    // the ruler covers a strip on the left and at the bottom, so the first stop moves aside for it
    const o = stops[0],
      home = Math.abs(cam.w - o.w) < 1
    o.w = (side * W) / (W - RULER)
    o.e = E0 + side / 2 - (o.w * RULER) / 2 / W
    o.n = N0 + side / 2 - (o.w * RULER) / 2 / W
    if (home) cam = { e: o.e, n: o.n, w: o.w }
    draw()
  }).observe(map)
  // With reduced motion, lay out the final panel before the browser jumps to a section below it.
  if (calm.matches) cam = { e: stops[0].e, n: stops[0].n, w: stops[0].w }
  sync(true)
  void document.fonts?.ready.then(draw)
  void drawModel($<HTMLCanvasElement>('canvas', world), b, base).catch(e => console.error(e))
  if (!calm.matches) {
    // Begins with all of Germany and flies down to the first streets, once the map can be seen: so the aim needs no words.
    const io = new IntersectionObserver(
      l => {
        if (!l.some(q => q.isIntersecting)) return
        io.disconnect()
        setTimeout(() => {
          if (cam.w === WIDEST && !flight) fly(0, 5200)
        }, 700)
      },
      { threshold: 0.35 },
    )
    io.observe(map)
  }
  function shade() {
    const dim = (id: string) => (level !== null && b.blocks[id].level !== level) || !!(matches && !matches.has(id))
    for (const [k, c] of cells) c.classList.toggle('dim', dim(k))
    pins.forEach((pin, i) => {
      pin.hidden = dim(spots[i].id)
    })
    for (const mark of world.querySelectorAll<HTMLElement>('.mark')) mark.hidden = dim(mark.dataset.block!)
    draw()
  }
  return {
    stops,
    progress,
    // Move immediately so the introductory flight cannot pull a search result out of view.
    locate(id?: string) {
      target = undefined
      if (id) {
        halt()
        const tile = /^\d+_\d+$/.test(id),
          [e, m] = blockOrigin(tile ? id + '_a1' : id),
          half = tile ? 500 : BLOCK / 2
        target = { e, m, size: half * 2 }
        cam = { e: e + half, n: m + half, w: tile ? 1900 : 950 }
        sync()
      }
      draw()
    },
    filter(ids: Set<string> | null) {
      matches = ids
      shade()
    },
    fly,
    setClaims,
    /** Outlines a block and one of its pins; nothing when called without. */
    select(id?: string, problem?: number) {
      for (const [k, c] of cells) c.classList.toggle('sel', k === id)
      pins.forEach((p, i) => p.classList.toggle('sel', i === problem))
    },
    mark(k: string | null) {
      over = k
      draw()
    },
    only(value: MapLevel | null) {
      level = value
      shade()
    },
  }
}
