# Proposal

## Why

Course buyers can enter a promo code at checkout and workshop buyers cannot, so the same form behaves differently. AI Artwork took place on 22 November 2026 and still leads the workshop list as a current event.

## What Changes

- Workshop tickets show the same promo code field as courses when live payment is on. The preview and the order apply the discount on the server under the existing rules.
- Administrators can limit a promo code to an editor-created workshop. A code with no selected programs covers workshop tickets too, as the admin documentation already states.
- AI Artwork is a finished event: it follows the active workshops in the Academy list, its action reads «Як це було», and its page marks ticket sales as ended. The page and its address stay.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `checkout-and-fulfillment`: promo codes apply to workshop tickets.
- `public-programs`: finished workshops follow active ones with their own action.

## Impact

Checkout form and route, promo preview and order APIs, promo administration, workshop list, AI Artwork offering data. No migration, dependency or configuration change. Existing codes without a program scope begin to work on workshop tickets.
