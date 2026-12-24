# Kit and engine

## How a city gets on the screen

```
open data ──pipeline/──▶ survey.json ┐
                                     ├─ kit/ (in a web worker) ─▶ geometry ─ engine/ ─▶ picture
contributors ──────────▶ recipe.json ┘
             landmarks/*.ts ─ tools/landmark.ts (when the site is built) ─▶ finished parts ┘
```

- **`pipeline/`** turns official data into `survey.json`. Runs on a contributor's machine, rarely.
- **`kit/`** is pure: survey and recipe in, arrays out. No browser, no three.js, no randomness except `random(seed)`. The same code runs in the game's workers, in the checks and in the tests. `kit/block.ts` `assemble()` is the way in; `ground.ts`, `rows.ts` (which way cobbles lie), `roads.ts`, `building.ts`, `furnish.ts` do the work; `mesh.ts` and `shapes.ts` are the tools.
- **`engine/`** draws and plays. `stage.ts` sets up light and materials, `world.ts` streams blocks (simple beyond 200 m, full detail near), `game.ts` ties walker, car, camera, sound and map together. All opaque things share one material (`surface.ts`) with texture layers, so a block is a handful of draw calls.
- **`tools/`** are for contributors and the site build. `vite.config.ts` lists every data file the site consists of.

The kit works in metres with x east, y north, z up. `Mesh.pack()` turns that into the renderer's axes (x, z, −y). The engine keeps positions relative to `world.origin`; `world.pos(e, n, h)` and `world.map(v)` convert.

## Light

The sun and its shadows are drawn anew in every frame. All other light, from the sky and thrown back by walls, ground and leaves, is worked out once per block while you play, in a worker beside the game. Nothing has to be downloaded or prepared for it: a new block, a changed recipe or another city gets it by itself.

- **`kit/columns.ts`** boils a finished block down to columns of one metre: height of the ground, solid from and to, colours. Halls that are empty inside and closed all around count as solid, otherwise they would darken the walls from within.
- **`kit/light.ts`** spreads points over the block, a fine grid (2.5 m apart) and a coarse one (10 m apart), and looks from each point in 64 directions at the block and its eight neighbours. What it sees is sky, sunlit or shaded wall, roof, ground or leaves. Two rounds, so light arrives after two bounces. Per point and colour it keeps the brightness and the direction most light comes from.
- **`engine/light.ts`** hands out the work, nearest blocks first, steps back while blocks are being built, and gives every `MeshStandardMaterial` the result. The fine grid reaches 150 m from the player, the coarse one everywhere; the level "Fast" has only the coarse one. A shader of your own finds the light in `air` after `lights_fragment_maps`; `airOn(air, normal)` is what arrives on a surface. It also sets the exposure, because eyes get used to the shade: slowly, and never more than a dark lane needs.

What it cannot do: things smaller than about two metres throw no light and no soft shadow (corners are left to the effect in `post.ts`), and neither do cars and people. The sun stands still, at 10:33 on a 23rd of April. If it moves, or the sky changes, the blocks have to be worked out again.

**One place for the moment.** `MOMENT` in `engine/sky.ts` says where the sun stands, how strong sun and sky are, how hazy the air is and what colour the haze has. Shadows, baked light, sky, reflections and weathering all read it. Never write an angle of the sun anywhere else.

**One place for the film.** `Film` in `engine/post.ts` turns light into the picture, like the film in a camera: contrast in the middle, bright stone that keeps its joints, shade you can still see into. A surface that looks wrong in it needs a better colour of its own, not another curve.

It costs 0.3 ms per frame at "HD" and 1 to 2.5 ms at "Full HD", about 1.3 s of a worker's time for a block nearby and 0.1 s for one far away, and roughly 70 MB of memory. `tests/light.test.ts` holds it to what light does: narrow streets are darker, a red wall in the sun colours what is opposite, neighbouring blocks agree.

## Surfaces

The picture inside a material is neutral, the recipe's tint gives the colour, and `engine/wear.ts` adds what weather and use leave behind: patches, streaks, moss, cracks, a shade for every stone. Marks in exact places, such as streaks under a sill or tar joints in a street, come from the kit as a thin extra layer on nearby blocks (`kit/stains.ts`). The rules it follows and how to extend it: [SURFACES.md](SURFACES.md).

It costs about half a millisecond per frame at "HD" and 0.5 to 2 ms at "Full HD", one draw call per block nearby, about 0.1 s when the game starts, and nothing to download.

**Cobbles** are the one surface the texture does not know as a whole. The material `cobbles` holds the shape of ninety stones and, where other materials keep the shade of their corners, their height. `engine/setts.ts` lays the rows in any order, shifts each by its own amount and gives every stone a colour from a small picture with one dot per stone. The whole pattern comes again after 435 m, and every block counts its stones from a place that lies whole repeats away (`kit/rows.ts`), so the rows of a square go on from one block to the next. At "Full HD" and "Ultra HD" (`relief` in `QUALITY`) the shader also feels out the relief up to 15 m from the eye, less the flatter you look, with a little sun shade in the joints.

What cobbles, lawn and hedge cost on the Schlossplatz, in milliseconds per frame:

| | HD | Full HD | Ultra HD |
|---|---|---|---|
| opening view | 0.2 | 0.6 | 0.9 |
| looking down at the stones | 0.2 | 1.2 | 1.8 |

Which stones the texture holds is written once, in `SETTS` in `kit/materials.ts`; after a change there run `node pipeline/textures.ts cobbles`. It is a picture of the ground: for a wall of rough stones take `sett-small`.

## Budgets

The menu offers four picture levels. In code, saved settings and tools they keep their short names; the table `QUALITY` in `engine/post.ts` says what each one contains, and a new effect gets a line there.

| In the menu | In code | For | Work per frame |
|---|---|---|---|
| Fast | `low` | phones, older computers | under 6 ms at 1600 × 900 |
| HD | `medium` | most laptops | under 10 ms at 1600 × 900 |
| Full HD | `high` | a good graphics card; what computers start with | under 12 ms at 2560 × 1440 |
| Ultra HD | `ultra` | a strong graphics card | under 16 ms at 2560 × 1440 |

The sizes are windows on a screen with one pixel per point. On finer screens a level draws more, up to its own limit of pixels (`pixels` in the table), and a higher level is never less sharp than the one below. If frames still take too long, the game gives up sharpness by itself, step by step, and takes it back when there is room (`adapt` in `engine/game.ts`). At 2560 × 1440 Full HD needs up to 1.5 GB of graphics memory and Ultra HD up to 2 GB.

Ultra HD may be expensive, but not for nothing: whatever it adds has to be visible in a picture beside Full HD. The other three must not pay for it.

The rest is measured on a laptop, level "HD", standing in the middle of Schlossplatz.

| | |
|---|---|
| Frame | 60 per second, less than 10 ms of work |
| Draw calls | under 450 with shadows |
| Triangles | under 7 million with shadows |
| A block | under 1.4 million triangles near, 60,000 far, built in under a second in a worker |
| First step into the world | under 27 MB downloaded, under 12 MB at "Fast" |

A change that costs time says how much, with numbers from before and after.

## Trying it out

```
npm run dev                     http://localhost:5317/play/ ; add ?go to start at once, ?q=low, medium, high or ultra for the picture level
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
