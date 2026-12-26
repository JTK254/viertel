# Hüfferstraße and Hüfferstiftung

## Sources

- Hüfferstiftung, Hüfferstraße 27 (hospital of 1901 to 1903, today used by the university of applied sciences): Wikimedia Commons "Hüfferstraße 27 Hüfferstiftung A IMG 3080" (RoxFuchs, CC BY-SA 4.0), "MuensterHuefferstiftung" and "MuensterHuefferstiftungFront" (STBR, CC BY-SA 3.0), "Alexander Cazin, Orthopädische Klinik Hüfferstiftung" (Manfred Sundermann, CC BY-SA 4.0), "Zierkirschen Hüfferstift Münster" (Blue Petunia, CC BY-SA 3.0).
- Corner house Hüfferstraße 22: Commons "Hüfferstraße 22 Wohn-Geschäftshaus A IMG 3077" (RoxFuchs, CC BY-SA 4.0).
- Streets: Mapillary, sequence by "Morina" of 10 February 2026 (Robert-Koch-Straße, Hüfferstraße, Landoisstraße), "descilla" 2016 to 2022, "miguel_andrade" November 2022, "VIA_KR" July 2023, "madmaxms" August 2016 (Am Schlossgarten).
- Roof shapes and heights: surface model of Geobasis NRW, 1 m grid (WCS nw_dom). Roof colours and ground: aerial picture. Both dl-de/zero-2-0.
- New campus: https://www.uni-muenster.de/FB2/aktuelles/campus_der_theologien.html (clinker, up to five storeys, opening expected in 2027).

## Built

- `landmarks/hueffer.ts`: the whole hospital in place of one tilted survey roof. Head pavilion on the bevelled corner with its curved gable, two polygonal bays, terrace, balcony and arched door; wings along both streets, each with a second curved gable; hall with tall arched windows and mansard roof; higher north wing with stair bay; low west end, which reaches into 404_5757_a3.
- `landmarks/campus.ts`: the new buildings behind it, which the survey does not have. They stand up to 17 m into 404_5757_b2, and the low north-west wing ends at x 0, beside the ramp of 404_5757_a3.
- `landmarks/eckhaus.ts`: Hüfferstraße 22 with slate mansard and two gables.
- `landmarks/balkone.ts`: balcony bands at Robert-Koch-Straße and at the restaurant in Hüfferstraße. The kit puts balconies only on sides away from the street.
- `landmarks/dach.ts`: roofs over convex outlines, used by the others.
- Edges: `landmarks/graeber.ts`, 37 plots without names in the corner of the central cemetery, found in the aerial picture; lawn and path there in the tone of 404_5757_b2 and c2. The bank of the moat below the pavement is shrubs and litter, as in 404_5757_c3. Looked at beside the aerial picture together with the neighbouring blocks in one local copy, before any of them was merged.

## Doubts

- The hospital stood in a building site from about 2022 on. Its front garden is shown as before, with hedges as in the older photos.
- Campus: outline, roof storeys and solar panels were traced again from the aerial picture, because the first outline was up to 13 m off at the south-west corner. Heights are from the surface model, the window grid and the tone of the clinker are guesses. Court and lawn are a guess too.
- Court sides of the hospital, backs of all houses and the north wing above the trees: only seen from above or at a slant. Bays there are spread evenly.
- Am Schlossgarten: the pictures are ten years old and show the houses from one side only.

## Missing

- Carved name over the main door, iron railing between stone posts beside it, cellar windows, eyebrow dormers of the hospital.
- Traffic islands in Hüfferstraße: they are not in the survey, and its road marks run through their place.
- Ketteler memorial in the Schlossgarten: only the plain stone of the kit. Its sculptor was not looked up, so nothing carved was built.
- The brown house beside the corner house has a flatter roof with a longer dormer row.

## What the kit could not do

- Surveyed trees of 404_5757_b2 near x 40, y -3 stand inside the new campus. The recipe of 404_5757_b2 (pull request 142) removes them.
- `repaint` cannot tint. The pavement changes tone at Himmelreichallee, because 404_5757_c3 paints its own darker.

## Detail check

- Level: High
- Buildings: every house on Hüfferstraße, Robert-Koch-Straße, Landoisstraße, Himmelreichallee and Am Schlossgarten set from street pictures. Hospital: three floors, seven window axes on the corner front, five gable windows, bays, terrace, door, dormers and both side gables counted on photos. Corner house: windows, two gables, shop front, balcony and column from the photo. Backs are inferred.
- Ground: pavements with red cycle strips on both sides of Hüfferstraße, red crossing over Robert-Koch-Straße, setts to the main door, yards, car park and campus court compared with the aerial picture. The moat and its banks come from the survey, no path touches the water in this block.
- Green: survey trees of the old hospital garden removed where the campus stands (157), street trees kept, hedges along the hospital, the villas and the moat. The main door stays in sight.
- Street: lamps, signals and signs from the survey, gate piers, bicycle stands, bus stop, cabinet, garden walls and rows of parked cars after the street pictures. Doors and crossings are clear.
- Materials: dark red brick, sandstone and tile of the hospital, slate and rough stone of the corner house, concrete balconies. Looked at in sun and shade beside two photos.
- Movement: walked by the game's own walker. 35 routes on pavements, crossings, paths, the car park, the court and up to the hospital doors and the shop ended where they should. Two parked rows stood too close to the walks and were moved, and the routes they blocked were walked again. Five walks against walls and doors of the hospital and the campus were stopped; at the corner house the walker slid along the wall and did not get in. One walk fell into the moat through a gap before the hedge at about 120, 144; a hedge closes it now, and the walk was repeated. After the campus outline was corrected, eleven walks around it were made together with 404_5757_a3, 404_5757_b2 and 404_5757_c2: all paths were free; at two walls the walker was stopped, at two it slid along the outside. Not driven by car. Hospital, corner house and campus looked at from near and from more than 200 m
- Views: 153.4,138.6,225 | 146,100,185 | 226.4,175.5,209 | 30,133,85 | 149,137,75
- Cost: hospital 44,165 triangles (4,058 from afar), campus 14,391 (2,307), corner house 3,402 (940), balconies 724; 141 kB together. Postcard view 275 to 309 draw calls, 3.45 to 3.42 M triangles. One frame at high, 2560 x 1440: 13.1 to 13.2 ms, medium: 9.7 to 9.7 ms, both within chance (Radeon RX 5700 XT, measured at the Schlossplatz, not in this block, and before the last piece of hedge at the moat and the corrected campus)
- Remaining: see Doubts and Missing. For Ultra: fronts of the campus once they can be seen, the railing and cellar windows, a second measured side of the hospital.
