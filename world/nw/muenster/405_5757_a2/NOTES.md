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
- `landmarks/georgskommende-9.ts`: the curved gable of number 9, the corner house 10/11 whose surveyed roof is wrong, and through the helper `adelshof.ts` the corner stones, dormers and cellar bars of number 7.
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
- A curved wall. The long front of the Adelshof bends softly; the game has two straight pieces.
- A clipped hedge with uneven tops and taller balls growing out of it. Short pieces of hedge and round shrubs stand in for it.
- Corner stones at chosen corners only, dormers with a hipped roof, bars before cellar windows. `adelshof.ts` makes them.

## Detail check
- Level: Ultra
- Buildings: Paulinum, Adelshof (Georgskommende 7), Georgskommende 9 and 10/11, Am Stadtgraben 47, the garden pavilion, the parking deck with ramps and stairs, the town wall and the bay on the gable of Mühlenstraße 7 are modelled or measured. Every other house on a street has its own storeys, roof, wall colour and window rhythm from street pictures; the back rows keep the kit's guess.
- Ground: carriageway edges come from the survey, pavements and the red cycle strips on both sides from the aerial picture. The river Aa, its island, the towpath, the meadow, the playground with two sand circles, the filling station's yard and the paving round the deck are painted from the aerial picture.
- Green: about 170 trees have a fitting species; trees that stood in walls, on the towpath, in the new house or in front of the Adelshof are moved or gone. Hedge along the river in five pieces with round shrubs, planting along the deck, rushes on both banks.
- Street: tall street lamps instead of park lamps, two signals with an arm over the road, two bus shelters, cabinets, bicycle racks at the Adelshof and along the deck, parked cars on and below the deck.
- Materials: colours of brick, roof, frames, wall and quay sampled in photo and game, see Measurements.
- Movement: walked with the game's own physics on 17 routes. Passed: both pavements of Am Stadtgraben, the deck over both ramps, below the deck, both stairs, the towpath, meadow and bank, playground path, porch of the Adelshof, pavement of Georgskommende, side steps of the Paulinum. Rightly stopped by the town wall, the brick wall's end, the Paulinum's front and the deck's parapet. The yard behind Am Stadtgraben ends at real garages. Not driven by hand in a car.
- Views: 88,197,262 | 77.1,183.5,9.7 | 87,90,332.5 | 96,204,322 | 62,212,55 | 141,224,215
- Cost: draw calls and million triangles per frame with shadows, before (main at e199381) and now (with the new neighbour 404_5757_d2 in sight, which is part of the rise): postcard 345 and 3.83, now 365 and 5.74; Paulinum 335 and 3.91, now 366 and 5.89; river 421 and 4.92, now 436 and 6.97; Adelshof 336 and 4.81, now 366 and 6.18. The same river view with this block's recipe switched off costs 420 and 6.55. Reeds along both banks were thinned because that view had 7.15; it is still close to the limit of 7. Frame times could not be measured: `tools/realism.ts` timed out three times on a busy computer (load 45 to 110), in the fixed views of other blocks.
- Remaining: the town wall and the hedge end with a cut at x 0; the drop over stones at x 9 is invented; the right window of the third storey on the gable of Mühlenstraße 7 is missing, the kit finds no room for it; still water instead of flowing water and foam; the curved front of the Adelshof is two straight pieces; yard windows of the Paulinum's north wing, back of number 47 and the front of the filling station are assumed; the digger in the eastern sand pit is a guess from above; a thin light line at the foot of the hall near 25,172; the lawn next to the filling station's yard ends in a straight edge.
- Measurements: Paulinum from photo 4608, camera solved from the building with 11 to 13 px error at 1400 px: ridge 70.9, eaves 68.2, four glazed axes in three rows, street windows in pairs 2.6 m apart. River view from DSC8574, solved with 66 degrees of view: at most about 9 px off at 1280 px for wall top and quay. Adelshof from photo A IMG 0775, 3 to 18 px off: eaves 67.0, long front 14.9 m with five window axes at 2.5, 5.9, 8.5, 11.2 and 13.7 m, short front with four at 1.7, 4.7, 7.7 and 10.5 m, dormers at 6, 8.7, 11.5 and 14 m. Georgskommende 9 front 6.95 m. Deck 59.0 with posts every 2.5 m. Town wall top 60.3 to 60.6 in the east, 57.3 to 58.6 in the west. Number 47 eaves 68.9, ridge 74.1, about 0.4 m uncertain. Bay on Mühlenstraße 7 4.5 m wide and two storeys high, about 0.3 m uncertain. Colours as red/green and blue/green, photo against game: quay 1.37/.36 and 1.34/.40, Adelshof plinth 1.26/.57 and 1.27/.61, Paulinum asphalt 1.04/.96 and 1.03/.98; Adelshof roof 2.36/.61 and brick 2.09/.75 were 1.8/.75 and 1.68/.90 in the game and were made redder afterwards, not sampled again.
- Review: a second agent (Claude, fresh context, not the builder) inspected about 55 game views, the aerial picture and the photos on 25 December 2026 and found six blockers. Corrected and rendered again from the reviewer's cameras: the earth behind the wall's east end hung in the air (108,113,235); rails without uprights and stairs without carrying beams (176,196,250 and 136,220,215); lawn instead of asphalt in the filling station's yard (146,72,250) and round the deck (176,196,300); six cars standing on the carriageway (165,6,340); the bay that cut through windows (153,106,130), which a street picture of January 2025 showed to be too low, too tall and too far right. Also corrected: seams in the rubble (106,107,320), double centre line (159,57,340), empty sand circles (197,130,38), tree before the arch (77,183,10), towpath colour. Stairs walked again. The sixth blocker was the river's end at x 0: the neighbour 404_5757_d2 has been built since, with the river, and banks and water level now meet (3,97,0 and 18,108,275); the cut end of the wall stands in `problems`. The reviewer has not seen the corrected version.
