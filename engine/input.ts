// Keyboard, mouse, touch and gamepad, folded into one small set of wishes.
import { Hurry, stickPace, type Pace } from './pace.ts'
export type Action = 'use' | 'jump' | 'view' | 'horn' | 'map' | 'pause' | 'reset'
const KEYS: Record<string, Action> = {
  KeyE: 'use',
  KeyF: 'use',
  Space: 'jump',
  KeyC: 'view',
  KeyH: 'horn',
  KeyM: 'map',
  Tab: 'map',
  KeyR: 'reset',
  KeyP: 'pause',
  // the menu has the list of all keys
  F1: 'pause',
  Escape: 'pause',
}
const ENTER = new Set(['Enter', 'NumpadEnter']),
  /** Keys that would scroll the page, move the focus or open the browser's own menu. */
  PAGE = /^(Tab|Space|F1|Arrow.*|Alt.*)$/
export class Input {
  /** Held keys by code. */ held = new Set<string>()
  /** Enter, for running faster. */ hurry = new Hurry()
  private hits = new Set<Action>()
  lookX = 0
  lookY = 0
  zoom = 0
  /** Sticks, −1…1: x right, y forward. */ stick = { x: 0, y: 0 }
  touch = false
  private pad = { jump: false, horn: false, run: false }
  /** What thumbs rest on, by the number the browser gives each. */ private thumbs = new Map<number, Action>()
  enabled = false
  lastLook = 0
  /** Enter outside the game, when it is not meant for a button or a field; the same from a gamepad. */ onEnter: () => void = () => {}
  private el: HTMLElement
  constructor(el: HTMLElement) {
    this.el = el
    window.addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey) return
      const at = (e.target as HTMLElement)?.closest?.('button, a, select, textarea, input') as HTMLInputElement | null | undefined
      if (at?.matches('textarea, [type=search], [type=text]')) {
        // somebody is typing. Escape leaves the field, and then does what it always does
        if (e.code !== 'Escape') return
        at.blur()
      } else if (at && (PAGE.test(e.code) || ENTER.has(e.code))) return // buttons and sliders work as on every page
      if (PAGE.test(e.code)) e.preventDefault()
      if (!e.repeat && KEYS[e.code]) this.hits.add(KEYS[e.code])
      this.held.add(e.code)
      if (ENTER.has(e.code) && !e.repeat) this.enabled ? this.hurry.down(e.code, e.timeStamp / 1000) : this.onEnter()
    })
    window.addEventListener('keyup', e => {
      this.held.delete(e.code)
      this.hurry.up(e.code, e.timeStamp / 1000)
      // a Mac tells nobody about keys that come up while Command is down
      if (/^(Meta|OS)/.test(e.code)) this.release()
    })
    window.addEventListener('blur', () => this.release())
    el.addEventListener('click', () => {
      if (this.enabled && !this.touch && !document.pointerLockElement)
        void (el.requestPointerLock() as unknown as Promise<void> | undefined)?.catch?.(() => {})
    })
    window.addEventListener('mousemove', e => {
      if (!this.enabled) return
      if (document.pointerLockElement === el || (e.buttons & 1 && e.target === el)) this.look(e.movementX, e.movementY)
    })
    el.addEventListener(
      'wheel',
      e => {
        if (this.enabled) {
          this.zoom += Math.sign(e.deltaY)
          e.preventDefault()
        }
      },
      { passive: false },
    )
    el.addEventListener('contextmenu', e => e.preventDefault())
  }
  private look(x: number, y: number) {
    this.lookX += Math.max(-150, Math.min(150, x))
    this.lookY += Math.max(-150, Math.min(150, y))
    this.lastLook = performance.now()
  }
  press(a: Action) {
    this.hits.add(a)
  }
  hit(a: Action) {
    const h = this.hits.has(a)
    this.hits.delete(a)
    return h
  }
  /** As if every key and stick had been let go. A key that is still down reports again by itself. */
  release() {
    this.held.clear()
    this.hurry.clear()
    this.thumbs.clear()
    this.stick.x = this.stick.y = 0
  }
  clear() {
    this.release()
    this.hits.clear()
    this.lookX = this.lookY = this.zoom = 0
  }
  down(...c: string[]) {
    return c.some(k => this.held.has(k))
  }
  get x() {
    return Math.max(-1, Math.min(1, this.stick.x + (this.down('KeyD', 'ArrowRight') ? 1 : 0) - (this.down('KeyA', 'ArrowLeft') ? 1 : 0)))
  }
  get y() {
    return Math.max(-1, Math.min(1, this.stick.y + (this.down('KeyW', 'ArrowUp') ? 1 : 0) - (this.down('KeyS', 'ArrowDown') ? 1 : 0)))
  }
  /** Metres a second somebody on foot should move at. */
  pace(p: Pace) {
    const push = Math.min(1, Math.hypot(this.stick.x, this.stick.y)),
      fast = this.hurry.fast || this.pad.run || this.down('ShiftLeft', 'ShiftRight')
    if (this.down('AltLeft', 'AltRight', 'CapsLock')) return p.walk
    return push ? (fast ? p.fast * push : stickPace(p, push)) : fast ? p.fast : p.run
  }
  /** Whether somebody keeps it pressed, with a key, a thumb or on a gamepad. A tap counts too, even one that is over before the next frame. */
  holds(a: 'jump' | 'horn') {
    return this.hits.has(a) || this.pad[a] || [...this.thumbs.values()].includes(a) || [...this.held].some(k => KEYS[k] === a)
  }
  releaseMouse() {
    if (document.pointerLockElement) document.exitPointerLock()
  }
  lockMouse() {
    if (!this.touch && this.enabled) void (this.el.requestPointerLock() as unknown as Promise<void> | undefined)?.catch?.(() => {})
  }
  /** Buttons for thumbs, each with an action in `data-do`. */
  enablePads(el: HTMLElement) {
    el.addEventListener('pointerdown', e => {
      const a = (e.target as HTMLElement).dataset?.do as Action | undefined
      if (!a) return
      this.press(a)
      this.thumbs.set(e.pointerId, a)
      e.preventDefault()
    })
    // a thumb may slide off the button before it lets go
    for (const end of ['pointerup', 'pointercancel'] as const) window.addEventListener(end, e => this.thumbs.delete(e.pointerId))
  }
  /** Left half of the screen is a stick, right half turns the view, buttons sit on top. */
  enableTouch(ring: HTMLElement, knob: HTMLElement) {
    this.touch = true
    let sid = -1,
      lid = -1,
      sx = 0,
      sy = 0,
      px = 0,
      py = 0
    this.el.addEventListener(
      'touchstart',
      e => {
        for (const t of e.changedTouches)
          if (t.clientX < innerWidth * 0.45 && sid < 0) {
            sid = t.identifier
            sx = t.clientX
            sy = t.clientY
            ring.style.cssText = `display:block;left:${sx}px;top:${sy}px`
          } else if (lid < 0) {
            lid = t.identifier
            px = t.clientX
            py = t.clientY
          }
        e.preventDefault()
      },
      { passive: false },
    )
    this.el.addEventListener(
      'touchmove',
      e => {
        for (const t of e.changedTouches)
          if (t.identifier === sid) {
            const dx = t.clientX - sx,
              dy = t.clientY - sy,
              l = Math.max(1, Math.hypot(dx, dy) / 56)
            this.stick.x = dx / 56 / l
            this.stick.y = -dy / 56 / l
            knob.style.transform = `translate(${dx / l}px,${dy / l}px)`
          } else if (t.identifier === lid) {
            this.look((t.clientX - px) * 2.2, (t.clientY - py) * 2.2)
            px = t.clientX
            py = t.clientY
          }
        e.preventDefault()
      },
      { passive: false },
    )
    const end = (e: TouchEvent) => {
      for (const t of e.changedTouches)
        if (t.identifier === sid) {
          sid = -1
          this.stick.x = this.stick.y = 0
          ring.style.display = 'none'
          knob.style.transform = ''
        } else if (t.identifier === lid) lid = -1
    }
    this.el.addEventListener('touchend', end)
    this.el.addEventListener('touchcancel', end)
  }
  private old: boolean[] = []
  private padStick = false
  pollPad(dt: number) {
    const g = navigator.getGamepads?.().find(p => p?.connected && p.mapping === 'standard')
    if (!g) {
      // it went away, perhaps with its stick pushed
      if (this.old.length) {
        this.release()
        this.pad.jump = this.pad.horn = this.pad.run = this.padStick = false
        this.old = []
      }
      return
    }
    const dz = (v: number) => (Math.abs(v) < 0.14 ? 0 : v),
      b = g.buttons.map(x => x.pressed),
      edge = (i: number, a: Action) => {
        if (b[i] && !this.old[i]) this.hits.add(a)
      }
    const x = dz(g.axes[0]),
      y = -dz(g.axes[1]),
      gas = g.buttons[7]?.value - g.buttons[6]?.value
    if (x || y || gas || this.padStick) {
      this.stick.x = x
      this.stick.y = Math.abs(gas) > 0.05 ? gas : y
      this.padStick = !!(x || y || gas)
    }
    const lx = dz(g.axes[2]),
      ly = dz(g.axes[3])
    if (lx || ly) this.look(lx * dt * 1100, ly * dt * 800)
    if (!this.enabled && [0, 9].some(k => b[k] && !this.old[k])) {
      this.old = b
      this.onEnter()
      return
    }
    edge(3, 'use')
    edge(0, 'jump')
    edge(9, 'pause')
    edge(8, 'map')
    edge(11, 'horn')
    edge(4, 'view')
    this.pad.jump = b[0]
    this.pad.horn = b[11]
    this.pad.run = b[1] || b[10]
    this.old = b
  }
}
