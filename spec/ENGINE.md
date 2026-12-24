# Kit and engine

## How a city gets on the screen

```
open data ──pipeline/──▶ survey.json ┐
                                     ├─ kit/ (in a web worker) ─▶ geometry ─ engine/ ─▶ picture
contributors ──────────▶ recipe.json ┘
             landmarks/*.ts ─ tools/landmark.ts (when the site is built) ─▶ finished parts ┘
```

- **`pipeline/`** turns official data into `survey.json`. Runs on a contributor's machine, rarely.
- **`kit/`** is pure: survey and recipe in, arrays out. No browser, no three.js, no randomness except `random(seed)`. The same code runs in the game's workers, in the checks and in the tests. `kit/block.ts` `assemble()` is the way in; `ground.ts`, `roads.ts`, `building.ts`, `furnish.ts` do the work; `mesh.ts` and `shapes.ts` are the tools.
- **`engine/`** draws and plays. `stage.ts` sets up light and materials, `world.ts` streams blocks (simple beyond 200 m, full detail near), `game.ts` ties walker, car, camera, sound and map together. All opaque things share one material (`surface.ts`) with texture layers, so a block is a handful of draw calls.
- **`tools/`** are for contributors and the site build. `vite.config.ts` lists every data file the site consists of.

The kit works in metres with x east, y north, z up. `Mesh.pack()` turns that into the renderer's axes (x, z, −y). The engine keeps positions relative to `world.origin`; `world.pos(e, n, h)` and `world.map(v)` convert.

## Light

The sun and its shadows are drawn anew in every frame. All other light, from the sky and thrown back by walls, ground and leaves, is worked out once per block while you play, in a worker beside the game. Nothing has to be downloaded or prepared for it: a new block, a changed recipe or another city gets it by itself.

- **`kit/columns.ts`** boils a finished block down to columns of one metre: height of the ground, solid from and to, colours.
- **`kit/light.ts`** spreads points over the block, a fine grid (2.5 m apart) and a coarse one (10 m apart), and looks from each point in 64 directions at the block and its eight neighbours. What it sees is sky, sunlit or shaded wall, roof, ground or leaves. Two rounds, so light arrives after two bounces. Per point and colour it keeps the brightness and the direction most light comes from.
- **`engine/light.ts`** hands out the work, nearest blocks first, steps back while blocks are being built, and gives every `MeshStandardMaterial` the result. The fine grid reaches 150 m from the player, the coarse one everywhere; quality "Low" has only the coarse one. A shader of your own finds the light in `air` after `lights_fragment_maps`; `airOn(air, normal)` is what arrives on a surface. It also sets the exposure, because eyes get used to the shade.

What it cannot do: things smaller than about two metres throw no light and no soft shadow (corners are left to the effect in `post.ts`), and neither do cars and people. The sun stands still. If it moves, or the sky changes, the blocks have to be worked out again: `lightOf` in `engine/sky.ts` is where sun and sky come from.

It costs 0.3 ms per frame at "Balanced" and 1 to 2.5 ms at "High", about 1.3 s of a worker's time for a block nearby and 0.1 s for one far away, and roughly 70 MB of memory. `tests/light.test.ts` holds it to what light does: narrow streets are darker, a red wall in the sun colours what is opposite, neighbouring blocks agree.

## Surfaces

The picture inside a material is neutral, the recipe's tint gives the colour, and `engine/wear.ts` adds what weather and use leave behind: patches, streaks, moss, cracks, a shade for every stone. Marks in exact places, such as streaks under a sill or tar joints in a street, come from the kit as a thin extra layer on nearby blocks (`kit/stains.ts`). The rules it follows and how to extend it: [SURFACES.md](SURFACES.md).

It costs about half a millisecond per frame at "Balanced" and 0.5 to 2 ms at "High", one draw call per block nearby, about 0.1 s when the game starts, and nothing to download.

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

A change to the kit or the engine alters every city at once. It follows [REALISM.md](REALISM.md): `node tools/realism.ts` takes the fixed views before and after and measures them, `submit` puts the numbers into the pull request. Look at a housing estate as well.

## Adding to the kit

- **A style**: a function in `kit/styles.ts` that returns what differs from `BASE`. Use the random number it gets, so that two neighbours are not twins. Write the one-line comment above it; `tools/kit.ts` shows it to others.
- **A prop**: an entry in `kit/props.ts` with `hit` (the box people bump into) and `make`. It stands at the origin and faces −y. Under 3,000 triangles.
- **A recipe field**: `kit/types.ts`, `kit/validate.ts` with a message that says what to do, the code that uses it, and `spec/RECIPE.md`. Old recipes must keep working.
- **A material**: `kit/materials.ts`, then `node pipeline/textures.ts <name>`. Sources must be CC0. How it weathers is a row in `SHOWS` in `engine/wear.ts`.
- **A stain**: see [SURFACES.md](SURFACES.md#how-it-is-made).
