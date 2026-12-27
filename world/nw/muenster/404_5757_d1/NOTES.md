# Aaseeterrassen und Goldene Brücke

The north shore of the Aasee where the Münstersche Aa leaves it, a corner of the south bank, and water between.

## Sources

- Geobasis NRW: surface model (DOM), terrain model (DGM), aerial picture (DOP), surveyed buildings. dl-de/zero-2-0
- [Restaurant "A2 am See", 2016, 2369](https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Restaurant_-A2_am_See-_--_2016_--_2369.jpg), Dietmar Rabich, CC BY-SA 4.0. Camera worked out from the corners of the building: x -35.45, y 205.87, 56.91 m above the sea, bearing 78.48, pitch 3.88, vertical field of view 45.68. Mean error 0.5 pixels in 1280
- [Aaseeufer, 2017, 6193-9](https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Aaseeufer_--_2017_--_6193-9.jpg), Dietmar Rabich, CC BY-SA 4.0, a night picture. Camera x 251.17, y 67.13, 56.6 m, bearing 317.2, pitch -3.48, field of view 23.93. Mean error 0.4 pixels
- [Goldene Brücke, 2023, 6521](https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Goldene_Br%C3%BCcke,_M%C3%BCnstersche_Aa_--_2023_--_6521.jpg), [Boote am Aasee, 2016, 2375](https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Boote_am_Aasee_--_2016_--_2375.jpg), [Restaurants, 2019, 3464-8](https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Aasee,_Restaurants_--_2019_--_3464-8.jpg), Dietmar Rabich, CC BY-SA 4.0: stone, railings, hulls, covers, lamps
- Mapillary, madmaxms, 25 September 2016, CC BY-SA 4.0: the promenade from west to east

## What was found out

- The survey knows the west pavilion as one flat block of 61.17 m that covers the terrace, too. The surface model shows 67.35 m for the pavilion and 58.35 m for the terrace. `aaseeterrassen` replaces all six surveyed pieces.
- Heights above the sea: lake 54.09, promenade 54.9, terrace 58.4, east pavilion 62.7, bridge 58.2, top of the main arch 57.1.
- The survey bridges are flat decks. All four are removed and built again in `goldene-bruecke`. The carriageway there runs 4 m into the ground at both ends, because the terrain drops towards the river too early.
- The west passage is 50 cm higher and 40 cm further east than in reality. The terrain model has no hollow there, and the ground climbs to about 55.3 m under the bridge.
- The hut of the boat hire stands in the photo of 2016 and in the surface model, but not in the aerial picture, where only its float is left. It is built, because photo and measurement show the same spot.
- Boats, tables and jetties lie where the aerial picture shows them. The next summer will look different.
- The steps from the square in the west and the jetty at x 0 to 2, y 216 to 226 belong to 404_5757_c1 and reach over the edge from there. Do not build them here.
- Names and signs of the restaurants, the boat hire and the lake boat are left out. The map knows no work of art inside this block. The balls and the water sculpture seen in photos stand in other blocks.

## For the kit

- Water carries green patches everywhere. On a lake of this size they are the first thing that gives the game away.
- The paving texture has slabs of 30 cm. The promenade has slabs of about 60 by 100 cm.
- There is no lamp of the kind that stands around the lake: a slim mast with an opal cylinder. `stele` in `landmarks/bauteile.ts` is one.

## Edges

- Edges: the square at x 0 to 14, y 238 to 250 is paved, as the aerial picture shows; lawn lay there before. The ramp with its railings is still missing. Looked at beside the aerial picture together with the neighbouring blocks in one local copy, before any of them was merged.

## Detail check

- Level: High
- Buildings: Both pavilions, the terrace between them and the shop fronts below are modelled from the surface model and two photos with solved cameras. Storeys, window bays, slots, awnings and columns sit where the photo of 2016 has them. Their north sides and the door from the terrace into the east pavilion are unknown
- Ground: Promenade slabs, quay edge, asphalt in the east, red cycle tracks and pavements of Adenauerallee and the red Bismarckallee follow the aerial picture. The quay edge stands clear of the water, and the street meets the bridge without a gap
- Green: Two surveyed trees stood in the lake one was double and three stood in the middle of the shore path. All six are gone. Reeds follow the shore, a round shrub bed lies on the lawn. Plane trees frame the terrace without growing into it
- Street: Lamps, railings, benches, bicycle stands, planters, bus stops and parked cars are in place. The lamp on the bridge blocked the pavement and was moved
- Materials: Dark brick, pale stone, planks, gratings and yellow sandstone were judged beside the photo in the same view. Glass is a little paler than in the photo
- Movement: Walked with the game's own walker: the promenade both ways, both stairs up and down, terrace to the street, all three jetties, the wooden and the floating deck, footbridge and landing stage, both passages under the bridge, its pavement and carriageway both ways, shore path and south bank. Lower wall, terrace rail and footbridge rail stop the walker. From the lake one gets out on the banks, not over the quay
- Views: 100,214.5,285 | 112,240,105 | 128,226,20 | 112,213,330
- Cost: Landmarks have 18,500, 8,800 and 30,500 triangles close by and about 460, 890 and 3,200 from afar. With shadows, the postcard view went from 331 draw calls and 4.73 million triangles to 340 and 5.08, the view of the photo from 343 and 4.29 to 345 and 4.68. Frame time could not be measured cleanly, because another program shared the graphics card
- Remaining: Green patches on the lake, small slabs on the promenade, ground that climbs towards the shop fronts, unknown north sides
