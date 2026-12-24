---
title: Give distant roofs and towers a sense of depth
kind: engine
size: S
---
From above the old town, overlapping roofs and distant towers can be hard to separate. `engine/stage.ts` already sets up `FogExp2` and colours it from the sky.

**Do** Compare the existing fog with a gentle fall in contrast towards the horizon. Start with the existing density and colour controls. Keep the sky, exposure and colour grade fixed so the comparison isolates distance. The separate `engine:daylight` task covers sun and shade.

Use the aerial view of Überwasserkirche in `docs/visual-realism/README.md` and a street view of the same tower. Record the second camera so another contributor can repeat the comparison.

**Done when** the tower stands clear of the sky, successive roofs separate and nearby brick joints stay sharp. Include paired before-and-after views from both cameras. Approach the tower on Fast and Best and check for abrupt changes as distant models switch to nearby ones. Report the frame cost on Balanced against `spec/ENGINE.md`.
