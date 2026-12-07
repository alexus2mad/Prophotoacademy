# Food package terms — 7 December 2026

## What changed

- Food package cards show their duration and a monthly amount for a five-month
  installment plan, with the full price in the note. The early price shows from
  1 580 UAH a month. Checkout charges the full price.
- Package contents and the comparison table follow the owner's brief.

## Release

Production only. Production runs `58ca9fb679b59f311a7e5beb2af7a8d3eddc9a8f` from the branch
`release/2026-12-07-food-packages`: the previous release
`80b3becb765eea28a19a3f1753666cc5361f5ef2`, kept as the rollback, plus this change. Staging was not touched.

Candidate and public checks covered the amounts, notes and contents on the page and
the full price of each package at checkout. The first candidate run stopped before
activation because its check for the old access period also matched a graduate
story; the same build passed once the check was narrowed.
