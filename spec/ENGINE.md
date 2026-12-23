# Kit and engine

## How a city gets on the screen

```
open data ──pipeline/──▶ survey.json ┐
                                     ├─ kit/ (in a web worker) ─▶ geometry ─ engine/ ─▶ picture
contributors ──────────▶ recipe.json ┘
             landmarks/*.ts ─ tools/landmark.ts (when the site is built) ─▶ finished parts ┘
```

- **`pipeline/`** turns official data into `survey.json`. Runs on a contributor's machine, rarely.
- **`kit/`** is pure: survey and recipe in, arrays out. No browser, no three.js, no randomness except `random(seed)`. The same code runs in the game's workers, in the checks and in the tests. `kit/block.ts` `assemble()` is the way in; `ground.ts`, `building.ts`, `furnish.ts` do the work; `mesh.ts` and `shapes.ts` are the tools.
- **`engine/`** draws and plays. `stage.ts` sets up light and materials, `world.ts` streams blocks (simple beyond 200 m, full detail near), `game.ts` ties walker, car, camera, sound and map together. All opaque things share one material (`surface.ts`) with texture layers, so a block is a handful of draw calls.
- **`tools/`** are for contributors and the site build. `vite.config.ts` lists every data file the site consists of.

The kit works in metres with x east, y north, z up. `Mesh.pack()` turns that into the renderer's axes (x, z, −y). The engine keeps positions relative to `world.origin`; `world.pos(e, n, h)` and `world.map(v)` convert.

## Budgets

Measured on a laptop, quality "Balanced", standing in the middle of Schlossplatz.

| | |
|---|---|
| Frame | 60 per second, less than 10 ms of work |
| Draw calls | under 450 with shadows |
| Triangles | under 7 million with shadows |
| A block | under 1.4 million triangles near, 60,000 far, built in under a second in a worker |
| First step into the world | under 27 MB downloaded, under 12 MB in low quality |

A change that costs time says how much, with numbers from before and after.

## Trying it out

```
npm run dev                     http://localhost:5317/play/ ; add ?go to start at once, ?q=low for the lowest quality
npm run play-test               a robot walks, drives and opens the map, about 20 seconds
npm test                        kit parts are closed and right way round, examples in the spec work
npm run types
npm run format                  one layout for all code; `submit` does it for you
node tools/check.ts --all       every block, about ten seconds
node tools/shot.ts …            still pictures; ?person=E,N,height,bearing,speed,man puts someone into them
```

`window.viertel` in the browser console holds the running game.

A change to the kit alters every city at once. Take the same four pictures before and after (Schlossplatz, a street in the old town, a housing estate, an aerial view) and put them into the pull request.

## Adding to the kit

- **A style**: a function in `kit/styles.ts` that returns what differs from `BASE`. Use the random number it gets, so that two neighbours are not twins. Write the one-line comment above it; `tools/kit.ts` shows it to others.
- **A prop**: an entry in `kit/props.ts` with `hit` (the box people bump into) and `make`. It stands at the origin and faces −y. Under 3,000 triangles.
- **A recipe field**: `kit/types.ts`, `kit/validate.ts` with a message that says what to do, the code that uses it, and `spec/RECIPE.md`. Old recipes must keep working.
- **A material**: `kit/materials.ts`, then `node pipeline/textures.ts <name>`. Sources must be CC0.
