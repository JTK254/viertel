# Robert-Koch-Straße and Pottkamp

## Sources

- Former children's hospital, Robert-Koch-Straße 31 and 33: Wikimedia Commons "Robert-Koch-Straße 31 Ehem Kinderklinik A IMG 3102", "B IMG 3100", "C IMG 3104", "Gartenseite IMG 3106" (RoxFuchs, CC BY-SA 4.0, April 2020).
- Hüfferstraße 73 to 79: Wikimedia Commons "Hüfferstraße 75 Schnellmann A IMG 3082", "B IMG 3088" (looked at only).
- Robert-Koch-Straße, Pottkamp and the crossing at the ring road: Mapillary, "descilla", 10 December 2021 and 26 January 2022.
- Ground, roofs, parking rows: aerial picture. Heights: surface model, 1 m grid (WCS nw_dom). Both Geobasis NRW, dl-de/zero-2-0.

## Built

- `landmarks/klinik.ts`: the former children's hospital with mansard roofs, dormers, three round-headed windows over the main door, the great round-headed windows in the roof, two outside stairs and the glazed veranda at the back; the four-storey house no. 33 and the link between them. The survey has plain gabled roofs.
- `landmarks/umrisse.ts`: houses whose surveyed shape is wrong. Hüfferstraße 75/77 is a one-storey row of shops with the house set back on top, a stair tower and a glass pyramid over the court. Robert-Koch-Straße 45 is two brick wings with hipped roofs, not one flat box. Pottkamp 19 and 21 have low parts and a set-back top, Pottkamp 25 an open court. Also the glass roofs over the bicycles beside no. 45.
- `landmarks/neubau.ts`: the two lower wings of the new Hüffer-Campus building.
- `landmarks/haus.ts` holds pieces these three share. It is not a landmark itself.
- Survey corrections: the hut at Robert-Koch-Straße 38 is hidden, and the trees that stood where the campus is now are gone.

## Edges

- 404_5757_b2 (x 250): carriageway, sett strip and both pavements of Robert-Koch-Straße have the same edges and colours there. The meadow has the same colour.
- 404_5757_a3 (y 250): the tall part of the new campus building is its landmark `campus` and reaches down to about y 207 here. Do not build it again. The lower wings end inside its walls. The surface model still shows scaffolding there, so outlines come from the aerial picture. The bed at (248, 212) goes on a few metres beyond x 250 in reality.
- Neither neighbour was merged when this was built. All three were put together in a test copy and looked at from above.

## Doubts

- Robert-Koch-Straße 36, 40 and 44, the new campus wings and all backs of Pottkamp: no free street picture. Roofs and heights are known, walls and windows are guesses.
- Robert-Koch-Straße 45: outline and roofs are measured, the windows are guesses, and so is the glazed entrance in the link: no picture shows a door.
- Hüfferstraße 75/77: east of the house the surveyed ground drops steeply behind the drive, probably a ramp or a cellar yard. No free picture shows it.
- West of the campus the aerial picture shows huts and containers of the building site. Here it is lawn. What follows them is not known.
- Colours come from pictures in changing light and are matched by eye, not measured.

## Missing

- Children's hospital: brick piers between the tall windows, the metal band and stairs at the back of the link, the open terrace in the east, vents and small roof windows, the low range behind the east end.
- The passage through the shops of Hüfferstraße 75/77 is only a dark opening, one cannot walk through it.
- Terraces and big flat dormers of Hüfferstraße 73 and 79; the raised square top on the roof of Robert-Koch-Straße 40; the zigzag outline of no. 44 is the surveyed one.
- Loggias of Pottkamp 25. Its glazed stairwell on Robert-Koch-Straße is there, but simplified.
- Pottkamp 9 to 17: the surveyed canopies over the balconies are hidden, because they stood on poles 15 m high. The projecting roof edge is missing.
- Shop names are invented. Traffic signs are missing.

## Detail check

- Level: High
- Buildings: fronts, floors, window rows, dormers, stairs and roofs of the hospital, no. 33, no. 41, no. 51, the row at Hüfferstraße and the houses along Pottkamp compared with the pictures above. The rest only from above and against the surface model.
- Ground: carriageways, perpendicular and parallel parking on setts, pavements, the forecourts, the student yard, the hospital yard and the median of Hüfferstraße laid after the aerial picture; levels are the surveyed ones.
- Green: hedges, lawns, the blue conifer beside no. 40, the wooded garden behind no. 41; trees standing in the new campus building removed.
- Street: modern lamps instead of the old-town lanterns of the survey, bollards before the hospital, bicycle racks, planters before the shops, parked cars in their rows.
- Materials: dark red brick, sandstone frames, orange and dark tiles, plaster and flat roofs set by eye in sun and in shade; no colour was measured.
- Movement: 24 straight walks at running speed. Free: both pavements of Robert-Koch-Straße beside the hospital and of Pottkamp, the pavement before the shops, the student yard and its passage, the hospital yard, the way under the bicycle roofs, and both outside stairs up to the doors. The walls of no. 33, the stairs, the veranda, the long wing, no. 45, the shops, Pottkamp 21 and 25, the tower and the campus wing stop the walker. The front of the hospital was not reached: the low brick wall stops the walker first. Two walks were first aimed past or into a corner and were repeated with a better aim. After the hedge of Pottkamp, the yard and three doors were changed, seven walks there: the pavement beside the hedge, the way to the bicycles and the café paving are free, the hedge, the café wall, the link of no. 45 and the stairwell of Pottkamp 25 stop the walker (two repeated with a better aim). Driving was not tested.
- Views: 172,150,95 | 190.5,90.5,10.5 | 222,181.5,235 | 88,120,195 | 232,60,320
- Cost: draw calls 368 to 380 and triangles 3.22 to 3.23 million at the postcard, 292 to 311 and 3.09 to 2.89 million at the garden view (before to after). Frame time, measured by the tool only at Schlossplatz on an RX 5700 XT: medium 9.9 to 9.9 ms (0 ± 0.2), high 13.2 to 13.3 ms (+0.1 ± 0.3; it is over the budget of 12 ms on main already). Not measured inside this block. The landmarks were looked at near and from more than 200 m.
- Remaining: see Doubts and Missing.
