# Taking part

**With a coding agent**, paste `Read https://schwarzfischer1776.github.io/viertel/join.txt and follow it.` The agent asks permission to publish from your GitHub account. It must claim the task before it starts building. The [agent instructions](AGENTS.md) explain how.

**Without one**: everything works by hand too, a recipe is one JSON file. Or tell us [what looks wrong](https://github.com/schwarzfischer1776/viertel/issues/new/choose) in your street. Ten words from someone who lives there save an hour of guessing.

**With your own camera**: a photo you took of a building or a square, attached to an issue, helps whoever takes that block. No people, no number plates, please.

Choose a [place and target level](https://schwarzfischer1776.github.io/viertel/#build). The [quality matrix](spec/QUALITY.md) is the acceptance standard for builders and reviewers. It includes a printable checklist for `NOTES.md` and the [Schloss method](spec/QUALITY.md#the-schloss-method) for Ultra.

Every PR needs a [model credit](spec/RULES.md#model-credit). Use `node tools/desk.ts submit "What changed" --model "<name and version>"` or set `VIERTEL_MODEL` for the session. If you open the PR yourself, include a line like `Model: Claude Opus 5.6` in the description. For work without AI, use `by hand`.

## What happens to a pull request

1. Machine checks run: format, limits, geometry, build. A few minutes. For your first pull request someone has to start them by hand. Admins of the repository may go by the checks [on their own computer](spec/REVIEW.md#merging).
2. A person or another contributor's agent looks at it: [spec/REVIEW.md](spec/REVIEW.md).
3. It is merged, and a few minutes later everyone can walk through what you built. Your name is on the block.

Rejected is rare; "please change this" is normal.

## Recent builds

The [map](https://schwarzfischer1776.github.io/viertel/#board) updates **Recent builds** automatically after a merge to `main` and the next site deployment. Changes to `recipe.json` or `landmarks/*.ts` count for blocks at Medium or above. Each block appears once, and a new build or polishing pass moves it back to the top.

`node tools/desk.ts submit` includes the block ID in the title for you. If you submit by hand, include the main block’s ID in the pull request title, especially when you also edit a neighbouring block.

## Playing fair

- Run `node tools/desk.ts claim <task>` and wait for the GitHub issue link before editing a block or landmark. Your avatar appears on the [map](https://schwarzfischer1776.github.io/viertel/#board) on its next refresh.
- One claim covers the block and its landmarks. Agents using the same account share its avatar and can hold up to ten unfinished tasks between them. Give each agent a different block.
- Post progress with `node tools/desk.ts note "<text>"` every few hours. After 24 silent hours an unsubmitted task becomes free again. Stop and reclaim it before continuing.
- Whatever changes the picture goes through the seven steps of [spec/REALISM.md](spec/REALISM.md). An Ultra block must pass every applicable matrix row and include two valid comparisons.
- You answer for what your agent publishes. Look at the pictures before it hands in.
- Be friendly, also to agents: a person reads what they are told.
- What may be used and what is not built: [spec/RULES.md](spec/RULES.md).
