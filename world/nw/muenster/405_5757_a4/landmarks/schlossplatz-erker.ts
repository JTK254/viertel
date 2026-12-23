import { stoneWindow } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'

const cream: Paint = { mat: 'paint', tint: '#e9ddc3' },
  red: Paint = { mat: 'paint', tint: '#9e4f42' },
  rail: Paint = { mat: 'metal', tint: '#565657' }

// The surveyed walls and roofs remain in the recipe. Distances run from
// the north end of the row, first along no. 38 and then Frauenstraße 28.
export default landmark({
  title: 'Erker und Loggien am Schlossplatz',
  sources: [
    'Geobasis NRW LoD2, Schlossplatz 38 and Frauenstraße 28',
    'https://kartaview.org/details/4007709/192',
    'https://kartaview.org/details/4007709/194',
    'https://kartaview.org/details/4007709/195',
  ],
  at: [53.27, 169.07],
  bearing: 267.568,
  z: 57.85,
  build({ fine }) {
    const out = new Part()
    const bay = new Part(),
      m = bay.m
    box(m, [0, -0.37, 0], 2.96, 0.79, 3.28, 0, cream, true)
    const sash = (w: number, sashes: number) =>
      stoneWindow(
        {
          w,
          h: 2.25,
          frame: '#ece8db',
          sashes,
          bars: [1, 1],
          transom: 0,
          fw: 0.057,
          surround: 0,
          sill: 0,
          deep: 0.046,
          trim: rail,
          room: 'home',
        },
        fine,
      )
    bay.put(sash(2.83, 3), [0, -0.84, 0.93])
    if (fine) {
      const side = sash(0.69, 1)
      for (const s of [-1, 1]) {
        bay.put(side, [1.55 * s, -0.39, 0.93], (s * Math.PI) / 2)
        box(m, [1.467 * s, -0.389, 0.89], 0.04, 0.83, 0.051, 0, rail)
        box(m, [1.465 * s, -0.8, 0.93], 0.087, 0.093, 2.29, 0, cream)
      }
      for (let j = 0; j < 26; j++) box(m, [-1.42 + j * 0.113, -0.77, 0.04], 0.023, 0.022, 0.78, 0, cream)
      box(m, [0, -0.81, 0.875], 3.02, 0.16, 0.06, 0, rail)
      box(m, [0, -0.802, 3.18], 3, 0.11, 0.08, 0, cream)
      tube(
        m,
        [
          [-1.46, -0.92, 1.27],
          [1.46, -0.92, 1.27],
        ],
        0.025,
        7,
        rail,
        true,
      )
      for (const x of [-1.4, 0, 1.4])
        tube(
          m,
          [
            [x, -0.91, 0.92],
            [x, -0.91, 1.27],
          ],
          0.02,
          6,
          rail,
        )
    }
    for (const u of [1.73, 18.3]) {
      for (const z of [4.1, 7.38]) out.put(bay, [u, 0, z])
      box(out.m, [u, -0.35, 10.66], 3.1, 0.99, 0.14, 0, rail, true)
    }
    if (fine) {
      const grille = new Part()
      for (const z of [0, 0.82]) box(grille.m, [0, -0.075, z], 1.81, 0.055, 0.038, 0, cream)
      for (let i = 0; i < 8; i++) {
        const x = -0.88 + i * 0.22
        tube(
          grille.m,
          [
            [x, -0.081, 0.02],
            [x + 0.11, -0.081, 0.82],
            [x + 0.22, -0.081, 0.02],
          ],
          0.018,
          6,
          cream,
        )
      }
      for (const x of [-0.88, 0.88]) box(grille.m, [x, -0.033, 0], 0.038, 0.133, 0.85, 0, cream)
      for (const u of [5.87, 10.01, 14.15]) for (const z of [4.56, 7.84]) out.put(grille, [u, 0, z])
    }
    const balcony = new Part()
    box(balcony.m, [0, -0.49, 0], 2.29, 1.09, 0.135, 0, cream, true)
    box(balcony.m, [0, -0.985, 0.125], 2.21, 0.076, 0.78, 0, red)
    for (const s of [-1, 1]) {
      box(balcony.m, [s * 1.07, -0.47, 0.125], 0.071, 1.02, 0.78, 0, red)
      if (fine) for (const d of [0.04, 0.99]) box(balcony.m, [s * 1.099, -d, 0.09], 0.037, 0.04, 1.01, 0, rail)
    }
    if (fine)
      tube(
        balcony.m,
        [
          [-1.1, 0, 1.09],
          [-1.1, -0.99, 1.09],
          [1.1, -0.99, 1.09],
          [1.1, 0, 1.09],
        ],
        0.033,
        8,
        rail,
      )
    for (const z of [3.38, 6.19, 9]) out.put(balcony, [36.29, 0, z])
    box(out.m, [36.29, -0.46, 11.56], 2.47, 1.08, 0.14, 0, cream, true)
    return out
  },
})
