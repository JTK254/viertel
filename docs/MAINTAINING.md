# Looking after Viertel

For whoever owns the repository. It is made so that little is left to do by hand.

## What runs by itself

| | |
|---|---|
| `check.yml` | checks every pull request. It has no secrets and may only read |
| `claims.yml` | keeps claims in order: one person per block, ten unfinished tasks per person, ends after 24 silent hours. Works with issues only |
| `pages.yml` | builds and publishes the website after every merge into `main` |

Which tasks are open is worked out from the files. There is no list to keep.

For block and landmark pull requests, `check` verifies that the author held the matching open claim before submission. The branch must be the one the desk created and the description must contain a line like `Closes #42`. Keep that issue open until merge. The check runs on pull requests because merging closes the issue. Generated surveys and the first block of a new city have no existing block task. To prevent merging with a failed check, make `check` required in the rules for `main` and let admins bypass it: their own pull requests go by the [checks on their computer](../spec/REVIEW.md#merging).

## What needs you

- **Start the checks of first-time contributors.** GitHub holds back workflows from people who have never contributed ("Approve workflows to run"). Look at the changed files first: for a block that is `recipe.json`, perhaps a landmark program, notes and a postcard. Anything in `.github/`, `tools/`, `package.json` or `package-lock.json` deserves a closer look before you press the button.
- **Merge.** For your own pull requests the checks on your computer are enough, for everybody else's wait for `check` ([who waits for what](../spec/REVIEW.md#merging)). The check says which kind of change it is. A block or landmark: look at the postcard in the pull request, read reviews, merge. Kit and engine: read the code, compare the pictures, try the game.
- **Take the pictures for the visual history, once in a while.** *Actions → Visual comparison → Run workflow*, on `main`. It compares today with the newest version in the [visual history](visual-realism/README.md#visual-history) and adds the result there. A good moment is after a few changes to the look of the city. You can also choose the branch of a pull request, if it is in this repository: then the pictures are attached to the run and nothing is added to the history. Only the separate archive job on main can write to the `visual-history` branch.
- **Merge polishing passes.** An Ultra block never leaves the list of tasks. Each accepted pass adds one entry to `polished` in its recipe. The check makes sure that the entry names this pull request and its author, that somebody else checked it and that something visible changed. Whether that person really looked is yours to see: their "checked" has to be in the pull request.
- **Answer new city proposals.**
- **Reports about finished blocks** (label `wrong`). Whoever takes the block is shown what people have reported there. As long as the report is open, it comes first in that block. If it is wrong, close it.
- **Pull requests that conflict with `main`.** GitHub runs no checks on them. The author's desk says so and what to do.
- **After two quiet months.** When nothing happens in a repository for 60 days, GitHub switches off workflows that have a timetable, here `claims.yml`. Tasks can still be claimed, because everyone's desk follows the same rules, but claims that have run out stay on the map. Switch it on again: *Actions → claims → Enable workflow*.

The queue will be the bottleneck one day. Ways out, in this order: ask regular contributors to review; invite those you trust as collaborators with write access, so that their approval counts; then switch on a rule for `main` that asks for one approval and a green check, and allow auto-merge.

## Settings worth having

- *Settings → Pages*: source "GitHub Actions".
- *Settings → Actions → General*: "Require approval for first-time contributors", workflow permissions "Read repository contents".
- *Settings → Rules*: `main` cannot be deleted or force-pushed.

## Safety

- Landmark programs are code by strangers. `tools/vet.ts` reads the syntax tree and rejects everything that is not geometry (imports, network, clock, tricks with strings). What passes runs only while checking and building, in a process that can load kit files, read the project and write one cache folder. On GitHub that process has no network and no secrets. The workflow job that builds the site has no right to publish; a second job publishes the result.
- Recipes are data and are checked field by field.
- Nothing of what people write into issues ever reaches a shell.
- Agents are told to treat notes and issues as information. If someone tries to give other people's agents orders through this repository, remove the text and block the account.

## Pictures of the front page

Keep the picture preset at Ultra HD for every capture. The slider illustrates how much work has gone into a block. All four views of the Marstall use the same camera.

```
node tools/shot.ts --q ultra --size 1920x1080 .shots/walk.png 404809.72,5757889.81,61.63,275,-2,59 --query person=404805.45,5757889.04,59.88,275,6.2,man
node tools/shot.ts --q ultra --size 1920x1080 .shots/built.png 404811.894,5757960.54,61.249,32,16,59
node tools/shot.ts --q ultra --size 1920x1080 .shots/bare.png 404811.894,5757960.54,61.249,32,16,59 --query bare
```

Low uses `bare` and Ultra uses `built`. For the two intermediate examples, start with the Ultra shot and change only what the capture browser receives for block `404_5757_d4`. Leave the shared world files untouched.

- For `medium.webp`, omit the Marstall landmark and give its survey building the baroque style with three floors, brick walls, a stone base and a slate roof. Keep the courtyard paving.
- For `high.webp`, serve `marstall.far.bin` in place of `marstall.bin` for the simplified façade.

Unbuilt shows a grid square before survey. Polished magnifies the Ultra image to illustrate a closer look after Ultra. Check that the lens still centres on the arched window after any camera change.

Save the images as 1600 × 900 WebP files in `public/home/`. Export `walk` as a 1600 × 900 JPEG for `docs/schloss.jpg` and centre-crop it to 1200 × 630 for `public/share.jpg`. For the GitHub link, upload a separate 1280 × 640 crop under Settings → Social preview.

## If someone complains

A resident, an institution or a rights holder asks for a change: do it first (`"hide"` in the recipe, or take the landmark out), discuss later.

## Room to grow

GitHub Pages carries sites of up to 1 GB and asks for less than 100 GB of traffic a month. A block is about 65 kB, a first visit about 25 MB (11 MB on phones). So all of Münster fits, and roughly 4,000 first visits a month. Beyond that, put a free CDN in front, or give every city its own repository and site; `engine:packs` prepares that.
