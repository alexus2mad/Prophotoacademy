## Why

Flash without fear took place on 13 December 2026, but its page still sells both ticket formats. The owner asked to close payments the same way as the finished AI Artwork event.

## What Changes

- Mark the Flash offering as archived (a past event). Checkout and the order API refuse both tickets.
- On the Flash page, each ticket card keeps its format, contents and price and shows «Продаж завершено» instead of «Записатися», as AI Artwork does.
- Checkout for a finished event (Flash or AI Artwork) reads «Продаж завершено» with a short note instead of the generic «Уточнімо ваш набір».
- In the Academy workshop list, a finished editor-created workshop follows the active workshops with «Як це було». Flash comes before AI Artwork, the earlier past event.

## Capabilities

### New Capabilities

### Modified Capabilities

- `public-programs`: finished-workshop entries cover editor-created workshops, and the Flash workshop no longer sells tickets.

## Impact

- `src/lib/commerce/workshop-offers.ts`, `src/lib/site-editor/workshop-ticket/*`, `WorkshopCheckoutAction`, `WorkshopOffer` styles, `StudioAcademyPrograms`.
- Tests that buy Flash tickets; release smoke checks that expected an open Flash checkout.
