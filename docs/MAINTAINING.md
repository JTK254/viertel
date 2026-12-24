# Looking after Viertel

For whoever owns the repository. It is made so that little is left to do by hand.

## What runs by itself

| | |
|---|---|
| `check.yml` | checks every pull request. It has no secrets and may only read |
| `claims.yml` | keeps claims in order: one person per block, three unfinished tasks per person, ends after 24 silent hours. Works with issues only |
| `visuals.yml` | renders [matched views](visual-realism/README.md#visual-history) for visual pull requests and updates to main. Only the separate archive job on main can write to the `visual-history` branch |
| `pages.yml` | builds and publishes the website after every merge into `main` |

Which tasks are open is worked out from the files. There is no list to keep.

For block and landmark pull requests, `check` verifies that the author held the matching open claim before submission. The branch must be the one the desk created and the description must contain a line like `Closes #42`. Keep that issue open until merge. The check runs on pull requests because merging closes the issue. Generated surveys and the first block of a new city have no existing block task. To prevent merging with a failed check, make `check` required in the rules for `main`.

## What needs you

- **Start the checks of first-time contributors.** GitHub holds back workflows from people who have never contributed ("Approve workflows to run"). Look at the changed files first: for a block that is `recipe.json`, perhaps a landmark program, notes and a postcard. Anything in `.github/`, `tools/`, `package.json` or `package-lock.json` deserves a closer look before you press the button.
- **Merge.** The check says which kind of change it is. A block or landmark: look at the postcard in the pull request, read reviews, merge. Kit and engine: read the code, compare the pictures, try the game.
- **Answer new city proposals.**
- **Reports about finished blocks** (label `wrong`). Whoever takes the block is shown what people have reported there. As long as the report is open, a finished block can be claimed again too. If it is wrong, close it.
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

They show the game as it looks today, so take them again when the light changes. All four are 1600 × 900, picture level HD, saved as WebP in `public/home/`:

```
node tools/shot.ts --size 1600x900 .shots/walk.png 404819.992,5757888.903,61.637,275.001,-6.871,61.411 --query person=404816.25,5757889,59.62,275,6.2,man
node tools/shot.ts --size 1600x900 .shots/built.png 404808.894,5757960.54,61.249,14.915,13.433,62.957
node tools/shot.ts --size 1600x900 .shots/bare.png 404808.894,5757960.54,61.249,14.915,13.433,62.957 --query bare
```

`drive` is a screenshot of the game itself: a grey car on the axis of the Schloss at 45 km/h, just before the first pair of lamps. `public/share.jpg` is `walk` at 1200 wide with the bottom cut off at 630, `docs/schloss.jpg` is `drive`.

## If someone complains

A resident, an institution or a rights holder asks for a change: do it first (`"hide"` in the recipe, or take the landmark out), discuss later.

## Room to grow

GitHub Pages carries sites of up to 1 GB and asks for less than 100 GB of traffic a month. A block is about 65 kB, a first visit about 25 MB (11 MB on phones). So all of Münster fits, and roughly 4,000 first visits a month. Beyond that, put a free CDN in front, or give every city its own repository and site; `engine:packs` prepares that.
