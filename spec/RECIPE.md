# recipe.json

Everything is optional except `title` and `stage`. Lengths in metres, x east and y north from the block's south-west corner, heights above the ground at that spot, bearings in compass degrees. `node tools/check.ts <block>` explains every mistake; `node tools/format.ts <block>` tidies the file.

## Head

| Field | Example | |
|---|---|---|
| `title` | `"Schlossplatz, forecourt"` | what people here call it, up to 60 characters |
| `stage` | `"draft"` | `raw`, `draft`, `finished` |
| `by` | `["octocat"]` | GitHub names; `submit` adds yours |
| `agents` | `["Claude Opus 5.6"]` | `submit` adds your model to the block’s credits. For a manual PR, append the name and version or `"by hand"`. Keep earlier credits. Polishing uses the pass below. |
| `polished` | `[{ "date": "2027-01-09", "by": "octocat", "agent": "Claude Opus 5.6", "pr": 71, "what": "Steps at the main door" }]` | one entry for every [polishing pass](QUALITY.md#polished) since Ultra, oldest first: the day, who did it with which model (or `by hand`), the number of the pull request, and what got better in up to 120 characters. Only ever add to the end |
| `about` | one or two sentences | shown on the map |
| `view` | `[120, 60, 20]` | where the postcard is taken: x, y, bearing, then if needed pitch, field of view, eye height. x and y may lie up to 250 m outside |
| `compared` | `[{ "view": [82, 142, 274], … }]` | up to 8 views that were put beside a real photo ([REALISM.md](REALISM.md)). `finished` needs two, one of them not an aerial picture. `view` as above |
| … `photo`, `by` | `"https://commons.wikimedia.org/…"`, `"Octo Cat, CC BY 4.0"` | a link to Wikimedia Commons, Mapillary or KartaView with photographer and licence. Or a text that starts with `own photo` or `aerial picture`, then `by` may be missing |
| … `differs` | `"The figures in the gable are simpler."` | what still tells game and photo apart, 15 to 400 characters |
| `problems` | `[[174, 121, "green", "The great cedar is a thin conifer."]]` | what you know is wrong or missing, at its exact spot: x, y, then `light`, `ground`, `outline`, `green`, `near` or `life` as in [REALISM.md](REALISM.md#2-write-down-what-gives-it-away-worst-first), then up to 160 characters. Each becomes a pin on the start page. Take it out when it is put right |

## Buildings

`"buildings": { "<id>": { … } }`. The ids are on the plan. Name a `style` and change what differs:

```json
{ "style": "altbau-plaster", "wall": { "mat": "plaster", "tint": "#e6d7bd" }, "floors": 4, "win": { "w": 1.1, "h": 2 }, "dormers": "gable" }
```

| Field | |
|---|---|
| `style` | from `node tools/kit.ts styles`. Without one, the kit guesses from size, roof and use |
| `wall`, `base`, `trim`, `roof`, `doorPaint` | a material name, or `{ "mat": "brick", "tint": "#7a4a3f" }`. `base` is the plinth, `null` for none; `baseH` its height |
| `ground`, `storey`, `lift` | height of the ground floor, of the floors above, and of the ground floor over the street |
| `floors` | number of full storeys; worked out from the height when left out |
| `bay`, `edge` | distance between window axes, and from the corner to the first window |
| `win`, `winGround`, `winTop` | windows in general, on the ground floor, on the top floor (below) |
| `surround` | `none`, `sill`, `lintel`, `frame`, `arch`, `keystone` |
| `quoins`, `course`, `cornice`, `pilasters`, `bands` | corner stones; string course `none`/`ground`/`all`; cornice `none`/`simple`/`rich`; a pilaster about every n metres (0 none); light bands between the storeys |
| `eave`, `verge`, `gutter`, `parapet` | how far the roof stands out, colour of the gutter or `null`, height of the parapet on flat roofs |
| `chimneys`, `dormers`, `skylights` | how many; `none`/`shed`/`gable`/`flat`; share of places with a roof window (0 to 1) |
| `balconies`, `shutters` | share of window axes with a balcony, on the sides away from the street (0 to 1); shutter colour or `null` |
| `wear` | dirt, rain streaks and moss: 0 like new, 1 as usual, 2 run down. Left out, every house gets its own amount. See [SURFACES.md](SURFACES.md) |
| `door` | `panel`, `glass`, `grand`, `garage`, `gate`, `none` |
| `glazed` | frame colour; turns the whole building into a glasshouse |
| `shop` | `[{ "name": "Kaffee am Tor" }]` replaces invented shop names, from left to right. `[]` means no shops in an arcade |
| `arcade` | the ground floor opens into a passage behind piers and arches, see below. `null` for none |
| `gable` | `none`, `stepped`, `curved`, `triangular`: a gable wall in front of the roof on the street side |
| `gableH`, `gableAt` | height of its top above the street; where along the front the top stands, seen from the street (0 left edge, 1 right edge). Without them it stands just over the ridge, and it is never lower than the roof behind it |
| `sides` | the same fields for one side only: `"sides": { "S": { … } }` with `N NE E SE S SW W NW`. That means every wall that looks this way, also the short ones of a projecting middle. For one single wall, name a point on it instead: `"sides": { "44.5,12": { … } }` |

A window: `w`, `h` opening; `sill` its height over the floor; `sashes` side by side; `transom` where a cross bar splits off the top (0.7 = at 70 %, 0 = none); `bars` `[columns, rows]` in each sash; `frame` colour, `fw` frame width; `deep` how far it sits back; `arch` rise of the arch (0 straight, half the width = round); `room` behind it: `home`, `office`, `shop`, `hall`, `dark`.

A side can also list its openings exactly. That switches off the automatic windows there:

```json
{ "sides": { "S": {
  "rows": [ { "z": 1, "n": 6, "from": 2, "to": 30, "w": 2.6, "h": 3, "arch": 1.3 }, { "z": 6, "at": [4.5, 9, 13.5], "w": 0.9, "h": 1.2 } ],
  "doors": [ { "at": 16, "kind": "grand", "w": 2.4, "h": 3.4 } ]
} } }
```

`z` is the lower edge above the ground floor; `n` openings are spread evenly between `from` and `to`, or `at` names each axis. Distances run from the left corner of that wall, seen from outside, and every wall that looks this way gets the same rows. An opening needs 0.15 m of wall at both sides and 0.25 m above; one that does not fit is left out, and `node tools/check.ts <block>` tells you where.

### Arcades and gables

```json
{ "style": "gable-arcade", "wall": { "mat": "dressed", "tint": "#a3977e" }, "gable": "stepped", "gableH": 19, "arcade": { "depth": 3.5, "arch": "round", "pier": 0.8, "n": 3, "column": true } }
```

`depth` runs from the street to the shop windows, `arch` is `round`, `pointed` or `flat`, `pier` the width of a pier. Only if you know better than the kit: `n` number of openings, `h` their height, `"column": true` round columns between them, `"vault": true` groin vaults instead of a flat ceiling. What you leave out comes from the style. Lamps, shop windows, name boards and rain pipes come by themselves; `"surround": "keystone"` also gives the arches a keystone, and a green `gutter` gives a triangular gable a copper verge.

- On the building itself both fields mean its **street front**. For another front, or an arcade that turns a corner, name the sides: `"sides": { "W": { "arcade": {} }, "S": { "arcade": {} } }`. A side named here takes over what the building has. If it is to have only one of the two, write `"gable": "none"` or `"arcade": null` there. Never open a wall that leans on a neighbour.
- Houses side by side join into one passage by themselves, also across the edge of a block. Where the row stops, the last arch looks into the side street or at the neighbour's wall.
- Old houses are often several buildings in the survey: a shallow one over the arcade and a deep one behind. Give all of them the same entry. Only the part on the street gets arcade and gable, and the passage ends at its back wall. If a part lies in the next block, give it the same entry there.
- A front part without a surveyed roof (flat, or far too low) needs `gableH`. Two houses under one ridge get the same `gable`, `gableH` and wall; if one of them is flat, `"gableAt": 0` or `1` puts its top at the shared wall.
- Storeys are stretched to end at the eaves. On a house with a gable a `storey` in the recipe is exact instead, counted from the pavement: `ground`, then `storey` by `storey`. Use it to match a photo, and give both halves of a shared gable the same `ground`, `storey`, `bay`, `edge` and `win`, so that their windows stand in line.
- The ground runs on into the passage. `paint` lays other slabs there: draw them half a metre into the back wall, or a strip of the old ground stays. `removeProps` takes away what the survey puts in the way.
- `node tools/check.ts <block>` names every arcade and gable that found no place, and says why. An arcade goes round a corner of any angle by itself. Where a house is too narrow for that, or where its corner is bevelled and the two passages would run into each other behind it, only the longer side gets one.
- A picture taken inside a passage prints "The camera stands inside building …". That is fine there.

`"hide": ["<id>"]` removes a building, for example one that has been torn down.

## Ground

| Field | |
|---|---|
| `paint` | `[{ "s": "grass", "r": "green", "p": [[10, 10], [40, 10], [40, 30]], "holes": [] }]` lays a new surface on top. With `"under": true` it lies below everything surveyed and only fills gaps. `"tint": "#7a756c"` changes the colour, for a gutter of paler stones or an old red path. `"rows": 274` is the compass bearing along which rows of cobbles or slabs run: that of the lane for a gutter, which lies lengthwise. Only cobbles, slabs, planks and steps have rows. You rarely need it, because cobbles lie across a lane and go with the edges of a square by themselves |
| `beds` | `[{ "of": "flowers", "p": [[60, 40], [66, 40], [66, 43], [60, 43]] }, { "of": "grasses", "at": [72, 41, 1.8], "h": 1.2 }]` plants a bed and puts soil under it. `of`: `flowers`, `grasses`, `leaves` (big ones), `cover` (low), `heather`, `shrubs`, `mixed`. `h` is the height of the plants, `"tint"` one colour for all blossoms, `"labels": true` adds little name plates |
| `repaint` | `[[x, y, "sett"]]` the surveyed area under this point is really made of something else. A fourth number turns its rows: `[[75, 140, "sett", 4]]` lets them run at a bearing of 4 degrees. Where a square goes on in the next block, give both the same number |
| `marks` | `[{ "k": "zebra", "w": 3, "p": [[10, 10], [18, 10]] }]` road markings: `dash`, `solid`, `zebra`, `furt` (cycle crossing), `stop`, `bay` (parking) |

Surfaces `s`: `node tools/kit.ts surfaces`. Role `r`: `road`, `lane`, `walk`, `path`, `green`, `yard`, `water`. Roads lie one kerb lower than pavements. A pond is a `paint` with `"s": "water", "r": "water"`; it finds its own level, a hand below the lowest point of its edge.

## What stands on it

| Field | |
|---|---|
| `props` | `[["bench", x, y, bearing]]`, names from `node tools/kit.ts props`. `["bikes", x, y, bearing, 20]` is a rack with 20 places along the bearing |
| `removeProps` | `[[x, y, radius]]` takes surveyed ones away |
| `removeBridges` | `[[x, y, radius]]` takes away every surveyed bridge whose middle line passes within the radius, with its rails and everything one could stand on: for a bridge that a landmark models, or one that does not exist. Bridges are purple on the plan (`node tools/plan.ts <block>`). `[[139, 198, 1]]` means only the bridge at that spot. Directions on the map go on using the way, because as a rule the landmark or the ground carries it |
| `lines` | `[{ "k": "hedge", "h": 1.2, "w": 0.7, "p": [[0, 5], [30, 5]] }]`: `hedge`, `fence`, `wall`, `guard_rail`, `rail`, `chain` (stone posts with a chain); walls can have `"look": "brick"` or `"stone"`. `reeds` and `lilies` grow in a band of width `w` along the line, but only where there is water or soft ground |
| `lineEdits` | `[{ "at": [75, 140], "r": 30, "k": "hedge", "h": 0.6 }]` changes surveyed lines that pass within `r` metres; `h` 0 removes them |
| `trees` | `{ "add": [[x, y, height, crownRadius, "Tilia"]], "remove": [[x, y, radius]], "set": { "1234,5678": "Platanus" } }`. `set` names a surveyed tree by its centimetres |
| `cars`, `noCars` | `[[x, y, bearing]]` parks a car, `[[x, y, radius]]` keeps surveyed ones away |
| `signs` | `[{ "text": "Mensa", "at": [x, y, 3.2], "bearing": 180, "w": 2, "h": 0.4, "kind": "board" }]`, the third number is the height above the ground. `kind`: `board`, `plate`, `shop`, `street`, `number`, `letters` (straight on the wall); colours `fg`, `bg` |

## Landmarks

`"landmarks": [{ "src": "schloss", "replaces": ["DENW49AL00009MyN"] }]` puts `landmarks/schloss.ts` into the block and removes the surveyed buildings it stands for. `"wear": 0.6` makes it cleaner, as for buildings. See [LANDMARK.md](LANDMARK.md).

## A complete small example

```json
{
  "title": "Example",
  "stage": "draft",
  "by": ["octocat"],
  "view": [120, 60, 20],
  "paint": [{ "s": "grass", "r": "green", "p": [[10, 10], [40, 10], [40, 30], [10, 30]] }],
  "lines": [{ "k": "hedge", "h": 1.1, "w": 0.7, "p": [[10, 10], [40, 10]] }],
  "props": [["bench", 20, 14, 180], ["bin", 22, 14, 180], ["bikes", 30, 40, 90, 12]],
  "trees": { "add": [[25, 20, 14, 4.5, "Tilia"]] },
  "cars": [[60, 60, 90]]
}
```
