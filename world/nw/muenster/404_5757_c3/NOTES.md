# Alter Zoo / Hüfferstraße

## Sources

- Tuckesburg, owl tower, zoo gate, Wasserbär: Wikimedia Commons, "Münster, Alter Zoo, ..." by Dietmar Rabich, CC BY-SA 4.0: Tuckesburg 2016 1562, 2017 9482, 2020 9297; Eulenhaus 2016 1541 and 1543; Eulenturm 2020 9293; Tor 2016 1563 and 1564; Wasserbär 2016 1546 and 1565, 2020 9294.
- Music school: "Münster, Westfälische Schule für Musik -- 2016 --" 1568 and 1539 (Dietmar Rabich, CC BY-SA 4.0).
- Garden bridge and Hüfferstraße 3 to 6: "Schlossgarten-Hüfferstraße Brücke" A IMG 3030, B IMG 3023, D IMG 3027; "Hüfferstraße 9-10 Wohnhaus A IMG 3073" (RoxFuchs, CC BY-SA 4.0).
- Fronts of Hüfferstraße and Himmelreichallee, pavements, hedges: public street pictures on Mapillary, 2015 to 2026.
- Ground, widths, graves, parked cars: aerial picture; outlines, roofs, terrain: survey, both Geobasis NRW.

## Built

- `landmarks/tuckesburg.ts`: the founder's house of 1891, rubble walls, long dormer, bell-cast tower roof, balcony on corbels. Camera of the photo solved from edges of the house, residual about 8 pixels at 1280 wide.
- `landmarks/eulenhaus.ts`: thatched round tower with its arcade and terrace. `wasserbaer.ts`: weir wall in the pond. `zootor.ts`: ruin gate, missing in the survey.
- `landmarks/gartenbruecke.ts`: brick bridge into the Schloss garden, four piers, open iron gate. Replaces the surveyed bridge, whose water did not pass below.
- `landmarks/musikschule.ts`: brick villa with quoins, bands, two kinds of window heads, bracket cornice, set-back top floor behind a railing. Camera solved, residual about 9 pixels.
- `landmarks/haeuser.ts`: Hüfferstraße 3 to 6, where the survey has boxes for steep roofs, and the gable and portal of 9 and 10.
- `landmarks/graeber.ts`: about 130 plots, places read from the aerial picture, stones invented and without names.
- `landmarks/mauerwerk.ts`: rough stone walls, arches and niches, shared by the others.
- Edges: lawn and path of the cemetery corner in the tone of 404_5757_b2 and c2; bank and water of the moat closed at x 0, where a corner of bare ground stood out of the water. Looked at beside the aerial picture together with the neighbouring blocks in one local copy, before any of them was merged.

## Doubts

- North side of the Tuckesburg, park front of the music school with its door, garden sides of all houses: no free photo found, inferred.
- Heights of dormers and stucco on nos 5 and 6 are read from one photo taken 35 m away.
- Colours of facades that lie in shade on every picture are estimates.
- Exact number and kinds of graves under the trees.

## Missing

- Left out on purpose (RULES.md), as the makers are unknown or not long dead: carved heads on the Tuckesburg, the stone owl on its tower (a plain block), the round stone before the music school, an artwork near x 195, y 125.
- Play tower, slides and frames of the playground. Traffic signs, manhole covers, lettering and signs of shops.
- The basket-like ornaments of the iron gate are simplified.

## What the kit could not do

- The steep bank of the moat shows stretched grass seen from the water.
- Rubble with irregular outlines: the stones are uneven rectangles.
- Surveyed road markings cannot be taken away.

## Detail check

- Level: High
- Buildings: fronts on Hüfferstraße and Himmelreichallee set beside street pictures: wall and roof colours, storeys, window rhythm, plinths, dormers. Nos 3 to 6, the gable and portal of 9 and 10 and the music school built by hand from photos, axes and dormers counted. Four buildings of the old zoo built from photos on their public sides. Backs and garden sides are inferred.
- Ground: compared from above with the aerial picture. Pavement on the south side of dark slabs with a clinker strip, asphalt cycle path on the north side, clinker paths on Himmelreichallee, sett before the bridge, gravel car park with its concrete end, playground sand, park paths, cemetery paths. The moat runs through below the bridge.
- Green: planes and limes from the survey, trees that stood in the Tuckesburg or on its lawn removed, shrubs and trees added along the moat, hedges before the villas and along the street. Doors and the gate stay in sight.
- Street: posts and pale railing at the music school, posts and iron railings on the bridge, garden walls, lamps, benches, bins, parked cars. One bench that stood on a path was moved beside it.
- Materials: rubble, brick, clinker, sett, slabs, asphalt and compacted sand told apart, looked at in sun and shade. In the photo views the game is 0.66 (music school), 0.88 (bridge) and 0.55 (Tuckesburg) times as bright; these fronts lie in shade in the game, under an open sky in the photos.
- Movement: about 45 straight legs walked by the game's own walker with collisions on: zoo gate in both directions, garden bridge along and against its rails, a crossing of the street, pavements, cycle path, park and pond paths, car park, playground, terrace of the owl tower, steps of the music school. One leg ran into the music school because the pavement was drawn too far east; pavement moved and walked again. The lawn slopes into the pond without an obstacle. The roofs of the block were looked at from more than 200 m away; the zoo buildings are hidden by trees from there. House doors were not walked through, cars not driven.
- Views: 63.7,135,26 | 83.4,27.4,86 | 185.5,240,185 | 130,213,205
- Cost: triangles per frame before and after: postcard view 6.22 to 6.52 M (371 to 390 draw calls), music school 5.41 to 5.67 M, bridge 4.88 to 5.17 M, Schlossplatz 6.02 to 6.15 M. Frame time at the Schlossplatz (Radeon RX 5700 XT, card free): the first version took medium from 9.7 to 10.8 ms and high, 2560 x 1440, from 13.1 to 14.1 ms, +1.1 ms, plus or minus 0.1. Now medium 9.6 to 10.1 ms and high 13 to 13.5 ms, +0.6 ms, plus or minus 0.1. The time follows the triangles: one part at a time left out, the bed at the music school cost 0.31 ms, the Tuckesburg 0.32, the graves 0.10, every other landmark 0.08 or less, paint, trees and lines nothing measurable. So the ground cover (85,000 triangles, a good part of it inside the building) became large leaves in front of the wall, and stones lost narrow sides that nobody sees. What is left is spread over all landmarks. The frame time inside this block was not measured.
- Remaining: see Doubts and Missing. Medium is still 0.1 ms over 10 ms at the Schlossplatz. Playground tower, garden sides and a finer iron gate are the way to Ultra.
