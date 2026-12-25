# 405_5757_a1: Aasee rondell and Weseler Straße

## Sources

- Survey and aerial picture of Geobasis NRW (dl-de/zero-2-0), OpenStreetMap (ODbL), seen on 25 December 2026.
- Commons, Dietmar Rabich, CC BY-SA 4.0: `Münster, Park am Aasee -- 2016 -- 2381`, `Münster, St.-Nepomuk-Statue am Aasee -- 2016 -- 2383`, `Münster, Am Kanonengraben 4 -- 2020 -- 8692`.
- Commons, RoxFuchs and Rainer Halama, CC BY-SA 4.0: further pictures of the Nepomuk.
- Mapillary, CC BY-SA 4.0: descilla 759919719853932 (2 March 2025, Aegidiitor), VIA_KK 843565120620528, 3577495182522586, 277592491535095 (26 July 2023, Weseler Straße and Bismarckallee), asdf 254511396409628 (15 March 2015, lake wall).

## What the survey gets wrong here

- The new house with the flat tower at 185, 243 is in no survey. It is one building with the wing in block `405_5757_a2` and stands there in `landmarks/am-stadtgraben-47.ts`, tower included. Laser points on its roof had become four "trees" of 32 to 34 m here; they are removed.
- Eight limes south of that tower are gone in the aerial picture and in the photo of March 2025; they are removed.
- The lower curved wall on the green of the Kanonengraben (y 102 to 107) is missing. The terrain jumps there by 2.3 m within one grid cell.
- The terrain grid runs down into the lake behind the lake walls, by half a metre over 2 m. The promenade is laid level in `landmarks/aasee-rondell.ts`. Beside the walls of the flight of steps it does the opposite and rises; there the steps bend up with it.
- 44 trees without a species stood inside the crown of a named one and are removed, and two more that the photos disprove.
- Roofs: Bismarckallee 5 is a third too low, 3 and the Handwerkskammer have hips the survey does not know, Aegidiistraße 42 is flat. The round bulge of the inn at Am Stadtgraben 52 is a turret with a copper cone.
- Bismarckallee 5: the ridge is 15.3 m above the street, from its shadow in the aerial picture (28 m, where a person of about 1.75 m casts 3.2 m).

## Left out on purpose

- The Giant Pool Balls of Claes Oldenburg and Coosje van Bruggen, the reliefs of the cuirassier monument (Bernhard von Plettenberg, died 1987) and the relief on the Handwerkskammer (artist unknown). See `spec/RULES.md`.
- The building site and the pipes on Weseler Straße in the aerial picture: temporary.

## Doubts

- Nepomuk: the style says 18th century, a source for sculptor and year was not found.
- Aegidiistraße 37, 38 and 42: no free picture of the fronts. Colours and windows follow the neighbours.
- Yards and sheds behind Weseler Straße 19 to 21 and Am Kanonengraben: aerial picture only.
- The playground (211, 85): where things stand is from the aerial picture, what they are from outline and shadow. The stone of both curved walls is a guess.
- The low annexes west of the inn: outline from the aerial picture, height and walls are a guess. The inn's west gable is left blank.
- The red path in front of the Handwerkskammer ends in a round cap at 104, 60. In the aerial picture it seems to run on to the east, but lies in deep shade.
- The three flagpoles of the Handwerkskammer: the photo shows that there are three, not where.

## For the kit

- `paving` is 3.3 times as bright as `asphalt` (linear). In the photo of the Aegidiitor the footway is 0.9 times as bright as the road, in sunlit places of the aerial picture 1.1 to 1.4 times. This block lays the surveyed footways again with the tint #6f6a61; a darker default would do it for the whole city and take the step in tone away at the block edges.
- A recipe cannot take away single road marks of the survey: one dash runs over the red cycle field at 132, 64, dashes lie beside each other at both crossings of the Aegidiitor and run over the small refuge.
- A thin light crack runs along the block edge at x 250 across road, footway and lawn, at y 66 and 212 for example.
- Duckweed grows on every lake. The Aasee has open water here in the photos.
- `brick-fine` is coarser than hard-fired facing brick; Am Kanonengraben 4 suffers most.

## Detail check
- Level: Ultra
- Buildings: 31 of the 42 have a look of their own, the other eleven are garages, sheds and small extensions; eight of them are raised by hand in `roofs`, `handwerkskammer`, `kanonengraben-4`, `spatzl` and `aegidiistrasse-42` because the surveyed roof is wrong or missing. Storeys and window axes follow photos where one exists, see Doubts.
- Ground: lake terrace with level sett strips, eight steps and four stone rings down to a ledge at the water, asphalt paths of the park, red cycle lanes flush with the road at both junctions, red paths, planted median and refuge of Aegidiistraße, traffic island of Weseler Straße, paving up to its shops, lane at the new tower, forecourt of the Handwerkskammer, yards, playground, curved walls.
- Green: surveyed trees without 64 doubles and mistakes, yew at the Aegidiitor, nineteen slim young yews round the Nepomuk, hedges, shrubs in the front gardens of Am Kanonengraben 4.
- Street: signals, lamps, signs, lane marks and islands from the survey; benches and bins along the terrace; three flagpoles, bicycle stands, information board, tables at the inn.
- Materials: footway, road, yards and terrace matched as brightness ratios to one photo and ten spots of the aerial picture (see For the kit); facing brick, yellow and red brick, ashlar at the lake, copper on the inn compared with photos in shade and sun.
- Movement: walked with the game's own player on about 60 routes: the steps to the sunken lawn down and up in the middle and beside both walls, the level promenade, the park path, the corner of the Aegidiitor, the pavement along the shops of Weseler Straße, the traffic island, the lane at the tower, forecourt and steps of the Handwerkskammer and its yard, both red paths, median and crossing of Aegidiistraße, the stone rings along the water and up to the lawn, playground and its path, the way round the bank wall are free; house walls, front door of Am Kanonengraben 4, turret, tower and its piers, annexes of the inn, statue, memorial, bank wall, slide tower, climbing arches and lake wall stop you. Not driven by car. The low garden wall can be stepped over.
- Views: 99,130,298 | 116,122,294 | 213,49,114 | 159,196,13
- Cost: draw calls and million triangles per frame with shadows, before (main at 81ef22d) and now, same cameras: postcard 403 and 5.10, now 400 and 5.22; lawn 371 and 5.03, now 363 and 5.08; Nepomuk 350 and 3.98, now 340 and 4.02; Aegidiitor 394 and 4.97, now 380 and 5.00; Am Kanonengraben 276 and 2.63, now 288 and 2.65. Frame time 17 to 18 ms before and 17 to 22 ms now, on a very busy computer (load about 200), so only a rough value. The block has 196k triangles near and 36.5k from afar. `tools/realism.ts` timed out on that computer, so these views were taken one after another with the code of `tools/shot.ts`, without its brightness table.
- Remaining: see `problems` in the recipe: protected works, coarse statue, guessed fronts of Aegidiistraße, playground and bank wall without a photo, steps that bend up beside the walls, tone of the paving at the block edges, kit bricks and duckweed.
- Measurements: cameras solved from known points. Lawn photo: three pool balls within 0.1 px sideways and 3 px in height at 35 to 60 m, path edge within 0.3 m, trees within 1.1 m. Nepomuk: 0.8 px on foot and balls at 8 to 79 m, monument 3.80 m, pedestal 1.57 m. Am Kanonengraben 4: 4.6 px on gutter and wall foot at 10 to 26 m, ridge 0.29 m off; seven window axes, portal, garden wall and side niches read from it. Aegidiitor: 11 px on five corners of tower and inn. Brightness footway to road: photo 0.92, game before 3.25, now 1.69.
- Review: a second agent (Claude, fresh context, not the builder) looked three times on 25 December 2026, at about 65, 60 and 30 game views beside photos and aerial picture. First verdict no, twelve findings: open wall corners, sloping promenade, lawn before the shops, a signal in the road, broken cycle lanes, yard and roof of the inn, coarse statue, missing playground, pale footways and others. Second verdict no: asphalt through the stone rings, no red paths on Aegidiistraße, four signals in the road, a wrong row of windows, heaps at the bank wall. Third verdict no by one point, the median was paved instead of planted; the older blockers were solved. The median is planted since, checked by the builder in pictures from both ends, not seen again by the reviewer. Repaired places were walked again.
