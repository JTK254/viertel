# Himmelreichallee

## Sources

- Gate of the cemetery: Wikimedia Commons "Münster, Zentralfriedhof, Alter Teil, Eingang Himmelreichallee -- 2016 -- 1573" (Dietmar Rabich, CC BY-SA 4.0). Camera solved from the four piers: 103.4,200.8, bearing 236.9, pitch 7.3, field of view 51.9.
- Kinds of graves: Commons "Münster, Zentralfriedhof, Alter Teil, Grabstätte ... 2021" 7274 and 7276 (Dietmar Rabich, CC BY-SA 4.0). Only forms and materials were taken, no names.
- Himmelreichallee: Mapillary, sequence by "ramap", 11 April 2020 (from 512402133123843 to 740249213311940, 312705337085945, 1743642319150915), "Morina", 10 February 2026 (1573131603914392) and 11 September 2025, "peewee32", 22 April 2019 (192288512740716).
- Annette-Allee: Mapillary, "kalla", 4 October 2020 (857110098348733), "ramap", 11 April 2020.
- Paths and stones in the cemetery: Mapillary, "miguel_andrade", 25 November 2022 (825943011852147).
- Villa at the car park: Mapillary, "ramap", 11 April 2020 (1743642319150915). Camera solved from eaves, ridge ends and string course: 152.6,241.84, bearing 248.5, pitch 2.8, field of view 51.2, about 11 pixels off at 2200 wide.
- Clinic: same sequence (484538182751230, 492553688656644, 2565746597063400, 1141372526274700).
- Row of houses: same sequence (512402133123843 to 1825444734294150, 341325214003455).
- Heights of roofs and dormers: surface models nDOM50 and DOM1 of 2024, tile 404_5757, Geobasis NRW (opengeodata.nrw.de).
- Widths, rows of graves, hedges, red seats, paths: aerial picture, terrain and LoD2, Geobasis NRW.

## Built

- `landmarks/friedhofstor.ts`: two tall and two low piers, iron gate with one leaf open, curved walls. Heights measured on the photo against the pier spacing of 4.8 m.
- `landmarks/graeber.ts`: 24 invented kinds of graves without names, stored once each. `graeber-list.ts` says where the plots are; they were read from the aerial picture by a script, row by row.
- `landmarks/strassenraum.ts`: two bus shelters, the red seats of the clinic's garden, concrete lattice in the shop's gable, the shop's glass roof, ring of stones in the red court.
- `landmarks/mansarde.ts`: pale band and dark tiled upper storey of the last villa, which the survey has as plain walls.
- `landmarks/klinik.ts`: the whole clinic. The surface heights show a terrace at 68.7 m over three storeys and a fourth storey (72.0 m) behind a front that curves inwards. The survey has that curve on the wrong side. Round glass roof 6.5 m wide, up to 72.7 m. Dark steel frame with pale columns, brick ground floor stepping back under a cream slab.
- `landmarks/villa.ts`: the whole villa at the car park with one eaves height, hipped roof, wide tiled dormers front and back, shutters upstairs only, arched porches with steps, triple windows.
- `landmarks/fronten.ts`: 12 dormers on the street and 5 at the back, 5 low bays with a balcony each (slate, brick, three with iron rails, one of them green), ivy on number 33. The survey has these bays two storeys high, so `fronten-list.ts` holds the plans of five houses without them and the kit's own `building()` raises the walls. The styles of these five houses now stand in that file, not in the recipe.
- Himmelreichallee, seen across: sett 2.2 m, brick path 2 m, verge with the planes 2.1 m, carriageway 9 m, verge 3.2 m, brick path 1.4 m, sett 1.7 m. The survey draws a carriageway of 6.6 m.
- Cemetery: main and cross avenue of blocks between pale gutters with rows of limes, all side paths, hedges and their niches, the red court.

## Doubts

- The garden sides of all houses, the back of the shop, and the back and the side of the clinic towards the flats are guessed: no free photo found. The five dormers at the back have their size from the aerial picture and invented windows.
- Dormers on the hipped roofs of numbers 29 to 35 lie in deep shade on the aerial picture: their place is good to about half a metre, their width to 0.3 m.
- How deep and how long the ground floor of the clinic steps back is hidden by the hedge in every picture.
- Plots that lie under crowns or in deep shade on the aerial picture are missing in the list or shifted.
- Which leaf of the gate stands open differs from day to day; it follows the photo.
- The two shelters stand where the street pictures show them, to about half a metre.
- Trunks of the limes were set where their shadows begin on the aerial picture. Their species is a guess from form and bark.

## Missing

- The steel exhaust sculpture before the insurance building is left out on purpose (RULES.md). Its paved square is empty.
- Shop name, advertisements in the shelters and all lettering except the name of the cemetery at its gate.
- The front garden of the villa: low brick walls, shrubs and forsythia. A tall hedge stands there now. Flag, lamps and gull on its wall.
- Quoins and mouldings of the bays are simplified. The long dormer of number 27 towards the south-east is still the kit's.
- Traffic signs, manhole covers, road markings at the mouth of Annette-Allee.

## What the kit could not do

- A recipe cannot take away surveyed road markings: the centre dashes north of about y 75 do not exist in reality.
- Shutters are on every floor of a wall or on none, and dormers have one width and no list of places. That is why the villa and the dormers are landmarks.
- The kit draws a cornice where the survey cuts a wall into a lower and an upper piece. `fronten-list.ts` joins them.
- Trees always have leaves: the bare avenue of the photo is not possible.

## Detail check

- Level: High
- Buildings: all street fronts on Himmelreichallee and Annette-Allee looked at beside the street pictures: brick colours, storeys, grey porch and window bay of the row, dark shutters, mansard and gablet of the last villa, lattice gable of the shop. Gate built from the photo. Clinic, villa, dormers, balconies and ivy were built later from street pictures and surface heights; the villa was put beside its photo from the solved camera. Garden sides and the back of the clinic are guessed.
- Ground: cross-section of the street measured on the turned aerial picture. All cemetery paths, car park, drives, red cycle street, garden path and forecourt compared from above. There is no water in the block.
- Green: planes in both verges, lime rows on both avenues, single conifers, hedges with their niches, front gardens. Survey trees that stood on paths or in the red court were moved or taken out. The gate and the doors stay in sight.
- Street: bollards, cabinets, shelters, advertising column, benches, bins, bicycle hoops, red seats, parked cars. Two cabinets and three cars that stood in the way of a drive, a door or the pavement were moved or removed.
- Materials: sett, brick path, slabs, worn lawn and earth under the limes told apart, looked at in sun and in shade. Clinic in dark metal and glass, flats in dark brick.
- Movement: 35 straight legs walked by the game's own walker with collisions on: open leaf and both side passages of the gate, both avenues, four long and three cross paths, both pavements, the street itself, four drives, Annette-Allee, garden path. Two were blocked at first, repaired and walked again. All now reach their end. The other 33 were not repeated after the last small changes (colours, one tree and two cars less). After the clinic, the villa and the fronts were rebuilt, 15 legs along them were walked: 12 reached their end (pavement, three drives, garden path, along and before the clinic, along the villa, both flights of its steps, car park lane), two against the walls of clinic and villa stopped as they should, and one under the slab of the clinic ran into a column; moved beside the columns it went through. House doors were looked at, not walked through; cars were not driven. Seen from more than 200 m, along the avenue and from 40 to 70 m up, the gate and the mansard are hidden by trees, so their light versions were built but never seen standing free. The graves disappear in their light version.
- Views: 103.4,200.8,236.9 | 158,190,149 | 172,170,175 | 240,57,285 | 62,150,60 | 241,30,262
- Cost: clinic, villa and fronts, same six eye-level cameras before and after: draw calls unchanged (318 to 403), about 0.05 M triangles more (4.80 to 5.57 before, 4.85 to 5.62 after), taken before the ivy was made lighter. Busiest view since then 413 calls, 6.40 M, in the gardens. Frame time was not measured for this change: the comparison on the graphics card failed three times, because views of the old main did not load within its limit of a minute, so it ran with `--software`. Before that: view of the postcard 322 to 351 draw calls, 3.94 to 4.89 M triangles with shadows; busiest view seen 405 calls, 6.41 M. Frame time was then measured only at the Schlossplatz (Radeon RX 5700 XT, 1440p high): 25.2 ms before and after, plus or minus 0.2. The frame time inside this block was not measured.
- Remaining: see Doubts and Missing. A second measured comparison, the front garden of the villa and the garden sides are the way to Ultra.

