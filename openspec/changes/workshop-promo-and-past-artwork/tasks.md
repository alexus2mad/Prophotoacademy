# Tasks

## 1. Promo codes for workshops

- [x] 1.1 Show the promo field for every live checkout, quote and accept codes for workshop tickets; verify preview, order amount, scope errors and an unpublished workshop in `tests/wayforpay-products.test.ts`
- [x] 1.2 List workshop offers in promo administration and accept them when saving; verify the shared program list with a test
- [x] 1.3 Update `docs/COURSE_CHECKOUT.md`; verify it matches the specified behavior

## 2. AI Artwork as a finished event

- [x] 2.1 Archive its offering and derive list order and action from that state; verify order, label and link in `tests/studio-card-actions.test.ts`, and the ended sale in `tests/confirmed-product-offers.test.ts`

## 3. Integration

- [x] 3.1 Run spec, architecture and type checks, the full suite and a production build; verify they pass
- [x] 3.2 Check the workshop list and workshop checkout in a browser at desktop and phone widths; verify order, labels and the promo field
