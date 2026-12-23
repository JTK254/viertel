---
title: Vary the small details of parked cars
kind: kit
size: S
---
In a line of parked cars, repeating trim and wheels give away the shared model. `kit/cars.ts` already has six body shapes and a seeded paint palette.

**Do** Add a small set of plausible, stable variations to existing cars, such as steel versus alloy wheels and body-coloured versus dark mirror caps. Keep the choices consistent on both sides and recognisable after entering or leaving a car. Reuse shared meshes or materials wherever possible.

Keep body dimensions, parking positions, collisions and driving behaviour unchanged. Use fictional details and keep the cars free of brands and logos.

**Done when** a row with repeated body shapes shows distinct trim at walking distance. Show two cars of the same kind side by side, check the transition to distant models and confirm the same car keeps its appearance after a drive. Report the change in draw calls and triangles for a busy street.
