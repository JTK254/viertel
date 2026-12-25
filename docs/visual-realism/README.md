# Making Münster recognisable on foot

**Could a local name the street with the signs covered up?** Look at the width of the houses, the depth of the doorways, the colour of the mortar and the way the paving meets the wall. Those clues should work on an empty street.

| Frauenstraße 24 | Prinzipalmarkt |
| --- | --- |
| ![Blue projecting bay above a brick café front on Frauenstraße](../../world/nw/muenster/405_5757_a4/postcard.webp) | ![Sunlit façades and shaded arcades on Prinzipalmarkt](../../world/nw/muenster/405_5757_c3/postcard.webp) |
| The bay, window bars and recessed door give one house its identity. | A continuous sheltered walk ties together very different houses. |

[Anmol Tukrel’s Bike Around NYC](https://bikearoundnyc.com/) inspired this guide. On Perry Street a succession of steps and railings gives the street its rhythm. On Mercer Street sunlight picks out individual paving stones. In Münster, look for the local equivalent. Use [Viertel’s source rules](../../spec/RULES.md) for all measurements, photos and assets.

> **How to work is a rule, not a suggestion:** [spec/REALISM.md](../../spec/REALISM.md) has the seven steps that every visible change goes through. This page has the ideas.

## Pick a change

These are suggestions. [Issue #12](https://github.com/schwarzfischer1776/viertel/issues/12) collects the ideas behind it. Check the [live board](https://schwarzfischer1776.github.io/viertel/#tasks) and [task briefs](../../tasks/) for current scope and availability. Follow [AGENTS.md](../../AGENTS.md) to claim one task before building. The locations below are comparison points.

| Start with | Try | How to tell it helped |
| --- | --- | --- |
| Glass · `engine:window-glass` | Balance room light and street reflections in [glass.ts](../../engine/glass.ts). Keep panes of one shop consistent. | Face a café and find the counter. Walk past it and watch the reflection take over smoothly. |
| Colour under the light | The light is settled: `MOMENT` in [sky.ts](../../engine/sky.ts) and `Film` in [post.ts](../../engine/post.ts). Correct the colour of a surface in its recipe or material. | Pale sandstone holds detail in sun. Stepping under an arch reveals the joints without a jump in brightness. |
| The first four metres · `kit:shopfronts` | Use the surveyed trade and building age to choose the entrance, frame, awning and display. Give a pub small panes and a bookshop a deep display window. | Cover the invented names. Can you tell the trades apart? Check the side view for real recesses, sills and handles. |
| Contact and wear · `engine:contact-shadows`, `kit:wall-weathering` | Anchor small objects in shade. Test a worn threshold between sheltered and exposed stone. | The base meets the ground. Wear follows feet and rain, leaving sheltered surfaces quieter. |
| Trees · `engine:foliage` | Vary crown gaps and the light on inner leaves using species and size. Preserve the surveyed positions. | Branches show through. A line of trees keeps its individual silhouettes as you approach. |

## Three experiments worth trying

- **A Münster material library** ([`kit:regional-materials`](https://schwarzfischer1776.github.io/viertel/#tasks/kit:regional-materials)). Compare Westphalian clinker and its mortar, Baumberger sandstone, lime plaster, fired roof tiles and granite setts. Start with one pair that the [current materials](../../kit/materials.ts) struggle to distinguish. Test a shared CC0 scan from [Poly Haven](https://polyhaven.com/textures) or [ambientCG](https://ambientcg.com/) at its real scale. Use the [texture pipeline](../../pipeline/textures.ts) for colour, normals, roughness and occlusion. Inspect the joints from two metres and check for visible repeats from twenty. Keep textures in the kit.
- **Roof colour from open aerials** ([`kit:roof-colours`](https://schwarzfischer1776.github.io/viertel/#tasks/kit:roof-colours)). Sample inside each roof outline on the Geobasis NRW orthophoto. Exclude trees, solar panels, deep shadow and roof edges. Compare the median colour with neighbouring roofs. Offer a suggestion with its source and uncertainty for human review. Keep hand-tuned colours and skip poor samples.
- **Depth across the skyline** ([`engine:skyline-depth`](https://schwarzfischer1776.github.io/viertel/#tasks/engine:skyline-depth)). Compare the same distant tower from the street and above the roofs. Try a gentle loss of contrast with distance. Keep the near brickwork crisp and check that the tower still separates from the sky.

## Visual history

Open [Visual history](https://schwarzfischer1776.github.io/viertel/reports/) and choose an update and a view. Drag across the image or use the arrow keys on the divider. The address follows your selection. **Before** and **After** show the original framing at full width. The commit link opens the code changes. The game link opens the camera on today's live site.

- **Runs are started by hand**, once in a while: *Actions → Visual comparison → Run workflow*. Neither a pull request nor a merge starts one, so an update in the list can hold several merges.
- **On main** a run compares the newest version in the archive with today's and adds its images and metadata to the [visual-history branch](https://github.com/schwarzfischer1776/viertel/tree/visual-history). The viewer loads only the selected update. The first two reports cover older changes captured locally.
- **On another branch** it compares the branch with where it left main. Download the `comparison` artifact from the run, unzip it and open `index.html`. The images are embedded, so the file works offline. It expires after 14 days, and nothing is added to the history.
- **Shared changes** use the five views below. **Block edits** use the new recipe's camera on both revisions. A batch has room for ten views in total. The report lists omitted recipe blocks. New survey coverage has no matching past view and triggers the shared checks. A fixed camera can miss a change elsewhere, so also walk the affected route.
- **Changed pixels** measure the fraction of uncompressed pixels with a difference of at least 16 in any 8-bit RGB channel. The viewer shows compressed WebP images. Render counts include shadows. Compare numbers within one pair. Small differences can arise from rendering variation. Check frame time separately.
- **Failures** leave the last good report intact. Check [the workflow log](https://github.com/schwarzfischer1776/viertel/actions/workflows/visuals.yml) for a timeout or a scene error. Then run it again. An existing archived commit is never replaced.

### Run locally

Use two trusted checkouts of the project. From the checkout you want to test, with its dependencies installed, run the following. Substitute the base commit for `origin/main` if needed.

```sh
git worktree add --detach ../viertel-before origin/main
npm ci --ignore-scripts --prefix ../viertel-before
node tools/compare.ts ../viertel-before
```

Open `.shots/comparison/index.html` after success. Both checkouts run their own game servers. The local default is Full HD at 1280 × 720. Add `--software` for the CI setting of HD at 960 × 540 with SwiftShader. Commit or stage new files so the camera selection sees them.

## Five repeatable views

Open a fixed view in the published game, or capture all five locally from the [repository root](../../README.md#run-it-yourself).

| Live view | Inspect |
| --- | --- |
| [Frauenstraße 24](https://schwarzfischer1776.github.io/viertel/play/?shot=405077,5757880.3,59.0855,132,7,66&q=high) | Glass, brick, café entrance and pavement |
| [Prinzipalmarkt](https://schwarzfischer1776.github.io/viertel/play/?shot=405715.5,5757652,61.7075,24,5,68&q=high) | Arcades, gables and the line between sun and shade |
| [Schlossplatz](https://schwarzfischer1776.github.io/viertel/play/?shot=404800,5757897,61.475,266,3,62&q=high) | Pale stone, grass and tree crowns |
| [Hoyastraße](https://schwarzfischer1776.github.io/viertel/play/?shot=405463,5758580.8,59.451,280,4,68&q=high) | An ordinary street: plaster, roofs and parked cars |
| [Überwasserkirche from above](https://schwarzfischer1776.github.io/viertel/play/?shot=405440,5757865,100.09,319,-14,50&q=high) | Roof colour, tile scale, tower silhouette and distant contrast |

```sh
node tools/realism.ts
```

This takes all five twice, once from the project's main and once from your folder, puts them side by side in `.shots/realism/`, measures them and times a frame. For a single picture: `node tools/shot.ts .shots/a.jpg 405077,5757880.3,59.0855,132,7,66 --q high --size 1280x720`. Discard timed-out shots, which can be missing buildings or shadows. Add `--query clean=1` for a separate [wear comparison](../../spec/SURFACES.md).

Walk through the scene on Fast and Full HD to spot flicker and abrupt changes. For shared changes also follow the [engine review views](../../spec/ENGINE.md#trying-it-out), including a housing estate. Report frame time on HD and any change in download size against the [performance budgets](../../spec/ENGINE.md#budgets).

## From one street to a city

1. **Survey the shape.** Compare `node tools/look.ts <block>` and `node tools/shot.ts --top <block>` on their shared grid. Check roof outlines, paths, surface boundaries and adjoining blocks. Record discrepancies in the block notes.
2. **Describe the street.** Use [recipes](../../spec/RECIPE.md) for recurring building types and individual variations. Compare materials and window spacing against Wikimedia Commons, KartaView, Mapillary or your own photos. Cite the references in `NOTES.md` and distinguish estimates from observations.
3. **Model the exceptions.** Use a [landmark](../../spec/LANDMARK.md) for a distinctive building the recipe cannot express. When the same problem turns up on several streets, [propose a shared task](../../tasks/README.md) with two examples.
4. **Automate the comparison.** Use the [visual history](#visual-history) to check seams and changes in draw calls or triangles. Have someone walk the changed route and judge the result.

## Improve this guide

Add a reproducible example when you find a better approach. Link the pull request with the evidence. Keep task status on the board and keep reference photos out of the repository.

> **Place and camera** — Where can someone reproduce it?
>
> **Observation** — What did the source show, and what was uncertain?
>
> **Change** — Which detail improved, and where else did you test it?
>
> **Evidence** — Link matched views and include the measured cost.
