---
title: Build a shared library of Münster materials
kind: kit
size: M
---
On Frauenstraße and Prinzipalmarkt, mortar joints and stone courses help identify a building from across the street. `kit/materials.ts` already has brick, sandstone, plaster, tiles and setts. Start the library with one pair that is hard to tell apart in the game.

**Do** Compare two local examples, such as Westphalian clinker and ordinary facing brick. Use the sources in `spec/RULES.md` to establish size, bond and joint width. Test a CC0 scan from Poly Haven or ambientCG against the existing material. Record its source, licence and real scale. Prefer adjusting existing layers where that works.

Run the shared `pipeline/textures.ts` pipeline for colour, normals, roughness and occlusion at both resolutions. Keep recipe tints independent of lighting. Check wear in `engine/wear.ts` and follow `spec/SURFACES.md`. Document when to use each finish. Keep reference photos out of the repo.

**Done when** contributors can reproduce the pair and distinguish the finishes on two streets. Show matching views from 2 m and 20 m, with joints at the right scale and no conspicuous tiling. Include the kit review views, the change in compressed bytes and the Balanced frame cost against `spec/ENGINE.md`.
