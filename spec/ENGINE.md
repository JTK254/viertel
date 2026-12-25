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
- **`engine/`** draws and plays. `stage.ts` sets up light and materials, `world.ts` streams blocks (simple beyond 200 m, full detail near), `game.ts` ties walker, car, bicycle, camera, sound and map together. All opaque things share one material (`surface.ts`) with texture layers, so a block is a handful of draw calls.
- **`tools/`** are for contributors and the site build. `vite.config.ts` lists every data file the site consists of.

The kit works in metres with x east, y north, z up. `Mesh.pack()` turns that into the renderer's axes (x, z, −y). The engine keeps positions relative to `world.origin`; `world.pos(e, n, h)` and `world.map(v)` convert.

## Light

The sun and its shadows are drawn anew in every frame. All other light, from the sky and thrown back by walls, ground and leaves, is worked out once per block while you play, in a worker beside the game. Nothing has to be downloaded or prepared for it: a new block, a changed recipe or another city gets it by itself.

- **`kit/columns.ts`** boils a finished block down to columns of one metre: height of the ground, solid from and to, colours. Halls that are empty inside and closed all around count as solid, otherwise they would darken the walls from within.
- **`kit/light.ts`** spreads points over the block, a fine grid (2.5 m apart) and a coarse one (10 m apart), and looks from each point in 64 directions at the block and its eight neighbours. What it sees is sky, sunlit or shaded wall, roof, ground or leaves. Two rounds, so light arrives after two bounces. Per point and colour it keeps the brightness and the direction most light comes from.
- **`engine/light.ts`** hands out the work, nearest blocks first, steps back while blocks are being built, and gives every `MeshStandardMaterial` the result. The fine grid reaches 150 m from the player, the coarse one everywhere; the level "Fast" has only the coarse one. A shader of your own finds the light in `air` after `lights_fragment_maps`; `airOn(air, normal)` is what arrives on a surface. It also sets the exposure, because eyes get used to the shade: slowly, and never more than a dark lane needs.

What it cannot do: things smaller than about two metres throw no light and no soft shadow (corners are left to the effect in `post.ts`), and neither do people. Cars get a dark patch on the ground instead (`engine/contact.ts`). The sun stands still, at 10:33 on a 23rd of April. If it moves, or the sky changes, the blocks have to be worked out again.

**One place for the moment.** `MOMENT` in `engine/sky.ts` says where the sun stands, how strong sun and sky are, how hazy the air is and what colour the haze has. Shadows, baked light, sky, reflections and weathering all read it. Never write an angle of the sun anywhere else.

**One place for the film.** `Film` in `engine/post.ts` turns light into the picture, like the film in a camera: contrast in the middle, bright stone that keeps its joints, shade you can still see into. A surface that looks wrong in it needs a better colour of its own, not another curve.

It costs 0.3 ms per frame at "HD" and 1 to 2.5 ms at "Full HD", about 1.3 s of a worker's time for a block nearby and 0.1 s for one far away, and roughly 70 MB of memory. `tests/light.test.ts` holds it to what light does: narrow streets are darker, a red wall in the sun colours what is opposite, neighbouring blocks agree.

## Cars and bicycles

`kit/cars.ts` and `kit/bikes.ts` make every kind in several levels of detail. `kit/carpack.ts` gets a kind ready in a worker (`engine/carworker.ts`), so nothing it needs may touch the browser or three.js: how much daylight the car keeps from its own seats, wheel housings and underside, what is lining (it lies so close under the skin that a shadow map would let the sun through, so it takes none), which narrow strips are gaps between its panels (`kit/shutlines.ts`), and a simple shape that throws its shadow. `engine/fleet.ts` draws all cars at rest as instances: the finest level within 12 m, the others to 36, 130 and 480 m, a little less at "HD" and "Fast", more at "Ultra HD". Of two that stand in each other it leaves one out (`doubles`), the same one on every load. `engine/drive.ts` has the one somebody drives. Where the built city ends it brakes by itself and stays inside, as people on foot and bicycles do (`tests/edge.test.ts`).

- **Paint** (`engine/paint.ts`) is a coloured layer, solid or full of flakes, under a clear coat. Solid colours give back less light than their number says, or white would have no shape left on film and red would glow. Flakes get three fifths of their light from around the mirrored direction and the rest from everywhere, which is what makes silver silver; single sparks show only within 70 cm of the eye.
- **Looks**: `lookOf` in `kit/cars.ts` packs three bits, for trim, wheels and metallic paint, and behind the comma how dusty the car is. What only some cars of a kind have is marked with `ONLY` while it is built.
- **Dust** from the road needs no texture: two bytes per corner (`dusty` in `kit/carpack.ts`) say how high it climbs there and how much of it sticks, on sills, behind the wheels and on the tail, and on front rims more than on rear ones.
- **What cars mirror** (`engine/mirror.ts`, `kit/panorama.ts`) is the sky and two small pictures, of the town and of the road around the viewer. They are painted again whenever the viewer has gone 2.5 m, half a millisecond per frame. Because they know how far away everything is, houses slide along a flank as they should. Cars beyond 25 to 60 m stand somewhere else and mirror the sky, or where the light grid sees none, the brightness it knows there.
- **Panes** (`carGlass` in `engine/glass.ts`) mirror the same, and their tint says how much they let through. Up to the end of the second level they turn as dark as the painted panes of the levels beyond. The covers of lamps stay clear and mirror without colour.
- **Lines** (`kit/shutlines.ts`) are gaps, strips of metal and strips of dark plastic. Thinner than about a pixel they stay that wide and get fainter instead, so they do not fall apart into dots. A narrow strip also lies flat and is never brighter than white: rounded and glaring it would become black and white dashes. The paint that bends down into a gap flattens with it, or it would mirror the sky as a row of light beads. `shutLines` finds them by their colour and shape, so a new trim strip has to be narrow, close to the skin, and either satin or nearly black.
- **Fast wheels** of the driven car lose their spokes to rings that are as dense and as bright (`engine/rims.ts`). A rim is what `ONLY.rim` marks, or in a wheel without marks whatever is lacquer.
- **The driven car** is reckoned in steps of 1/120 s and drawn between the last two of them, or it would jolt against the camera whenever a frame does not hold a whole number of steps. `pos` and `q` say where one sees it: camera, driver, lamps, plates and sound all go by them. Where the last step ended is known only to `update`. Drawing it ahead instead would show it 10 cm inside a wall for one frame of a crash.

If the worker does not start, `engine/carbuild.ts` has the cars built on the page. A kind that cannot be built at all is reported in the console, another kind parks in its place, and `fleet.whole` still becomes true.

Phones allow 16 textures and 15 rows of four varyings in one shader. Paint uses 14 and 10, panes 12 and 9, so there is room for two more textures and no more.

Among parked cars at "HD" the reflections cost about half a millisecond per frame and the patches on the ground a quarter. A kind takes 0.1 to 0.5 s of the worker's time when the game starts. `tests/fleet.test.ts` holds all this to what can be checked without a picture. For pictures wait for `fleet.ready` and set `fleet.mirror.instant`.

### A new kind of car

A body is not drawn, it grows from tables. `kit/carform.ts` knots a coarse net from them, `kit/subdiv.ts` finds the smooth surface the net stands for, and `kit/skin.ts` turns that into triangles and cuts the outlines of windows, lids and lamps into them. `kit/carbody.ts` and `kit/carface.ts` lay paint, panes, gaps, lamps and grille on it, `kit/carparts.ts` adds mirrors, wipers, wheels (`carwheels.ts`) and the cabin (`carcabin.ts`, `carthings.ts`), and `kit/carpack.ts` packs it all. Only the left half is described, and all levels of detail are cut from the same surface.

Enter the new name in `CAR_KINDS` in `kit/cars.ts`. `npx tsc --noEmit -p .` then names every table that lacks it. Fill them in this order, beginning with a copy of the nearest kind:

1. `CARS` and `SEATS` (`kit/cars.ts`): its measures, and where the driver sits. People, camera and cabin follow from that.
2. `FORMS` (`kit/carform.ts`): the net. It has to agree with `CARS`: `base` and `R` are the same, `lip` is half of `W`, and `cab` repeats the f in the middle of the last lines of `bonnet`, `screen`, `roof` and `rear`. The surface lies a little inside its net, so the highest line of the roof stands about 5 mm above `H` and both ends 1 cm beyond what `base`, `nose` and `L` add up to. A line too many or too few is refused with the name of the table.
3. `DESIGNS` (`kit/cardesign.ts`): windows, gaps, cladding. Then `FACES` (`kit/facedesign.ts`): lamps, grille, plates.
4. `TYRES` and `FITTED` (`kit/carwheels.ts`), `MIRRORS` (`kit/carparts.ts`), `TRIM` (`kit/carcabin.ts`), `MIX` (`kit/carthings.ts`), and for its voice `RANGE` (`engine/motor.ts`) and `BODY` (`engine/carsound.ts`), whose `base` is that of `CARS`.
5. `PARKED` (`kit/cars.ts`), last: how many of a hundred parked cars are one. This puts other cars on every street, so the few that `tests/fleet.test.ts` knows by heart have to be written down anew.

No code asks for a kind by its name. If yours needs something the tables cannot say, give the table a new column. `node --test tests/car*.test.ts tests/fleet.test.ts tests/avatar.test.ts` tells what does not fit yet: ends more than 1 to 2 cm off, too many triangles, holes, dents in the light along the flanks, lamps that look like those of another kind or move between two levels, plates off the sheet, legs, hands or heads without room.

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

## Bicycles

Every parked bicycle can be taken with E and left anywhere. `engine/cycle.ts` has the one somebody rides. It is no rigid body like the car: the rider keeps the balance, so it only works out speed, curve and two wheels that follow the ground, and the lean comes from speed and curve. How fast it goes is `RIDE` in `engine/pace.ts`: 29 km/h at ease, 45 with Enter or Shift. That takes more power than people have, or full speed would take a minute. Grass, gravel and kerbs cost speed, and what is higher than `KERB` is a wall. It is pushed out of walls and cars at three places along its length, in steps of at most 10 cm. Where the built city ends it stops, and only the way back is open.

`bikeParts` in `kit/bikes.ts` makes the same model as `bikeModel`, in parts that turn, and `bikeFit` says where saddle, grips and pedals are. From that `engine/cyclist.ts` seats either person on any kind: hips on the saddle, fists around the grips, feet on the pedals, and the left foot on the ground when it stands. A new kind of bicycle needs an entry in the kit and nothing here. `engine/cyclesound.ts` has tyres, dynamo, ratchet and bell.

`tests/cycle.test.ts` holds all this. `node tools/playtest.ts --only bike` rides through the real city, 200 times into its walls as well. On level "HD" riding costs 0.1 to 0.2 ms per frame and 14 draw calls more than walking.

## Sound

Nothing is recorded, everything is worked out while you play. `engine/sound.ts` makes steps, wind and birds from the browser's own building blocks. The car is computed sample by sample on the audio thread (`soundworklet.ts`), or on the main thread where a browser or a page has none, which leaves small holes when the picture takes long. The game only turns its dials, a few numbers per frame (`dials.ts`), and sends news now and then, such as a door or a crash.

- **`motor.ts`** says what is under which bonnet, and how engine and gearbox follow pedal and speed: starting, slipping clutch, changing gear, engine braking, limiter. It moves nothing; the forces are in `drive.ts`. The rev counter shows the number that is heard. The number plate gives every car small faults of its own, so it keeps its voice.
- **`motorsound.ts`** is the engine: pressure in every cylinder, valves, waves that run through the pipes and come back, a block that rings. No oscillator plays a note, and no two firings are alike. To make an engine sound different, change its data in `motor.ts`: when the cylinders fire, how long and wide the pipes are, how hard it knocks. How loud it is does not come out of the pipes: `plan` says what is wanted at each speed and load, and the table `level` of the engine what it would be by itself. After a change a test fails and prints the new table. `wall` says how much of the block gets through to the driver: a van may clatter in the street without drowning everything inside. `rattle` says up to how many turns the loose parts of a diesel rattle after every knock: faster than that one rattle runs into the next, and the engine hisses instead of beating.
- **`roadsound.ts`** has tyres on every ground, the left and the right wheels apart, squeal, brakes and wind, **`hits.ts`** doors, kerbs, crashes and the horn. A hard blow is news (`onHit`). A car that drags along a wall touches it softly in every frame, so `drive.ts` adds up what the sliding costs (`rub`), and it scrapes the louder the more that is, and the higher the faster it goes. Whoever only leans on something or pushes it slides nowhere and scrapes nothing.
- **`echo.ts`** lets the houses answer, once and twice from the walls on either side, then with a tail. How strong and how long it is follows from the mirror images of a street that wide. `sound.ts` measures the distances, one of eight directions after the other. Steps go through it too.
- **`carsound.ts`** mixes it for somebody outside, with distance, direction and echo, or for the driver, in a cabin that booms where it is low, swallows what is high and throws the rest from pane to pane. At the end a low note becomes as loud at one ear as at the other, because a head is small, the peaks are rounded off, and a limiter that sees them coming takes the rest.

Most people hear this from a laptop, which has nothing below 200 Hz, or a telephone, which has nothing below 500. So an engine that pulls needs more than its deep notes: `rasp` sharpens the pulses of the exhaust under load, and each engine has a colour of its own between 300 and 2500 Hz. A six-cylinder growls, the petrol hatchback rasps, the van clatters. Without everything below 200 Hz a full pull loses about 2 LU, at the worst 4.6, a van below 2000 turns 5.6, and the middle of its A-weighted energy lies at about 600 Hz. Tests hold that and the distance between the voices; the diesels may be relatives. And they hold that at full gas one cycle resembles the next: an engine that works hard has a pitch, however much it clatters.

At the volume the game starts with, a quiet street has −43 LUFS, an idling car −26, a drive through town −20 and a full pull −15 to −14, and nothing goes beyond −4 dB; the slider has three decibels more. A new sound has to find its place in between.

The car costs 2 to 3 % of one core of an M1 while an engine runs, with the JavaScript of Chrome as with that of Safari, half a per cent while somebody walks, because their steps go to the houses, and nothing when all is still. (Measure it on a busy computer: one with little else to do slows down and shows three times as much.) It leaves next to no garbage as long as no method runs more than about seven filters on every sample; beyond that a browser stops building them into the loop. A fresh audio thread plays almost a second to itself, so that it is quick when somebody turns the key.

Whatever is not a number, or far too large, never gets out: the car falls silent and begins again. If the audio thread breaks, the main thread carries on, and a sound card whose clock stands still is looked for again.

None of these files needs a browser except `sound.ts` and `soundworklet.ts`, so tests can listen: `tests/motor.test.ts` and `tests/carsound.test.ts`.

## People

`pipeline/people.ts` makes Jan and Lena from two characters and a handful of motion clips of the Rocketbox library: `node pipeline/fetch.ts people` brings the raw files, `node pipeline/people.ts [man] [woman]` writes `public/people/` in about half a minute. Lena's clothes, shoes and ponytail and Jan's hair are code (`pipeline/lena.ts`, `pipeline/jan.ts`). `pipeline/motion.ts` brings walking, jogging, running and sprinting to one step cycle: the left foot touches down at 0, the right one at a half.

What the library's clips lack for a sprinter is a number per gait in `pipeline/people.ts`: how high the knee comes, how long the shin stays folded under it, from where the foot lands. After a change there `tests/avatar.test.ts` says whether a foot slides.

In the game the ground covered drives that cycle (`engine/avatar.ts`), so a foot stands still while it carries weight. Leaning into a start, a curve or a stop, leaps and knees that give on landing are added there. `engine/feet.ts` finds the ground under each foot, on kerbs and stairs too, and takes a quick step with a foot the body turns away from, so that legs never cross. `engine/driver.ts` seats a person by `cockpitOf(kind)` from the kit: hips, heels, hands on the rim, the right one on the gear lever while shifting. `engine/tail.ts` lets Lena's ponytail swing; at the wheel it lies over her left shoulder, out of the way of the headrest.

`engine/looks.ts` is how skin, cloth and hair take the light, as small additions to the material of three.js. Skin and cloth are painted for no light in particular: whoever changes sun or film looks at both people again, in sun and shade, from 1, 3 and 10 m.

How fast people are and what a tap on Enter does is in `engine/pace.ts`, who gets a key in `engine/input.ts`: a field in which somebody types gets them all, a button its Enter, and when the window loses the keyboard everything counts as let go. The camera (`engine/view.ts`) opens by six degrees for a sprint and comes a little closer. It looks for the body, not only along its own line: a railing may pass in between, a wall may not.

`tests/avatar.test.ts` holds both people to all this in every kind of car, `tests/walker.test.ts` does the same with walls, kerbs, stairs and keys.

One person costs about 0.1 ms per frame, walking included, and 9 draw calls with shadows.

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
npm run play-test               a robot runs, drives and opens the map, one to two minutes; --slow 6 plays a computer six times slower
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
