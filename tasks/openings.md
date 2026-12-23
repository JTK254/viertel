---
title: Basket arches, brick arches and dormers with flat heads
kind: kit
size: M
---
Barracks, stables, schools and factories of the 18th and 19th century have wide openings under a flattened arch, with a ring of standing bricks above. The kit knows straight and segmental openings only, so these fronts still need a landmark, although nothing else about them is special.

**Do**, in `kit/building.ts` and `kit/styles.ts`:

- `win.arch` with a form: `segment` as today, `basket` (three centres) and `round`. Glass, bars and the frame follow the curve.
- `surround: "brick-arch"`: a ring of standing bricks over the opening, with or without a keystone.
- Mansard roofs: a flared eave, a cornice at the break, dormers with a flat head and a light frame, snow guards as an option.

`landmarks/kutscherhaus.ts` in block `404_5758_d1` has all of it by hand; that is a good model.

**Done when** each new form is described in `spec/RECIPE.md`, passes a test in `tests/kit.test.ts`, and a picture shows a plain survey building that comes close to the riding stable without any landmark.
