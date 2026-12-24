---
title: Evening and night
kind: engine
size: L
---
It is always half past ten on a morning in April. Add a clock.

**There is** `engine/sky.ts` (a photographed sky, sun with three shadow cascades), `engine/light.ts` (light from the sky and from sunlit walls, worked out per block for one position of the sun, `MOMENT` in `engine/sky.ts`, see "Light" in `spec/ENGINE.md`), `engine/glass.ts` (furnished rooms behind every window), 1,500 street lamps as props, headlights on cars (`kit/cars.ts`).

**Do**
- Time of day from a slider in the menu, and slowly running time as an option. Sun position for the city's latitude, a sky that fits (computed or blended), exposure that adapts.
- When the sun has moved on a little, work out the light again, nearest blocks first, and fade over to it.
- Lamps light up at dusk. Real lights only for the nearest ones; the rest can go into `kit/light.ts` as further sources, or into the ground shading.
- A believable share of the windows is lit, in different warm tones, and changes over the evening. Shop signs glow. Headlights work.

**Done when** the morning looks exactly as it does today, dusk and night look good in ten pictures from different blocks, and night costs no more than 2 ms extra at the picture level "High".
