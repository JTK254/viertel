# New ground: a square kilometre, a city, a Land

The [Low column](QUALITY.md#low) sets the scope and stopping point. Use the actual claimed tile in every command below.

## One more square kilometre

```
node pipeline/fetch.ts survey nw/muenster 404_5756 --dry     what would be downloaded, with sizes
node pipeline/fetch.ts survey nw/muenster 404_5756           50 to 200 MB into .data/raw (ask your human first)
node pipeline/survey.ts nw/muenster 404_5756                 about ten seconds
node tools/check.ts --tile 404_5756                         all 16 blocks
node tools/check.ts                                          all blocks that changed
```

That writes 16 `survey.json` files and renews the blocks next door that touch the new ground, so nothing gapes at the seam. Recipes are never touched.

Then look: from above (`node tools/shot.ts --top 404_5756_b2`, and the same place in reality with `node tools/look.ts 404_5756_b2`) and at two streets. Typical trouble: a bridge that is a dam, a river without water, a building of several hundred metres because two ids were merged, a road through a house. If the reason lies in `pipeline/survey.ts` and the repair is small, repair it and renew one existing tile to show that nothing else changed. Otherwise describe it in the pull request.

## A new city

1. **Agree first.** Open an issue "New city: …" and say who will look after it. A city needs people who know it.
2. Create `world/<land>/<city>/city.json`; copy Münster's and change it. `<land>` is the usual short form in lower case (`nw`, `by`, `be`), `<city>` lower-case letters and hyphens.

   | Field | |
   |---|---|
   | `seed` | the spot the city grows from, in EPSG:25832 |
   | `spawn` | where people start, and which way they look |
   | `districts` | address of a GeoJSON with the official districts, and which properties hold name and borough |
   | `trees` | address of the city's tree register, if there is one; without it, trees come from the laser scan |
3. `node pipeline/fetch.ts city <land/city>` and `node pipeline/districts.ts <land/city>` cut the city into blocks and write `districts.json`.
4. Survey the tile around the seed and its neighbours. Four tiles are a good start.
5. Write `landmarks.json` with the ten buildings everybody there knows.

The pull request for a new city contains all of this and one finished block, so that others see what good looks like there.

## A new Land

North Rhine-Westphalia publishes everything needed as open data. Other Länder do so too, each in its own way. Add an entry to `LAND` in `pipeline/fetch.ts` and to `AERIAL` in `tools/look.ts`. Needed are:

- **buildings**: LoD2 as CityGML, one file per square kilometre
- **terrain** and **surface**: DGM1 and DOM1, 1 m grid, GeoTIFF
- **aerial pictures**: a WMS that speaks EPSG:25832
- a licence that allows changing and passing on the data (dl-de/zero, dl-de/by, CC BY). Write it into `LICENSES.md`

Everything uses UTM zone 32 (EPSG:25832), also in the east, where the offices use zone 33: convert when reading.

## How it scales

Blocks do not know each other, tasks are worked out from the folders, and no file lists all blocks. So ten or ten thousand people can work side by side without getting in each other's way. A block costs about 65 kB on the way to the player, because it is a description and not a model. Münster has 4,843 blocks; one GitHub repository and one GitHub Pages site hold that. A second big city gets its own repository with the same layout and its own site, and the game loads both. The task `engine:packs` builds that.
