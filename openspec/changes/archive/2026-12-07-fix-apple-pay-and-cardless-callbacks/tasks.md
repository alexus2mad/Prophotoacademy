# Tasks

## 1. Checkout

- [x] 1.1 Send Apple Pay-capable browsers to the full payment page and restore the form on return; verify the browser choice and both payment paths in tests

## 2. Callbacks

- [x] 2.1 Accept empty card details and log invalid field names; verify approval, signature rejection and the real provider shape in tests
- [x] 2.2 Confirm an approval after a declined or expired attempt with the provider; verify fulfillment once and refusal when not confirmed in tests

## 3. Integration

- [x] 3.1 Update `docs/COURSE_CHECKOUT.md`; run spec, architecture and type checks, the full suite and a production build
- [x] 3.2 Release to production and confirm the 3 December order from the provider's signed status
- [x] 3.3 Complete a real Apple Pay payment; verify the order is approved (owner confirmation and an approved 3 330 UAH Apple Pay order on 7 December 2026)
