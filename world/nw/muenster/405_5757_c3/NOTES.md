# 405_5757_c3: Prinzipalmarkt west side, Rothenburg, Domplatz south

## Detail check

- Level: Ultra
- Buildings: Every front on Prinzipalmarkt, Rothenburg, Königsstraße, Ludgeristraße, Michaelisplatz and Domplatz was looked at on foot, the backs and roofs from above. Axes, dormers and gables of the 46 models were counted on photos. One surveyed body of a neighbour still covers the north front of the store. Domplatz 6, Rothenburg 2 and 11 and most backs are partly guessed, see Doubts.
- Ground: Kerbs, setts, slabs and the small stones around the toilets follow the aerial picture. The pale lines on Domplatz lie 7.2 m apart. The west kerb of Prinzipalmarkt agrees with photos to 0.3 to 0.5 m. There is no open water except the basin of the bank.
- Green: The limes of Domplatz stand where the tree register has them, in a slimmer form. A tree that grew into the wall beside Rothenburg 44 was moved clear of it. The copper beech of the bank and one upright oak are stand-ins.
- Street: Lamps, bollards, bus stop, bicycle racks, benches, terraces, flower stall and parked cars were placed after photos and the aerial picture. Doors, arcades and passages are clear. Two bicycles that stood in others were moved.
- Materials: Sandstone, brick, plaster and slate were chosen house by house from photos and looked at in sun and shade. Rain marks and worn feet of walls are set for each house.
- Movement: The game's own walker went along 19 routes in both directions: pavements, all arcades, Geisbergweg, the lane to Michaelisplatz, the yard of the Borromaeum and the bank's forecourt. Largest step 0.3 m, never in the air. It was stopped at nine closed fronts. Two routes at the Borromaeum end at parked cars and planters. A car drove six routes at 24 km/h without touching anything: Prinzipalmarkt, Rothenburg and the south side of Domplatz, each both ways.
- Views: 215.5,152,24 | 160,214,31 | 98,200,180 | 30,145,159 | 4,50,75 | 104,20,10 | 211,30,10
- Cost: Near 1.34 million triangles of 1.4 allowed, far 41,900 of 60,000. In the photo views draw calls went from 251 to 303 before to 236 to 320 after, triangles in the frame with shadows from 8.8 to 11.5 million to 10.1 to 12.8 million. Time for a frame at the Schlossplatz did not change (18.6 and 18.5 ms at high on an Apple M1 Pro). Frame time inside this block was not measured on its own.
- Remaining: The spots in `problems`, the parts under Doubts, and what the kit could not do. The triangle budget is nearly used up: new detail here has to replace old detail.
- Measurements: Cameras solved from corners of the survey: hall of the government building 4.6 px at 1920 wide, bank 4.2 px at 1920, Rothenburg from the west 3.6 px at 1920, museum 5.1 px at 5336. The view down Prinzipalmarkt is less exact, 11 px at 3840. Fronts of Prinzipalmarkt to about 5 cm, bank's forecourt 0.3 to 0.5 m, Domplatz 6 heights 8 cm. Brightness (linear) photo and game, both in similar light: brick at Rothenburg 0.25 and 0.24, its sandstone 0.62 and 0.64, pillar of the bank 0.14 and 0.12. The brick is redder here (red to blue 2.0 against 1.3). The hall's stone wall and the setts of Domplatz were lit differently and could not be compared.
- Review: Two fresh agents looked at the west and the east half without knowing the plans and named 22 faults. Put right and looked at again: houses one could walk into, a hip roof floating above its wall, a view through the back of the government building, café names cut by awnings, milky glass on the museum, a fence before the Borromaeum's gate. What was left stands in `problems`.

## How it is built

- 46 houses stand as models of their own. A block may have eight landmark entries, so the houses are gathered: `prinzipalmarkt-nord`, `prinzipalmarkt-sued`, `domplatz`, `rothenburg`, `ludgeri-koenigsstrasse`, `strasse`, `stadthausturm`, `lwl-museum`. Each of them only imports the files of its houses and places them. To change a house, change its own file.
- Shared parts are in `markt-parts.ts` (arches, columns, shop fronts, windows, cornices, gables) and the `*-stein.ts` and `*-moebel.ts` files.
- `strasse.ts` holds what stands on the ground: lamps, bollards, bicycles, benches, terraces, the flower stall. It also holds a wall at the back of the government building's front, seen only from the yard.
- `sperren.ts` holds invisible walls (`CLOSED`). They stop the player at houses whose rooms are only modelled to be seen through the glass. After moving a front, walk against it.
- The recipe of `405_5757_c4` hides the surveyed body of Prinzipalmarkt 38, which stands here as a model. One task may touch only one neighbour, so the same is still to do in `405_5757_d3`, see below.

## Sources

- Geobasis NRW: building survey, terrain, surface model and aerial picture (dl-de/zero-2-0). OpenStreetMap for streets, lamps, bicycle racks and house numbers.
- Wikimedia Commons, Prinzipalmarkt west side: "Münster, Prinzipalmarkt -- 2017 -- 6882" (Nos 30 to 38, seen straight on), "-- 2014 -- 4521-5", "-- 2014 -- 4531-5", "-- 2016 -- 2446", "-- 2021 -- 8937-9", "Münster, Prinzipalmarkt 21-27 -- 2022 -- 0233", "Prinzipalmarkt20 Freisfeld IMG 0405a", "Prinzipalmarkt21-22 Mephisto IMG 0403a", "Prinzipalmarkt23 Straeter A IMG 0407a", "Prinzipalmarkt 28 Hilfinger A IMG 0501", "Prinzipalmarkt 29 Geschäftshaus A IMG 1264", "Prinzipalmarkt35 Osthues IMG 0410a", "Münster, Prinzipalmarkt, Giebel -- 2019 -- 3557, 3561, 3563, 3565, 3567, 3569, 3576, 3578, 3584".
- Prinzipalmarkt east side: "Münster, Prinzipalmarkt 13 -- 2022 -- 0229", "20190531 Giebelhäuser Prinzipalmarkt 11-13, Münster (03539)", "Münster, Prinzipalmarkt 11 -- 2022 -- 0257", "Main street - panoramio - michiel1972".
- Rothenburg: "Münster, Rothenburg -- 2017 -- 6860", "Münster, Rothenburg 31 -- 2020 -- 7977", "Rothenburg, 1, Mitte, Münster", "Rothenburg45 Ehring B IMG 0434a", "Rothenburg 51, 1, Mitte, Münster", "Rothenburg53-54 Geschaeftshaus A IMG 0406a", "Rothenburg03 ScotchSoda B IMG 0474a", "Rothenburg44 Fielmann A IMG 0431a", "Rothenburg12-13 Geschaeftshaus A IMG 0493", "Rothenburg14-16 Geschaeftshaus A IMG 0494", "Rothenburg 35, 1, Mitte, Münster", "Muenster Rothenburg 7165", "Muenster Rothenburg 7169", "Prinzipalmarkt 19 Geschäftshaus A IMG 1260", "Muenster Arkaden 3193", "Muenster Arkaden 3195".
- Königsstraße and Ludgeristraße: "Königsstraße 5 Druffelscher Hof A IMG 0821", "MuensterDruffelscherHof293", "Königsstraße 59 WestfVereinsdruckerei A IMG 0833", "Ludgeristraße 110 Geschäftshaus A IMG 0913", "Münster, Galeria Kaufhof -- 2017 -- 9772".
- Domplatz and Michaelisplatz: "Muenster Domplatz 7569", "Muenster Domplatz 36", "Domplatz 8 Borromäum A IMG 0747" and "D IMG 0741", "Cäsar Pinnau, Bankhaus Lampe, Münster (Westfalen), Domplatz 2020", "Münster, Michaelisplatz, Michaelisbrunnen -- 2014 -- 6850", "Münster, Geisbergweg -- 2016 -- 4191".
- Crossing and Ludgeristraße, whole views: "Münster, calles 2", "Ludgeristrasse", "Münster, Prinzipalmarkt -- 2023 -- 7961".
- Stadthausturm: "MuensterStadtturmWestside", "MuensterStadtturmSouthside", "Münster, Stadthausturm -- 2014 -- 0269, 0278, 0279, 7877, 7878, 7879, 4754-8", "-- 2017 -- 2096, 6864", "-- 2018 -- 3702", "-- 2019 -- 3556, 3560", "-- 2021 -- 9465, 9467, 9469", "-- 2022 -- 0232", "Stadthausturm - Münster - 003 - Part 2", "Stadthausturm - Münster - 005 - Part 4", "Stadthausturm - Münster - 007 - Tower detail", "Stadthausturm - Münster - 008 - Tower detail", "NRW, Munster, Altstadt - Stadthausturm 03", "Münster, Historisches Rathaus und Stadthausturm -- 2025 -- 8781", "Münster, Prinzipalmarkt -- 2018 -- 2414", "2008-07-13 17.46 Münster, Stadhausturm".
- Rothenburg 14 to 16, Rothenburg 2 and Domplatz 6: outlines from the official cadastral map (ALKIS, Geobasis NRW), heights from the surface model of 2024, roofs from the aerial picture. Photos: "Rothenburg14-16 Geschaeftshaus A IMG 0494", "Prinzipalmarkt 19 Geschäftshaus A IMG 1260", "Rothenburg03 ScotchSoda B IMG 0474a", "Münster, Geisbergweg -- 2016 -- 4191".
- The LWL-Museum has its own sources in the head of `landmarks/lwl-museum.ts`.
- Added for the models of December 2026: "Münster - Prinzipalmarkt" (April 2023), "Münster, Prinzipalmarkt -- 2014 -- 0274", "20230520 xl 1910 Bezirksregierung, Bibliothek 2", "Domplatz 8 Borromäum" A to G, "Münster, Stadtmodell am Michaelisplatz -- 2022 -- 1386", "Rothenburg 3, Geschäftshaus A IMG 1268", "Münster, Rothenburg 43-44 -- 2022 -- 4247, 4252". Every house lists its photos under `sources` in its own file.


## Doubts

- Measured from solved photos: the fronts of Prinzipalmarkt 20 to 38 and 11 to 13, Rothenburg 3, 12, 44, 45 and 51 to 53, the hall of the government building, the bank, the Borromaeum. Backs, yards and roofs that no photo shows follow the survey and the aerial picture; their windows are guessed.
- Rothenburg 11 is mostly guessed except for its stone, eaves, dormers and the outline of the flat roof. Rothenburg 14 to 16: the right half is assumed to be like the left. Rothenburg 2: the front on Ludgeristraße is guessed after the one on Prinzipalmarkt.
- Domplatz 6: heights within 8 cm. The yard side, the west end and the door bays are guessed. The surveyed house stood in the carriageway; the outline is that of the cadastral map.
- The store at Ludgeristraße 1: shop windows and hall are guessed.
- No photo was found for Rothenburg 37 to 40, 47 to 49 and 17 to 20, nor for the yard wall of the wing beside Rothenburg 44.
- Domplatz: the bus shelter comes from a night photo of 2014 and may be gone. How far the small stones reach around the toilets is assumed. The parked cars follow photos of 2019 and 2022 and the aerial picture of 2024. The posts of the bus stop are a guess. Two low stones of unknown use were left out.
- Bank: the forecourt was measured from the photo of 2020 to about 0.3 to 0.5 m. The garden, the basin and the walls to the north and east are guessed.
- Crossing and Königsstraße: pavers from photos of 2017 and 2019. The west kerb between y 30 and 50 is assumed. The use of the five-sided ring at (112, 47) is unknown.
- Geisbergweg follows a photo of 2016, taken in the rain; two pale sunshades come from the aerial picture of 2024.
- All shop names are invented. Shop windows and what lies in them are free work.
- Stadthausturm: ridge about 31 m, crown about 45 m, vane about 50 m by eye. The lower walls to the north and east and the room behind the gates are assumed.
- The low flat house at Ludgeristraße (205 to 209, 52 to 57) comes from the survey; no photo shows it. A surveyed wall divides the narrow south end of Geisbergweg at (90.5, 70 to 84.5).

## Left out on purpose

- Works whose makers were not found, or who died less than 70 years ago (see spec/RULES.md): the mask on No 13, the lion's head and the wreath figure, the figure on the gable of No 34, the post horn on No 35, the carving on No 32, the eagle at the Arkaden, the relief in the pediment of the Borromaeum, the reliefs at Rothenburg 14 to 16 and 31 and Michaelisplatz 9, the painting and the city model in the foyer of the bank, the figure of its fountain, the pattern on Picassoplatz, the city model on Michaelisplatz. Plain shapes stand for them.
- LWL-Museum: the two lions, the heads on the portal, the two knights, the two warriors, and the two reliefs by Josef Albers (died 1976) at Pferdegasse. Built, because they are free: Saint George by Hugo Lederer (1871 to 1940) and the figure of Art by Wilhelm Bolte (1859 to 1941).
- Stadthausturm: heads, masks, eagles, heralds and the dragon spout.

## For the neighbours

- `405_5757_c4`, `405_5757_d3`, `405_5757_d4`: the west kerb of the Prinzipalmarkt is drawn about 3 m too far out. Here it was measured from the aerial picture and agrees with photos to 0.3 to 0.5 m.
- `405_5757_b3`: strips of grass cross the pavements at x -6 to 0 (y about 56.5, 47 to 49, 211 to 213 and 220).
- `405_5757_d3`: the piece `UUID_4f8f05db-86eb-41e2-8f3c-751b8ebbd8d5` covers the north front of the store at Ludgeristraße 1 with plainer windows and cuts its roof edge. The whole store stands here as a model: put the id into `hide` there.
- `405_5757_d3`: the annex north of Stadthaus 1 (222 to 228, 111 to 113.5) is missing.
- `405_5757_c2` has no recipe: the slabs of Königsstraße end in a colour edge at y 0.

## What the kit could not do

- Small setts laid in arcs, openings in the ground (stairs of the toilets are painted), brick with dark joints, roof colour by side, paint that turns its pattern.
- Tiles look pale at flat angles, for example on Domplatz 6 from afar.
- Thin bright lines at the foot of walls and at steps of 4 to 5 cm: sunlight leaks past the shadow.
- Blocks meet with a step of up to 1 cm, seen as a thin bright line at y 0, x 203 to 209.
- Street-name posts cannot be moved. Shops of the kit cannot be switched off for one wall. The reveal of a kit window takes the material of the wall even in a plastered ground floor (63, 59).
- An upright oak and a copper beech are missing: poplar form and a green beech stand for them.
