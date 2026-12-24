---
title: People on the pavements
kind: engine
size: L
---
Münster is empty. Let people walk its pavements, squares and parks.

**There is** `engine/avatar.ts`: two rigged characters with idle, walk and run clips, blended by speed. `engine/world.ts` streams blocks. The survey knows where people walk: `paint` areas with role `walk` and `path`, crossings in `marks` (`zebra`, `furt`), doors in what `kit/building.ts` builds.

**Do**
- Work out a walking network per block in the worker, from the areas and crossings, joined to the neighbours' networks at the block edge. Nothing stored by hand: it must appear in every city by itself.
- 40 to 80 people around the player at the picture level "High": full skeleton near, cheap version far (instanced, a baked animation texture is a good way). Recycle them out of sight.
- They keep to the right, wait at crossings, step around the player, each other and parked cars, and jump aside when a car comes at them. Nobody gets hurt: a person who is touched stumbles away.
- Vary height, clothes and walking speed. Clothes by tinting the existing textures.

**Done when** the play-test still passes, a five-minute walk from the Schloss to Domplatz never shows someone inside a wall, in the river or on a roof, and the frame time grows by less than 3 ms on a laptop at the picture level "High".
