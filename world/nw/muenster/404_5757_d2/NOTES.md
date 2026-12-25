# LBS, Promenade und Westerholtsche Wiese

## Sources

- Aerial picture, terrain (DGM1), surface model (DOM1) and building model (LoD2): Geobasis NRW. Outlines of storeys, walls, paths, beds, brook and trees come from there.
- LBS, all by Dietmar Rabich, CC BY-SA 4.0, on Wikimedia Commons: "Münster, LBS, Wirbel -- 2017 -- 9458" (camera solved, see Measurements), 9460, 9461, 9462, "Münster, LBS, Wasser-Plastik -- 2017 -- 9452" to 9457, "Münster, LBS -- 2021 -- 9803" to 9809 (bands, joints, amber panes, dark posts, slats on the roof), "Münster, LBS, Funktionsskulptur -- 2021 -- 9797" and 9801 (forecourt walls).
- Stadtbad Mitte: "Hallenbad - panoramio" (michiel1972, CC BY-SA 3.0, taken 4 September 2010, camera solved). Meadow front and the footbridge from below: Mapillary, miguel_andrade, 25 November 2022.
- Promenade and banks: Mapillary, ubahnverleih and descilla 13 March 2015, asdf 15 March 2015, Morina 29 August 2025.
- Dreizehner-Denkmal: "Promenade Dreizehnerdenkmal A IMG 0394", "Rückseite IMG 0399" and "Promenade Kriegerehrenmal Dreizehner Denkmal -- 2020 -- 7638", 7642 on Wikimedia Commons.

## LBS

- One program, `landmarks/lbs.ts`, for a house that stands in two blocks. The neighbour `404_5757_c2` only hides its three surveyed parts of the same house and stays as raw as it was. Take these three out of `hide` and the old grey lump stands inside the house again.
- Outline and height of every storey are read from the surface model in a frame turned by 4.21°: floors at 4.3, 8.65, 12.95, 17.3, 21.6 and 25.9 m above the forecourt (59.4 m), the dark plant room up to 35.2 m. White bands reach 0.95 m over and 1.6 m under each floor.
- Panes 0.8 m, joints in the bands 1.6 m: counted on photos 9803 and 9804, scaled by the storey height. Which panes are dark and where doors are is a guess.
- The storey under the forecourt looks out to the park and to the garden court; its wing along the court is on the aerial picture and in the surface model (roof at 59.4 m). What its windows look like is taken from the park side.
- Plain concrete base towards Himmelreichallee: the ground falls by 2 to 3 m there, no free photo shows the wall.
- Left out on purpose: the company's sign, the sculpture by Henry Moore, the water sculpture by Heinz Mack and the group of exhaust pipes. Moore's and the pipes' plinths and Mack's grit plaza are there and empty.

## Stadtbad

- `landmarks/stadtbad.ts`: ridge 73.05 m, eaves 69.95 m to the meadow and 68.6 m to the second hall, from LoD2, checked on the surface model within 0.3 m.
- The three glass strips are 13 m wide together. That is from the solved photo and from the cross ratio of the gable's four upright edges, which gives 12.5 to 13.3 m.
- Eleven bays to the meadow: counted on an oblique picture, one more or less is possible. North side and the back to the brook: guessed.
- The footbridge is level at 61.3 m, 2.3 m wide between the railings. The survey also has it, as a deck that slopes down to the ground at the pool. Recipes cannot hide a surveyed bridge and the kit is not ours to change here, so that second deck still hangs below the real one, and its brown rails reach about 2 m into the sett path at (130,194). The way below stays free (2.1 to 2.4 m) and so does the path.

## Ground and green

- The survey stops the brook at y 200. Terrain and aerial picture show it running on to the eastern edge, so the recipe paints it. The kit puts a painted pond 12 cm below the lowest point of its outline: the outline follows the 53.18 m contour, so its water lies at 53.06 m like the surveyed stretch. Move one point into the stream bed and a step appears in the water.
- East of the river path a rubble wall holds the slope (`landmarks/aaufer.ts`). Seen between y 67 and about y 150 on Mapillary; the terrain rises in the same way up to y 215, so it runs on that far. Its end is a guess, and so are the single stones.
- Railings along the Promenade are open at the three stairs and at the footbridge. Which stretches have one is known only from single pictures.
- Trees: several laser peaks of one crown were merged on the lawn (73,99 and 61,85) and "trees" that are really roof terraces, sculpture or stair were taken out. The kind of most lawn trees is unknown.
- A crown's highest point is not its trunk. 21 laser trees stood on paths and were moved to the nearest open ground, by 0.7 to 2 m. Four peaks on the ramp and the forecourt were no trees.
- The winding stair in the garden court is seen on photo 9457; its number of steps is a guess. It is only to look at.
- The light well before the offices is 3 m deep in reality. The terrain has no hole there, so it is a planted bed.

## Detail check

- Level: Ultra
- Buildings: LBS checked from the lawn, the park path, the forecourt, the garden court, Himmelreichallee and from the air: outline and height of all seven storeys, plant room, bands, joints, panes and porches. Stadtbad checked from the footbridge, the Promenade, the meadow, the brook and the north: gable with three glass strips, eleven bays, entrance wall with four doors, terrace, name on the wall. The two brick wings of the Paulinum get a plain style with 1960s windows, no free photo shows them near. Backs of both defining houses are guessed where the notes say so.
- Ground: Promenade in asphalt with earth strips, sett path, grit paths by the river, Mack plaza, forecourt, garage ramp, garden court and the brook to the eastern edge follow the aerial picture. Water of the brook is level across the end of the survey. The deck keeps its height up to the southern wall. At y 250 the northern block goes on in other paving, that change lies on the block line.
- Green: limes of the Promenade stand in their row beside the sett path, trunks measured from the survey, five more trunks along the river from pictures. No trunk or prop is left on a path or ramp, tested against all path outlines. Hedges at the lawn and the forecourt, beds in the court, round bushes on the terraces. Kinds of most lawn trees are unknown; the photo shows April, the game summer.
- Street: bollards along the park path as on photo 9458, benches, bins, lamps and railings of the Promenade from pictures of 2015 to 2025, cars on the deck, pool sign. Railings are open at every stair and at the footbridge.
- Materials: white cast bands with fine joints and rain marks, amber panes with dark posts, brick with pale joints, board-marked concrete on walls and ramp. Wear only where water or feet leave it.
- Movement: a program walked 26 routes with the game's own player: Promenade, footbridge, way below it, eastern river path, park path, ramp, meadow and the deck entrance both ways, western bank, five stairs, monument, court and the crossings to the blocks west and south once. All pass. Walls, gable, terrace rail and monument stop the player. A car drove the garage ramp, the deck and the lane at the northern edge without touching anything. The far models were looked at from the air; on foot trees hide both houses at more than 200 m. The winding stair cannot be climbed.
- Views: 113,83,297 | 136,197,93 | 70,150,205 | 72,115,300
- Cost: from the same cameras before and after: 353 to 373, 342 to 351 and 364 to 372 draw calls, 3.06 to 4.83, 2.86 to 4.58 and 4.34 to 5.94 million triangles with shadows. Highest seen in the block 431 calls and 6.43 million. One frame at the fixed view on Schlossplatz: 4.3 to 4.4 ms at medium, 12 to 12.7 ms at high, both within the noise of a computer that was busy with other work. Frame time inside this block was not measured. The five landmark files have 237 kB together.
- Remaining: surveyed second footbridge deck, grass in the short stair at (197,106), works of art left out for copyright, light well as a bed, guessed backs, no free ground photo of the Himmelreichallee side. The court's wall ends in a bare edge at (71,114). The larger ones are pinned in the recipe.
- Measurements: LBS photo solved with seven anchors (three corners each of plinth and plant room, end of the lowest band): 6.9 px root mean square at 1280 wide, camera 1.5 m above ground, worst anchor 19 px sideways. Pool photo with seven anchors (roof apex, both roof ends, jambs of the glazing): 9.9 px with roll, 16.3 px for the level camera used here. Floors at 4.3, 8.65, 12.95, 17.3, 21.6 and 25.9 m, plant room 35.2 m, pool ridge 73.05 m and eaves 69.95 and 68.6 m, all within 0.3 m of the surface model. Glazing 13 m, cross ratio says 12.5 to 13.3. Colour, photo to game: amber pane 84,64,29 to 72,55,40; band 179,180,177 to 147,158,150; lawn 143,160,72 to 102,121,54; pool brick in shade 33,31,33 to 73,53,35; glass 32,36,31 to 76,77,74. The photos have other light and exposure, so these only show the direction.
- Review: a fresh agent that did not build here took 51 pictures from its own cameras and found 17 faults, among them a floating pool base, flicker at its end posts, a sagging deck, buried garage doors, a closed drum instead of the open stair and two missing walls. 14 were corrected, and the ones it ranked as blocking were photographed again. Open: the rails of the surveyed second bridge, grass in the short stair, the bare wall end. Afterwards a step in the brook's water, trunks on paths and a ledge at the deck entrance were found and corrected. That agent is a program like the builder, so this is no confirmation by a person.
