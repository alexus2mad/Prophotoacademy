# Course section order in the page editor — 9 December 2026

## What changed

- In **Сторінки сайту**, administrators can reorder the built-in sections of creator-template
  course pages: ↑/↓ in **Порядок розділів**, dragging **Перемістити розділ** in the preview,
  or choosing a place from the list. **Перший екран** stays first, added blocks move with
  their section, and a new order reaches visitors only on publication. The staging →
  production sync carries the order.
- Pages without a saved order render exactly as before. Content Creator is archived, so
  `/food-product-photography` is the only public page affected today.

## Release

Production and staging both run `0f8d060de8a2c9ff9e4413a6e3589d3677844ad7` from
`codex/photographic-editorial`. On the owner's request production went first and staging
followed with the same revision, so both environments now run the same code. Rollbacks:
production `e3a64a7c3700f134ae73c2ef939749b73e3c77f0`, staging
`f2695fce0700dff99eac5849e0e4a5c9e1b0cceb`.

This revision also brings the staging-only checkout wording (`f2695fc`) to production. It
shows only in mock payment mode, so production's live checkout is unchanged. The
`deploy/nginx-environments.conf` template difference is not applied by an application
release.

Candidate and live checks on each environment covered health, the designed Food section
order, Food package prices on the page and in checkout, the workshop ticket checkout and the
section controls in the built editor. Staging's live checks used its loopback port because
its nginx redirects hosts outside the owner's network. The production editor was opened
after activation; nothing was saved.
