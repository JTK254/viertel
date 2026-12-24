---
title: Give every tree the crown it really has
kind: kit
size: M
---
`pipeline/survey.ts` guesses the width of a crown: 0.3 times the height, at most 8.5 m. So all trees have the same proportions. The official height model nDOM50 (Geobasis NRW, half a metre fine, dl-de/zero) shows crowns from very slim to very wide, and the plane tree behind the Schloss is about 30 m wide.

**Do** Read nDOM50 beside the model that the survey already uses. Separate the crowns, measure each in eight directions and store the mean radius. Allow up to 16 m. Merge several treetops that belong to one large tree. Keep trees that recipes have placed or taken away by hand.

**Done when** the crowns match the aerial picture from above in the palace garden, on the Promenade and in a housing estate, and all surveyed blocks are renewed in one go. `node tools/check.ts --all` passes.
