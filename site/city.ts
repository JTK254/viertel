// The map of the start page: one camera from the streets around the Schloss out to all of Germany, on the survey grid (EPSG:25832).
import type { Board } from '../tools/board.ts'
import type { Area } from '../pipeline/germany.ts'
import { BLOCK, blockIdAt, blockOrigin, blocksOfTile, tileOf } from '../pipeline/geo.ts'
import { isQuiet, type Taken } from './claims.ts'
import { modelLabel, modelsFor } from './attribution.ts'
import { $, el, n } from './common.ts'
import {
  COLOUR,
  contributors,
  FINISHED,
  gainOf,
  goalOf,
  levelName,
  LEVELS,
  progressOf,
  STEPS,
  type Level,
  type MapLevel,
} from './levels.ts'
import { blockLabels, gridLabel } from './grid.ts'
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
  district: (id: string) => string
  stop: (i: number) => void
  introEnd: (arrived: boolean) => void
  block: (id: string) => void
  kreis: (k: Area) => void
  survey: (tile: string) => void
  bare: (id: string) => void
}
const WIDEST = 1000000
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
/** Four squares up to Ultra. Polishing has no last square, so it is counted beside them. */
export const pips = (l: MapLevel, passes = 0) => {
  const text = l > FINISHED ? `Polished ${passes === 1 ? 'once' : `${passes} times`}` : `Level ${l} of ${FINISHED}`,
    p = el(
      'span',
      { className: 'pips', title: text },
      ...STEPS.map(i => el('i', { className: i <= l ? 'on' : '' })),
      l > FINISHED && el('b', { textContent: `×${passes}` }),
    )
  p.setAttribute('role', 'img')
  p.setAttribute('aria-label', text)
  return p
}
const short = (v: number) => (v < 1000 ? n(Math.round(v)) : `${(v / 1000).toFixed(1).replace('.0', '')}k`)

export function livingMap(b: Board, de: Germany, base: string, on: On) {
  const map = $('#map'),
    world = $('#world'),
    geo = $<HTMLCanvasElement>('#geo'),
    ruler = $<HTMLCanvasElement>('#ruler'),
    crew = $('#crew'),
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
  /** Centre and span of the shorter viewport edge in metres. */
  let cam = { e: stops[3].e, n: stops[3].n, w: WIDEST },
    intro = !calm.matches && !location.hash.startsWith('#tasks'),
    landing: typeof cam | undefined,
    stop = -1,
    W = 600,
    H = 600,
    D = 600,
    flight = 0,
    runs = 0,
    dragged = false,
    over: string | null = null,
    queued = false,
    matches: Set<string> | null = null,
    level: MapLevel | null = null,
    target: { e: number; m: number; size: number } | undefined
  const X = (e: number) => ((e - cam.e) / cam.w) * D + W / 2,
    Y = (m: number) => H / 2 - ((m - cam.n) / cam.w) * D,
    /** 0 below a metres of width, 1 above b. */
    fade = (a: number, z: number) => clamp((Math.log(cam.w) - Math.log(a)) / (Math.log(z) - Math.log(a)), 0, 1)

  // ---- blocks and their contributors
  const cells = new Map<string, HTMLElement>()
  type Credit = { name: string; points: number; models: string[] }
  const credits = new Map<string, Credit[]>()
  const byline = (c: Credit) => '@' + c.name + ' · ' + modelLabel(c.models)
  const portraits = new Map<string, HTMLElement>()
  let active = new Map<string, Taken>()
  let highlighted = ''
  const clear = el('button', { type: 'button', className: 'float showing', hidden: true, onclick: () => highlight('') })
  $('.board').append(clear)
  function highlight(name: string) {
    highlighted = name
    let count = 0
    const models = new Set<string>()
    for (const [id, cell] of cells) {
      const match = name && credits.get(id)?.find(c => c.name.toLowerCase() === name.toLowerCase())
      cell.classList.toggle('contributed', !!match)
      if (match) {
        count++
        for (const model of match.models) models.add(model)
      }
    }
    clear.hidden = !name
    drawLines()
    draw()
    if (name) {
      clear.replaceChildren(
        avatar(name),
        el('span', { textContent: '@' + name + ' · ' + modelLabel([...models]) }),
        ' · ' + n(count) + (count === 1 ? ' block' : ' blocks'),
        el('b', { textContent: '×' }),
      )
      clear.setAttribute('aria-label', `Clear highlight for @${name}, ${modelLabel([...models])}, ${count} blocks`)
    }
  }
  function updateCredits(board: Board) {
    for (const [id, cell] of cells) {
      const k = board.blocks[id]
      if (!k) continue
      const list = contributors(k).map(c => ({ ...c, models: modelsFor(k, c.name) }))
      const names = list.map(byline).join(', ')
      const label = `${k.title ?? 'Block'} ${id}, ${levelName(k.level, k.polished?.length)}`
      cell.setAttribute('aria-label', names ? label + ', contributors: ' + names : label)
      cell.dataset.level = String(k.level)
      $('em', cell).textContent = '+' + short(gainOf(k))
      credits.set(id, list)
    }
    if (highlighted) highlight(highlighted)
  }

  function portrait(name: string, current: boolean, past?: Credit) {
    const face = avatar(name)
    face.classList.add(current ? 'claimant' : 'past')
    face.title = current
      ? '@' + name + ' · Working now' + (past ? ' and previously contributed · ' + modelLabel(past.models) : '')
      : '@' + name + ' · ' + modelLabel(past?.models) + ' · Past contributor'
    return face
  }
  // An active claimant goes first, even if they also appear in the merged credits.
  function updatePortraits() {
    const history = !map.classList.contains('no-contributors')
    const crewVisible = !map.classList.contains('no-crew') && !map.classList.contains('points')
    for (const [id, cell] of cells) {
      const current = crewVisible ? active.get(id)?.user : undefined
      const past = history ? (credits.get(id) ?? []) : []
      const returning = past.find(c => c.name.toLowerCase() === current?.toLowerCase())
      const others = past.filter(c => c !== returning)
      const previous = portraits.get(id)
      if (!current && !others.length) {
        previous?.remove()
        portraits.delete(id)
        continue
      }
      const key = [current, ...past.map(byline)].join('|')
      if (previous?.dataset.key === key) continue
      const limit = current ? 2 : 3
      const stack = el(
        'span',
        { className: 'contributors', data: { key } },
        current && portrait(current, true, returning),
        ...others.slice(0, limit).map(c => portrait(c.name, false, c)),
        others.length > limit &&
          el('span', {
            className: 'extra',
            textContent: '+' + (others.length - limit),
            title: others.slice(limit).map(byline).join(', '),
          }),
      )
      if (previous) previous.replaceWith(stack)
      else cell.append(stack)
      portraits.set(id, stack)
    }
  }
  // One coordinate system for the hit targets, colour overlay and every line.
  // Shared sides have identical path commands, including the direction of dashes.
  const grid = $<SVGSVGElement>('#block-lines')
  grid.setAttribute('viewBox', '0 0 ' + side + ' ' + side)
  const strokes = ['base', 'boundary', 'contributed', 'hover', 'selected'].map(name => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.classList.add(name)
    grid.append(path)
    return path
  })
  const sides = new Map<HTMLElement, string[]>()
  const pct = (v: number) => (v / side) * 100 + '%'
  for (const id of Object.keys(b.blocks)) {
    const [e, m] = blockOrigin(id),
      x = e - E0,
      y = N0 + side - m - BLOCK
    const c = el(
      'button',
      { type: 'button', className: 'cell', onclick: () => on.block(id) },
      el('span', { className: 'id' }, el('span', { textContent: id.slice(0, -2) }), id.slice(-2)),
      el('em'),
    )
    Object.assign(c.style, { left: pct(x), top: pct(y), width: pct(BLOCK), height: pct(BLOCK) })
    sides.set(c, [`M${x} ${y}h${BLOCK}`, `M${x} ${y + BLOCK}h${BLOCK}`, `M${x} ${y}v${BLOCK}`, `M${x + BLOCK} ${y}v${BLOCK}`])
    c.onpointerenter = c.onpointerleave = drawLines
    cells.set(id, c)
    world.append(c)
  }
  function drawLines() {
    const working = !map.matches('.no-crew, .points')
    const browsing = map.classList.contains('browsing')
    const weights = new Map<string, number>()
    for (const [id, cell] of cells) {
      const cls = cell.classList
      let weight = 0
      if (cls.contains('sel') || cls.contains('located')) weight = 4
      else if (!browsing && !cls.contains('dim') && cell.matches(':hover')) weight = 3
      else if (cls.contains('contributed')) weight = 2
      else if (working && active.has(id) && !cls.contains('dim')) weight = 1
      for (const d of sides.get(cell)!) weights.set(d, Math.max(weight, weights.get(d) ?? 0))
    }
    const paths = strokes.map(() => '')
    for (const [d, weight] of weights) paths[weight] += d
    strokes.forEach((path, i) => {
      if (path.getAttribute('d') !== paths[i]) path.setAttribute('d', paths[i])
    })
  }
  updateCredits(b)
  drawLines()
  // ---- drawing
  const ink = (c: HTMLCanvasElement) => {
    const q = Math.min(2, devicePixelRatio || 1),
      px = Math.round(W * q),
      py = Math.round(H * q)
    if (c.width !== px) c.width = px
    if (c.height !== py) c.height = py
    const g = c.getContext('2d')!
    g.setTransform(q, 0, 0, q, 0, 0)
    g.clearRect(0, 0, W, H)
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
  const overlaps = (used: number[][], x: number, y: number, half: number, height: number) =>
    used.some(u => Math.abs(u[0] - x) < u[2] + half && Math.abs(u[1] - y) < (u[3] + height) / 2 + 3)
  /** Writes a name unless it would leave the map or cover another one. */
  function label(g: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, used: number[][], bold = 600) {
    const z = W < 500 ? Math.min(size, 11.5) : size
    g.font = `${bold} ${z}px Archivo, sans-serif`
    const half = g.measureText(t).width / 2 + 3
    if (x - half < 2 || x + half > W - 2 || y < z || y > H - z) return
    if (overlaps(used, x, y, half, z)) return
    used.push([x, y, half, z])
    g.lineWidth = 4
    g.strokeStyle = 'rgb(255 255 255 / .92)'
    g.strokeText(t, x, y)
    g.fillStyle = bold > 600 ? COLOUR.ultra : COLOUR.ink
    g.fillText(t, x, y)
  }
  // Keep contiguous rows of unbuilt ground so a district can be labelled even
  // when its centre is offscreen or underneath the playable map.
  const rows = new Map<string, { left: number; right: number; north: number }[]>()
  for (const tile of Object.keys(b.tiles).sort()) {
    blocksOfTile(tile).forEach((id, i) => {
      const key = b.tiles[tile][i]
      if (key === '.' || b.blocks[id]) return
      const [e, north] = blockOrigin(id)
      const runs = rows.get(key) ?? []
      const prev = runs.findLast(r => r.north === north && r.right === e)
      if (prev) prev.right += BLOCK
      else runs.push({ left: e, right: e + BLOCK, north })
      rows.set(key, runs)
    })
  }
  const names = b.districts
    .map(d => {
      const r = d.rings.reduce((a, q) => (q.length > a.length ? q : a)),
        x = r.map(p => p[0])
      return {
        t: d.name,
        rows: rows.get(d.key) ?? [],
        e: x.reduce((a, v) => a + v, 0) / r.length,
        n: r.reduce((a, p) => a + p[1], 0) / r.length,
        w: Math.max(...x) - Math.min(...x),
      }
    })
    .sort((a, z) => z.w - a.w)
  const controls = document.querySelectorAll<HTMLElement>('#board .caption, #board .actions, #ladder, #board .steps-zoom')
  function nearbyNames(g: CanvasRenderingContext2D, used: number[][]) {
    const size = W < 500 ? 11.5 : 13
    g.save()
    g.globalAlpha = 0.78
    g.font = `600 ${size}px Archivo, sans-serif`
    for (const d of names) {
      const width = g.measureText(d.t).width + 12,
        middle = clamp(Y(d.n), H * 0.3, H * 0.7)
      let best = -Infinity,
        x = 0,
        y = 0
      for (const r of d.rows) {
        const left = Math.max(0, X(r.left)),
          right = Math.min(W, X(r.right))
        if (right - left < width) continue
        const top = Math.max(0, Y(r.north + BLOCK)),
          bottom = Math.min(H, Y(r.north))
        if (bottom - top < size + 4) continue
        const cy = (top + bottom) / 2,
          cx = (left + right) / 2
        if (overlaps(used, cx, cy, width / 2, size)) continue
        // Prefer a broad stretch near the district centre, away from the screen edges.
        const score = Math.min(right - left, width * 2) + Math.min(cy, H - cy, 90) - 0.3 * Math.abs(cy - middle)
        if (score > best) {
          best = score
          x = cx
          y = cy
        }
      }
      if (best > -Infinity) label(g, d.t, x, y, size, used)
    }
    g.restore()
  }
  function city(g: CanvasRenderingContext2D, px: number, used: number[][]) {
    const B = BLOCK * px,
      gap = B > 5 ? 0.8 : 0.35
    g.fillStyle = '#fff'
    borders(g)
    g.fill()
    for (const t in b.tiles) {
      const [te, tn] = t.split('_').map(Number),
        x0 = X(te * 1000),
        y0 = Y(tn * 1000)
      if (x0 > W || y0 < 0 || x0 + 4 * B < 0 || y0 - 4 * B > H) continue
      for (let i = 0; i < 16; i++) {
        if (b.tiles[t][i] === '.') continue
        const id = `${t}_${'abcd'[i >> 2]}${(i & 3) + 1}`,
          x = x0 + (i >> 2) * B,
          y = y0 - ((i & 3) + 1) * B,
          k = b.blocks[id],
          detail = k?.level ?? 0
        g.fillStyle = level !== null && detail !== level ? '#fafafa' : COLOUR[LEVELS[detail].key]
        g.fillRect(x + gap / 2, y + gap / 2, B - gap, B - gap)
        if (B >= 90 && !k && !map.classList.contains('no-grid-labels')) gridLabel(g, id, x + B - 5, y + 10)
      }
      if (B >= 17 && B < 90 && survey.has(t) && !map.classList.contains('no-grid-labels')) {
        const cx = x0 + 2 * B
        gridLabel(g, t, cx, y0 - 9, 10, 'center')
        used.push([cx, y0 - 9, 26, 12])
      }
    }
    // Let the playable blocks stand out while keeping nearby survey areas visible.
    g.save()
    if (level !== 0 && !matches) g.globalAlpha *= 0.24 + 0.76 * fade(2500, 6500)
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
    g.restore()
  }
  // Keep the locator the same size as the map zooms in.
  const markerRadius = () => clamp(D * 0.0105, 7, 10)
  function paint() {
    const g = ink(geo),
      px = D / cam.w,
      used: number[][] = [],
      near = 1 - fade(70000, 150000)
    if (near === 1) {
      g.fillStyle = '#f2f2ef'
      g.fillRect(0, 0, W, H)
    } else
      for (const k of de.kreis) {
        const here = inNrw(k)
        g.beginPath()
        trace(g, k.r)
        g.fillStyle = k.k === FIRST ? (near > 0.5 ? '#fff' : COLOUR.medium) : over === k.k ? '#c9d3b4' : here ? '#fbfaf7' : '#e5e6de'
        g.fill('evenodd')
        g.lineWidth = here ? 0.8 : 0.5
        g.strokeStyle = here ? 'rgb(29 31 32 / .26)' : 'rgb(29 31 32 / .13)'
        g.stroke()
      }
    if (near < 1)
      for (const l of de.land) {
        g.beginPath()
        trace(g, l.r)
        g.lineWidth = inNrw(l) ? 1.6 : 0.8
        g.strokeStyle = COLOUR.ink
        g.stroke()
      }
    if (near > 0) {
      g.globalAlpha = near
      city(g, px, used)
      if (cam.w < 60000) {
        for (const c of controls) {
          const { offsetLeft: left, offsetTop: top, offsetWidth: w, offsetHeight: h } = c
          if (w && h) used.push([left + w / 2, top + h / 2, w / 2 + 4, h + 8])
        }
      }
      if (cam.w <= 8000 && BLOCK * px >= 17) nearbyNames(g, used)
      else if (cam.w < 60000)
        for (const d of names) {
          const size = clamp(d.w * px * 0.075, 11.5, 17)
          g.font = `600 ${size}px Archivo, sans-serif`
          if (g.measureText(d.t).width < d.w * px) label(g, d.t, X(d.e), Y(d.n), size, used)
        }
      g.globalAlpha = 1
    }
    if (cam.w > 70000) {
      const x = X(mid[0]),
        y = Y(mid[1]),
        r = markerRadius(),
        opacity = fade(250000, 550000)
      g.save()
      if (opacity > 0) {
        g.globalAlpha = opacity
        g.beginPath()
        g.arc(x, y, r, 0, Math.PI * 2)
        g.fillStyle = COLOUR.ultra
        g.fill()
        g.lineWidth = 5
        g.strokeStyle = '#fff'
        g.stroke()
        g.lineWidth = 1
        g.strokeStyle = COLOUR.ultra
        g.stroke()
      }
      g.globalAlpha = 1 - near
      // Centre the name only after the dot has faded away.
      label(g, b.name, x, y - (r + 12) * fade(150000, 250000), 17, used, 800)
      g.restore()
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
    world.classList.toggle('mini', size < D * 0.55)
    const width = BLOCK * px
    const portrait = clamp(width * 0.26, 9, 14)
    world.style.setProperty('--portrait', portrait + 'px')
    world.classList.toggle('tiny', width < 40)
    world.classList.toggle('narrow', width < 92)
    world.classList.toggle('small', width < 64)
    const occupied: number[][] = []
    positionClaims()
    if (!world.classList.contains('mini')) {
      for (const [id, stack] of portraits) {
        if (cells.get(id)?.classList.contains('dim')) continue
        const [e, m] = blockOrigin(id),
          inset = clamp(width * 0.06, 2, 7)
        const span = portrait * Math.min(width < 64 ? 2 : width < 92 ? 3 : 4, stack.childElementCount)
        occupied.push([X(e) + inset + span / 2, Y(m + BLOCK) + inset + portrait / 2, span / 2 + 2, portrait])
      }
    }
    edge(occupied)
    if (target) {
      const { e, m, size } = target,
        outline = ruler.getContext('2d')!,
        x = X(e),
        y = Y(m + size),
        width = size * px
      outline.fillStyle = COLOUR.ultra + '1c'
      outline.fillRect(x, y, width, width)
      if (size !== BLOCK || world.classList.contains('mini') || !cells.has(blockIdAt(e, m))) {
        outline.lineWidth = 1.5
        outline.strokeStyle = COLOUR.ultra
        outline.strokeRect(x, y, width, width)
      }
    }
  }
  // Label only a handful of places. Keep them legible as the map moves underneath.
  function edge(used: number[][]) {
    const g = ink(ruler)
    if (map.classList.contains('points')) return
    const free = (x: number, y: number, w: number, h: number) => !overlaps(used, x + w / 2, y + h / 2, w / 2, h)
    if (!map.classList.contains('no-grid-labels')) blockLabels(g, b.surveyed, D / cam.w, X, Y, free, portraits.size > 0)
    if (cam.w >= 2500 || level !== null) return
    g.globalAlpha = 1 - fade(2200, 2500)
    for (const [text, e, m] of [
      ['Schloss', 404687, 5757890],
      ['St.-Paulus-Dom', 405583, 5757826],
      ['Botanischer Garten', 404423, 5757928],
      ['Überwasserkirche', 405385, 5757945],
      ['Rathaus', 405745, 5757655],
      ['St. Ludgeri', 405653, 5757269],
    ] as const) {
      const x = X(e),
        y = Y(m)
      if (x < 12 || x > W - 12 || y < 28 || y > H - 25) continue
      if (overlaps(used, x, y, 5, 10)) continue
      const count = used.length
      label(g, text, x, y - 16, 13, used)
      if (used.length === count) label(g, text, x, y + 16, 13, used)
      if (used.length === count) continue
      g.beginPath()
      g.arc(x, y, 4.2, 0, Math.PI * 2)
      g.strokeStyle = '#fff'
      g.lineWidth = 3
      g.stroke()
      g.fillStyle = COLOUR.ultra
      g.fill()
    }
    g.globalAlpha = 1
  }
  const draw = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      paint()
    })
  }

  // Claims decorate the existing hit targets. No extra button covers a block.
  let preview: Awaited<ReturnType<typeof drawModel>> | undefined
  let pill: HTMLElement | null = null
  const surveys = new Map<string, HTMLElement>()
  const boundary = $<HTMLTemplateElement>('#construction-edge').content
  // Claims carry no target level. Preview the next step over the saved model.
  function paintWork(id: string) {
    if (!preview) return
    const cell = cells.get(id)!
    preview(id, $<HTMLCanvasElement>('.work', cell), goalOf(Number(cell.dataset.level) as Level))
  }
  function setClaims(claims: Taken[], stale: boolean) {
    const working = new Map<string, Taken>(),
      tiles = new Map<string, Taken>()
    for (const c of claims) {
      if (stale || isQuiet(c.last)) continue
      const tile = /^survey:(\d+_\d+)$/.exec(c.key)?.[1],
        id = /^(?:block|landmark):(\d+_\d+_[a-d][1-4])/.exec(c.key)?.[1]
      if (id && cells.has(id)) working.set(id, c)
      if (tile) tiles.set(tile, c)
    }
    const changed = active.size !== working.size || [...active.keys()].some(id => !working.has(id))
    for (const [id, cell] of cells) {
      const c = working.get(id)
      if (!c) {
        if (active.has(id)) {
          cell.querySelector('.work')?.remove()
          cell.removeAttribute('title')
          cell.removeAttribute('aria-description')
        }
        continue
      }
      cell.title = 'Under construction · @' + c.user
      cell.setAttribute('aria-description', cell.title)
      if (active.has(id)) {
        paintWork(id)
        continue
      }
      const layer = el('canvas', { className: 'work' })
      layer.setAttribute('aria-hidden', 'true')
      const [e, m] = blockOrigin(id)
      // Every step north or east advances the wave by one sixth of a cycle.
      layer.style.setProperty('--diagonal', String((((e + m) / BLOCK) % 6) / 6 - 1))
      cell.prepend(layer)
      paintWork(id)
    }
    // New claims join the wave already in progress.
    if (changed) {
      const pulses = world.getAnimations({ subtree: true }).filter(a => a instanceof CSSAnimation && a.animationName === 'build-wave')
      const start = pulses.find(a => a.startTime != null)?.startTime
      if (start != null) for (const pulse of pulses) if (pulse.startTime == null) pulse.startTime = start
    }
    active = working
    drawLines()
    updatePortraits()
    for (const [id, box] of surveys)
      if (!tiles.has(id)) {
        box.remove()
        surveys.delete(id)
      }
    for (const [id, c] of tiles) {
      const box =
        surveys.get(id) ??
        el('button', { type: 'button', className: 'survey-work', onclick: () => on.survey(id) }, boundary.cloneNode(true))
      if (box.dataset.user !== c.user) {
        box.dataset.user = c.user
        box.querySelector('.contributors')?.remove()
        box.append(el('span', { className: 'contributors' }, portrait(c.user, true)))
      }
      box.title = 'Survey under construction · @' + c.user
      box.setAttribute('aria-label', box.title)
      surveys.set(id, box)
    }
    const count = active.size + surveys.size,
      caption = count + ' under construction'
    const status = $('#working')
    if (status.textContent !== caption) status.textContent = caption
    status.hidden = !count
    pill = count ? el('button', { type: 'button', className: 'pill', onclick: () => fly(0) }, caption) : null
    crew.replaceChildren(...surveys.values(), ...(pill ? [pill] : []))
    draw()
    return changed
  }
  function positionClaims() {
    const close = cam.w < 9000
    for (const [tile, box] of surveys) {
      box.hidden = !close
      const [e, m] = blockOrigin(tile + '_a1')
      Object.assign(box.style, {
        left: X(e) + 'px',
        top: Y(m + 1000) + 'px',
        width: (1000 * D) / cam.w + 'px',
        height: (1000 * D) / cam.w + 'px',
      })
    }
    if (!pill) return
    pill.hidden = close
    if (close) return
    // At city scale the entire grid is selectable. Dock the summary below the caption.
    if (cam.w < 70000) {
      const caption = $('#board .caption')
      pill.style.left = 'var(--pad)'
      pill.style.top = `${caption.offsetTop + caption.offsetHeight + clear.offsetHeight + 28}px`
      return
    }
    const [x, y, w] = [X(mid[0]), Y(mid[1]), pill.offsetWidth],
      far = cam.w > 480000
    pill.style.left = `${far ? Math.max(6, x - w - 14) : clamp(x - w / 2, 6, W - w - 6)}px`
    pill.style.top = `${far ? y : y + markerRadius() + 20}px`
  }

  // ---- moving
  function sync(force = false) {
    const off = (s: Stop) => Math.abs(Math.log(s.w / cam.w)),
      i = stops.reduce((a, s, k) => (off(s) < off(stops[a]) ? k : a), 0)
    if (i === stop && !force) return
    stop = i
    on.stop(i)
  }
  function fly(i: number, ms?: number, opening = false) {
    if (!opening) halt()
    const a = { ...cam },
      me = (flight = ++runs),
      t0 = performance.now(),
      time = calm.matches ? 1 : (ms ?? 500 + Math.abs(Math.log(stops[i].w / a.w)) * 330)
    over = null
    const step = (t: number) => {
      if (flight !== me) return
      // Claims and the drawer dimensions can still change while flying in.
      const z = landing ?? stops[i],
        u = clamp((t - t0) / time, 0, 1),
        v = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2,
        w = a.w * (z.w / a.w) ** v,
        // the centre moves with the width, so that the place one flies to stays still on the screen
        f = Math.abs(z.w - a.w) < 1 ? 1 - v : (z.w - w) / (z.w - a.w)
      cam = u === 1 ? { e: z.e, n: z.n, w: z.w } : { e: z.e + (a.e - z.e) * f, n: z.n + (a.n - z.n) * f, w }
      sync()
      draw()
      if (u < 1) requestAnimationFrame(step)
      else {
        flight = 0
        if (opening) endIntro(true)
      }
    }
    requestAnimationFrame(step)
  }
  function endIntro(arrived: boolean) {
    if (!intro) return
    intro = false
    landing = undefined
    on.introEnd(arrived)
  }
  /** Whoever touches the map takes over from a running flight. */
  const halt = () => {
    clearTimeout(timer)
    endIntro(false)
    if (flight) runs++
    flight = 0
  }
  const at = (e: { clientX: number; clientY: number }) => {
      const r = map.getBoundingClientRect()
      return [e.clientX - r.left - map.clientLeft, e.clientY - r.top - map.clientTop] as [number, number]
    },
    from = (x: number, y: number) => [cam.e + ((x - W / 2) / D) * cam.w, cam.n - ((y - H / 2) / D) * cam.w]
  function zoom(x: number, y: number, f: number) {
    halt()
    const w = clamp(cam.w * f, Math.min(500, stops[0].w * 0.7), WIDEST),
      [e, m] = from(x, y)
    cam = { e: e - ((x - W / 2) / D) * w, n: m + ((y - H / 2) / D) * w, w }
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
    pinchX = 0,
    pinchY = 0
  map.addEventListener(
    'wheel',
    e => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        zoom(...at(e), Math.exp(clamp(e.deltaY, -60, 60) * 0.012))
        return
      }
      // Unmodified wheel and trackpad gestures keep scrolling the page.
    },
    { passive: false },
  )
  map.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') halt()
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
      geo.title = h.kreis?.n ?? (h.id ? on.district(h.id) + (h.tile ? ' · Select this 1 km² square' : '') : '')
      geo.style.cursor = h.tile ? 'pointer' : ''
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
      const x0 = (p[0] + q[0]) / 2,
        y0 = (p[1] + q[1]) / 2
      if (spread && d > 0) {
        zoom(pinchX, pinchY, spread / d)
        cam.e -= ((x0 - pinchX) * cam.w) / D
        cam.n += ((y0 - pinchY) * cam.w) / D
      }
      pinchX = x0
      pinchY = y0
      spread = d
      dragged = true
    } else if (e.pointerType === 'mouse' && (dragged || Math.hypot(x - grab.x, y - grab.y) > 5)) {
      dragged = true
      map.classList.add('drag')
      cam.e = grab.e - ((x - grab.x) / D) * cam.w
      cam.n = grab.n + ((y - grab.y) / D) * cam.w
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
      else halt()
    },
    true,
  )
  geo.addEventListener('click', e => {
    halt()
    const h = hit(...at(e))
    if (h.kreis) h.kreis.k === FIRST ? fly(0) : on.kreis(h.kreis)
    else if (h.id && b.blocks[h.id]) fly(0)
    else if (h.tile) on.survey(h.tile)
    else if (h.id) on.bare(h.id)
  })
  $('#zin').onclick = () => zoom(W / 2, H / 2, 0.55)
  $('#zout').onclick = () => zoom(W / 2, H / 2, 1.8)

  function resize() {
    W = map.clientWidth || W
    H = map.clientHeight || H
    D = Math.min(W, H)
    const home = stops[0],
      atHome = Math.abs(cam.w - home.w) < 1
    // Frame the centre with the surrounding survey grid. Keep blocks tappable on phones.
    home.w = side / (W < 700 && H > W ? 0.78 : 0.66)
    home.n = N0 + side * 0.46
    if (atHome) cam = { e: home.e, n: home.n, w: home.w }
    draw()
  }
  resize()
  new ResizeObserver(resize).observe(map)
  let timer = 0
  function begin() {
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      if (intro && !flight) fly(0, 4900, true)
    }, 620)
  }
  function replay() {
    halt()
    intro = true
    const { e, n, w } = stops[3]
    cam = { e, n, w }
    sync()
    draw()
    begin()
  }
  // Reduced motion and direct task links start in Münster.
  if (!intro) cam = { e: stops[0].e, n: stops[0].n, w: stops[0].w }
  sync(true)
  void document.fonts?.ready.then(draw)
  void drawModel($<HTMLCanvasElement>('canvas', world), b, base)
    .then(paint => {
      preview = paint
      for (const id of active.keys()) paintWork(id)
    })
    .catch(e => console.error(e))
  if (intro) {
    // Begins with all of Germany and flies down to the first streets, once the map can be seen: so the aim needs no words.
    const io = new IntersectionObserver(
      l => {
        if (!l.some(q => q.intersectionRatio >= 0.5)) return
        io.disconnect()
        begin()
      },
      { threshold: 0.5 },
    )
    io.observe(map)
  }
  function shade() {
    const dim = (id: string) => (level !== null && b.blocks[id].level !== level) || !!(matches && !matches.has(id))
    for (const [k, c] of cells) c.classList.toggle('dim', dim(k))
    drawLines()
    draw()
  }
  return {
    stops,
    get entering() {
      return intro
    },
    halt,
    clearLanding() {
      landing = undefined
    },
    visible(id: string, left: number, top: number, right: number, bottom: number) {
      const [e, m] = blockOrigin(id)
      return X(e) >= left && Y(m + BLOCK) >= top && X(e + BLOCK) <= right && Y(m) <= bottom
    },
    // Frame the visible builds within the portion of the map left free by the list.
    frame(ids: string[], left: number, top: number, right: number, bottom: number) {
      const origins = ids.map(id => blockOrigin(id))
      const east = origins.map(p => p[0]),
        north = origins.map(p => p[1])
      const x0 = Math.min(...east),
        x1 = Math.max(...east) + BLOCK
      const y0 = Math.min(...north),
        y1 = Math.max(...north) + BLOCK
      // Leave some streets around the builds, even if they all share one neighbourhood.
      const scale = Math.max((x1 - x0) / Math.max(1, right - left), (y1 - y0) / Math.max(1, bottom - top), 2250 / D)
      const view = { e: (x0 + x1 + (W - left - right) * scale) / 2, n: (y0 + y1 + (top + bottom - H) * scale) / 2, w: D * scale }
      if (intro) {
        landing = view
        return
      }
      halt()
      cam = view
      sync()
      draw()
    },
    progress,
    replay,
    redraw() {
      drawLines()
      updatePortraits()
      draw()
    },
    // Search results zoom in. For a direct selection, only pan enough to reveal a clipped square.
    locate(id?: string, recenter = true) {
      for (const [k, c] of cells) c.classList.toggle('located', k === id)
      drawLines()
      target = undefined
      if (id) {
        halt()
        const tile = /^\d+_\d+$/.test(id),
          [e, m] = blockOrigin(tile ? id + '_a1' : id),
          half = tile ? 500 : BLOCK / 2
        target = { e, m, size: half * 2 }
        if (recenter) {
          cam = { e: e + half, n: m + half, w: tile ? 1900 : 950 }
          sync()
        } else {
          const metresPerPixel = cam.w / D,
            size = target.size / metresPerPixel,
            x = X(e),
            y = Y(m + target.size),
            top = W <= 700 ? 80 : 12,
            bottom = W <= 700 ? 12 : 94
          if (size + 24 <= W) cam.e += (x - clamp(x, 12, W - size - 12)) * metresPerPixel
          if (size + top + bottom <= H) cam.n += (clamp(y, top, H - size - bottom) - y) * metresPerPixel
        }
      }
      draw()
    },
    targetCenter() {
      if (!target) return
      const { e, m, size } = target
      return { x: X(e + size / 2) / W, y: Y(m + size / 2) / H }
    },
    filter(ids: Set<string> | null) {
      matches = ids
      shade()
    },
    fly,
    working: () => [...active.keys()],
    setClaims,
    updateCredits,
    highlight,
    creditsFor: (id: string) => credits.get(id),
    select(id?: string) {
      for (const [k, c] of cells) c.classList.toggle('sel', k === id)
      drawLines()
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
