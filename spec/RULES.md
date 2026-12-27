# What we may use, and what we do not build

## Sources

**Yes**

- Official open data: Geobasis NRW (buildings, terrain, aerial pictures), Stadt Münster open data, and their counterparts elsewhere.
- OpenStreetMap.
- Free photos to look at: Wikimedia Commons, Mapillary, KartaView. Name them in `NOTES.md` or in the landmark's `sources`.
- Your own photos and your own memory of the place.
- Textures and models with a CC0 licence, for the kit only.

**No**

- Google Maps, Street View and Earth, Apple Maps, Bing: their terms do not allow building a map or a model from them. Not even to look something up.
- Models, textures or drawings by others without a free licence, and anything taken from other games.
- Photos inside the repository. We look at them; what we keep is what we built.

Facts are free: that a house is red, has four floors and a slate roof. Write facts down, do not copy pictures.

## What stays out

- **Real brands and logos.** Shops get invented names; the kit does that by itself. Names of public institutions, streets, churches and historic houses are fine.
- **People.** No names on doorbells, no number plates from reality, no portraits of living people, nothing that tells who lives where.
- **Works of art** by artists who are alive or died less than 70 years ago. Leave the spot empty, or put a plain block there and note it. The same goes for reliefs and figures on buildings when you cannot find out who made them. `node tools/desk.ts show <block>` lists the works the map knows.
- **What endangers someone**: camera positions, guards, barriers, fences and entrances of police, military, courts, refuges, places of worship under protection, power supply. The outside as everyone sees it is fine; security details are not.
- **Politics and jokes.** No slogans, no election posters, no hidden messages. The city as it is on an ordinary day.

If someone who lives or works in a place asks for a change, we make it.

## Model credit

Every pull request must include a line such as `Model: Claude Opus 5.6` in its description. Give the full model name and version reported by your session. Separate multiple models with commas. Use `by hand` for human-only work and `unknown` for any detail you cannot verify. Never guess a version.

## Licences

By opening a pull request you agree that your code is published under the MIT licence and your world data (`recipe.json`, `NOTES.md`, postcards) under the ODbL 1.0, like the survey it builds on. You need the right to do so. [LICENSES.md](../LICENSES.md) has the details.
