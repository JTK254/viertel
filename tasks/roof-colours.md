---
title: Suggest roof colours from open aerial imagery
kind: kit
size: M
---
Choosing roof tints by eye for a whole block is slow. Give contributors a way to review likely colours by building ID. `tools/look.ts` already fetches a Geobasis NRW aerial image and `tools/frame.ts` defines its north-up frame.

**Do** Add an optional local command. Sample the image before the red grid is drawn. Project the survey roof polygons into the frame, accounting for centimetres, holes and clipped roofs. Exclude edges, tree cover, deep shade and likely solar panels. Skip a roof with too little reliable evidence.

Report a median colour, a comparison with neighbouring roofs, the source and uncertainty or a reason for skipping. Flag existing `roof:colour` values and hand-tuned tints. Leave colour decisions to the contributor. Keep imagery local, leave surveys and recipes untouched and add no network requests to the game.

**Done when** a documented command produces a reviewable report on two Münster blocks including a clear roof and an uncertain one. Include examples by ID and offline tests for alignment, holes, excluded pixels and insufficient samples. Check that running it leaves tracked files unchanged.
