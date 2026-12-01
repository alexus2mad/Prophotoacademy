# Meta Pixel — 1 December 2026

## What changed

Production pages at `prophotoacademy.com.ua` load the Meta Pixel
(`1375902409737408`) from `<head>` and record a `PageView` for every visitor,
without an opt-in step, by owner decision. A no-script image records views
when JavaScript is off. Moving between pages inside the site records one
further `PageView` per new path. Staging, local and review builds carry no
Meta code. Google Analytics consent is unchanged.

## Release

Staging, then production, run `12e9f71aae76b1c78033c05bc88467f5dd88eb23`, with
`3c534c2f8f1624f20ef8a0c5f70ff9a6e297219f` as the rollback; `83fd33e` was
pruned on both. Candidate and public checks covered health and, on `/`,
`/academy` and `/food-product-photography`, the pixel in `<head>` on
production and its absence on staging. In a production browser session the
pixel queued `init`, the first `PageView` and one more `PageView` after a
client-side move to `/academy`; that browser's ad blocker stopped
`fbevents.js`, as it will for visitors with blockers.
