// How fast people move, and how the player asks for it. Plain numbers and no browser: the pipeline that cuts the motion clips and the tests
// read them too.
export type Who = 'man' | 'woman'
export type Pace = { walk: number; run: number; fast: number }
/** Metres a second. Lena is the athlete of the two. */
export const PACE: Record<Who, Pace> = {
  man: { walk: 1.5, run: 5, fast: 8 },
  woman: { walk: 1.55, run: 5.3, fast: 8.5 },
}
/** The same on a bicycle: rolling along beside somebody on foot, on the way to work, and as if the lecture had begun. That is 45 km/h. */
export const RIDE: Pace = { walk: 3, run: 8, fast: 12.5 }
/** A stick asks by how far it is pushed: a walk, a run, and right at its edge as fast as possible. */
export function stickPace(p: Pace, push: number): number {
  const part = (a: number, b: number) => Math.min(1, Math.max(0, (push - a) / (b - a)))
  return p.walk * part(0, 0.35) + (p.run - p.walk) * part(0.35, 0.8) + (p.fast - p.run) * part(0.88, 0.97)
}

/** Longest tap, and how long somebody may stand still before a tap is forgotten. Both in seconds. */
const TAP = 0.33,
  PAUSE = 0.6
/** The key for running faster. It works while it is held. A short tap switches it on until the next tap, or until the runner stops, because
 *  the right hand is usually on the mouse. */
export class Hurry {
  private keys = new Set<string>()
  private since = 0
  private on = false
  private stood = 0
  /** A key goes down at the time `t` in seconds. Repeats of a held key do not count. */
  down(key: string, t: number) {
    if (!this.keys.size) this.since = t
    this.keys.add(key)
  }
  up(key: string, t: number) {
    if (!this.keys.delete(key) || this.keys.size) return
    this.on = t - this.since < TAP && !this.on
    this.stood = 0
  }
  /** Once a frame: is the runner moving? */
  update(dt: number, moving: boolean) {
    this.stood = moving ? 0 : this.stood + dt
    if (this.stood > PAUSE) this.on = false
  }
  /** Forgets everything: the window lost the keyboard, or the runner got into a car. */
  clear() {
    this.keys.clear()
    this.on = false
  }
  get fast() {
    return this.on || this.keys.size > 0
  }
}
