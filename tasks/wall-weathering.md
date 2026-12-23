---
title: Add subtle weathering to brick and plaster façades
kind: kit
size: M
---
The brick and plaster along Frauenstraße have texture, but the foot of a wall often looks as clean as the upper storeys. `engine/surface.ts` already varies colour over large areas.

**Do** In the shared wall builder in `kit/building.ts`, tie small variations to real features. Try splash marks near the pavement, a few faint streaks below projecting sills and wear at the edge of a doorway. Use different strengths for brick and plaster, and leave some fronts clean.

Follow the local pavement height, even on a slope. Keep marks off glass, signs and door openings. Use stable variation per building. Preserve existing recipes and authored landmark colours.

**Done when** an old brick row, a plastered house and a newer building look distinct at walking height. There is no continuous dirt stripe or repeating stain under every window. Compare close and distant views and report the change in geometry and texture bytes.
