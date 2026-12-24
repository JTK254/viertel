---
title: Rain
kind: engine
size: M
---
"In Münster it either rains or the bells ring. If both happen, it is Sunday." The saying needs its first half.

**Do**
- A weather choice in the menu: dry or rain. Overcast light in `engine/sky.ts` (a grey sky, hardly any sun, and the light of the blocks worked out again with it, see "Light" in `spec/ENGINE.md`), falling drops, splashes, a darker and glossier ground in `engine/surface.ts` with puddles where the ground is flat or low, reflections of houses and lamps from the existing environment map. Puddles can follow the large patches that `engine/wear.ts` already lays over the ground.
- No rain under roofs, arcades and trees: a small height map around the player, taken from above, is enough.
- Less grip for cars in `engine/drive.ts`, wipers and drops on the windscreen, sound of rain on asphalt, leaves and car roofs.

**Done when** dry weather looks and drives exactly as before, and rain costs less than 2 ms at the picture level "High".
