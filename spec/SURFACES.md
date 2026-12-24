# Surfaces that look real

A wall in one flat colour looks like a model, however good its shape is. What makes it real is what happened to it: rain, moss, tyres, feet, a repair. The kit adds most of that by itself, the same way in every block. What it cannot know is the material, the colour and how well a place is looked after. That is your part.

## What every block gets by itself

| Where | What |
|---|---|
| everywhere | lighter and darker patches a few metres, thirty metres and, on the ground, over a hundred metres wide, so that nothing repeats |
| walls | streaks below sills, ledges and eaves, a splashed and mossy foot, dark undersides, faded patches |
| roofs | streaks, moss (more of it to the north) |
| slabs, clinker, tiles, stone blocks | every single piece has a shade of its own |
| cobbles | grey, brown, reddish, bluish and a few nearly black stones, sunken joints with moss. The rows cross the lane and turn with it, on a square they lie straight, go with its edges and carry on in the next block, a gutter lies lengthwise |
| streets | wheel tracks, tar joints, cracks, mended trenches, manholes, oil under parked cars, dirt and drains in the gutter |
| lawns | tufts, dry and lush patches, thin grass along paths; the edge wanders a hand's breadth over the paving, with a little soil |
| painted iron and wood | clean, with faint brush marks. Blisters and rust only where a recipe asks for a `wear` of 1.5 or more |

Every house gets its own amount, drawn from its id: neighbours were painted in different years. On average the dirt makes a view two to four percent darker, a street of asphalt about ten. So what you write in the recipe is very nearly what you get.

**Not included:** paths trodden across a lawn, puddles, fallen leaves, graffiti, and everything only one place has.

## What you decide

**1. The material comes before the colour.** Smooth plaster in brick red is still not brick. Look at a close photo: do you see joints, and how large are the pieces? `node tools/kit.ts materials` and `node tools/kit.ts surfaces` list what there is.

**2. The colour comes from photos.** `tint` is the average colour of the clean surface in neutral light, without its shadows. The pictures inside the materials are neutral, so the tint is exactly what comes out. The game adds sun, shade and dirt. Do not put them into the tint a second time.

A photo is not a measurement. In the sun a wall is too light and too yellow, in the shade too dark and too blue, and every camera brightens as it likes. So:

- Take a day with clouds, or a wall in even light. Pick from the middle of the surface, not from an edge, and average over a few pieces.
- Compare with something in the same photo and the same light whose colour you know, and correct your colour by the same amount:

  | | about |
  |---|---|
  | fresh asphalt | `#3b3b3b` |
  | old asphalt | `#616161` |
  | bare soil | `#5a4632` |
  | new concrete | `#c2c2c0` |
  | clean white paint | `#e6e6e2` |

- Use two or three photos from different days. If they disagree, take the one in the middle.
- Differences between neighbours matter more than exact values. If the frames are lighter than the wall in every photo, they must be lighter in the game.
- Outdoors nothing is pure black, pure white or as bright as a toy. Stay between about `#282828` and `#e8e8e8`. Red brick is `#7a4a3f`, not `#c03020`.
- Aerial pictures are good for roofs and ground, not for walls.
- Do not turn a tint until one view looks nice. The light can change later, the wall stays the same.

**3. How worn it is.** Usually leave this out. Set `wear` where a photo shows clearly that a building is different:

| `wear` | |
|---|---|
| 0 | finished this year |
| 0.5 | well looked after |
| 1 | as usual |
| 1.5 | not painted for twenty years |
| 2 | run down |

```json
{ "style": "altbau-plaster", "wall": { "mat": "plaster", "tint": "#ddd0b4" }, "wear": 0.4, "sides": { "N": { "wear": 1.4 } } }
```

A whole street with the same number looks wrong, so set it for the exceptions. For a landmark write `"landmarks": [{ "src": "schloss", "wear": 0.6 }]`. Inside its program `m.wear = 0.2` holds for the faces that follow, for example a new copper roof on an old tower.

**4. What only this place has.** A strip of new paving, a red cycle path, a lawn that is really bare soil: `paint` with its own `s` and `tint`, see [RECIPE.md](RECIPE.md#ground).

**Look at it both ways.** With `clean=1` the game shows plain colours without any dirt. If a colour is wrong there, it is the tint; if it is wrong only without it, it is the wear.

```
node tools/shot.ts .shots/dirt.jpg <block>:x,y,bearing
node tools/shot.ts --query clean=1 .shots/clean.jpg <block>:x,y,bearing
```

## Rules for dirt

They hold when you add stains to a landmark, and even more when you change the kit.

1. **Every mark has a cause.** Water runs down from an edge. Moss grows where it stays damp: in joints, at the foot of a wall, on the north side. Tyres run in lanes. Feet cut corners. If you cannot name the cause, leave it out.
2. **Quiet.** Nobody should notice it at first glance, but everybody should miss it when it is gone. Wide things change by a fifth at most, narrow ones by up to two fifths. Münster is well looked after.
3. **Not everywhere.** Streaks below every window look like a curtain. Let them come in some places and stay away in others.
4. **Several sizes at once.** One size of patches alone looks like camouflage.
5. **As much light as dark.** Otherwise the whole city gets darker and every colour picked from a photo is wrong.
6. **Sharp where people built, soft where nature works.** The edge of a mended trench is straight. The edge of moss is not.
7. **Look from three distances:** two metres, twenty metres, from the air. And in sun and shade.

What went wrong first, so that you need not try it again: cracks made from noise look like contour lines on a map; they have to wander and branch. Moss with soft edges looks like a smear; it needs grain and has to start in the joints. Asphalt that shines like a smooth plate gets as light as the slabs beside it.

## How it is made

Two layers, both in `engine/wear.ts`, fed by one small picture of noise that is drawn when the game starts.

- **Weather** is part of the shader for everything opaque and reaches landmarks too. The table `SHOWS` says for each material how much it shows of patches, dirt, moss and stains. `PIECES` in `kit/materials.ts` says how a drawn texture is divided, so that every stone gets its shade.
- **Stains** are marks in exact places. The kit lays them as thin quads (`kit/stains.ts`) that only darken what is below them, and only in the close version of a block: `kit/building.ts` puts them under sills and ledges, `kit/ground.ts` along kerbs and lawns, `kit/roads.ts` on streets. In a landmark, `wall` and `stoneWindow` from `kit/classical.ts` bring theirs along, and `out.stain('ledge', face, u0, v0, u1, v1)` adds one.

**A new material** needs a row in `SHOWS`. **A new kind of stain** needs a name in `STAINS`, a branch with its shape and colour in `stainMaterial()`, and the place in the kit that lays it. `a` and `b` run from 0 to 1 across and along the quad, `vUv` counts metres.

Before and after a change take the same views: the four from [ENGINE.md](ENGINE.md#trying-it-out), one street from two metres, one roof from above. Put them side by side. `tests/wear.test.ts` holds the wear to its rules: as much light as dark, no streaks over windows, lanes stay on the road.
