# Flash without fear ticket sales closed — 31 December 2026

## What changed

- The Flash without fear offering (`offering-flash-without-fear`) is archived: the event took
  place on 13 December 2026. Both ticket cards keep their contents and prices and show
  «Продаж завершено» instead of «Записатися». Checkout refuses both tickets.
- Checkout for a finished event, Flash or AI Artwork, now reads «Продаж завершено» with a short
  note instead of the generic «Уточнімо ваш набір».
- The Academy workshop list places finished editor workshops after active ones with «Як це
  було»: Flash, then AI Artwork, then earlier past workshops.
- To sell a new Flash date, set its offering `availability` back to `open` in
  `src/lib/commerce/workshop-offers.ts` and update the ticket dates.

## Release

Production and staging both run `a8d9e72d129e471e15676b950261dd0d897b159c` from
`codex/photographic-editorial`; production went first. Rollback on both:
`4033fb88223bd4188a2040ed150c92286042c83e`.

Candidate and live checks covered health, two «Продаж завершено» ticket cards with no Flash
checkout links or «Записатися», «Продаж завершено» in checkout for both tickets, «Як це було»
in the Academy list and the closed Food course.
