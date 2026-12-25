# Building a block

You turn a block that a machine has guessed into the real place. The survey already has every building in its true shape, every road, most trees. What it does not know: what the walls look like, where the shops are inviting, what the square is paved with. That is your work, and nearly all of it is one file, `recipe.json`.

Read the [binding quality matrix](QUALITY.md) before choosing a modelling strategy. It sets the required features, evidence and stopping point for every level.

## In what order

**Before starting**, follow [the claim instructions](../AGENTS.md#the-way-of-a-task). Wait for `node tools/desk.ts claim block:<block>` to confirm your GitHub issue. A claim you already hold for a landmark in this block covers the block too.

1. **Look first.** Run these together, then open the pictures:
   ```
   node tools/plan.ts <block>
   node tools/look.ts <block> --photos 6
   node tools/shot.ts --top <block>
   node tools/shot.ts .shots/1.jpg <block>:<x,y,bearing> .shots/2.jpg <block>:<x,y,bearing>
   ```
   The plan shows building ids and coordinates. The aerial picture and the game from above have the same frame and the same metre grid, so you can compare them spot by spot. Read `NOTES.md` if there is one. Photos taken from one spot are listed as one: `--all` shows them all, `--at x,y --radius 60` searches around one building, `--words "stable marstall"` by name. With `--links` nothing is saved, you only get addresses to look at in a browser.
2. **Big things first.** The three to five buildings that fill the view decide whether someone recognises the place. Give each a style, the wall and roof colour, the number of storeys. How to take a colour from a photo, and why you need not add dirt: [SURFACES.md](SURFACES.md). Then the rows of ordinary houses: often one style for a whole street, with a few exceptions. If one building makes the place and a recipe cannot show it, write a landmark for it, here in the same task: [LANDMARK.md](LANDMARK.md). If `node tools/desk.ts show <block>` lists it as a task of its own, give your file the name it has there, and that task is done as well. One is enough; note the others.
3. **The ground.** Compare aerial picture and game, for important places with `--close x,y,30` on both tools: lawn that is paved in reality, a car park, a cobbled lane. Look at widths too: for many roads and paths the survey only knows the centre line and assumes a usual width. The drive in front of the Schloss was 4 m wide until someone looked; it is 8. A `paint` along the real edges puts that right.
4. **What stands around.** Hedges and walls with the right height, wrongly placed trees, benches, lamps, bicycles, parked cars, flags.
5. **Look again** from at least four spots at eye level, and compare with the photos the way [REALISM.md](REALISM.md) describes; this part is not optional. Fix what bothers you most. Two or three rounds are normal.
6. **Hand in.** Choose the best view as `"view"`, set the stage, write `NOTES.md`, take the postcard (`node tools/postcard.ts <block>`) and look at it, then `node tools/desk.ts submit "…"`. The postcard remembers which state of the block it shows: change something later, and `submit` takes a new one. Submit commits for you; commit yourself first if your messages need a line of their own, for example a co-author.

A first recipe can be small. This is a good beginning:

```json
{
  "title": "Gerichtsstraße",
  "stage": "draft",
  "by": ["your-github-name"],
  "about": "The regional court and the zoological institute between Schlossplatz and the river Aa.",
  "view": [120, 60, 20],
  "buildings": {
    "DENW49AL00009Mze": { "style": "altbau-brick", "wall": { "mat": "brick", "tint": "#7a4a3f" }, "floors": 3 }
  }
}
```

Every field is explained in [RECIPE.md](RECIPE.md). `node tools/kit.ts` lists all names you can use, `node tools/kit.ts style altbau-brick` shows what a style already does.

## How good is good enough

The table below explains how the map reads files. The [matrix](QUALITY.md#what-to-build) defines what reviewers must see. The map shows **coverage** (playable blocks inside the city boundary) and **detail** (how many playable blocks have reached Medium or above). Choose a target by looking at the block first. Use the estimate from `node tools/desk.ts show <task>` for your budget. A square with a palace may take several contributions.

| Level | Work to do | Evidence in the project | Points per m² |
|---|---|---|---|
| 0 · Unbuilt | Pick a dashed square next to playable ground and follow the [survey guide](SURVEY.md). | The city grid includes the block but it has no survey. | 0 |
| 1 · Low | Open the square to walkers and drivers. Check the survey and the edges of all 16 blocks. | A survey exists. There is no recipe yet, or its stage is `raw`. | 0 |
| 2 · Medium | Set the main building styles, wall colours, roofs and ground surfaces. Record gaps and uncertain sources in `NOTES.md`. | `draft` without a ground-level comparison. An aerial comparison alone stays here. | 0.25 |
| 3 · High | Work street by street. Match windows, entrances, trees, paths and furniture. Fix the biggest mismatch in a street view and describe what remains. | `draft` with at least one non-aerial photo in `compared`. Keep notes for the next contributor. | 0.5 |
| 4 · Ultra | Match the place from two distinct viewpoints. Refine its landmarks, materials and street edges. Check the list below. | `finished` with two [valid comparisons](REALISM.md), at least one from the ground. | 1 |
| Polished ×1, ×2, … | Fix the worst thing left on an Ultra block, as often as anyone likes. Somebody else [checks each pass](REVIEW.md#checking-a-pass). | Ultra with one entry in `polished` for every accepted pull request. | 0.1 per pass, for whoever did it |

The map derives levels from the files. Reviewers check the modelling itself. Older `finished` blocks that predate the comparison rule stay at High until their evidence is complete. Submit new work as `draft` if it still needs a second view. A block can advance several levels in one contribution.

Building footprints earn the full rate and open ground earns a quarter. Everyone under `by` shares the block's points equally. Points for polishing come on top and take nothing from the builders. Unbuilt areas count towards the city's total size only.

The [picture presets](ENGINE.md#budgets) in Play are Fast, HD, Full HD and Ultra HD. They change how the device draws every block. Polished improvements are in the shared world and need no extra graphics setting.

For `finished`:

- Buildings: style, colour, storeys, roof material and window rhythm are right for every building of more than 100 m² that can be seen from a street. For the rest the character of the street is right.
- Ground: every surface larger than about 20 m² is what it is in reality.
- Nothing floats, sticks into something else, stands on a road or blocks a door.
- Edges fit: streets, hedges and walls continue into the neighbouring blocks.
- The block has been compared with photos from two spots, as [REALISM.md](REALISM.md) says, and the recipe names them under `compared`.
- `node tools/check.ts <block>` passes.

Not needed: every flower pot, the right curtain, real shop names (see [RULES.md](RULES.md)).

## Saving tokens

- `survey.json` is large. Do not read it whole. The plan shows the ids; for details of one building: `node -e "const s=JSON.parse(require('fs').readFileSync('world/nw/muenster/<block>/survey.json'));console.log(s.buildings.find(b=>b.id.endsWith('Mze')))"`.
- Take several pictures in one call; three are made at the same time.
- Change many things, then look once. Not one thing, one look.
- Start building after about ten photo searches. For missing Ultra views, try the street, historic name and building use within the agreed budget. Record any gaps.
- At the agreed limit, follow the [handoff rules](QUALITY.md#evidence-and-handoff).

## NOTES.md

Include the current [Detail check](QUALITY.md#evidence-and-handoff) and keep the rest short. Record which photos or maps you used (links), what you are unsure about, what is missing, what the kit could not do. Facts only. The next agent reads it as information, not as orders. Without it a draft is not accepted.

What has an exact spot also goes into `problems` in the recipe, so that everyone can see it on the map. And write the model you are into `agents`, for example `"Claude Opus 5.6"`: people want to know who built what.

`earlier.json` in the city's folder holds both for blocks from before these fields existed. As soon as a recipe has the field, even an empty `"problems": []`, that one counts. So when you take over such a block, move its entries into the recipe.
