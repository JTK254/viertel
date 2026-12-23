---
title: Ride a Leeze
kind: engine
size: M
---
Münster is the city of bicycles, and the local word for one is "Leeze". Thousands are parked, none can be ridden.

**There is** `kit/bikes.ts` (models), `engine/fleet.ts` (parked bikes as instances), `engine/walker.ts` (on foot), `engine/drive.ts` (cars), `engine/game.ts` (getting in and out).

**Do**
- Take any parked bike with E, ride it, leave it anywhere. It needs its own light physics: speed from pedalling, coasting, leaning into bends, braking, kerbs that slow you down.
- The rider sits on the saddle with the hands on the bar and the feet on the turning pedals. Solve legs and arms with two-bone inverse kinematics on the existing skeleton; no new clip is needed.
- Bell on H, dynamo hum and tyre noise from `engine/sound.ts`, a view from the saddle.

**Done when** a ride once around the Promenade feels right, the rider's feet stay on the pedals, and the play-test has a bicycle part that passes.
