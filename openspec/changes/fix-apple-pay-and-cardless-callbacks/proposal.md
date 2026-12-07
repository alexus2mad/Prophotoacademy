# Proposal

## Why

Apple Pay fails at once on the Academy checkout. The checkout forces WayForPay's embedded window on phones, and WayForPay documents Apple Pay for its full payment page only. Separately, the callback endpoint rejects notifications for payments without a card, so a PrivatBank installment payment of 3 December 2026 stayed unconfirmed.

## What Changes

- Browsers that can use Apple Pay go to WayForPay's full payment page. Other browsers keep the on-page window.
- Callbacks with empty card details are accepted under the same signature, merchant, amount and currency checks.
- A payment that succeeds after an earlier declined or expired attempt on the same order is confirmed with the provider and fulfilled.
- A rejected callback logs the names of the invalid fields, without values.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `checkout-and-fulfillment`: payment page choice and callback acceptance.

## Impact

Checkout form, callback parsing and order transitions. No migration, dependency, merchant setting or price change.
