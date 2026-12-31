## Context

Editor-created workshops take their commercial terms from `workshopOffers` in `src/lib/commerce/workshop-offers.ts`. `enrollmentOptions` lists no package for an offering that is not open or limited, so `workshopCheckout` gives no checkout address and `resolveCheckoutPurchase` refuses the order. Without an address `WorkshopCheckoutAction` renders nothing on a ticket card. AI Artwork (a catalog program) shows «Продаж завершено» per ticket and moves to the end of the workshop list with «Як це було».

## Decisions

- Set `availability: 'archived'` on the Flash offering, like AI Artwork.
- `WorkshopTicketOption` gains an optional `status`. `ticketFor` sets «Продаж завершено» when the offering is archived. `WorkshopCheckoutAction` renders that status as a non-interactive pill in place of «Записатися».
- `StudioAcademyPrograms` marks an editor workshop as past when its offer is archived and orders active workshops, then past editor workshops, then a past AI Artwork. Editor workshops all post-date AI Artwork, so no date field is added.

- `CheckoutRoute` also resolves editor workshop offers when checkout is refused; an archived offering, from the catalog or a workshop, shows «Продаж завершено» and closes back to the workshop page.

## Risks / Trade-offs

- [Top price chips still link to the ticket cards] → acceptable: the cards say sales have ended.
