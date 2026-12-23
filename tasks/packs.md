---
title: One world out of many cities
kind: engine
size: L
---
This is what turns Münster into North Rhine-Westphalia. Today the game opens one city, and everything is served from one place.

**There is** `CityIndex` and `World` in `engine/world.ts`, city folders under `world/<land>/<city>/`, and `?city=nw/muenster` in the address. All blocks everywhere share one grid (EPSG:25832), so cities fit together without any conversion.

**Do**
- A small `world.json` that lists cities with their extent and the address of their data. A city may live in another repository with its own GitHub Pages site; those pages allow loading from elsewhere.
- Load and drop cities while the player travels. Everything is drawn relative to a moving origin, so that nothing trembles 100 km from Münster (32-bit numbers run out of precision).
- Between cities, where nothing is surveyed, show simple land instead of an edge: the height from a coarse terrain grid and one ground colour are enough.
- The map zooms out to all of Germany and shows which squares exist.

**Done when** a second test city 60 km away can be reached by car without a loading screen, with steady shadows and no trembling.
