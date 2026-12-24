# Schloss

## Sources

- Palace: survey for the outline, about 40 photos on Wikimedia Commons (category "Schloss Münster") for everything else; the most important links are in `landmarks/schloss.ts`.
- Palace, second round (December 2026): "Schloss Münster1.jpg" (Jorge Franganillo, CC BY 4.0) from the axis; "Münster, Fürstbischöfliches Schloss -- 2024 -- 2339.jpg" (roof of the middle, tower, arms, inscription), "… -- 2020 -- 6397.jpg", "… -- 2016 -- 3866.jpg" (garden) and "…, Eingang -- 2024 -- 2381.jpg" (door), all Dietmar Rabich, CC BY-SA 4.0; "Fürstbischöfliches Schloss Südflügel IMG 3037.jpg" (RoxFuchs, CC BY-SA 4.0; courses, consoles, strip of sculpture); "Bishop Palace in Muenster 07.jpg" (Krzysztof Golik, CC BY-SA 4.0; garden middle); "Schloss Münster (Westseite).jpg" (Dominik Wesche, CC BY-SA 3.0; plane tree, rhododendrons).
- Palace, third round: "Schloss Münster, front.jpg" (Gerda Arendt, CC0) for the axis under a grey sky, and the photos above once more at full size.
- Drive, gravel walk, pavement and bushes on the garden side: aerial picture (Geobasis NRW) and the last two photos of the second round. The drive is light over its whole length and up to the orangery, as in the aerial picture.
- The carvings are of the 18th century (Joseph Feill and others, fact sheet of the university, October 2024).
- Bandstand: "Schlossgarten Pavillon A IMG 2995" and "B IMG 2994" (RoxFuchs, CC BY-SA 4.0). The gravel in front of it is from the aerial picture.
- Orangery, glass pavilions, roofs of the botanical institute: aerial picture (Geobasis NRW).
- Ring of the Botanical Garden (paths, beds, rock garden, herb circle, star-shaped pool): traced from the aerial picture; "Botanical garden of Muenster.jpg" (Krzysztof Golik, CC BY-SA 4.0) and "Münster, Botanischer Garten, Schlosspark und Schloss … (15435066589).jpg" (Polybert49, CC BY-SA 2.0), both on Commons; OpenStreetMap way 48894209 names the herb garden.

## Measured and guessed on the palace

- Measured: ground plan (survey); heights of storeys, eaves, ridges and gables. The cameras of the axis photo, the roof photo, the court photo (… 6397) and "Schloss Münster, front.jpg" were worked out from known corners; the heights they give agree with the surface model and the official 3D mesh. The camera of front.jpg, the third one under `compared`, was solved from four lamps of the forecourt and four corners of the palace; all eight meet within about 8 pixels of a picture 1280 wide. The axis photo has the same camera here and in 404_5757_d4: palace, lamps and gutters meet within about 13 pixels. Bars and size of the windows of every storey, the parts of the tower and the letters of the inscription are read from the roof photo at full size.
- Counted in photos: the court side of a head pavilion has 8 window axes (3, a step, 5) and 4 dormers. One counts 7 at first, because in the court photo the step hides half a frame. The front hip of its roof ends in a flat ridge of about 3 m. The garden front has 4 dormers over the end part and 4 over the next, each over a window. The tower has one clock, towards the city; the garden has its own in the pediment.
- Measured: colours, in the game's daylight beside the axis photo. Sunlit brick: luminance .215 and chroma .098 (photo .214 and .126). Sunlit stone: .74 (photo .74).
- Slate is a compromise. In the sun it has a luminance of .10 to .13; the axis photo, which is graded hard, has .04, but under a grey sky slate reaches 38 % of the stone beside it (front.jpg) and on the garden side 27 to 36 % (… 2016 -- 3866). In the shade of the garden side it has 18 to 25 % in the game, since the engine lets slate mirror the sky (December 2026). The steep slopes there also have a lighter tint of their own (`sheen` in `landmarks/schloss.ts`).
- Guessed: depth of joints and mouldings, the signs on the shields (bars and small beasts that mean nothing), what the children hold, the exact form of the side entrances in the court, the number of posts at the garden door, number and place of the bicycle racks (rows as in the axis photo, counts rounded).
- The carvings are simplified: right place, size, outline and kind (shield, crown, cloud, garland, child, trumpets), not a copy of each piece. Both gables of the head pavilions are built alike, although their figures differ. The angel over the arms stands in a heap of cloth; the real one sits. The wreath of the round window on the garden side is the same as on the city side.
- The gold figure on the tower is a plain winged stand-in on purpose. The real one is a running figure, and it was not clear who made the present one and when.
- A hidden second skin stands 60 cm behind the walls (`SKIN`). Without it the sun shone through behind every ledge on the shaded sides, because the shadow map is too coarse for walls as thin as paper.

## Doubts

- Botanical institute (south-west corner): nobody has published a photo. Brick, slate roof and dormers are certain, windows and number of floors are what the kit makes of the height.
- Round hut in the garden (`landmarks/gartenhaus.ts`): roof as seen from above, door and windows are a guess. The laser survey has two spikes at its eaves.
- Which side of the bandstand is open follows from where the café stands in the photos.
- Beds: their outlines are real, which plant stands in which bed is invented.

## Missing

- Close up, children, heads and clouds look like smooth clay: no folds of skin, no weathering, no chipped edges. The stone has fewer dark streaks than in any photo.
- Garden front of the palace: checked against three photos that show its middle and its northern end. The southern half is the same mirrored; no free photo without trees in front of it was found.
- From the court photo (… 6397) one cannot compare whole pictures: a tree of the next block stands in front of the camera in the game.
- The great cedar on the garden lawn (174, 121): the kit has no cedar, so the thin conifer of the survey is still there. In the photos it is the second thing one sees after the palace. A `cedar` shape in `kit/trees.ts` (wide, flat tiers, blue-grey) would do it.
- Rhododendrons: the kit has one shape for all shrubs, light green and without flowers. They need a denser, darker dome, with flowers in May.
- The giant plane: the trunk of very large trees is a smooth cone and gets as wide as the crown is stretched, here more than 2 m at the foot. The crown is therefore drawn a little smaller (radius 13 m) than in the aerial picture. A `kit/trees.ts` that sets the trunk apart from the crown, with a flared, patchy foot, would help all old trees.
- The rust and streaks of the kit's `paint` do not suit fresh white window frames, so they are `lacquer`. White wood that is only a little weathered would be nicer.
- Courses with dark joints and dormers with a moulding that steps round them are built inside the landmark. Both would be useful in `kit/classical.ts` for other baroque houses.
- In the shade the brick is redder and darker and the slate still a little blacker than in photos. The tints fit in the sun; what is missing is light from the sky in the shade, which belongs to the engine.
- The wrought-iron gate to the Botanical Garden, the memorial for the field artillery by the south wing.
