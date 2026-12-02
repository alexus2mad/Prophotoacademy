## Why

Checkout testers found «Перевірити оформлення» unclear as the next step. Staging should present the same payment action as the live checkout and make the test status visible at the point of action.

## What Changes

- Use «Перейти до оплати» for the payment action in mock and live checkout.
- Show the mock payment notice before the action.
- Verify recent production receipt handoff through aggregate read-only evidence.

## Capabilities

### Modified Capabilities

- `checkout-and-fulfillment` covers the consistent payment label and mock action context.

## Impact

Shared Academy checkout presentation. WayForPay production behavior and the zero-charge enrollment action keep their existing eligibility and fulfillment rules.
