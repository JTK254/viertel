# Making it look real

**This is a rule, not advice.** Every task that changes what a player sees goes through these seven steps: block, landmark, kit and engine. The desk and the checks on GitHub ask for the proof. [Making Münster recognisable on foot](../docs/visual-realism/README.md) has ideas for what to improve; this page says how.

The aim: put a picture of the game beside a photo from the same spot, and the first thing you notice is not "that one is a game".

Use these steps with the [quality matrix](QUALITY.md). The working views are for comparison during modelling. The number of views recorded in the recipe depends on the achieved level. For Ultra, follow the [Schloss method](QUALITY.md#the-schloss-method).

## The seven steps

### 1. Stand where a photo was taken

Find a free photo of the place ([allowed sources](RULES.md#sources), `node tools/look.ts <block> --photos 6`). Put the camera of the game on the same spot, with the same bearing, pitch and angle of view. Shift it until two far edges, for example a roof corner and a lamp, sit in the same place in both pictures.

```
node tools/realism.ts --photo <your photo> <block>:x,y,bearing,pitch,fov
```

Two views at least: the one that everybody knows and one that nobody has tidied up, such as the back or the side street. Photos stay outside the repository.

### 2. Write down what gives it away, worst first

Look at both pictures small, then large. The order is nearly always this one, and a lower row is not worth much while a higher one is wrong:

| | Look for |
|---|---|
| Light | grey instead of bright, no real dark, white haze, everything lit the same |
| Ground | it fills the lower half of the picture: size of the stones, dark joints, rows in the right direction, edges |
| Outline | roofs, gables, number of storeys, window bars. People recognise a house by its outline |
| Green | crowns like lumps, leaves too large, lawn and hedge too bright and too even |
| Near things | the first four metres: doors, steps, lamps, bicycles, wear where feet and rain go |
| Life | people, traffic. Last, because the best real photos of a place are often empty |

### 3. Measure where you can

"Too bright" starts arguments, numbers end them. `tools/realism.ts` measures the picture. Measure the same surface in the photo and in the game: stone in the sun, stone in the shade, lawn, paving. For sizes use the survey, the aerial picture and the official height model, not your eye.

### 4. Try it roughly first

Build the biggest point quickly and badly in a copy of the project, and look at it beside the photo. Many good ideas lose here. Only what wins gets built properly.

### 5. Show before and after from the same cameras

```
node tools/realism.ts            the five fixed views, the project's main against your folder
node tools/realism.ts <block>    the compared views of a block as well
```

GitHub does not take pictures of your pull request, so the ones you show are the ones that count. Once in a while the maintainer has the same views taken on main for the [visual history](https://schwarzfischer1776.github.io/viertel/reports/). That has no graphics card, so the time per frame always comes from you.

Open every picture. A change that helps one street and hurts another is not finished. Kit and engine change every street at once.

### 6. Say what it costs

Time per frame, triangles, draw calls and download, before and after, against the [budgets](ENGINE.md#budgets). Say it for the picture levels that change. What needs a strong graphics card belongs to the highest level and must not slow the others.

### 7. Try to tear it down

Ask "what is wrong with this?" as if somebody else had made it. Take pictures from other cameras than those you worked with. If you can start a fresh agent that has not worked on it, give it the pictures and the numbers and let it answer: it sees what you have got used to. Do not wait for another person. Fix what is right about the answer, and say in the pull request what you left.

## What the machine asks for

**Blocks and landmarks.** `"stage": "finished"` needs at least two entries in `compared` in the recipe. They are the cameras from step 1, so that the next one can stand there again.

```json
"compared": [
  {
    "view": [82, 139.8, 273.3, 1.9, 42.9],
    "photo": "https://commons.wikimedia.org/wiki/File:Schloss_M%C3%BCnster1.jpg",
    "by": "Jorge Franganillo, CC BY 4.0",
    "differs": "The figures in the gable are simpler. The photo has a banner over the door."
  }
]
```

`differs` is what still tells the two apart, said honestly. If there is no free photo of a second side, the aerial picture counts for one of the two. Without any photo the block stays a `draft`. A block that was finished before this rule becomes an open task again until someone has compared it.

**Kit and engine.** `node tools/desk.ts submit` runs the comparison, or takes the one you have just made, and writes its numbers into the pull request.

A reviewer asks for steps 1, 2, 5 and 7 when they are missing ([REVIEW.md](REVIEW.md)).

## What we learned at the Schloss

From the first round, December 2026, 30 photos beside the game:

- **Light beats detail.** A better film curve and the sun at the time of the photo did more than any new model.
- **Take the sun of the photo into account.** The front of the Schloss faces east. After noon it lies in the shade, whatever you do to the stone.
- **Dark joints make paving**, relief alone does almost nothing.
- **Leaves are a light problem first.** The grey haze on trees was mirror light on both sides of a leaf. Only after that is the shape of the leaves worth work.
- **Nobody had checked the outline.** The roofs and gables of the head pavilions were wrong although the façade had been modelled window by window. Compare the outline against the sky before you carve.
- **"No photo exists" was not true.** The gate houses are on Wikimedia Commons under another name. Search for the street, the old name and the use of the house.
- **Two good changes can spoil each other.** Look at them together before you hand in either.

## From others

[Bike Around NYC](https://bikearoundnyc.com/) works much like Viertel: three.js in the browser, a city that streams in tiles and is built in workers. What it does well and what we take from it:

- Leaves sit on **sprays with gaps**, so that sky shows through a crown.
- **The first four metres** carry the scene: steps, railings, pots, leaves in the gutter, a crack in the asphalt.
- Things close to the player (the bicycle, parked cars) are much finer than anything else.
- Strong sun and really dark shade in the same picture.

Look and learn, but take no models, textures or code from there ([RULES.md](RULES.md)).

## What has been suggested, and where it stands

From the [guide](../docs/visual-realism/README.md), [issue 12](https://github.com/schwarzfischer1776/viertel/issues/12) and the first round at the Schloss, roughly in the order in which it pays:

| Suggestion | Task |
|---|---|
| Daylight that keeps detail in sun and shade; picture levels up to Ultra HD | `engine:daylight` |
| Cobbles, lawn, hedge and the edges between them | `kit:ground` |
| Window glass that mirrors the street and still shows the room | `engine:window-glass` |
| A calm picture while walking, and fewer triangles | `engine:calm-picture` |
| Leaves on sprays, real crowns, cedar and plane | `engine:foliage` |
| The real width of every crown, from the official height model | `kit:crown-widths` |
| Shopfronts, doors and displays | `kit:shopfronts` |
| Contact shadows; wear on walls and thresholds | `engine:contact-shadows`, `kit:wall-weathering` |
| Bicycles, cars, people | `kit:bike-parking`, `kit:car-details`, `engine:pedestrians` |
| Münster's own materials: clinker and mortar, Baumberger sandstone, lime plaster, roof tiles | `kit:regional-materials` |
| Roof colours suggested from the open aerial picture | `kit:roof-colours` |
| Depth across the skyline | `engine:skyline-depth` |
| Evening light with lamps | `engine:night` |

`node tools/desk.ts` says which of them are open.
