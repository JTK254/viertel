---
title: Cars that drive
kind: engine
size: L
---
The streets have parked cars only. Give them traffic.

**There is** `kit/cars.ts` (car models), `engine/fleet.ts` (thousands of parked cars as instances), `engine/drive.ts` (full physics for the player's car). `survey.roads` has names, classes and centre lines; `props` has the traffic lights (`signal`) with their direction; `marks` has stop lines.

**Do**
- Build a lane graph per block from the roads, joined across block edges. The survey step may need to write more tags (one-way, lanes, speed limit): add them to `Survey.roads` and to `pipeline/survey.ts`.
- 20 to 40 cars around the player that follow lanes, keep their distance, obey signals and give way, and brake for the player, on foot or in a car. Kinematic is enough; a hit by the player turns them into a physics body.
- Signals switch (`kit/props.ts`, lights drawn by `engine/surface.ts`), for cars and pedestrians in turn.
- The player can stop a car and take it.

**Done when** you can stand at Schlossplatz for five minutes without a traffic jam, a car through a car or a car off the road, and the frame time grows by less than 3 ms at the picture level "High".
