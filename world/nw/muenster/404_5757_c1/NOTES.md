# Annette-Allee and the sailing harbour

## Sources

- Harbour: Wikimedia Commons "Münster, Aasee, Restaurants -- 2019 -- 3461" and "3464-8" by Dietmar Rabich, both CC BY-SA 4.0, taken from the corner of the quay (about 227, 153). "Colour in winter - Aasee, Münster" by Niklas Arndt, CC BY 2.0: bank path with the oak.
- Quay, signal mast, seat walls, boathouse, bank and terrace of the restaurant: Mapillary, sequence by "madmaxms", 25 September 2016 (pictures 290390699305678, 321694052720316, 512139400149989, 4018366598183767, 306738437692606, 219466179565486).
- Avenue and garden: Mapillary, sequence by "ramap", 11 April 2020 (223950902866153, 471846733918791, 315865329945604, 170385114901271, 221578656086161), sequences by "peewee32", April 2019, and "Morina", 10 August 2025.
- Ground, bays, cars, jetties, boats, stairs, seats, roofs: aerial picture, Geobasis NRW.

## Built

- `landmarks/seglerhafen.ts`: deck of boards, five jetties, racks for dinghies, two moored boats and one on land, seat walls of pale blocks, railings, signal mast, 14 light columns.
- `landmarks/bootshaus.ts`: boathouse of the sailing club with two glazed storeys, loggias at the lake end, planted roof.
- `landmarks/segelplatz.ts`: the three broad flights and the narrow garden stairs with real treads, seats, handrails, the curved wall of the lookout.
- `landmarks/himmelreich-terrasse.ts`: steel frame with canvas in front of the restaurant, folded parasols.
- `landmarks/strassenfronten.ts`: concrete balconies and white band of the orange-red house (seen in street pictures, sizes by eye), windows in the curved fronts of the white house, mouth of the garage. The ground of the game cannot dip, so the drive ends at a closed gate.
- `landmarks/weisses-haus.ts`: the white and brick house at (11, 168). The survey only has a flat box for it; the aerial picture shows a steep tiled roof with eight white barrel dormers, roof windows and planted troughs. Also the white garden wall with piers and rails at (44, 165).
- `landmarks/pfosten.ts`: posts along the verges of the avenue. `stellen.ts` holds all places and heights. The heights come from `survey.json`; a new survey needs new ones.
- Recipe: red bicycle street with gutters, verges, bays and beds, footways, drives, 58 buildings, garden under the planes, quay, bank path.
- Edges: `landmarks/graeber.ts`, 42 plots without names in the corner of the central cemetery, found in the aerial picture; lawn and paths there in the tone of 404_5757_b2 and c2. The paving of the harbour square goes on to 404_5757_d1. Looked at beside the aerial picture together with the neighbouring blocks in one local copy, before any of them was merged.

## Doubts

- Backs of all villas and the garden sides of the modern houses: no free photo, only their roofs are from the aerial picture. The light walls of the villa at (22, 109) and the windows of the houses at (83, 146) and (107, 155) are guessed.
- Boathouse: the glass towards the square is seen on photos for about the first 15 m from the lake; where it ends, the street end and the slits towards the garden are estimated.
- Trunks in the garden: the survey guesses a tree wherever its height model shows a crown, much too close together. 29 of these are taken out, so that the planes stand 9 to 14 m apart as on the photos. The exact places of the rest are not measured. All unnamed ones are set to planes.
- White house: the ridge at 73.2 m is estimated from one street picture and the length of the shadow, give or take 1 m. Windows of its long sides, the garden gable and the house door are guessed. The small set-back in its north-east wall is left out.
- The hedge between the gardens and the cemetery is seen on the aerial picture from about x 31 to x 50; its ends and height are guessed.
- The signal mast stands on photos of 2016 and April 2019, but not on the evening photo of early 2019; perhaps it is laid down in winter.
- Height of the posts along the avenue (0.8 m), of the terrace (2.9 m) and of the garden hedges by eye.
- `DENW49AL00009P4g` at (4, 162) is hidden: the survey has a separate small roof there, the aerial picture only the trough of the white house.
- `DENW49AL00009OYD` at (112, 213) is hidden: the aerial picture shows a lawn there. The low annexe at (125, 174) is not visible on it either, but was kept.

## Missing

- Names, signs and menu boards of the club and the restaurant are left out on purpose, and so are all private name plates.
- Three concrete seat blocks stand in the garden near where street pictures show them, there are more. The low rails round the beds are missing.
- The harbour paving meets 404_5757_d1 in the same colour, but there the rows run another way, so the line at x 250 can still be seen.
- Traffic signs of the avenue, a parking sign and the building site of 2020 (gone on the newer aerial picture).
- The light columns do not shine at night: a landmark cannot carry a lamp.
- Small box dormers of the red houses are evenly spread by the kit, not placed one by one.
- The jetty at (248, 223) reaches 2 m and the upper flight of steps 3 m over the edge of the block, because they are one piece in reality.

## What the kit could not do

- The surface `steps` is flat; the treads are geometry in a landmark.
- No light column, no closed parasol, no wooden post.

## Detail check

- Level: High
- Buildings: second look: the flat grey roof at (11, 168) was wrong and is now the tiled one with dormers. Every front along the avenue, the square, the garden and the bank looked at in the game. Boathouse against four street pictures: glass, loggias, brick foot. Orange-red house: two balconies, white band, roof terrace. Restaurant: hall with two rows of windows, tiled house and wing. Red houses with sandstone frames, mansards, dormers. Guessed sides are listed under Doubts.
- Ground: whole block compared with the aerial picture from above: red carriageway, gutters, bays, footways, drives, gravel garden, sett way, quay, bank path of 3.9 m, dry grass, three flights of steps, water edge. The surveyed grass strips across the quay are gone. Second look: the asphalt no longer juts into the harbour beside the slipway, edge stones run along the whole water line of the square, the middle flight of steps ends where the aerial picture shows it, and no paving pokes through the treads.
- Green: limes of the avenue from the register, planes thinned to what photos show, oak and willow at the bank, yew at the quay, chestnuts at the terrace, beech and garden hedges, hedge towards the cemetery, bank grass green instead of mustard yellow, reeds along the water. Doors and the view from the lookout stay free.
- Street: light columns, signal mast, seats, bins, handrails, seat walls, posts, benches, bicycle racks, 30 parked cars in their bays. No car stands in the carriageway or a drive.
- Materials: pale brick of the boathouse, orange-red and dark red brick, white plaster, boards, grating, concrete steps, slabs, asphalt, gravel. Looked at in sun and shade; the photo used for comparison is a dusk picture, so colours were set by the daylight street pictures and by eye, not measured.
- Movement: 38 routes with the game's own walker: avenue, footways, garden, all four stairs up and down, quay, bank path, four jetties, terrace, crossings into the blocks b1, c2, d1 and 404_5756_c4. A step at one jetty was too high and is repaired. Seat wall, boathouse, lookout, railing and hall stop the walker. Second look: 15 routes over the changed places walked again (stairs, slipway, deck, square into 404_5757_d1, house door, cemetery path, footway): all free, except along the very edge of the water, where the short jetty lies 0.5 m higher and stops the walker; go round its end. Garden wall, white house on two sides and cemetery hedge stop the walker. Landmarks seen from near and across the water from more than 200 m.
- Views: 232,240,215 | 226.5,153.2,43 | 100,194.8,60 | 153,143,350 | 60,58,30 | 142,216,322
- Cost: second look, against main: postcard view 330 draw calls and 5.94 M triangles, unchanged; photo view 336 calls, 6.07 to 6.05 M. The new house has about 2,000 triangles. One frame, measured by the tool at the Schlossplatz and not in this block: high, 2560 x 1440, 14.3 ms before and after, plus or minus 0.1; medium 10.7 ms before and after (Radeon RX 5700 XT). First round, against the empty survey: 3.58 to 4.48 M triangles in the postcard view.
- Remaining: see Doubts and Missing. A second photo comparison, measured colours and the guessed fronts are the way to Ultra.
