# recipe.json

Everything is optional except `title` and `stage`. Lengths in metres, x east and y north from the block's south-west corner, heights above the ground at that spot, bearings in compass degrees. `node tools/check.ts <block>` explains every mistake; `node tools/format.ts <block>` tidies the file.

## Head

| Field | Example | |
|---|---|---|
| `title` | `"Schlossplatz, forecourt"` | what people here call it, up to 60 characters |
| `stage` | `"draft"` | `raw`, `draft`, `finished` |
| `by` | `["octocat"]` | GitHub names; `submit` adds yours |
| `about` | one or two sentences | shown on the map |
| `view` | `[120, 60, 20]` | where the postcard is taken: x, y, bearing, then if needed pitch, field of view, eye height. x and y may lie up to 250 m outside |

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
| `shop` | `[{ "name": "Kaffee am Tor" }]` replaces invented shop names, from left to right |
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

`"hide": ["<id>"]` removes a building, for example one that has been torn down.

## Ground

| Field | |
|---|---|
| `paint` | `[{ "s": "grass", "r": "green", "p": [[10, 10], [40, 10], [40, 30]], "holes": [] }]` lays a new surface on top. With `"under": true` it lies below everything surveyed and only fills gaps. `"tint": "#7a756c"` changes the colour, for a gutter of paler stones or an old red path |
| `beds` | `[{ "of": "flowers", "p": [[60, 40], [66, 40], [66, 43], [60, 43]] }, { "of": "grasses", "at": [72, 41, 1.8], "h": 1.2 }]` plants a bed and puts soil under it. `of`: `flowers`, `grasses`, `leaves` (big ones), `cover` (low), `heather`, `shrubs`, `mixed`. `h` is the height of the plants, `"tint"` one colour for all blossoms, `"labels": true` adds little name plates |
| `repaint` | `[[x, y, "sett"]]` the surveyed area under this point is really made of something else |
| `marks` | `[{ "k": "zebra", "w": 3, "p": [[10, 10], [18, 10]] }]` road markings: `dash`, `solid`, `zebra`, `furt` (cycle crossing), `stop`, `bay` (parking) |

Surfaces `s`: `node tools/kit.ts surfaces`. Role `r`: `road`, `lane`, `walk`, `path`, `green`, `yard`, `water`. Roads lie one kerb lower than pavements. A pond is a `paint` with `"s": "water", "r": "water"`; it finds its own level, a hand below the lowest point of its edge.

## What stands on it

| Field | |
|---|---|
| `props` | `[["bench", x, y, bearing]]`, names from `node tools/kit.ts props`. `["bikes", x, y, bearing, 20]` is a rack with 20 places along the bearing |
| `removeProps` | `[[x, y, radius]]` takes surveyed ones away |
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
