# Himmelreichallee

## Sources

- Gate of the cemetery: Wikimedia Commons "Münster, Zentralfriedhof, Alter Teil, Eingang Himmelreichallee -- 2016 -- 1573" (Dietmar Rabich, CC BY-SA 4.0). Camera solved from the four piers: 103.4,200.8, bearing 236.9, pitch 7.3, field of view 51.9.
- Kinds of graves: Commons "Münster, Zentralfriedhof, Alter Teil, Grabstätte ... 2021" 7274 and 7276 (Dietmar Rabich, CC BY-SA 4.0). Only forms and materials were taken, no names.
- Himmelreichallee: Mapillary, sequence by "ramap", 11 April 2020 (from 512402133123843 to 740249213311940, 312705337085945, 1743642319150915), "Morina", 10 February 2026 (1573131603914392) and 11 September 2025, "peewee32", 22 April 2019 (192288512740716).
- Annette-Allee: Mapillary, "kalla", 4 October 2020 (857110098348733), "ramap", 11 April 2020.
- Paths and stones in the cemetery: Mapillary, "miguel_andrade", 25 November 2022 (825943011852147).
- Widths, rows of graves, hedges, red seats, paths: aerial picture, terrain and LoD2, Geobasis NRW.

## Built

- `landmarks/friedhofstor.ts`: two tall and two low piers, iron gate with one leaf open, curved walls. Heights measured on the photo against the pier spacing of 4.8 m.
- `landmarks/graeber.ts`: 24 invented kinds of graves without names, stored once each. `graeber-list.ts` says where the plots are; they were read from the aerial picture by a script, row by row.
- `landmarks/strassenraum.ts`: two bus shelters, the red seats of the clinic's garden, concrete lattice in the shop's gable, the shop's glass roof, ring of stones in the red court.
- `landmarks/mansarde.ts`: pale band and dark tiled upper storey of the last villa, which the survey has as plain walls.
- Himmelreichallee, seen across: sett 2.2 m, brick path 2 m, verge with the planes 2.1 m, carriageway 9 m, verge 3.2 m, brick path 1.4 m, sett 1.7 m. The survey draws a carriageway of 6.6 m.
- Cemetery: main and cross avenue of blocks between pale gutters with rows of limes, all side paths, hedges and their niches, the red court.

## Doubts

- The garden sides of all houses, the upper floors of the clinic and the back of the shop are guessed: no free photo found.
- Plots that lie under crowns or in deep shade on the aerial picture are missing in the list or shifted.
- Which leaf of the gate stands open differs from day to day; it follows the photo.
- The two shelters stand where the street pictures show them, to about half a metre.
- Trunks of the limes were set where their shadows begin on the aerial picture. Their species is a guess from form and bark.

## Missing

- The steel exhaust sculpture before the insurance building is left out on purpose (RULES.md). Its paved square is empty.
- Shop name, advertisements in the shelters and all lettering except the name of the cemetery at its gate.
- Long flat dormers, the wide dormer of the villa at the car park, the curved front and round glass roof of the clinic, a balcony and ivy on the street fronts.
- Traffic signs, manhole covers, road markings at the mouth of Annette-Allee.

## What the kit could not do

- A recipe cannot take away surveyed road markings: the centre dashes north of about y 75 do not exist in reality.
- Shutters are on every floor of a wall or on none. The villa at the car park has them upstairs only.
- Trees always have leaves: the bare avenue of the photo is not possible.

## Detail check

- Level: High
- Buildings: all street fronts on Himmelreichallee and Annette-Allee looked at beside the street pictures: brick colours, storeys, grey porch and window bay of the row, dark shutters, mansard and gablet of the last villa, lattice gable of the shop. Gate built from the photo. Garden sides and upper floors of the clinic are guessed.
- Ground: cross-section of the street measured on the turned aerial picture. All cemetery paths, car park, drives, red cycle street, garden path and forecourt compared from above. There is no water in the block.
- Green: planes in both verges, lime rows on both avenues, single conifers, hedges with their niches, front gardens. Survey trees that stood on paths or in the red court were moved or taken out. The gate and the doors stay in sight.
- Street: bollards, cabinets, shelters, advertising column, benches, bins, bicycle hoops, red seats, parked cars. Two cabinets and three cars that stood in the way of a drive, a door or the pavement were moved or removed.
- Materials: sett, brick path, slabs, worn lawn and earth under the limes told apart, looked at in sun and in shade. Clinic in dark metal and glass, flats in dark brick.
- Movement: 35 straight legs walked by the game's own walker with collisions on: open leaf and both side passages of the gate, both avenues, four long and three cross paths, both pavements, the street itself, four drives, Annette-Allee, garden path. Two were blocked at first, repaired and walked again. All now reach their end. The other 33 were not repeated after the last small changes (colours, one tree and two cars less). House doors were looked at, not walked through; cars were not driven. Seen from more than 200 m, along the avenue and from 40 to 70 m up, the gate and the mansard are hidden by trees, so their light versions were built but never seen standing free. The graves disappear in their light version.
- Views: 103.4,200.8,236.9 | 158,190,149 | 172,170,175 | 240,57,285 | 62,150,60 | 241,30,262
- Cost: view of the postcard 322 to 351 draw calls, 3.94 to 4.89 M triangles with shadows; busiest view seen 405 calls, 6.41 M. Frame time measured only at the Schlossplatz (Radeon RX 5700 XT, 1440p high): 25.2 ms before and after, plus or minus 0.2. The frame time inside this block was not measured.
- Remaining: see Doubts and Missing. A second measured comparison, long dormers, the curved clinic and the garden sides are the way to Ultra.

