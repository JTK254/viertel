---
title: Edges of yards, short posts, real flags, blinds
kind: kit
size: S
---
Small things that agents missed while building blocks.

**Do**

- The strip between a surveyed surface and a wall is grass today, also in a paved yard. Fill gaps narrower than about 2 m with the surface next to them (`kit/ground.ts`), so nobody has to paint them by hand.
- Props `post-stone` (short, square, plain) and `post-wood`, next to the steel `bollard`.
- `flagpole` takes a list of colours, `["flagpole", x, y, bearing, "#003a8c/#ffffff/#d01818"]`, instead of picking a banner at random. State, city and university flags as colours only, no emblems.
- `win.blind`: `none`, `half`, `closed` or a share of windows, for schools and offices.

**Done when** `spec/RECIPE.md` and `node tools/kit.ts` list them, and before-and-after pictures of one yard are in the pull request.
