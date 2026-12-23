---
title: Arcades and stepped gables
kind: kit
size: M
---
Prinzipalmarkt is a row of narrow gabled houses that stand on arcades, and you walk under them. No house style can do that yet.

**Do**
- In `kit/building.ts`: a side of a building can open into an arcade: `"arcade": { "depth": 3.5, "arch": "round" | "pointed" | "flat", "pier": 0.7 }`. The ground floor steps back, piers and arches carry the front, the ceiling is vaulted or flat, the shop windows sit in the back wall, and you can walk through. Neighbouring houses join into one passage.
- Gable shapes for the street side: stepped, curved, triangular with a rich outline: `"gable": "stepped"`.
- Add both to `kit/types.ts`, `kit/validate.ts` and `spec/RECIPE.md`, and a style `gable-arcade` to `kit/styles.ts`.

**Done when** the houses on both sides of Prinzipalmarkt between the town hall and St. Lamberti (blocks 405_5757_d3, 405_5757_c4, 405_5757_d4) can be described with recipes alone, and you can walk the whole passage without bumping into something invisible.
