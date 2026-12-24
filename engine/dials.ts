// How the game talks to the sound of the car: dials that are always set to something, and news that happen once.
import type { CarKind } from '../kit/cars.ts'

export const DIALS = [
  /** Engine: turns per minute, load −1 … 1, fuel, starter, gear (−1 is reverse). */
  'rpm',
  'load',
  'fuel',
  'starter',
  'gear',
  /** Road: m/s, place in GROUNDS, how much front and rear tyres slide, brake, handbrake, share of the wheels that touch the ground. */
  'speed',
  'ground',
  'front',
  'rear',
  'brake',
  'hand',
  'touch',
  /** Blow to the front and the rear springs, 0 … 1. Changes its sign with every new one. */
  'joltF',
  'joltR',
  /** Bodywork sliding along something, 0 … 1: how hard and how fast. */ 'scrape',
  /** The listener: in the car or not; metres to bonnet and tail pipe and where they are, −1 left … 1 right; 1 straight behind the car, −1 in
   *  front of it; height above the road; metres to the walls on both sides; how narrow the place is, 0 a field … 1 a courtyard. */
  'inside',
  'noseAt',
  'nosePan',
  'tailAt',
  'tailPan',
  'behind',
  'height',
  'wallL',
  'wallR',
  'shut',
] as const
export type Dial = (typeof DIALS)[number]
export const DIAL = Object.fromEntries(DIALS.map((k, i) => [k, i])) as Record<Dial, number>
/** Another car, a door (does it shut, in how many seconds), a knock (0 … 1, −1 left … 1 right, was it another car), the horn. */
export type News =
  | [what: 'car', kind: CarKind, plate: number]
  | [what: 'door', shuts: boolean, after: number]
  | [what: 'crash', hard: number, pan: number, car: boolean]
  | [what: 'horn', on: boolean]
/** Kinds of ground that sound different. */
export const GROUNDS = ['smooth', 'sett', 'slab', 'gravel', 'soft', 'water', 'plank'] as const
export type Ground = (typeof GROUNDS)[number]
