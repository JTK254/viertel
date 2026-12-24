---
title: Play it on a phone
kind: engine
size: M
---
Touch controls exist (`engine/input.ts`, the buttons in `play/index.html`), but they have only been tried in a simulated phone. This task needs a person with a real phone next to the agent.

**Do**
- Try it on one iPhone and one Android phone, portrait and landscape. Fix what is awkward: stick, look, buttons, safe areas, text sizes, the map with two fingers.
- Find what limits the speed and the memory, and tune the level "Fast" (`low`) in `engine/post.ts` and the streaming distances in `engine/world.ts`. Watch for the browser closing the page when memory runs out.
- "Fast" has no smoothing along edges (`msaa` in `engine/post.ts`). Cornices, railings and window bars of the Schloss break up into black dashes there. Two looks per pixel remove most of them and cost half a millisecond on a laptop. Try whether a phone can afford it.

**Done when** both phones hold 30 frames per second on a drive from the Schloss to the cathedral and survive ten minutes. Name the phones in the pull request.
