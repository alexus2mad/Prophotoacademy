# Design

## Context

Editor-created workshops live in `src/lib/commerce/workshop-offers.ts`, outside the content catalog. Promo preview and promo administration read only the catalog, and the order API rejects any code on these tickets.

## Goals / Non-Goals

**Goals:** one checkout form for courses and workshops; one source for whether a workshop is finished.

**Non-Goals:** promo codes in mock or disabled mode; changes to discount rules; new content for past events.

## Decisions

1. The promo preview resolves purchases with `resolveCheckoutPurchase`, as the order does, so an unpublished or closed workshop cannot be quoted.
2. `allowPromo` is removed rather than set to true, leaving no per-product switch to drift.
3. Promo administration lists priced catalog programs and workshop offers. Its API accepts those and, as before, any catalog program, so older codes stay editable.
4. The AI Artwork offering becomes `archived`, the state already used for finished events. The list derives order and action from it, so a future AI Artwork date returns the row to the active position. The row keeps linking to the workshop page; older workshops have no page and keep their inquiry action.

## Risks / Trade-offs

- [An active unscoped code now discounts workshop tickets] → Documented behavior; report it to the owner before release.
