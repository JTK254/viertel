---
title: Shop windows worth looking at
kind: kit
size: M
---
The old town has hundreds of shops in the survey, each with its trade (`shops` in `survey.json`: bakery, books, bicycle, optician …). Their fronts look too much alike.

**Do**
- Eight to ten front types in `kit/building.ts`, chosen by trade and by the age of the house: old wooden front with stall riser, steel and glass, recessed entrance, folding front of a café, supermarket, bank, pub with small panes.
- Awnings, hanging signs, lettering on glass, door handles, opening hours, a display behind the pane by trade: `engine/glass.ts` draws the rooms, so new displays belong there.
- Names stay invented (`kit/names.ts`). No real brand, no real logo.

**Done when** ten pictures along Königsstraße and Salzstraße show ten different shops, and a block with 100 shops still passes `tools/check.ts`.
