# Schlossplatz, forecourt

## Sources

- Aerial picture (Geobasis NRW): the cobbled axis and the drive around the lawns (both far wider than the survey's centre lines suggest), promenade, hedges, stone figures in the lawn, courts of the gate houses, lamps, benches, places of the stone posts across the avenue.
- Gate houses, all by RoxFuchs, CC BY-SA 4.0, on Wikimedia Commons: "Schlossplatz 01 Südliches Wachthaus" A (IMG 3070), B (IMG 3068), C (IMG 3071) and "Schlossplatz 06 Nördliches Wachthaus" A (IMG 3061), B (IMG 3058). The cameras of 01 A, 01 B, 06 A and 06 B are solved. Some of them are shifted or cropped: their middle is not where the lens pointed, which the game cannot copy. So the pitch of 01 A and 06 A was set afterwards by laying photo and game over each other. The houses and the posts of 06 A then meet; the nearest metres of the wall in 01 A still stand too high. The views are in `compared`; 06 B is `174.61,217.63,217.46,5.5,32.3,1.2` and was not laid over its photo again.
- Axis: "Schloss Münster1" (Jorge Franganillo, CC BY 4.0, April 2026), "Münster, Fürstbischöfliches Schloss -- 2026 -- 0742-8" (Dietmar Rabich, CC BY-SA 4.0; camera about `160.3,134.1,273.8,5.7,29.1,1.2`), "Schloss Münster, front" (Gerda Arendt, CC0, 2024).
- Stone posts: "Münster, Fürstbischöfliches Schloss -- 2020 -- 6399" (Dietmar Rabich, CC BY-SA 4.0), "Münster-Mitte-Schlossplatz-Schlossplatz mit Schloss DSC4147" (Rainer Halama, CC BY-SA 4.0, 2020) and Wachthaus 06 A.
- Hedges: 0.62 to 0.68 m high on the two photos of April 2026, so 0.7 here; they were about 0.9 m on "Münster, Fürstbischöfliches Schloss -- 2020 -- 6397" (Dietmar Rabich, CC BY-SA 4.0). Marstall: the photos are listed in `landmarks/marstall.ts`.
- Small house beside the riding stable (…Q8Jc): brick, slate and the dormers are on "Schlossplatz 03 Unigebäude A IMG 3044" (RoxFuchs, CC BY-SA 4.0) and in the aerial picture; its windows are a guess.

## Gate houses and walls

- One program for both, `landmarks/wachthaus.ts`; `wachthaus-nord.ts` and `wachthaus-sued.ts` only give side, lengths, ridge, chimneys and containers.
- Measured: outline (survey), eaves, break of the roof, ridge and chimneys (official 3D mesh, about 0.1 m), windows, frames, dormers and cornices (solved cameras, about 0.05 m).
- Guessed: the front of the north house to its court and its west end are taken from the south house, because they are only seen small in the background of 01 A. What lies behind the panes and the shape of the lantern at the door are guesses too.
- The four curved walls, `landmarks/mauern.ts`: bays, piers and coping are measured on the wall beside the south house. The other three are assumed to be the same. The square lies on the left of every line in the program: there the foot stone is low (0.12 m) and splashed, on the lawn behind it is 0.26 m high. How high the foot is behind the walls is a guess.
- The paving runs under the walls on all four curves. The survey leaves up to 1.8 m of grass there, the photos show none on the side of the square.

## Axis, posts and rails

- The cobbles end at x 190. There the aerial picture shows kerbs, a carriageway of 9.3 m and a strip of slabs on either side. The map data had the change at x 206.
- `landmarks/pfosten.ts`: 36 stone posts, 10 on the northern lawn, 17 across the avenue, 9 on the southern lawn.
  - North: the five by the house are measured on Wachthaus 06 A, 2.82 m apart, and lie on the photo. The other five go on at the same spacing.
  - Across the avenue: read from photo and aerial picture, about 0.3 m.
  - South: 2.95 m apart. Four feet are measured on "2020 -- 6399", with a camera solved from the corners of the palace and seven lamps, about 0.2 m; the last one stands beside the house on Wachthaus 01 B. Those between are set evenly. The broken post is on the photo of 2020.
  - The dashes every 1.8 m along the same line in the aerial picture are not the posts, they have no shadows.
- Iron in the paving, also in `pfosten.ts`: two grates and one cover are measured on "Schloss Münster1", two grates and one cover on the aerial picture, two covers in front of the south house on Wachthaus 01 A. There are surely more.
- The chains between the posts are on "Muenster_Schloss_4260.jpg" (Rüdiger Wölk, CC BY-SA 2.5, April 2006) and on no photo since 2020, so they are gone, and so is the steel bollard the map data has on the axis.
- Knee rails at the two corners of the lawns (2026 photo) and along the promenade (Wachthaus 06 B). The one along the promenade stands about 0.3 m above the ground: with the camera of 06 B eight of nine posts end 0.25 to 0.37 m above the ground. How far the promenade's rail runs on to the south, nobody has photographed. On the photo of 2020 the rail at the southern corner stood up to 0.4 m from where it is in 2026.

## Lecture hall in the court of the stables

- `landmarks/hoersaal.ts`, called by `marstall.ts`. It was a plastered box with a gabled roof and ribbon windows; it is brick between concrete piers under a hipped roof.
- Source: "Schlossplatz 05-7 Marstall Hofseite B IMG 3049" (RoxFuchs, CC BY-SA 4.0, 19 April 2020). The camera is solved from corners, eaves and ground lines of the stables (18 mm lens, eye 1.4 m). Most anchors meet within 15 of 3840 pixels; the rounded corners of the staircase are off by 25 to 34, because our plan cuts them straight. The hall's eastern corner comes out 0.15 m beside the survey.
- Measured there, about 0.1 m: nine piers 1.94 m apart, 0.31 m wide, 0.18 m proud; windows from 3.66 to 6.34 m; soffit at 6.72 m; both doors, their recess, two cellar windows, lamps, plinth. Along the line of sight, so for the ends of ramp and landing, rather 0.5 m.
- Aerial picture: roof edge 26.9 × 18.9 m, ridge 16 m long, lighter flat roof on the link to the east wing. The height of the ridge is the one the model had before, from the laser survey.
- Survey: outline and the entrance recess in the west, 2.9 m wide and 1 m deep. The map data leads a path into it.
- Guessed: the glass front and the height of that recess, the whole north side (a mirror of the south without doors), the width of the ventilation grille. Commons has no photo of them and Mapillary no picture in the court.
- Simplified: the low door at the eastern end stands at the foot of a sunken stair with a barred railing in the photo. A landmark cannot cut into the ground, so here it is a low opening at lawn level.
- The bicycle racks stood across the lane. IMG 3047 and 3049 show them along the wall of the stables. The number of bicycles is free: the photos were taken during the lockdown of 2020 and show almost none.
- For 404_5758_d1, the block the court lies in: between hall and trees the photo shows light paving, the map data has lawn. One rack of that block, at 94.6, 9.1, stands before the low door.

## Life

- Hoops with bicycles in both courts, bicycles leaning on the corner rails, benches, bin and waste containers are on the photos. Bin and bench right of the south house's door are measured on Wachthaus 01 B. Number and colours of the bicycles are free.
- The photos of the axis show no notice boards on the forecourt, so there are none.
- Left out on purpose: the slim stone stele by the south house, whose maker is not known to us, and the white bases beside the courts.

## Doubts

- The long front of the south house and the paving before it lie in the shade of the limes and are far darker than on Wachthaus 01 A, where the sun reaches them: the brick about eight times, the cobbles about five times. A known difference.
- The lone trees by the axis are drawn as cherries: photos show one in bloom there. The big shrub south of the north house is a lilac; the kit has none, so fifteen small shrubs stand in for it.
- Seven limes of the promenade beside the houses are younger and slimmer than the register's rule of thumb; height and crown are estimated from the photos; the one in front of the north house has a crown 3.2 m wide, as on Wachthaus 06 A. Trees without a species in the register are set to lime, which fits the avenue but is not proven for each.
- Rust and age of the lamps differ on every photo.

## Missing

- The court side of the stables' east wing on IMG 3049: an arched double door with side steps in the far corner, a brick turret in the roof, four dormers south of it. The model has a window, no turret and more dormers.
- At x 250 the carriageway of the avenue narrows to about half: 405_5757_a4 is already built, but with the surveyed width. That is a job for that block: 9.3 m of carriageway with slabs 1.6 to 1.8 m wide on both sides. The avenue's stone posts and dark bins at the street belong to it too.
- South of the drive, x 65 to 110, y 52 to 60: rows of low shrubs in the aerial picture, still only grass here. The same goes for a paved place south of the south-western drive, x 30 to 40, y 50 to 64.
- The path on the outer side of the avenue (x 173 to 190) is 1.5 m wide and worn on the aerial picture, the survey has 2.2 m. It is narrowed in this block only, so it changes width at the northern and southern border.

## What the kit cannot do yet

- A lilac or any other large shrub with fine leaves and flowers. One shrub scaled up has leaves as large as plates.
- A single bicycle as a prop, standing free or leaning. `landmarks/pfosten.ts` places four by hand. The headlamp of the kit's bicycle floats a hand in front of the handlebar.
- Trees with a high crown: the crown of a lime always starts at 17 % of its height, on the promenade it is about a third.
- Slates in the old German pattern, and moss on them.
- Rough old stone without joints. The posts use `asphalt-old` in the colour of stone; the plinth of the gate houses is `dressed` and smoother than the weathered sandstone on the photos (`rustic` turns it into rubble).

## Detail check

- Level: Polished
- Buildings: The lecture hall in the court of the stables was checked on all four sides, near and from 270 m: piers, windows, doors, eaves and roof. South side against IMG 3049; north side and entrance are guesses. The stables, both gate houses and the small house are unchanged and were looked at again in the five compared views and the postcard.
- Ground: Unchanged in this block. The new ramp and landing (404_5758_d1 side of the edge) stand free of the lawn. The lawn itself should be paving, which belongs to that block.
- Green: Unchanged. The trees of the court hide the middle of the hall from the photo's camera more than in April 2020, because they are in full leaf and wider.
- Street: Racks along the north wall of the stables instead of across the lane; ramp with handrails, landing, steps, lamps over the doors, rain pipe. One rack of the neighbouring block stands before the low door.
- Materials: Brick of the hall browner than that of the stables, as on IMG 3047 and 3049; beige concrete, sandstone plinth, matt roof. Seen in sun (south) and shade (west, north).
- Movement: Walked with the game's own walker: ramp up and down, steps from the front and the side, both doors, the recess in the west, low door, lane of the court both ways, north side, over the edge to 404_5758_d1; also axis, drives, promenade, avenue path and both courts of the gate houses. Rails and walls stop the walker, doors do not open.
- Views: 66,246.5,60 | 81.66,139.52,274.11 | 127.87,97.16,126.08 | 169.4,156.7,324.5
- Cost: Stables with hall 42,437 triangles near (41,457 before) and 4,087 far (3,905), file 89 kB (82 kB). Court view 392 draw calls (393), 6.51 M triangles (6.52 M). Frame at high, 2560 x 1440: 13.3 ms before and after, difference +0.2 ms +- 0.3 (Radeon RX 5700 XT).
- Remaining: Entrance and north side of the hall without a photo; the sunken stair at the low door; the east wing's court side (see Missing); the slates of the gate houses.
- Measurements: See the section on the lecture hall: solved camera with its errors, spacing of the piers, heights, roof edge and ridge. Colours only compared between surfaces in the same light, since IMG 3049 is overexposed.
- Review: Looked again from cameras not used while building (north side, eastern corner, from above, 270 m away). Corrected after that: the lawn came through the ramp, the glass of the entrance lay behind its back wall, the roof shone like a mirror. Pictures and walks were repeated.
