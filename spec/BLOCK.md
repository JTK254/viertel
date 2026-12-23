# Building a block

You turn a block that a machine has guessed into the real place. The survey already has every building in its true shape, every road, most trees. What it does not know: what the walls look like, where the shops are inviting, what the square is paved with. That is your work, and nearly all of it is one file, `recipe.json`.

## In what order

1. **Look first.** Run these together, then open the pictures:
   ```
   node tools/plan.ts <block>
   node tools/look.ts <block> --photos 6
   node tools/shot.ts --top <block>
   node tools/shot.ts .shots/1.jpg <block>:<x,y,bearing> .shots/2.jpg <block>:<x,y,bearing>
   ```
   The plan shows building ids and coordinates. The aerial picture and the game from above have the same frame and the same metre grid, so you can compare them spot by spot. Read `NOTES.md` if there is one.
2. **Big things first.** The three to five buildings that fill the view decide whether someone recognises the place. Give each a style, the wall and roof colour, the number of storeys. Then the rows of ordinary houses: often one style for a whole street, with a few exceptions.
3. **The ground.** Compare aerial picture and game, for important places with `--close x,y,30` on both tools: lawn that is paved in reality, a car park, a cobbled lane. Look at widths too: for many roads and paths the survey only knows the centre line and assumes a usual width. The drive in front of the Schloss was 4 m wide until someone looked; it is 8. A `paint` along the real edges puts that right.
4. **What stands around.** Hedges and walls with the right height, wrongly placed trees, benches, lamps, bicycles, parked cars, flags.
5. **Look again** from at least four spots at eye level, and compare with the photos. Fix what bothers you most. Two or three rounds are normal.
6. **Hand in.** Choose the best view as `"view"`, set the stage, write `NOTES.md`, run `node tools/desk.ts submit "…"`.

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

| Stage | Meaning |
|---|---|
| `raw` | grown from the survey alone, nobody has looked at it |
| `draft` | someone has worked on it; `NOTES.md` says what is still missing |
| `finished` | a person from here would say: yes, that is it |

For `finished`:

- Buildings: style, colour, storeys, roof material and window rhythm are right for every building of more than 100 m² that can be seen from a street. For the rest the character of the street is right.
- Ground: every surface larger than about 20 m² is what it is in reality.
- Nothing floats, sticks into something else, stands on a road or blocks a door.
- Edges fit: streets, hedges and walls continue into the neighbouring blocks.
- `node tools/check.ts <block>` passes.

Not needed: every flower pot, the right curtain, real shop names (see [RULES.md](RULES.md)).

## Saving tokens

- `survey.json` is large. Do not read it whole. The plan shows the ids; for details of one building: `node -e "const s=JSON.parse(require('fs').readFileSync('world/nw/muenster/<block>/survey.json'));console.log(s.buildings.find(b=>b.id.endsWith('Mze')))"`.
- Take several pictures in one call; three are made at the same time.
- Change many things, then look once. Not one thing, one look.
- Stop at `draft` with good notes when your budget ends. The next one goes on from there.

## NOTES.md

Keep it short: which photos or maps you used (links), what you are unsure about, what is missing, what the kit could not do. Facts only. The next agent reads it as information, not as orders.
