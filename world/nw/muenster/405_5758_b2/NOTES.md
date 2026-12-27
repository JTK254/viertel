# Am Kreuztor

The bend of Am Kreuztor with its shops, the park on the old Kreuzschanze and the house fronts of the Kreuzviertel around it.

## Sources

- Villa Terfloth, Am Kreuztor 1: two photos by Manfred Sundermann, August 2016, CC BY-SA 4.0 (links in `landmarks/villa-terfloth.ts`).
- Kleimannstraße 5 and 6, Rudolf-von-Langen-Straße 42 and 49, Kampstraße 2, Heerdestraße 1 and 7: photos by RoxFuchs on Wikimedia Commons, CC BY-SA 4.0 (links in `landmarks/fronten.ts`). Kampstraße 3: GeorgDerReisende, CC BY-SA 4.0. Kampstraße 10: Marsupium, CC BY-SA 3.0.
- Streets: Mapillary, sequences by "Morina", February and April 2026, CC BY-SA. First pictures: Am Kreuztor 1618435892690877, Kampstraße 1271420261858765 and 1297246255625753, Kleimannstraße 1652529569415380, Heerdestraße 2669721370069712, Nordstraße 1273980761317619, Rudolf-von-Langen-Straße 965400142835762. Older ones by "descilla": Dürerstraße 699070821495260, Kleimannstraße 966918704177828.
- Roofs and ground: aerial picture, Geobasis NRW.

## Built

- `villa-terfloth`: the villa of 1904 with its oriel, porch, balcony and round tower. It replaces the tower and the two main roofs; three low parts at the back come from the survey.
- `fronten`: what the fronts carry and the survey does not know: shaped gables, corner towers, oriels, balconies. `teile.ts` holds the pieces. The houses themselves come from the survey and the recipe.
- Kleimannstraße 2 is flat and 9 m high in the survey. The photos show four storeys and a gabled roof, so it is raised in `fronten` with the kit's own house builder.
- Kleimannstraße 5: the survey carries the ground-floor bay and the conservatory up to the eaves. The house has its true outline in `fronten`, both parts are low.
- `umrisse`: Am Kreuztor 5 is one 25 m deep block under a single roof in the survey. The official surface model (nw_dom, 1 m) and the aerial picture show two wings 11 and 13 m deep, eaves 73.3 m and ridge 77.3 m, round a shop 5 m high. The hall at Heerdestraße 6 has a flat roof at 68.1 m and lower parts at 64.4 m; the survey tilts one roof over all of them.
- Seven garages and sheds in the yards have heights of up to 19 m in the survey, where a tree was measured. Five plain flat boxes stand in their place.
- Ground, read from the aerial picture of 2026: gravel paths in the park and on the promenade, the paved place where Heerdestraße and Kleimannstraße meet Am Kreuztor, the lane, footpath and tree strip beside the hall at Heerdestraße 6, its forecourt, the yard behind the shops with its three parking places, two drives at Dürerstraße, the garage drive of Kleimannstraße 4. Dürerstraße and Rudolf-von-Langen-Straße are as wide as their parked cars need.

## Doubts

- Heights and widths of gables, towers and balconies are read from photos against the surveyed eaves: about 0.4 m uncertain. The eaves (14.1 m) and ridge (18.4 m above 56 m) of Kleimannstraße 2 are estimated from its neighbours, about 1 m uncertain.
- The windows of Am Kreuztor 5 towards the yard and all windows of the hall are guessed. What the ground south of the hall is made of is read from the aerial picture only.
- The sizes of the garages are guessed from the aerial picture. How cars get from the street into the yard behind the shops cannot be seen: it lies in shadow or under a roof.
- The colour of the gravel is estimated from the aerial picture; the bicycles and the planting beside the school lane are read from the air only. The red cycle path behind the hedge of the park comes from the survey and cannot be seen on the street pictures.
- Rudolf-von-Langen-Straße 55: the street pictures show ground-floor windows and a door beside the corner shop, their exact places are guessed.
- Which of the white and brick parts belongs to Kleimannstraße 2 and which to no. 4 is not certain.
- Rudolf-von-Langen-Straße 41 and 44 and Kampstraße 11, 13 and 16: no free photo close enough. Colours come from the aerial picture and the neighbours, windows are guessed.
- Shop names are invented.

## Missing

- The narrow white front between Am Kreuztor 9 and 10 is part of no. 10 in the survey: it is white here, but has the windows and roof of no. 10.
- The set-back top storey, the awnings and the orange corner of the shops.
- Barred ground-floor windows and the porch of Am Kreuztor 8, stucco on most of the old fronts, the wall tablet of Kleimannstraße 5.
- Backs of the houses and the yards are seen from the air only.
- The work of art ALTUM on the Kreuzschanze is left out (spec/RULES.md).
- The bus stops have shelters in the game. The photo of the villa from 2016 shows only a pole.

## Detail check

- Level: High
- Buildings: every house with an address has its own colours, roof, storeys and windows; about ten are guesses (see Doubts). Villa Terfloth compared with a photo from the same spot. Wrong heights of the survey corrected for Kleimannstraße 2 and 5, Am Kreuztor 5, the hall at Heerdestraße 6 and six garages and sheds. Second look: slate instead of red tiles on Heerdestraße 1 and Nordstraße 5, windows and a door on the long side of Rudolf-von-Langen-Straße 55, the door between the columns of Am Kreuztor 8.
- Ground: forecourt of the shops with its red strip, pavements, sett in Kleimannstraße, yard behind the shops, playground; compared with the aerial picture. Second look: park and promenade paths are gravel, no lawns left at the mouth of Heerdestraße, no strip of grass at the kerbs of Kleimannstraße and Kampstraße, parked cars stand on the road.
- Green: hedges, garden walls and iron fences along the streets; trees from the survey, five small ones added.
- Street: posts, bicycles, bus stops, parked cars clear of trees; no real shop names.
- Materials: colours taken from photos and set darker, looked at in the game in sun and shade.
- Movement: 16 routes walked by a script with the walk keys, on the pavements, over the crossing and along two roads. 15 passed; the one on the road of Nordstraße ended after 23 m at a parked car. Entrances cannot be entered. Second look: 18 routes over the changed places, among them the promenade, the lane beside the hall, the yard behind the shops and the door of Am Kreuztor 8. All passed; the first try on the promenade did not move from its starting point and passed from 7 m further on.
- Views: 150.5,131,322 | 160,68,108 | 45,117,275 | 90,181,310
- Cost: tools/realism.ts against main: postcard view 5.47 to 5.28 million triangles, villa view 5.05 to 4.88, draw calls 335 to 344 and 340. Frame time at Schlossplatz 9.5 ms (medium) and 12.9 ms (high), no difference to main within 0.1 ms; the tool does not time this block itself. Another browser used about 15 % of the graphics card just before. Not measured again after three small changes: the cap of one oriel, the colour of one wall and about a dozen more windows at the shops, nor after `umrisse` (4 000 triangles in place of two surveyed houses). The far versions of the landmarks were looked at from the air from about 100 to 300 m; from the street trees and houses hide them at that distance. Second look: triangles counted by tools/shot.ts from the same spots, promenade 5.72 to 5.71 million, Am Kreuztor towards Heerdestraße 5.26 to 5.42; frame time not measured again, as only ground, cars and a few windows were added.
- Remaining: see Doubts and Missing; walls and gables are plainer than the real stucco.
