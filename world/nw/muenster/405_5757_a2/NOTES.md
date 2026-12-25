# Am Stadtgraben and the town wall on the Aa

The bend of Am Stadtgraben between Gymnasium Paulinum, the parking deck and the river. Most people know it from the car. Below the road, hidden by trees, stand the last big pieces of the old town wall.

## Sources

- Geobasis NRW (dl-de/zero-2-0): aerial picture, building models, surface model, terrain model, all as open data. OpenStreetMap for names and uses.
- Paulinum: "Muenster Paulinum 4608", 4611 and 4614 (Rüdiger Wölk, CC BY-SA 2.5, 19 April 2006), Wikimedia Commons.
- Town wall and river: "Münster-Altstadt-Westerholtsche Wiese DSC8573" and DSC8574 (Rainer Halama, CC BY-SA 4.0, 12 February 2021); "Münster, Westerholtsche Wiese, Reste der Stadtmauer -- 2020 -- 7644", 7645 and 7915 to 7928 (Dietmar Rabich, CC BY-SA 4.0).
- Georgskommende: "Georgskommende 7 Adelshof" A IMG 0775, B IMG 0767, C IMG 0773 and "Georgskommende 25/26/33 Ehemalige LVA" (RoxFuchs, CC BY-SA 4.0, 2019); "Münster, Georgskommende 9 -- 2020 -- 7931" (Dietmar Rabich, CC BY-SA 4.0).
- Am Stadtgraben, Mühlenstraße, Aegidiistraße: street pictures on KartaView (sequences 4096985, 4444825, 4444841, 4445897, 4445913 of 2021/22 and 10428697 of 5 January 2025) and Mapillary (Mühlenstraße, May 2017; Aegidiistraße, April 2019).
- Heights and distances in the landmark programs are explained at the top of each file. Photos were only looked at and measured; none is stored here.

## What was done

- `landmarks/paulinum.ts`: the head building with its glazed stair hall, the classrooms along the street, the yard side and the north wing.
- `landmarks/parkdeck.ts`: deck, two ramps, posts and rails. You can drive up, and park below. Its helper `spielplatz.ts` puts a rope carousel and a digger on the playground.
- `landmarks/stadtmauer.ts`: the wall (rubble below, brick with loopholes above), the quarry blocks of the banks, the sill, rushes and three tree trunks in the water.
- `landmarks/am-stadtgraben-47.ts`: a new building that the survey does not have yet, and the bay on the gable of Mühlenstraße 7 (`muehlenstrasse-gable.ts` is a helper).
- `landmarks/georgskommende-9.ts`: the curved gable of number 9, the corner house 10/11 whose surveyed roof is wrong, and the Adelshof at number 7. The helpers `adelshof*.ts` build both surveyed wings of number 7 together.
- `landmarks/bushalt.ts`, `pavillon.ts`, `tankstelle.ts`: two shelters and two signal arms, the round garden pavilion, the small filling station.
- The river: the survey has sand where the Aa runs. It is painted here as water with banks, an island and the towpath.

## Doubts

- ASSUMED, no free picture shows them: windows on the yard side of the Paulinum's north wing, the back of number 47, the front of the filling station, the size of the bus shelters, the low western wall being all rubble. Aegidiistraße 44 and 46 are the kit's guess.
- Number 47 was still a building site in the surface model. Its heights come from one street picture of January 2025, scaled by the eaves of number 45: about 0.4 m uncertain.
- The town wall's face stands about 0.8 m further out than the middle of the step in the terrain model, because the 2 m terrain would otherwise lean through it.
- The survey has a tree at 77.5,183.5 and one at 72.5,217.5. Neither is on the photos of 2006 and 2019 nor in the aerial picture, so they are gone.
- Number 9 lay 1.4 m too high at first: the terrain says 55.65 m, not 57.05 m.
- At the western edge the river joins the one painted in 404_5757_d2, whose water lies at 53.06 m. Our first nine metres follow the same 53.18 m contour and so have the same level. ASSUMED: a rough ramp of stones at x 9 takes up the 0.6 m down to our water at 52.47 m. The aerial picture shows loose stones there but no drop, and photo and terrain say that the quay further east would drown at the higher level. The town wall and the hedge end at the edge; on the other side they are hidden under trees.

## Left out on purpose

- The bronze figure of Paul on the Paulinum's front and the painting on the gable of number 45: we could not find out who made them. The bracket is there.
- Office and shop names, graffiti.

## What the kit cannot do yet

- Flowing water. The Aa gets the pond's green patches of weed and no foam at the sill.
- A clipped hedge with uneven tops and taller balls growing out of it. Short pieces of hedge and round shrubs stand in for it.
- A gently curved front with a continuous cornice, quoins on selected corners and hipped dormers. The Adelshof has its own geometry for these.

## Georgskommende 7 from both streets, 25 December 2026

The pipe at 74,224 marked a kink in what should be a smooth wall. In the first match the roof sat too low over the last bay, and the window over the door appeared inside the arch. A plain test shell established the bend, the two hips and the lower roof over the entrance before any trim went on. The plinth, gutter, planting bed and collision wall now follow the same bend. The downpipe turns the corner onto Georgskommende.

- Registration. I fitted photos A and C together using the feet of the two corners, plinth ends, cornice, eaves, ridge ends and centres of three rows of five openings. A includes the corner past the arch. At 1420 pixels wide the weighted RMS error was about 6.4 px. The largest window centre errors were about 8 px in A and 7 px in C. The outer roof and corner anchors are less certain, up to about 24 px. The more frontal C has a signal pole across the fourth bay in the game. The two 4:3 camera fits are in the recipe. A third check from E 404727, N 5757480 at 112 m above sea level showed the hip and four dormers on the distant model above the Paulinum. For the wider postcard the camera turns 3 degrees right from A.
- Shape. The 21.60 m chord runs from (70.08,230.37) to (81.11,211.80). At distance u along it the wall recedes 0.006756 u (21.60 − u) m through the intermediate survey point (78.25,217.94). The greatest inset is 0.79 m. Each window sits on a single short chord, within 6 mm of the fitted curve. Heights above sea level are 55.94 m at the porch datum, 58.14 m at the top of the plinth, 67.02 m at the eaves and 73.79–73.85 m at the ridge. The lower ridge is 70.90 m. I carried the cornice through the small change in eaves level over the porch.
- Counts. From the north the five axes are at 1.87, 4.94, 7.53, 10.26 and 13.08 m. The dormers are at 4.38, 7.15, 10.05 and 13.04 m. From the south corner towards the arch the axes are at 2.40, 5.44, 8.42, 11.39 and 14.11 m. The two main openings measure about 1.23 × 2.52 and 1.22 × 2.19 m. White meeting stiles and transoms stand proud of glass recessed 195 mm. There are five barred cellar lights on the bend and three along Georgskommende.
- Uncertainties. Photo B shows the two lanterns and the narrowing stair. I estimated the 1.72 m vault depth, tread dimensions, hardware and the door in shadow. The keystone is plain because I could not identify the relief. The courtyard dormers follow four shadows in the NRW aerial. Their details, the rear windows and the wire spacing at the stone base are inferred.
- Materials. I compared the same areas of photo A and the two 1280 × 960 renders. The shaded brick sample starts at (400,439) and spans 46 × 124 pixels. The 10th to 90th percentiles of luma went from 32–50 to 35–89 against 42–102 in A. The 10 mm lime beds and staggered joints follow the texture. A warmer patch has irregular edges about 18–20 m from the north corner. The game has deeper shadows than the photographs. I left the shared lighting alone.

| Mean RGB in A | Photograph | Before | After |
|---|---|---|---|
| Shaded brick | 94,66,57 | 65,35,29 | 81,52,48 |
| Repaired brick | 108,64,51 | 67,33,26 | 96,52,43 |
| Stone base | 118,99,79 | 74,66,58 | 94,83,77 |
| Clay tiles | 202,108,76 | 159,82,66 | 167,85,63 |

## Earlier Ultra measurements and review

The following observations describe the first version, including the earlier Adelshof fit at 77.1,183.5,9.7. The pass above supersedes its dimensions and colours.

Paulinum from photo 4608, camera solved from the building with 11 to 13 px error at 1400 px: ridge 70.9, eaves 68.2, four glazed axes in three rows, street windows in pairs 2.6 m apart. River view from DSC8574, solved with 66 degrees of view: at most about 9 px off at 1280 px for wall top and quay. Adelshof from photo A IMG 0775, 3 to 18 px off: eaves 67.0, long front 14.9 m with five window axes at 2.5, 5.9, 8.5, 11.2 and 13.7 m, short front with four at 1.7, 4.7, 7.7 and 10.5 m, dormers at 6, 8.7, 11.5 and 14 m. Georgskommende 9 front 6.95 m. Deck 59.0 with posts every 2.5 m. Town wall top 60.3 to 60.6 in the east, 57.3 to 58.6 in the west. Number 47 eaves 68.9, ridge 74.1, about 0.4 m uncertain. Bay on Mühlenstraße 7 4.5 m wide and two storeys high, about 0.3 m uncertain. Colours as red/green and blue/green, photo against game: quay 1.37/.36 and 1.34/.40, Adelshof plinth 1.26/.57 and 1.27/.61, Paulinum asphalt 1.04/.96 and 1.03/.98; Adelshof roof 2.36/.61 and brick 2.09/.75 were 1.8/.75 and 1.68/.90 in the game and were made redder afterwards, not sampled again.

draw calls and million triangles per frame with shadows, before (main at e199381) and now (with the new neighbour 404_5757_d2 in sight, which is part of the rise): postcard 345 and 3.83, now 365 and 5.74; Paulinum 335 and 3.91, now 366 and 5.89; river 421 and 4.92, now 436 and 6.97; Adelshof 336 and 4.81, now 366 and 6.18. The same river view with this block's recipe switched off costs 420 and 6.55. Reeds along both banks were thinned because that view had 7.15; it is still close to the limit of 7. Frame times could not be measured: `tools/realism.ts` timed out three times on a busy computer (load 45 to 110), in the fixed views of other blocks.

a second agent (Claude, fresh context, not the builder) inspected about 55 game views, the aerial picture and the photos on 25 December 2026 and found six blockers. Corrected and rendered again from the reviewer's cameras: the earth behind the wall's east end hung in the air (108,113,235); rails without uprights and stairs without carrying beams (176,196,250 and 136,220,215); lawn instead of asphalt in the filling station's yard (146,72,250) and round the deck (176,196,300); six cars standing on the carriageway (165,6,340); the bay that cut through windows (153,106,130), which a street picture of January 2025 showed to be too low, too tall and too far right. Also corrected: seams in the rubble (106,107,320), double centre line (159,57,340), empty sand circles (197,130,38), tree before the arch (77,183,10), towpath colour. Stairs walked again. The sixth blocker was the river's end at x 0: the neighbour 404_5757_d2 has been built since, with the river, and banks and water level now meet (3,97,0 and 18,108,275); the cut end of the wall stands in `problems`. The reviewer has not seen the corrected version.

## Detail check
- Level: Polished
- Buildings: Paulinum, Adelshof (Georgskommende 7), Georgskommende 9 and 10/11, Am Stadtgraben 47, the garden pavilion, the parking deck with ramps and stairs, the town wall and the bay on the gable of Mühlenstraße 7 are modelled or measured. Every other house on a street has its own storeys, roof, wall colour and window rhythm from street pictures; the back rows keep the kit's guess. The two wings of the Adelshof share one curved street elevation and a vaulted stair entrance.
- Ground: carriageway edges come from the survey, pavements and the red cycle strips on both sides from the aerial picture. The river Aa, its island, the towpath, the meadow, the playground with two sand circles, the filling station's yard and the paving round the deck are painted from the aerial picture. The paving now reaches the curved stone base behind the narrow planting bed.
- Green: about 170 trees have a fitting species; trees that stood in walls, on the towpath, in the new house or in front of the Adelshof are moved or gone. Hedge along the river in five pieces with round shrubs, planting along the deck, rushes on both banks. Checked the bed and sight lines in both directions along Am Stadtgraben.
- Street: tall street lamps instead of park lamps, two signals with an arm over the road, two bus shelters, cabinets, bicycle racks at the Adelshof and along the deck, parked cars on and below the deck. The corner cabinets and bike stands leave the walk to the steps clear.
- Materials: Checked brick, lime mortar, sandstone, tiles and glass in sun and shadow against photos A and C. Samples above. The first pass measured the quay and asphalt.
- Movement: The 17 routes of the first pass covered the deck, river, playground, Paulinum and both streets. On the final Adelshof I ran 27 tests at 60 Hz with the game’s Walker and Physics, including parked cars. All 16 walks and 11 expected stops passed. Walked both ways around the corners (49.4 m), along the curve and across the pavement. Climbed and left the stair head-on, from each side and at both edges. Maximum rise 155 mm, no airborne frames. All 252 rays across the façades hit. The pipe projects up to 13 cm beyond the collision plane. No driving changes or car test.
- Views: 78.015,179.134,7.959 | 60.986,197.332,36.762 | 96.4,212.4,331 | 67,231,141 | 79.6,209,337 | 69.3,219.8,68 | 89,237,200 | 62,5,4 | 88,197,262 | 77.1,183.5,9.7 | 87,90,332.5 | 96,204,322 | 62,212,55 | 141,224,215
- Cost: From 6dd77cf to this pass the Georgskommende landmark grew from 4,629 to 86,950 triangles near and 283 to 1,302 far. Its compressed downloads grew from 29 to 155 KiB near and 5 to 16 KiB far. Including the compressed block bundle and all eight landmarks, about 426 to 552 KiB near and 114 to 124 KiB far. The whole block grew from 271k to 350k triangles near and 21.8k to 22.6k far. Block assembly took 0.76 s before and 0.85 s after in the Ultra checks. At A, HD 1600 × 900 with shadows stayed at 355 calls and went from 6.55 to 6.76 million triangles per frame. The closer view at 96.4,212.4,331 is heavier at 402 calls and 7.82 million triangles with shadows (medium, 1280 × 720). The first paired timing run on an M1 Pro before the final window shift was 7.78 to 9.02 ms at HD and 19.01 to 20.35 ms at Full HD. Both Full HD times exceeded 12 ms. Repeating the paired test after the final window shift, with system load exceeding 200, put both versions over budget. HD went from 17.36 to 19.20 ms and Full HD from 41.24 to 47.18 ms. The median paired differences were +1.65 ms with 1.48 ms noise and +8.12 ms with 15.18 ms noise respectively. Treat these as loaded-machine readings. They cannot establish a precise frame cost.
- Remaining: the town wall and the hedge end with a cut at x 0; the drop over stones at x 9 is invented; the right window of the third storey on the gable of Mühlenstraße 7 is missing, the kit finds no room for it; still water instead of flowing water and foam; yard windows of the Paulinum's north wing, back of number 47 and the front of the filling station are assumed; the digger in the eastern sand pit is a guess from above; a thin light line at the foot of the hall near 25,172. The lawn next to the filling station's yard ends in a straight edge. At the Adelshof a few dark brick edges can still sit beside the lime lines at close range. The sun and the tree shadow differ from the 2019 pictures. See the entrance and courtyard assumptions above.
- Measurements: The two photo fits, survey anchors, ridge heights, opening sizes and four surface samples are recorded above. The older checks cover the rest of the block.
- Review: A fresh reviewer checked the photographs and twelve views, including the courtyard, roof and both street approaches. I strengthened the mortar in shade, brought the tiles down to the gutter, fitted the plaster returns to the vault and reduced the light along the back of the arch. An overlay of A revealed the four Georgskommende windows sat about 0.75 m too close to the south corner. I refitted those axes and the two roof lights above them. Rechecked both reference views, the cellar bars and the stair from straight ahead and obliquely, then repeated the walks and collision tests.
