---
title: A picture that stays calm while you walk
kind: engine
size: L
---
Leaves, window bars and joints flicker with every step: at the Schloss about 17 of 100 pixels of the front jump when the camera turns by a third of a pixel. Only edges are smoothed today (SMAA, MSAA on the higher levels). At the same time the avenue draws 8 million triangles with shadows, more than the budget allows.

**Do** Smooth over time (TAA): shift the camera by parts of a pixel, bring the last picture into place by its depth, and keep it only where it still fits. Cars, people and swaying leaves need their own movement, or they leave trails. Use it in place of the MSAA. Then spend less on shadows: the far cascades need not be drawn in every frame, and distant trees can throw a simpler shadow.

**Done when** less than 10 of 100 pixels of the front jump, a recorded walk and a drive show no trails behind cars, people and branches, and the avenue stays under 7 million triangles on High. Text on signs stays sharp. See [spec/REALISM.md](../spec/REALISM.md).
