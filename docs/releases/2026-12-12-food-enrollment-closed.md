# Food course enrollment closed — 12 December 2026

## What changed

- The Food and Product Photography offering (`offering-food-2026-12`) is closed and marked
  `recordingsAvailable: false`. Its page, package cards, checkout and the Academy course list
  read «Набір закрито». Each package card shows that status in place of its buy button and
  keeps its full price; the inquiry form and the «Наступний набір» action stay available.
- Other closed courses keep «Доступно в записі».
- The home page links to `/academy` and shows no per-course status, so it needed no change.
- To reopen Food, set its offering `availability` back to `open` in `content/academy.json`.

## Release

Production and staging both run `4033fb88223bd4188a2040ed150c92286042c83e` from
`codex/photographic-editorial`; production went first. Rollback on both: `0f8d060de8a2c9ff9e4413a6e3589d3677844ad7`.

Candidate and live checks covered health, «Набір закрито» on the Food page with no Food
checkout links or monthly prices, the closed Food checkout for every package, the Academy list,
the unchanged recordings wording on Visual Content and the workshop ticket checkout.
