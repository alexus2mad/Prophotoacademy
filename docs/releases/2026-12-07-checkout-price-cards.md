# Checkout prices and open package cards — 7 December 2026

## What changed

- Checkout for a Food package shows the monthly amount with its five-month condition
  and the full price for one payment. A promo code restates both. Orders are still
  created for the full price.
- From 761px the Food package cards always show their contents, end at one height and
  align their purchase buttons. Phones keep the open and close control.

## Release

Production only. Production runs `e3a64a7c3700f134ae73c2ef939749b73e3c77f0` from the branch
`release/2026-12-07-checkout-price-cards`: the previous release
`69516d5b41ca6d189020d6dad1a846056fefc892`, kept as the rollback, plus these changes. Staging was not touched.

Candidate and public checks covered both prices for each Food package, the single
price of a workshop ticket, the open contents and the payment return page.
