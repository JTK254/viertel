# Annette-Allee and the sailing harbour

## Sources

- Harbour: Wikimedia Commons "Münster, Aasee, Restaurants -- 2019 -- 3461" and "3464-8" by Dietmar Rabich, both CC BY-SA 4.0, taken from the corner of the quay (about 227, 153). "Colour in winter - Aasee, Münster" by Niklas Arndt, CC BY 2.0: bank path with the oak.
- Quay, signal mast, seat walls, boathouse, bank and terrace of the restaurant: Mapillary, sequence by "madmaxms", 25 September 2016 (pictures 290390699305678, 321694052720316, 512139400149989, 4018366598183767, 306738437692606, 219466179565486).
- Avenue and garden: Mapillary, sequence by "ramap", 11 April 2020 (223950902866153, 471846733918791, 315865329945604, 170385114901271, 221578656086161), sequences by "peewee32", April 2019, and "Morina", 10 August 2025.
- Ground, bays, cars, jetties, boats, stairs, seats, roofs: aerial picture, Geobasis NRW.

## Built

- `landmarks/seglerhafen.ts`: deck of boards, five jetties, racks for dinghies, two moored boats and one on land, seat walls of pale blocks, railings, signal mast, 14 light columns.
- `landmarks/bootshaus.ts`: boathouse of the sailing club with two glazed storeys, loggias at the lake end, planted roof.
- `landmarks/segelplatz.ts`: the three broad flights and the narrow garden stairs with real treads, seats, handrails, the curved wall of the lookout.
- `landmarks/himmelreich-terrasse.ts`: steel frame with canvas in front of the restaurant, folded parasols.
- `landmarks/pfosten.ts`: posts along the verges of the avenue. `stellen.ts` holds all places and heights. The heights come from `survey.json`; a new survey needs new ones.
- Recipe: red bicycle street with gutters, verges, bays and beds, footways, drives, 58 buildings, garden under the planes, quay, bank path.

## Doubts

- Backs of all villas and the garden sides of the modern houses: no free photo, only their roofs are from the aerial picture. The light walls of the villa at (22, 109) and the windows of the houses at (83, 146) and (107, 155) are guessed.
- Boathouse: the glass towards the square is seen on photos for about the first 15 m from the lake; where it ends, the street end and the slits towards the garden are estimated.
- Trunks in the garden: the survey guesses a tree wherever its height model shows a crown, much too close together. 29 of these are taken out, so that the planes stand 9 to 14 m apart as on the photos. The exact places of the rest are not measured. All unnamed ones are set to planes.
- The signal mast stands on photos of 2016 and April 2019, but not on the evening photo of early 2019; perhaps it is laid down in winter.
- Height of the posts along the avenue (0.8 m), of the terrace (2.9 m) and of the garden hedges by eye.
- `DENW49AL00009OYD` at (112, 213) is hidden: the aerial picture shows a lawn there. The low annexe at (125, 174) is not visible on it either, but was kept.

## Missing

- Names, signs and menu boards of the club and the restaurant are left out on purpose, and so are all private name plates.
- Concrete seat blocks and the low rails round the beds in the garden; the entrance of the underground garage at (140, 235), only its drive is there.
- The light columns do not shine at night: a landmark cannot carry a lamp.
- Small box dormers of the red houses are evenly spread by the kit, not placed one by one.
- The jetty at (248, 223) reaches 2 m and the upper flight of steps 3 m over the edge of the block, because they are one piece in reality.

## What the kit could not do

- The surface `steps` is flat; the treads are geometry in a landmark.
- No light column, no closed parasol, no wooden post.
