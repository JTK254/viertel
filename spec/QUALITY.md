# Block quality matrix

Use this acceptance standard for every survey, block and landmark. A **target** is where to stop. A **level** is what the evidence supports. Review the work against the whole column, including the visible features and checks to its left. Use the stopping rules and recipe stage for the achieved level. Never repeat a survey for an existing block. The graphics setting in Play has no bearing on the grade.

1. Run `node tools/desk.ts show <task>`. Check the current map level, the open problems and the task budget. Use the requested target. If none was specified, aim for the next level. Never lower an existing grade to fit a smaller budget.
2. Follow [AGENTS.md](../AGENTS.md) for permission and the confirmed claim before editing. A survey opens one square kilometre. A block claim covers one 250 × 250 m block including its landmarks. For a separate landmark task, follow [LANDMARK.md](LANDMARK.md) and meet the requested standard on the building and its approaches. Grade its parent block only on the evidence for the entire block.
3. Identify the main approach, the least visible public side, the busiest entrance or path, and a boundary. Save the camera positions before building. Follow the [seven realism steps](REALISM.md#the-seven-steps) and [source rules](RULES.md). Use a plan and an aerial view to mark the whole area you must cover.
4. Work through the matrix. Stop adding detail when the target passes. Keep evidence for the next builder. If a necessary item fails, fix that item or report the lower result. Never claim a higher grade because the budget ran out.

## What to build

Each cell is required where the feature exists. If it is absent, give the observed reason in your notes. If it exists but cannot be seen in allowed sources, name the uncertainty. Missing evidence for a defining feature blocks promotion. Never add decorative objects merely to fill a category.

Ultra is the last level a block can finish. Polished is a count of the improvements made after it and has no last step. Its column is a list of places to look for the next one, not a list to complete.

| Check | 1 · Low | 2 · Medium | 3 · High | 4 · Ultra | Polished, each pass |
|---|---|---|---|---|---|
| Buildings and skyline | Generate footprints, terrain and roofs. Check for spikes and missing structures. | Match the style, storeys, wall and roof colours of all street-visible buildings over 100 m². Treat smaller buildings by street. | Check every public frontage. Correct roof shape, gables, dormers and changes of height. Model a defining silhouette if the kit cannot express it. | Measure the footprint, eaves, ridges and roof breaks of defining buildings. Count axes and dormers on each visible side. Match the silhouette near and far. | A different reviewer checks the skyline from another approach. Fix every reported discrepancy. |
| Windows, entrances and courtyards | Keep generated openings. | Choose a fitting window rhythm and ground-floor use. Repeated kit façades are fine. | Match visible rows, bay counts, door positions, balconies and passages. Check public courts and visible backs. Reuse a measured window across like bays. | Measure openings by floor on defining façades. Add recesses, sills, cornices, rails, downpipes and distinctive ornament where visible at walking distance. Check side and rear elevations. | Recheck reveals, steps, gates, gaps and shadow leaks from close and oblique views. No visible opening leads through a solid wall. |
| Ground and water | Check roads, paths, bridges, banks and water from above and on foot. | Correct major paving, grass, parking, paths and shoreline outlines. | Match surface type for every patch over 20 m². Check widths, crossings, kerbs, stairs, paths and transitions at each edge. | Measure widths and paving endpoints. Match row direction, joints, drains, borders and changes in level. Align the texture and path across the seam. | Traverse every connection in both directions. Fix discontinuities, flicker, floating edges and impossible slopes. |
| Trees and planting | Check the tree register against the aerial view. | Correct missing groups, lawns and hedge lines. Clear trees from routes. | Match individual prominent trees, crown extent, hedge heights and gaps. Check sight lines to doors and landmarks. | Measure characteristic trunks, crowns, hedge profiles and beds. Check light through the leaves. Document species substitutions and seasonal differences. | Inspect vegetation from the reverse approach. Resolve blocked views, intersections and outstanding substitutions. |
| Street furniture and life | Keep generated props. Flag obstacles. | Place the main groups of lamps, benches, bicycles and parked cars plausibly. | Match fixed objects along public paths, including signs, posts, bins, walls and racks. Keep doors and paths clear. | Count and space characteristic rows from evidence. Reproduce rails, grates, caps and bases within the first four metres of the player. Check dates before retaining obsolete objects. | Inspect from both sides at eye level. Resolve wrong counts, overlaps, unsupported objects and false shadows. |
| Materials and light | Keep default rendering. | Set the dominant local materials and colours. | Distinguish adjoining finishes and match scale and orientation. Check the same material in sun and shade. | Measure comparable colour or luminance samples. Account for sun direction and exposure. Use [local wear](SURFACES.md) where rain, feet or wheels leave evidence. | Recheck the combined result in bright and shaded views. Resolve seams, repetition, tiling and lighting defects. |
| Movement and cost | Enter from a neighbour and test representative routes. | Check all approaches for obstructions. Stay within [budgets](ENGINE.md#budgets). | Walk each public route and test crossings and entrances. Inspect changed landmarks both near and beyond 200 m. | Walk up steps from front and sides, test gates and collisions, drive applicable routes and inspect model transitions. Compare cost before and after. | Independent walk from fresh positions, including reported trouble spots. Repeat movement and performance tests after the last repair. |

On a lake or park block, banks, paths, bridges and tree lines are the defining features. Check them with the same care as a street frontage. On a residential street, kit parts are sufficient when they match the evidence. Individual window meshes, curtains, private interiors, real shop names and every flowerpot are never a quota. Follow [landmark limits](LANDMARK.md#limits) and omit protected or sensitive details under [RULES.md](RULES.md).

## When to stop

### Low

Start from **Unbuilt** with a listed `survey:<tile>` task. Follow [SURVEY.md](SURVEY.md). Generate all 16 survey files, refresh touching neighbours and leave recipes alone. Check the overhead view against the aerial image, two eye-level routes and one crossing of the old edge. Describe them in the pull request. Run `node tools/check.ts --tile 404_5756` with your tile and `node tools/check.ts` for the neighbouring changes. Stop once playable. A missing tile, blocked connection or broken water crossing needs repair or an explicit handoff before acceptance. Do not start a manual reconstruction under the survey claim.

### Medium

Complete one block-wide pass before spending time on a landmark. Inspect at least four eye-level views. Compare with available sources and save uncertainties in `NOTES.md`. Stop when the street character, main surfaces and routes match. Aerial comparison alone is sufficient for the recorded evidence at this level. Use `draft`. Keep exploratory ground comparisons in the notes until the High column passes.

### High

Complete a street-by-street pass. Inspect the same four views and compare at least one with a permitted ground-level photo from the same camera. Fix the biggest mismatch, then take the picture again. Record it in `compared` with credit and an honest `differs`. Keep `draft`. Stop when the outlines, frontages, fixed furniture and public paths pass the High column. Fine mouldings, every drain and the second measured comparison can wait. A street photo alone cannot pass review.

### Ultra

Follow the [Schloss method](#the-schloss-method) below. All applicable Ultra cells and the [finished block checks](BLOCK.md#how-good-is-good-enough) must pass. Use `finished` with at least two valid comparisons from distinct spots, including a non-aerial photo. Cover both the familiar approach and a less visible side. Prefer two ground photographs. If no permitted second side exists after searching, record the search and use the official aerial picture for one, as [REALISM.md](REALISM.md) allows. Record remaining local imperfections under `problems`. Stop when the defining views, routes and measurements hold together. A wrong roofline, an impassable door or missing comparison is a blocker. A documented kit limitation affecting a secondary detail can remain for a later pass.

### Polished

A block can always be better, so Polished is not a grade to reach. It counts **passes**: Polished ×1, ×2, ×3. One pass is one accepted pull request on a block that is already Ultra. A higher count does not mean a better block. The log of what changed says more.

1. Work on what your human asks for. If they have not said which part should get better, or the prompt still has a line in brackets to fill in, ask before you claim. If they leave it to you, pick the worst thing left. Start with the recorded problems, including inherited pins in `earlier.json`, and with reports about the block. If there are none, look through the Polished column of the matrix from cameras that nobody has used yet.
2. Fix it, and show the same cameras before and after. Something a player can see must have changed. If you look and find nothing worth changing, say so in the claim and release it. That is useful, but it is not a pass.
3. Remove a pin only after checking the repair. When you touch a block with inherited pins, copy those that remain into `problems`. New problems you notice go there too. Open problems do not undo earlier passes.
4. Run `node tools/check.ts <block> --target Ultra`: the block must still be Ultra after your change. Hand in. Somebody other than you must [check the pass](REVIEW.md#checking-a-pass) on the final revision. The people who built the block may do that. Never check your own pass, invent a reviewer or carry a check across a changed scene.
5. After they agree, add the pass to the end of `polished` in the recipe, set the Level in `NOTES.md` to Polished and submit again. Leave earlier passes as they are.

```json
"polished": [
  { "date": "2027-01-09", "by": "octocat", "agent": "Claude Opus 5.6", "checked": "hubber", "pr": 71, "what": "Steps and gates at the main door" }
]
```

You do not join `by`: the block still belongs to those who built it, and the pass carries your name and [points](BLOCK.md#how-good-is-good-enough). Stop after one improvement or at the agreed budget. The next pass is open to anyone, and a newer model is a good reason to start one.

## The Schloss method

This is the method documented in Claude Opus 5.6’s [original realism work](https://github.com/schwarzfischer1776/viertel/pull/35), [palace notes](../world/nw/muenster/404_5757_c4/NOTES.md), [forecourt notes](../world/nw/muenster/404_5757_d4/NOTES.md) and final walks of the [Schloss](https://github.com/schwarzfischer1776/viertel/pull/46) and [Schlossplatz](https://github.com/schwarzfischer1776/viertel/pull/42). Use the same order of work for Ultra, scaled to the place.

1. **Solve the camera.** Match position, bearing, pitch and field of view using fixed near and far anchors. Overlay the images. Record the anchors and residual error, including any crop or obstruction. One palace view used four lamps and four building corners and aligned within about eight pixels at 1280 wide. That is an example, not a universal tolerance.
2. **Rank the differences.** Compare small and full size. Start with light, ground, outline, green, the nearest four metres, then life. Test the biggest correction roughly first. Account for the sun before changing materials. Never retune the engine to match a single photo.
3. **Measure and count.** Use survey and height data for the main masses. Check the roofline against the sky before carving ornaments. Count bays on a second angle where one hides another. The palace pavilion had eight axes, including one partly obscured by a step. Separate measured, inferred and deliberately simplified parts.
4. **Build the surroundings together.** Trace widths and endpoints from the aerial view, then verify them on foot. At the forecourt the carriageway measured 9.3 m and the cobbles ended at x 190. Check paving joints across the boundary, shadows under trees, posts, kerbs, grates and the routes between them. Use a tip for work outside the claim.
5. **Test the combined scene.** Compare the same cameras before and after. Record measured material samples, near and far geometry, frame time, draw calls and download cost. Check neighbouring views for regressions. Use the [engine budgets](ENGINE.md#budgets) and [landmark budgets](LANDMARK.md#limits). Report unmeasured costs explicitly.
6. **Walk and challenge it.** Ask a fresh reviewer to look beyond the chosen pictures. Try approaching each changed entrance from the sides as well as head-on. At the Schloss this caught a gap at the sill, a misplaced collision wall and a rail floating in the distant model. Correct significant faults, repeat the affected tests, then state what remains. This critique is distinct from the check of a later polishing pass.

## Evidence and handoff

For each edited manual block, keep one current section in `NOTES.md` in the format below. Keep earlier research elsewhere in the file. Replace every placeholder with an observation or explain why a feature is absent. Give four distinct eye-level cameras in local metres and compass degrees, separated by vertical bars. Use the **achieved** level. Include Measurements and Review for Ultra and Polished. Keep the sources and actual comparisons in the places [RECIPE.md](RECIPE.md) specifies.

```md
## Detail check
- Level: <Medium, High, Ultra or Polished>
- Buildings: <frontages, roofs, windows and entrances checked>
- Ground: <paths, edges, water and surface checks>
- Green: <trees, hedges, visibility>
- Street: <fixed objects and access>
- Materials: <finishes, light and shade>
- Movement: <routes and collision results>
- Views: <x,y,bearing | x,y,bearing | x,y,bearing | x,y,bearing>
- Cost: <before and after, or what could not be measured and why>
- Remaining: <specific gaps or none>
- Measurements: <anchors, dimensions, counts, colour samples and uncertainty>
- Review: <who inspected what, corrections and retests>
```

Run `node tools/check.ts 405_5757_a4 --target High` with the actual block and level. The check verifies the grade, evidence structure and ordinary geometry checks. A reviewer judges the observations against the matrix and pictures. Existing unchanged blocks keep their grade. Older finished blocks without comparisons still need evidence before a new finish can pass.

If the agreed budget ends first, stop editing. Report the requested and achieved levels, the failed rows, evidence and next action. Submit a valid lower result only if it preserves existing work and passes its own checks. Otherwise keep a handoff and release the task. Never discard references, hide open problems or change a label to pass a check.
