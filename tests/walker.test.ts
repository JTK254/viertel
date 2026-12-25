// Somebody on foot at full speed: walls, parked cars, kerbs and steps, without a browser.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { MeshBVH } from 'three-mesh-bvh'
import type { Avatar } from '../engine/avatar.ts'
import type { Fleet } from '../engine/fleet.ts'
import type { Input } from '../engine/input.ts'
import { Hurry, PACE, stickPace } from '../engine/pace.ts'
import { Physics } from '../engine/physics.ts'
import { follow } from '../engine/view.ts'
import { Walker } from '../engine/walker.ts'
import type { World } from '../engine/world.ts'

const FAST = PACE.woman.fast,
  DT = 1 / 60
/** A flat world with boxes in it: middle x, z, width, depth, and from which height to which. */
function place(boxes: number[][], cars: object[] = []) {
  const g = mergeGeometries(
      [[125, -125, 250, 250, -1, 0], ...boxes].map(([x, z, w, d, lo, hi]) =>
        new THREE.BoxGeometry(w, hi - lo, d).translate(x, (lo + hi) / 2, z),
      ),
    ),
    bvh = new MeshBVH(g),
    block = { e: 0, n: 0, bvh, reach: new THREE.Box3(new THREE.Vector3(0, -20, -250), new THREE.Vector3(250, 20, 0)) },
    world = {
      origin: [0, 0],
      blockAt: (e: number, n: number) => (e >= 0 && e < 250 && n >= 0 && n < 250 ? block : undefined),
      pos: (e: number, n: number, h = 0) => new THREE.Vector3(e, h, -n),
      map: (p: THREE.Vector3) => [p.x, -p.z],
      heightAt: () => 0,
      surfaceUnder: () => 0,
    } as unknown as World,
    body = { root: new THREE.Object3D(), step: 0, update() {}, footfall: () => false } as unknown as Avatar,
    w = new Walker(body, new Physics(world), world, { around: () => cars } as unknown as Fleet)
  w.place(new THREE.Vector3(100, 0.01, -100), Math.PI / 2)
  return w
}
/** Runs towards +x, turned by `a`, and tells where and how fast it went. */
function run(w: Walker, seconds: number, a = 0, pace = FAST) {
  const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)),
    out: { t: number; x: number; y: number; z: number; v: number; seen: number; grounded: boolean }[] = []
  for (let t = DT; t <= seconds; t += DT) {
    w.update(DT, dir, pace, false)
    out.push({ t, x: w.pos.x, y: w.pos.y, z: w.pos.z, v: w.speed, seen: w.avatar.root.position.y, grounded: w.grounded })
  }
  return out
}

test('up to speed and down again in about a third of a second', () => {
  for (const pace of [PACE.man.run, PACE.woman.run]) {
    const w = place([]),
      up = run(w, 1.5, 0, pace).find(r => r.v > pace * 0.95)!
    assert.ok(up.t > 0.25 && up.t < 0.45, `${pace} m/s after ${up.t.toFixed(2)} s`)
    const from = w.pos.x
    let t = 0
    for (; w.speed > 0.2 && t < 2; t += DT) w.update(DT, new THREE.Vector3(), 0, false)
    assert.ok(t < 0.45 && w.pos.x - from < 0.9, `stops after ${t.toFixed(2)} s and ${(w.pos.x - from).toFixed(2)} m`)
  }
})
test('nobody runs through a thin wall or a parked car', () => {
  for (let a = -1.3; a <= 1.3; a += 0.13) {
    const w = place([[106, -100, 0.08, 60, 0, 3]])
    assert.ok(Math.max(...run(w, 2, a).map(r => r.x)) < 105.96 - 0.25, `through the wall at ${a.toFixed(2)}`)
    const c = place([], [{ kind: 'hatch', x: 106, y: 0, z: -100, yaw: 0 }])
    for (const r of run(c, 1.6, a * 0.1))
      assert.ok(Math.abs(r.x - 106) > 0.9 || Math.abs(r.z + 100) > 2, `inside the car at ${r.x.toFixed(2)}`)
  }
})
test('a kerb does not slow a runner down', () => {
  for (const h of [0.12, 0.15]) {
    const w = place([[130, -100, 48, 60, 0, h]]),
      r = run(w, 2.2)
    assert.ok(Math.abs(r.at(-1)!.y - h) < 0.03, `stands at ${r.at(-1)!.y.toFixed(2)} m`)
    const slow = Math.min(...r.filter(q => q.t > 0.6).map(q => q.v))
    assert.ok(slow > FAST * 0.7, `${h} m: down to ${slow.toFixed(1)} m/s`)
    // what one sees goes up smoothly
    for (let i = 1; i < r.length; i++)
      assert.ok(Math.abs(r[i].seen - r[i - 1].seen) < 0.05, `jumps by ${(r[i].seen - r[i - 1].seen).toFixed(2)} m`)
  }
})
test('no flicker on steps of any height', () => {
  for (let h = 0.05; h < 0.46; h += 0.01) {
    const w = place([[130, -100, 48, 60, 0, h]]),
      r = run(w, 2.4, 0, PACE.man.walk * 2.5)
    let turns = 0
    for (let i = 2; i < r.length; i++) if ((r[i].y - r[i - 1].y) * (r[i - 1].y - r[i - 2].y) < -1e-6) turns++
    assert.equal(turns, 0, `${h.toFixed(2)} m: up and down ${turns} times`)
    const y = r.at(-1)!.y
    assert.ok(Math.abs(y) < 0.01 || Math.abs(y - h) < 0.01, `${h.toFixed(2)} m: hangs at ${y.toFixed(2)}`)
    if (h < 0.3) assert.ok(y > h - 0.01, `${h.toFixed(2)} m is too high`)
    if (h > 0.4) assert.ok(y < 0.01, `walks up ${h.toFixed(2)} m`)
  }
})
test('steps lead up and down', () => {
  const steps = Array.from({ length: 10 }, (_, i) => [130 + i * 0.15, -100, 48 - i * 0.3, 60, 0, (i + 1) * 0.165]),
    w = place(steps),
    r = run(w, 2.6)
  assert.ok(Math.abs(r.at(-1)!.y - 1.65) < 0.05, `at ${r.at(-1)!.y.toFixed(2)} m of 1.65`)
  const d = run(w, 3.2, Math.PI)
  assert.ok(d.at(-1)!.y < 0.05, `still at ${d.at(-1)!.y.toFixed(2)} m`)
})
test('the camera does not twitch when frames take different times', () => {
  let at = 0,
    x = 0,
    last = 0
  for (let i = 0; i < 400; i++) {
    const dt = [1 / 60, 1 / 60, 1 / 30, 1 / 120][i % 4],
      was = x
    x += FAST * dt
    at = follow(at, was, x, 16, dt)
    if (i > 200) assert.ok(Math.abs(x - at - last) < 1e-6 && Math.abs(x - at - FAST / 16) < 1e-6)
    last = x - at
  }
  // after a jump to another place it arrives without swinging
  for (let i = 0; i < 60; i++) {
    const next = follow(at, x, x, 16, 1 / 60)
    assert.ok(next >= at && next <= x)
    at = next
  }
  assert.ok(x - at < 1e-5)
})
test('Enter: held for as long as wanted, tapped until the next tap or a stop', () => {
  const h = new Hurry(),
    go = (s: number, moving = true) => {
      for (let t = 0; t < s; t += DT) h.update(DT, moving)
    }
  assert.equal(h.fast, false)
  h.down('Enter', 1)
  go(1)
  assert.equal(h.fast, true, 'while held')
  h.up('Enter', 2)
  assert.equal(h.fast, false, 'a long press ends with the key')
  h.down('Enter', 3)
  h.up('Enter', 3.2)
  go(5)
  assert.equal(h.fast, true, 'a tap stays on')
  h.down('NumpadEnter', 9)
  assert.equal(h.fast, true)
  h.up('NumpadEnter', 9.1)
  assert.equal(h.fast, false, 'the second tap ends it')
  h.down('Enter', 10)
  h.up('Enter', 10.1)
  go(0.3, false)
  assert.equal(h.fast, true, 'a change of direction is no stop')
  go(1, false)
  assert.equal(h.fast, false, 'standing still ends it')
  // a key that went down on a button and comes up in the game means nothing
  h.up('Enter', 12)
  assert.equal(h.fast, false)
  h.down('Enter', 13)
  h.clear()
  h.up('Enter', 13.1)
  assert.equal(h.fast, false, 'forgotten when the window loses the keyboard')
})
test('a stick asks for more the further it is pushed', () => {
  const p = PACE.man
  let last = 0
  for (let k = 0; k <= 1.0001; k += 0.01) {
    const v = stickPace(p, k)
    assert.ok(v >= last - 1e-9 && v - last < 1)
    last = v
  }
  assert.equal(stickPace(p, 1), p.fast)
  assert.ok(Math.abs(stickPace(p, 0.35) - p.walk) < 0.01 && Math.abs(stickPace(p, 0.85) - p.run) < 0.01)
})

/** The keyboard of a page, as far as the game needs one. `on`: what the focus is on. */
async function keyboard() {
  const page = Object.assign(new EventTarget(), { look() {} }),
    pads: (object | null)[] = [],
    code = (type: string, c: string, on?: string, more = {}) => {
      const e = Object.assign(new Event(type, { cancelable: true }), { code: c, repeat: false, metaKey: false, ctrlKey: false, ...more }),
        field = { blurred: false, blur: () => (field.blurred = true), matches: (list: string) => list.includes(on!) }
      Object.defineProperty(e, 'target', {
        value: { closest: (list: string) => (on && list.includes(on.replace(/\[type=.*/, 'input')) ? field : null) },
      })
      page.dispatchEvent(e)
      return { page: !e.defaultPrevented, left: field.blurred }
    }
  Object.defineProperty(globalThis, 'window', { value: page, configurable: true })
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => pads }, configurable: true })
  const input: Input = new (await import('../engine/input.ts')).Input(new EventTarget() as HTMLElement)
  return {
    input,
    page,
    pads,
    down: (c: string, on?: string, more?: object) => code('keydown', c, on, more),
    up: (c: string, on?: string) => code('keyup', c, on),
  }
}
test('no key means anything where it is meant for something else', async () => {
  const { input, down, up } = await keyboard()
  let starts = 0
  input.onEnter = () => ((starts++, (input.enabled = true)), undefined)
  down('Enter', 'button')
  up('Enter', 'button')
  assert.equal(starts, 0, 'a button does its own thing with Enter')
  // Enter starts the game and is held for a while: that is no wish to run
  down('Enter')
  down('Enter', undefined, { repeat: true })
  assert.equal(starts, 1)
  assert.equal(input.hurry.fast, false)
  up('Enter')
  assert.equal(input.hurry.fast, false)
  // somebody types "wade" into the search of the map and presses Enter
  for (const k of ['KeyW', 'KeyA', 'KeyD', 'KeyE', 'Enter', 'Space', 'Tab'])
    assert.equal(down(k, '[type=search]').page, true, `${k} belongs to the field`)
  assert.ok(!input.x && !input.y && !input.hurry.fast && !input.hit('use') && !input.hit('map') && !input.hit('jump'))
  assert.equal(down('Escape', '[type=search]').left, true, 'Escape leaves the field')
  assert.equal(input.hit('pause'), true, 'and closes what is open')
  // the page neither scrolls nor opens a menu while somebody plays
  for (const k of ['Space', 'ArrowDown', 'AltLeft']) assert.equal(down(k).page, false)
})
test('nothing stays pressed that nobody presses', async () => {
  const { input, page, pads, down, up } = await keyboard()
  input.enabled = true
  const runs = () => input.y === 1 && input.pace(PACE.woman) === FAST,
    rests = () => input.x === 0 && input.y === 0 && input.pace(PACE.woman) === PACE.woman.run
  const hold = () => (down('KeyW'), down('Enter'))
  hold()
  assert.ok(runs())
  page.dispatchEvent(new Event('blur'))
  assert.ok(rests(), 'the window lost the keyboard')
  hold()
  input.clear()
  up('Enter')
  up('KeyW')
  assert.ok(rests(), 'keys let go in the menu')
  // a Mac says nothing about W while Command is down
  hold()
  down('MetaLeft', undefined, { metaKey: true })
  up('MetaLeft')
  assert.ok(rests(), 'Command')
  const pad = {
    connected: true,
    mapping: 'standard',
    axes: [0, -1, 0, 0],
    buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === 1, value: +(i === 1) })),
  }
  pads.push(pad)
  input.pollPad(DT)
  assert.ok(runs())
  pads.length = 0
  input.pollPad(DT)
  assert.ok(rests(), 'the gamepad went away')
})
test('handbrake and horn work for as long as somebody holds them: with a key, on a gamepad or with a thumb', async () => {
  const { input, page, pads, down, up } = await keyboard(),
    each = (['jump', 'horn'] as const).map((a, i) => ({ a, key: ['Space', 'KeyH'][i], button: [0, 11][i] })),
    /** What the game does at the end of a frame. */
    frame = () => (input.hit('jump'), input.hit('horn')),
    pad = (pressed: number[]) => ({
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i), value: +pressed.includes(i) })),
    }),
    box = new EventTarget(),
    thumb = (on: EventTarget, type: string, pointerId: number, does?: string) => {
      const e = Object.assign(new Event(type, { cancelable: true }), { pointerId })
      Object.defineProperty(e, 'target', { value: { dataset: { do: does } } })
      on.dispatchEvent(e)
    }
  input.enabled = true
  input.enablePads(box as HTMLElement)
  for (const { a, key, button } of each) {
    const other = a === 'jump' ? 'horn' : 'jump',
      held = (yes: boolean, how: string) => {
        for (let i = 0; i < 3; i++) {
          assert.equal(input.holds(a), yes || (how === 'a tap' && !i), `${a}, ${how}`)
          assert.equal(input.holds(other), false)
          frame()
        }
      }
    held(false, 'nothing')
    down(key)
    held(true, 'key')
    up(key)
    held(false, 'key let go')
    down(key)
    up(key)
    held(false, 'a tap')
    pads.push(pad([button]))
    input.pollPad(DT)
    held(true, 'gamepad')
    pads[0] = pad([])
    input.pollPad(DT)
    held(false, 'button let go')
    pads[0] = pad([button])
    input.pollPad(DT)
    pads.length = 0
    input.pollPad(DT)
    frame()
    held(false, 'gamepad gone')
    // two thumbs; the one that lets go somewhere else on the page is the one that counts
    thumb(box, 'pointerdown', 1, a)
    thumb(box, 'pointerdown', 2)
    thumb(page, 'pointerup', 2)
    held(true, 'thumb')
    thumb(page, 'pointercancel', 1)
    held(false, 'thumb lifted')
    thumb(box, 'pointerdown', 3, a)
    input.clear()
    held(false, 'a menu opened')
  }
})
