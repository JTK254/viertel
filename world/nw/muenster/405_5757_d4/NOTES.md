# Lambertikirchplatz, Alter Fischmarkt und Stadtbücherei

Six landmarks stand here. Their sources are also listed in their files.

| Landmark | What it is |
|---|---|
| `lamberti` | the church St. Lamberti |
| `stadtbuecherei` | the city library, both halves and the bridge |
| `krameramtshaus` | Alter Steinweg 6 and 7: the house of 1589 and its neighbour with the glass roof |
| `alter-steinweg-neubau` | Alter Steinweg 3 and Alter Fischmarkt 27, new houses the survey does not have |
| `buelt-neubau` | western half of Neubrückenstraße 66, also new. It reaches 6 m into block 405_5757_c4 |
| `lambertikirchplatz-1` | the corner house beside the choir of St. Lamberti; the survey has only a third of it |

`alter-steinweg-neubau`, `buelt-neubau` and `lambertikirchplatz-1` share `alter-steinweg-haus.ts`. Change that file only with all three in view.

## Sources

- Geobasis NRW: survey, aerial picture (`node tools/look.ts 405_5757_d4`, dl-de/zero-2-0). OpenStreetMap through the survey.
- Wikimedia Commons, looked at for walls, storeys, windows and colours:
  - Krameramtshaus and Haus der Niederlande: `Münster, Krameramtshaus (Haus der Niederlande) -- 2014 -- 6865.jpg`, `… 6866.jpg`, `… 6867.jpg`, `… -- 2022 -- 4237.jpg`, `… 4238.jpg`, `… 0869.jpg`, `Münster, Alter Steinweg, Giebel -- 2019 -- 3595.jpg`, `Alter Steinweg 6 Haus der Niederlande A IMG 0719.jpg`, `Muenster,Krameramtshaus9474.JPG`, `Krameramtshaus Münster.jpg`, `Untitled1 - panoramio (818).jpg`, `NRW, Munster, Altstadt - Krameramtshaus.jpg`, `Münster-Altstadt-Alter Steinweg-Lambertikirche und Krameramtshaus-WUS05212.jpg`
  - Alter Steinweg 1: `Alter Steinweg 1 in Muenster.jpg`, `Münster, Germany - panoramio - Foto Fitti (50).jpg`, `… (51).jpg`
  - Drubbel 17 to 20: `Münster, Drubbel 17-20 -- 2020 -- 8451.jpg`, `Münster, Drubbel -- 2017 -- 9439.jpg`, `… 9441.jpg`, `… 9442.jpg`, `Muenster-100725-16259-Drubbel.jpg`, `Muenster-100725-16266-buschmann-cor.jpg`
  - Alter Fischmarkt: `Alter Fischmarkt 1 Geschäftshaus A IMG 0721.jpg`, `Münster, Alter Fischmarkt, Giebel -- 2019 -- 3598.jpg`, `Alter Fischmarkt 26 Geschäftshaus A IMG 0728.jpg`
  - Lambertikirchplatz: `Lambertikirchplatz 1 Kaplanei A IMG 0708.jpg`, `Lambertikirchplatz 2 Kaplanei B IMG 0712.jpg`, `Lambertikirchplatz 1-4 Kaplanei E IMG 0717.jpg`, `Münster, Lambertikirchplatz, Häuserzeile -- 2019 -- 3591.jpg`, `Münster, Lambertikirchplatz-Alter Steinweg, Arkaden -- 2020 -- 8293.jpg`, `… 8295.jpg`, `20190531 Giebelhaus Lambertikirchplatz 3, Münster (03555).jpg`, `Münster, Lambertibrunnen -- 2020 -- 3892.jpg`, `… 3909.jpg`
  - Prinzipalmarkt: `Muenster Prinzipalmarkt 47.jpg`, `Muenster Prinzipalmarkt 48.jpg`, `Münster, Germany - panoramio - Foto Fitti (49).jpg`
  - Bült: `Bushaltestelle Bült, 1, Münster.jpg`, `Bushaltestelle Bült, 2, Münster.jpg`, `Bült 23 Restaurant A IMG 1179.jpg`, `… C IMG 1183.jpg`
  - Hörsterstraße: `Hörsterstraße 49-50 Geschäftshaus A IMG 1050.jpg`, `Hörsterstraße 51 Geschäftshaus A IMG 1054.jpg`, `Hörsterstraße 52 Geschäftshaus A IMG 1056.jpg`
  - Around the library: `Muenster KiffePavillon 7212.jpg` (glass pavilion Alter Steinweg 15), `Münster, Alfred-Flechtheim-Platz (und Stadtbücherei) -- 2014 -- 6873.jpg`, `Münster, Mauritzstraße -- 2017 -- 3336.jpg` and `… 3339.jpg` (steps, rails and low wall towards Mauritzstraße)
- The new houses: outlines, house numbers and floors from OpenStreetMap; heights from the surface model, the terrain model and the neighbours in the survey. Only the gable of Alter Fischmarkt 27 is in a photo, at the edge of `Alter Fischmarkt 26 Geschäftshaus A IMG 0728.jpg`.

## Doubts

- Kirchherrngasse, Mauritzstraße, Alter Fischmarkt 17, 18, 20 and 21, Hörsterstraße 5 to 9 and all yards have no photo. Their roofs follow the aerial picture, their walls the character of the street.
- Heights of windows are read from photos, about 0.3 m either way.
- No photo of Alter Steinweg 3 and Neubrückenstraße 66 was found. Their fronts, doors, colours, the court wall, the stone ring and the planting are invented. So is the ground floor of Alter Fischmarkt 27 under its canopy. Their final heights are partly taken from the old houses.
- The `remove` entries for trees on these two sites are needed: the survey has "trees" where the houses now stand.
- Alter Fischmarkt 26 has a flat roof at 66.3 m in the survey, but 72 to 78 m in the surface model. So a tall plain brick wall of its new neighbour shows above it.
- Krameramtshaus: windows and exact steps of the north gable, the courtyard walls, the courtyard dormers, the glass roof and the choice of dark bricks are assumed. Heights are good to about 0.3 m.
- Terrace at the north gable of the Krameramtshaus (128 to 140, 80 to 96): the aerial picture shows a raised paved terrace with planting, walls and a stair. The wall here follows the slope in the terrain, up to 2 m outside the real edge. The stair is left out.
- Terrace of the library towards Mauritzstraße (223 to 236, 53 to 77): the photos show steps, rails and a low wall. Line and height of the wall come from the terrain. The width of the steps, about 3 m, and the plants are assumed.
- West side of the library's café terrace (125.6 to 128.2, 55.6 to 63.4): the aerial picture shows a wall there. Its height comes from the terrain.
- Two stair towers, one behind Alter Fischmarkt (96,169), are bare concrete. No photo shows them.
- The survey has a tree in the middle of the lane at 13.5,154.5. The aerial picture does not settle it.
- The large house Alter Fischmarkt 11a has flat roofs and terraces along Bült in the aerial picture, the survey has a pitched one. Its tint is a brown between both.
- Trees at 64.5,16.5, 70.5,24.5 and 73.5,20.5 are not in the aerial picture and are removed.
- The survey has a bus shelter at 166.9,166.5 on the carriageway of Bült. It is moved to the pavement at 157.9,165.8.
- Salzstraße 1 and its neighbour (72,3) end in a sharp wedge of roof towards the square. That is the survey's shape, no photo confirms it.
- The number and places of umbrellas, tables and bicycle racks follow the aerial picture near the church, on Drubbel and at the library. Elsewhere they are guesses.
- The survey's memorial at 43.2,38.2 is removed: the prop is an urn on a pillar, and what stands there was not found in a photo.
- Salzstraße 3, street front: a photo from far away shows a white house with narrow dark windows. The shop windows on its ground floor are assumed.
- Lambertikirchplatz 1 (landmark `lambertikirchplatz-1`): the survey has only the third at the corner. The aerial picture shows one slate roof up to Salzstraße 3, with four dormers. Gable, arcade and sandstone follow photos; the windows on Alter Steinweg, the number of arches there and the yard side are assumed.

## Missing

- Krameramtshaus, left out on purpose: the relief over the door of No 6 by Hilde Schürk-Frisch (1915 to 2008), which is still protected, and three works whose makers were not found: the Justitia of 1896 in the niche of No 7, the coat of arms in the gable of No 6 and the owl on its corner. The plaques are blank.
- Krameramtshaus, simplified: carved ornament, the quarry stone at the foot, and the leaded windows, which are coarser than the real ones. The loading door and the crane dormer have nothing behind them.
- Terraces and roof equipment of Alter Fischmarkt 27. The yard of Neubrückenstraße 66 is still a building site in the aerial picture.
- The figures of the Lamberti fountain, left out on purpose. Wikimedia Commons names Heinrich Bäumer junior, 1956, after a design by his father Heinrich Bäumer (1874 to 1951), and Ernst Scharf for the fountain itself. When the son and Ernst Scharf died was not found, so the work may still be protected. A plain block stands in its place, on a round basin inside a low kerb.
- The carved heads on the corner pillar of the arcade at Lambertikirchplatz 1. Their maker was not found.
- The large patterns between the pale lines in the square south of the church.
- The gable of Lambertikirchplatz 2 (Kaplanei B): in the survey it is one wall with No 3, and a wall can have one gable.
- Dormers of Alter Steinweg 1: the photo has seven, the kit sets one, because the front is cut in two at 55.8,79.7.
- Drubbel 17 has two gables and an oriel, here it has one gable.
- The white bands of Bült 2: its walls are one plaster with rows of windows.
- The red cycle track along Bült and Mauritzstraße.

## What the kit could not do

- Drubbel 20 (28,90) and Drubbel 17 have two pieces of wall above each other. The `base` of the upper piece is drawn over the ground floor of the lower one, so Drubbel 20 has no sandstone ground floor. Both pieces also read the same `sides` entry: the kit notes "has no room for" are openings that the other piece does show.
- No steep tiled front below a roof: on Drubbel 20 it is made of openings with a wide tile-coloured frame.
- One gable for each wall, no pinnacles or shell tops (Drubbel 17 and 19).
- `wall` lines come in brick or rough ashlar only, with no tint. Smooth stone walls are flat walls stacked every 7 cm, so that only their smooth tops show. This is used for the walls of the three terraces, the walls of the library (125.9,55.6 to 143.2,51.8 and 151.1,47.1 to 164.9,50.5) and the basin of the fountain. The lowest course can still show rough stone where the ground falls away.
- No steps. Those from the library to Mauritzstraße are five low walls. A walker stops at a step of about 15 cm, so the steps of the Krameramtshaus have a finer invisible set to walk on.
- A recipe cannot change the terrain. The terrain model has the terraces as slopes about 2 m wide, so some paving still rises in front of the walls.
- A strip of side wall 20 cm wide stands before the arcade at Salzstraße 3 (126.5,41.9), where the survey has a small step in the front. A recipe can remove a building, not a single wall.
- In an arcade the inner plaster sticks out of the front at a sharp corner. On Lambertikirchplatz 3 `wall` and `trim` are therefore both plain `"dressed"`.
- Where one block has a pavement and the next a carriageway, the bare white side of the step shows at the block's edge. Three small `paint` pieces close this at (201 to 208,0), (12 to 14,0) and (0,218). They fit the neighbours as they are now.
- Openings need a straight piece of wall. The round glass corners of the pavilion Alter Steinweg 15 (217,5) are plain dark walls.
- No fountain prop, no light umbrella by name. A fifth value of 8 behind a `parasol` gives the light cloth in all variants.
- No lantern with two heads as on Drubbel and Alter Steinweg.
- The roof of Drubbel 17 (27,145) is one huge slope in the survey.
