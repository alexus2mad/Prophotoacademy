# Workshop promo codes and past AI Artwork — 7 December 2026

## What changed

- Workshop checkout has the same promo code field as courses. Codes can be
  limited to an editor-created workshop in Academy admin → Промокоди. Codes
  without a program scope now also discount workshop tickets.
- AI Artwork, held on 22 November, follows the active workshops with
  «Як це було». Its page stays open and states that ticket sales have ended.

## Release

By owner decision this release went to production only. Production runs
`2185a484ab68abac6fe7c8c17c279377e09fbed1` from the branch
`release/2026-12-07-workshop-promo`: the previous production release
`12e9f71aae76b1c78033c05bc88467f5dd88eb23`, kept as the rollback, plus this
change. The same change is `922a5c7` on `codex/photographic-editorial`. The
staging-only mock checkout label (`f2695fc`) was left out, and staging was not
touched.

Candidate and public checks covered health, the workshop order and labels, the
ended AI Artwork sale, the promo field on both Flash tickets and Food BASE, and
the promo lookup rejecting an unknown code for each. No order was created. The
first candidate run stopped before activation on a faulty pattern in the
release check; the same build passed once the check was corrected.
