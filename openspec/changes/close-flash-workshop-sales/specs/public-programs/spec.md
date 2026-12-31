## MODIFIED Requirements

### Requirement: Sell an authored workshop ticket

A workshop connected to an eligible ticket SHALL open Academy checkout for the selected package while its offering is on sale. A published workshop SHALL appear once in the Academy workshop list.

#### Scenario: Purchase the studio flash intensive

- **WHEN** a visitor selects a purchase action in the lower ticket cards on the published Flash without fear workshop while its offering is on sale
- **THEN** the Academy checkout dialog shows that format and its current catalog amount, ₴3,700 for offline or ₴2,500 for online, and asks for buyer details before payment.

#### Scenario: Navigate to the Flash ticket cards

- **WHEN** a visitor chooses a top price or an «Обрати пакет» selector on the published Flash without fear workshop
- **THEN** the top price links to the matching lower ticket card, and the package selector links to the lower card group. Every fragment resolves to one existing target on desktop and mobile.

#### Scenario: Flash without fear has taken place

- **WHEN** a visitor opens the Flash without fear workshop after its offering is archived
- **THEN** the offline and online ticket cards keep their contents and prices, each shows «Продаж завершено» instead of a purchase action, no checkout link is offered, and checkout for either ticket shows «Продаж завершено» without a payment form and refuses the order.

### Requirement: Finished workshop entries

The Academy workshop listing SHALL place finished workshop events, including editor-created workshops whose offering is archived, after active workshops and label their action «Як це було».

#### Scenario: AI Artwork has taken place

- **WHEN** a visitor browses the workshop list after the AI Artwork offering is archived
- **THEN** active workshops come first with «Детальніше», finished workshops follow with «Як це було» and still open their pages, and AI Artwork comes after finished editor-created workshops, which took place later.

#### Scenario: Open the finished event

- **WHEN** a visitor opens the AI Artwork page
- **THEN** its ticket formats state that sales have ended, no purchase link is shown, and an inquiry remains available.
