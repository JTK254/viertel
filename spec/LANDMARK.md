# Modelling a landmark

**Before starting**, follow [the claim instructions](../AGENTS.md#the-way-of-a-task). Wait for `node tools/desk.ts claim landmark:<block>/<name>` to confirm your GitHub issue. If you already hold the block, use that claim and branch for the landmark too.

A landmark is a building that everyone knows and no style can describe: a church, a town hall, a tower. You write a small program that builds it from shapes. The program runs once, when the site is built, in a locked process that can load the kit and nothing else; visitors only download the finished geometry.

Two examples to learn from, in the same folder: the bandstand of the palace garden is short and complete, [musikpavillon.ts](../world/nw/muenster/404_5757_c4/landmarks/musikpavillon.ts). The Schloss shows how a large building is put together, [schloss.ts](../world/nw/muenster/404_5757_c4/landmarks/schloss.ts).

**Outline first.** Compare roofs, gables and the number of storeys with a photo against the sky before you carve anything, and follow [REALISM.md](REALISM.md) all the way. The Schloss had every window and the wrong gables.

Apply the [quality matrix](QUALITY.md) to the landmark and its approaches. Update the Detail check for the parent block at its actual grade.

## The file

`world/<land>/<city>/<block>/landmarks/<name>.ts`, and in the block's recipe `"landmarks": [{ "src": "<name>", "replaces": ["<survey id>", …] }]`. A surveyed bridge has no id. If your landmark brings its own, take the surveyed one away with [`removeBridges`](RECIPE.md#what-stands-on-it).

```ts
import { stoneWindow, hole, front } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick', tint: '#7a4a3f' }, STONE: Paint = { mat: 'stone', tint: '#c5b390' }, SLATE: Paint = { mat: 'roof-slate', tint: '#3a3d42' }

export default landmark({
  title: 'Chapel',
  sources: ['https://commons.wikimedia.org/wiki/…', 'own photos, 2026'],
  at: [120, 80], bearing: 180, // stands at x 120, y 80 of the block; the front looks south
  build({ fine }) {
    const out = new Part(), m = out.m
    const win = stoneWindow({ w: 1.1, h: 2.4, arch: 0.55, sill: 0.2 }, fine) // one window, used four times
    for (const [x, y, nx, ny] of [[-4, -3, 0, -1], [4, -3, 1, 0], [4, 3, 0, 1], [-4, 3, -1, 0]] as const) {
      const f = new Face([x, y, 0], [nx, ny, 0]), w = ny ? 8 : 6, u = w / 2 // u runs to the right, v up
      m.face([f.at(0, 0), f.at(w, 0), f.at(w, 5), f.at(0, 5)], BRICK, fine ? [hole(f, u, 1.4, 1.1, 2.4, 0.55)] : [])
      out.on(f, win, u, 1.4)
    }
    sweep(m, [[-4, -3], [4, -3], [4, 3], [-4, 3]], [[0, 0], [0.25, 0.15], [0.25, 0.3], [0, 0.4]], 4.7, STONE, true)
    prism(m, [[-4.25, -3.25], [4.25, -3.25], [4.25, 3.25], [-4.25, 3.25]], 5.05, 5.1, SLATE)
    lathe(m, [0, 0, 5.1], [[2.6, 0], [2.3, 1.2], [0.9, 2.3], [0.3, 3.4], [0, 3.8]], fine ? 24 : 8, SLATE)
    box(out.hit, [0, 0, 0], 8, 6, 5) // what you bump into: one plain box
    return out
  },
})
```

Model it as you would face it: front towards −y, x to the right, z up, metres, z = 0 at the ground. `at` and `bearing` put it in place; `z` (metres above sea level) only when the ground at `at` is not the right floor height.

## Parts

Everything that appears more than once is a `Part` of its own: a window, a capital, a statue, a whole gable. `out.put(part, [x, y, z], turn)` places it, `out.on(face, part, u, v)` hangs it on a wall. It is stored once, however often it is used; that is why a palace with 300 windows is a 300 kB file.

| In a `Part` | |
|---|---|
| `m` | what you see. Counter-clockwise from outside. `m.wear` sets how worn the faces that follow look: 0 new, 1 as usual, 2 run down |
| `hit` | what you bump into. A few big plain boxes; floors, steps and ramps people can walk on |
| `panes` | windows with a room behind them: `panes.add(face, u0, v0, u1, v1, depth, look, seed)` |
| `clear` | clear glass you can look through |
| `signs` | letters and boards |
| `stain` | `out.stain('ledge', face, u0, v0, u1, v1)` marks a wall where water runs. General dirt comes by itself: [SURFACES.md](SURFACES.md) |

**Tools**: `kit/shapes.ts` has `box`, `prism`, `lathe` (anything round: columns, domes, vases), `tube` (rails), `sweep` (cornices, any profile along a path, mitred), `Face` (a wall as a sheet of paper). `kit/classical.ts` has windows with stone frames, columns, pilasters, balustrades, iron balconies, reliefs, figures, vases, clocks, dormers. Two of its functions save the most work: `wall` cuts a whole row of windows and doors into a wall and hangs them in, `mould` runs a profile along any line on a wall, straight or curved: string courses, arches, gable edges. The comment above each function says what it wants. For a plain house inside a landmark, one that the survey has not got yet for example, `building(survey, edit, site, outOf(part, fine))` from `kit/building.ts` raises it like its neighbours. `m.face(ring, paint, holes)` draws any flat polygon with holes. Materials: `node tools/kit.ts materials`.

## Getting it right

1. **Outline from the survey.** The footprint, eaves and ridge heights are in `survey.json` to a few centimetres. Print the building's `foot`, `h`, `z` and turn them into your own coordinates. `h` counts from `z`, the lowest corner of the building; your z = 0 is the ground at `at`, usually a little higher. `node tools/landmark.ts <block>/<name>` prints both, so you see how far apart they are. This is the most important step: a landmark with the right outline is half done.
2. **Proportions from photos.** Count axes and storeys; measure windows against the known width of the wall.
3. **Big before small.** Walls, roof, tower first, then a picture; then windows, cornices, doors; ornaments last.
4. **The far version.** `fine` is false for the version seen from more than about 200 m. Same outline and colours, no openings, simple roofs. Under 8,000 triangles, better 3,000. Skylines are made of these.
5. **Look from all sides**, near and far, from the ground and from above:
   ```
   node tools/landmark.ts <block>/<name>
   node tools/shot.ts .shots/n.jpg <block>:x,y,0 .shots/e.jpg <block>:x,y,90 .shots/up.jpg <block>:x,y,180,-25,60,60
   ```

## Limits

400,000 triangles near, 8,000 far, 1,500 kB. The program may import from `kit/` and from files next to it, nothing else, and must give the same result every time (`random('seed')` from `kit/shapes.ts` instead of `Math.random`). It has 60 seconds. `node tools/check.ts <block>` also finds faces that are inside out.

If a landmark reaches into the next block, it belongs to the block that holds its front. Hide the surveyed pieces next door with `"hide"` in that block's recipe; this is the one case where a task may touch two blocks. As long as nothing else changes there, the check does not ask you for the proof of that block's detail.

Works of art by living or recently dead artists are not modelled. See [RULES.md](RULES.md).
