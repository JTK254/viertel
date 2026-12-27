# Frauenstraße and Bäckergasse

From Schlossplatz one road leads into the old town, and this block holds its first 250 metres. All houses along Frauenstraße, Bäckergasse and Krummer Timpen, the west side of Jüdefelderstraße and the front on Schlossplatz are modelled by hand, each in a file of its own in `landmarks/`. A block may have eight landmarks, so eight files put these houses together in rows (`row.ts`). The head of every file says what is measured and what is assumed.

## Sources

- Outlines, roofs and addresses: the survey and [OpenStreetMap](https://www.openstreetmap.org/#map=19/51.96346/7.61909). Roof colours, kerbs, road marks, yards: the [orthophoto of Geobasis NRW](https://www.wms.nrw.de/geobasis/wms_nw_dop?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=nw_dop_rgb&STYLES=&CRS=EPSG:25832&BBOX=405000,5757750,405250,5758000&WIDTH=1400&HEIGHT=1400&FORMAT=image/jpeg). Eaves, ridges, dormers: the laser model of the surface and the [heights above ground](https://www.wcs.nrw.de/geobasis/wcs_nw_ndom) (dl-de/zero-2-0).
- Frauenstraße: rides by Morina on Mapillary, CC BY-SA 4.0. Towards the church on 29 August 2025 ([nos. 33 to 39](https://www.mapillary.com/app/?pKey=1302814541496611), [12 to 19](https://www.mapillary.com/app/?pKey=1060322176091775), [28 to 32](https://www.mapillary.com/app/?pKey=771863885779287)), towards Schlossplatz on [27 February 2026](https://www.mapillary.com/app/?pKey=26072321142451468), the corner of Jüdefelderstraße on [25 June 2024](https://www.mapillary.com/app/?pKey=1189450005826234).
- Bäckergasse on [10 February 2026](https://www.mapillary.com/app/?pKey=2080668482804796) and Krummer Timpen on [27 February 2026](https://www.mapillary.com/app/?pKey=2214318792308326), by the same person.
- Schlossplatz: a drive of December 2021 by descilla on KartaView: [no. 42](https://kartaview.org/details/4007709/192), [no. 38](https://kartaview.org/details/4007709/195), the [Vom-Stein-Haus](https://kartaview.org/details/4007709/198) and the [lecture halls](https://kartaview.org/details/4007709/184).
- Commons: [Frauenstraße 24](https://commons.wikimedia.org/wiki/Category:Frauenstraße_24_(Münster)), the [Gesamtschule](https://commons.wikimedia.org/wiki/File:Jüdefelderstraße_10_Schule_B_IMG_1080.jpg) and [Frauenstraße](https://commons.wikimedia.org/wiki/Category:Frauenstraße_(Münster)). The [photo towards the church](https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Frauenstraße-Blick_zur_Überwasserkirche_DSC4143.jpg) is no comparison: its verticals are straightened and stretched, no single camera fits it.

All names on shops are invented. Posters, stickers and graffiti are paint and paper without words.

## What the survey gets wrong here

- It has no house at Frauenstraße 35 to 38, takes no. 33 for a block 6 m high and no. 31 for one of 9.7 m (7.2 m at the street), and draws the whole school under one roof 17.5 m high. It does not know the Vom-Stein-Haus.
- In the Bäckergasse and at nos. 25 and 26 it takes wide dormers for the eaves and puts these up to 1.8 m too high. Its roof runs through the glazed storey of no. 15, whose lid lies 13.45 m up.
- Between nos. 24 and 21 it has a closed part 14 m high. Photos show a tower of balconies.
- The kerb of Frauenstraße is off by up to 1.7 m. Bäckergasse has no carriageway. The road in Krummer Timpen is about 1 m too wide. The west pavement of Jüdefelderstraße swallows the parked cars. Four trees on the school court do not exist.
- The Überwasserhalle is 9.7 m high as surveyed, the nDOM says 7.2 m. It is still drawn as surveyed.
- The terrain has a pit 3 m deep at about 136,79. `frauenstrasse-sued` closes it with an assumed garden wall.

## How it was measured

Cameras of the street photos were solved from house corners that the survey knows; openings are good to 0.1 to 0.3 m. Mapillary puts its cameras about 8 m too far west, and the eye of the 2025 ride is only 1.15 m above the road. Heights in the Bäckergasse came out 0 to 26 % wrong, in each house its own way, so the laser model gave the scale there. Kerbs, lids and marks come from the orthophoto after its shadows were evened out.

Compare colours only as ratios inside one picture. North fronts never get sun in the game, and photos of the shade have a blue cast.

## To know before you change something

- **Kerbs** are written twice, as the outline of the road in `recipe.json` and in `kerbs.ts`. Change both. The outline of a painted area must not cross itself, or a strip between two pavings stays bare. The check does not see that.
- **Road**: `fahrbahn.ts` lays a skin 2 cm above the ground of the kit: asphalt with its marks, one row of stones along the kerb, slabs of 30 cm in running bond. The road of the recipe reaches 35 cm under the pavement so that the kit's own gutter lies hidden, also round the corner of no. 42. Many points in the painted areas are only there because the ground follows the terrain at corners and nowhere else.
- **`tartan`** is the red cycle path and the asphalt of Frauenstraße: it looks like asphalt without the random seams, patches and cracks.
- **Brick**: `clinker` for bricks with pale joints (26 by 7.7 cm with the joint, measured in the photos), `flush` for smooth ones, then `bond` over the finished part. The plain `brick` has shorter stones.
- **Layers** closer than 8 mm flicker from about 6 m on.
- **Plants** (`gruen.ts`): single leaves around a dark core. The core is `forest`, because `foliage` is frayed away wherever v is above 0.
- **Light** (`kit/columns.ts`): whatever lies between a surface that faces up and the next one below that faces down counts as solid. A leaf drawn on both sides gives its lower side first and 2 mm deeper. Otherwise the whole crown is one solid body, and its green light falls on posts, walls and ground.
- **Ornaments** (`stuck.ts`) are lit from the shade a little: deep parts are painted darker, or a north front shows no relief at all.
- **Triangles**: 1,390,000 of 1,400,000. The hornbeam takes 45,000, the 71 bicycles in the rows on Frauenstraße 130,000. A `cover` bed costs 930 triangles per square metre, so the two large ones became strips of low hedge.
- **Parked cars** in the Bäckergasse stand at the kerb and leave 2.2 m. On Frauenstraße, cars, bicycles and planters leave at least 2.7 m. Drive through once when you move one.
- `tools/check.ts` does not say that a block has too many triangles as long as its postcard is out of date.

## What the kit cannot do yet

Set wear, cracks and repair patches of painted asphalt, switch off its gutter of setts, or lay slabs in running bond. Lower a kerb, cut the ground open for cellar steps, or level it at a retaining wall. Tint a tree, or set the height of its crown: big planes glow in neon green. White street-name signs as Münster has them. Take away single survey marks, such as the stop line at Schlossplatz, which lies about a metre off. Bicycles in a rack that do not stand dead straight. Brick with flush joints. Bounce light from red brick is far too red.

## What no free photo shows

Krummer Timpen 69 to 71, the lane beside no. 33, the west front and the gym of the school, the west and south side of the tall lecture hall, and all backs and yards. They are assumed.

## Detail check
- Level: Polished
- Buildings: Every front on Frauenstraße, both sides, was laid beside street photos from the same solved cameras, then Bäckergasse, Krummer Timpen, Jüdefelderstraße 1 to 7 and Schlossplatz 38 to 46. Bays, sills, frames, roller shutters, shop windows with goods, blinds and notices, doors, house numbers, gutters and pipes are modelled one by one. Roofs were compared with the orthophoto from above. The rows on Frauenstraße are also seen from the avenue before the palace.
- Ground: Asphalt, stone gutter, dark kerbs, slabs, covers, the red cycle path, the paved mouth of Jüdefelderstraße and the court of the school follow orthophoto and photos. Leftovers between painted areas were listed, and those that showed were closed. There is no water.
- Green: The hornbeam, the hedge and the hydrangea at the junction, five planters with four young trees, clipped plants in tubs, flower boxes and the young plane of the school stand where photos show them. Four trees that only the survey has are gone.
- Street: Signals, lamps, signs, guards, planters, tables, bins, cabinets and bicycles were placed from sight lines in the photos or from the orthophoto. Parked cars stand where photos show some.
- Materials: Two kinds of brick, render, sandstone, exposed aggregate, concrete, corrugated sheet and paint, compared in sun and in shade as ratios. The blue of no. 24 and its cream tiles were set against the photo.
- Movement: The game's own car drove five routes without touching anything: from the avenue to the church (299 m) and back, the Bäckergasse past its parked cars, Krummer Timpen and Jüdefelderstraße. The game's own walker went six: both pavements of Frauenstraße, one of them in both directions, the Bäckergasse, Krummer Timpen and the way to the school court. Nobody got stuck. Before that, the test line had shown that two cars stood too far out in the Bäckergasse. In `tools/playtest.ts` nobody got through a wall.
- Views: 58,126,91 | 128,121.5,95 | 216,126,62 | 236,137,255
- Cost: The block went from 805,000 to 1,390,000 triangles near and from 29,700 to 52,600 far, and is built in 1.0 second as before. Old and new version took turns in one browser, 1920 by 1080 at high quality on an Apple M5 Pro in low power mode. A frame takes 1.0 to 1.4 ms longer: from 10.8 to 11.7 ms at the entrance of Frauenstraße, 10.5 to 11.8 in its middle, 9.7 to 10.4 at the junction, 10.6 to 11.8 on the way back and 10.0 to 11.0 in the Bäckergasse. The five views had 358 to 410 draw calls and 8.8 to 11.3 million triangles with shadows, now 356 to 417 and 10.3 to 12.9 million. That is above the 7 million a scene should have, as it was before.
- Remaining: See `problems` in the recipe.
- Measurements: Kerbs about 0.1 m from the orthophoto, 0.3 m under trees. Slabs 30 by 30 cm, gutter 16.5 cm, bricks 26 by 7.7 cm. Glazed storey of no. 15 13.45 m, its higher part 15.7 m; school eaves 11.15 m, ridge 14.5 m; gable of no. 9 18 m; attic of no. 42 14.45 m. Colours in one photo and one picture of the game, both in shade: tiles of no. 24 #d0ccc0 and #898380, the blue beside them at 0.65 and 0.61 of their brightness.
- Review: A fresh Claude subagent that had not built here looked at 24 pictures, twelve along the drive and twelve elsewhere, and named 14 faults, worst first. Put right and photographed again: cracked road, bicycles that all stood alike, empty shop windows, brick of the wrong size, a bar that hung in the air, hornbeam, hedge and planters like cut-outs, a pink corner house, a coloured gutter, lumps instead of ornaments at no. 24, typed words as graffiti and spotless walls. Found later in the pictures before and after, and also put right: green light under the hornbeam, a ragged kerb at no. 42, and a bare strip in the pavement of Krummer Timpen. Not followed: trees of the kit on the avenue and the pale church tower, which belong to other blocks. No person has confirmed the block.
