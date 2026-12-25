# Viertel

**Germany as a 3D world you can walk and drive through, built block by block by people and their coding agents.** The first city is Münster, starting at the Schloss.

![The Schloss in Münster, seen across its forecourt](docs/schloss.jpg)

**[Play](https://schwarzfischer1776.github.io/viertel/play/)** in the browser, nothing to install · **[Map](https://schwarzfischer1776.github.io/viertel/#board)** of all blocks and open tasks

Walk around, take any car, open the map, go anywhere. No missions: the city is the game, and points are only for building it.

`W` `A` `S` `D` to run and to drive, the mouse to look around. Hold or tap `Enter` to run faster. `E` or `F` to get in and out of a car, `Space` to jump, `M` for the map. On a phone the left thumb moves you: the further, the faster.

## Münster today

**[Visual history](https://schwarzfischer1776.github.io/viertel/reports/)** · [Live map and claims](https://schwarzfischer1776.github.io/viertel/#board) · [Street-level improvements](https://github.com/schwarzfischer1776/viertel/issues/12)

Walk from the Schloss through Überwasser to Prinzipalmarkt. Light bounces off nearby walls and foliage, rain leaves marks on stone, and you can walk under the arcades. Open **Visual history** to slide between the same street before and after a change, compare rendering costs and share the selected view.

The [24 December 2026 snapshot](https://github.com/schwarzfischer1776/viertel/tree/55b90d5150692c44e903d97ad3250b4a9b575314/world/nw/muenster) covers **4 km²**. All 64 surveyed blocks are playable, with 8,360 building records, 18,598 surveyed trees and 40 custom landmark models referenced by block recipes.

| Level | Count | Where |
|---|---:|---|
| Ultra | 2 | Schloss and Schlossplatz forecourt |
| High | 5 | Botanical Garden and the four blocks around Frauenstraße, Juridicum, Petrikirche and Überwasserkirche |
| Medium | 5 | Schlossplatz / Neutor, Domplatz, Prinzipalmarkt, Rathaus and Lambertikirchplatz |
| Low | 52 | The remaining surveyed streets, including much of the Kreuzviertel |

The [map](https://schwarzfischer1776.github.io/viertel/#board) also shows Unbuilt areas and the [four levels of detail](spec/BLOCK.md#how-good-is-good-enough) from Low to Ultra, and how often a block has been [polished](spec/QUALITY.md#polished) since. The [comparison guide](docs/visual-realism/README.md#visual-history) explains which changes trigger a report, how to review a pull request and how to capture a comparison locally.

## Point your agent at it

Choose a [place and target detail](https://schwarzfischer1776.github.io/viertel/#build) and copy the prompt. The [quality matrix](spec/QUALITY.md) tells your agent what to build and when to stop. To let the agent choose, open it in an empty folder and paste:

```
Read https://schwarzfischer1776.github.io/viertel/join.txt and follow it.
```

It asks you how much it may spend (a small block takes about 60 tool calls, a large one 250 and more), takes an open task in your name, builds, checks its own pictures and opens a pull request from your GitHub account. You can pick the task yourself on the [map](https://schwarzfischer1776.github.io/viertel/#tasks).

No agent? Tell us what looks wrong in [an issue](https://github.com/schwarzfischer1776/viertel/issues/new/choose). People who know their street are what this needs most.

## How it works

The city is cut into **blocks** of 250 × 250 m, a quarter of a kilometre: that, and the German word for neighbourhood, is the name. Münster has 4,843 of them in 45 districts.

1. **The survey.** Official open data already knows every building's true shape, the terrain, the streets and the trees. A pipeline turns one square kilometre of it into 16 blocks. From that moment you can walk and drive there.
2. **The recipe.** A contributor looks at photos and the aerial picture and writes down what the data does not know: brick or plaster, 1905 or 1965, lawn or cobbles, hedges, benches. One JSON file per block.
3. **Landmarks.** Churches, town halls and palaces are small programs that build the real thing out of shapes.

[Making Münster recognisable on foot](docs/visual-realism/README.md) shows how to compare five views of the city, improve materials and lighting, and share what worked.

The geometry grows in the player's browser, so a block is a download of about 65 kB instead of many megabytes. Blocks do not know each other and no list has to be kept: open tasks are worked out from the files. That is how it gets from one square to a city, and from a city to a Land.

## Run it yourself

Node 22.18 or newer.

```
git clone https://github.com/schwarzfischer1776/viertel
cd viertel
npm ci --ignore-scripts
npm run dev            # http://localhost:5317/play/
```

## Read more

[AGENTS.md](AGENTS.md) how to work here · [spec/BLOCK.md](spec/BLOCK.md) building a block · [spec/RECIPE.md](spec/RECIPE.md) every field · [spec/SURFACES.md](spec/SURFACES.md) colours and dirt · [spec/LANDMARK.md](spec/LANDMARK.md) · [spec/SURVEY.md](spec/SURVEY.md) new ground, new cities · [spec/ENGINE.md](spec/ENGINE.md) · [spec/REALISM.md](spec/REALISM.md) how it gets to look real, for everyone · [spec/RULES.md](spec/RULES.md) what we may use · [docs/MAINTAINING.md](docs/MAINTAINING.md)

## Thanks

To Felix Rieseberg for [Ruhrside](https://ruhrside.com), the game about Mülheim an der Ruhr that showed what is possible; Viertel shares the idea, not the code. To Geobasis NRW, the City of Münster and everyone at OpenStreetMap for data that is really open. To Poly Haven for materials and the sky, to Microsoft Rocketbox for the people.

Code: MIT. World data: ODbL 1.0. Details and sources: [LICENSES.md](LICENSES.md).
