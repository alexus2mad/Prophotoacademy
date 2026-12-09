## ADDED Requirements

### Requirement: Reorder built-in sections on course pages
On creator-template course pages the writable editor SHALL let an administrator change the order of the built-in sections in the draft. The first screen SHALL stay first. Blocks placed before a section SHALL move with it. Visitors SHALL see a new order only after publication. Other pages SHALL keep their designed section order.

#### Scenario: Move a section in the page preview
- **WHEN** an administrator drags a section's move handle in the preview of `/food-product-photography` to a boundary between two other sections
- **THEN** the working canvas shows the section at that boundary, the «Порядок розділів» outline lists the new order, and every field, style and added block of the page is preserved.

#### Scenario: Move a section without dragging
- **WHEN** an administrator uses ↑ or ↓ for a section in the «Порядок розділів» outline, or activates the section's preview handle with a click, tap or keyboard and chooses a destination from the list
- **THEN** the section moves to that position. Choosing the current position, closing the list or pressing Escape during a drag leaves the order unchanged.

#### Scenario: Keep the first screen first
- **WHEN** an administrator views the first screen in the outline or preview, or a request submits an order that places another section before it
- **THEN** the first screen offers no move control, and the submitted order is rejected without changing the draft.

#### Scenario: Move added blocks with their section
- **WHEN** a section that has added blocks placed before it is moved
- **THEN** those blocks appear before the section at its new position in the same relative order.

#### Scenario: Publish a reordered page
- **WHEN** the reordered draft is saved, reopened and explicitly published
- **THEN** the saved preview and the public HTML show the same section order, each section appears once, and until publication visitors see the previous order.

#### Scenario: Pages without a saved order
- **WHEN** a course page has never been reordered, or a later release adds a section the saved order does not list
- **THEN** the page renders in its designed order, and a newly designed section appears next to its designed neighbor.

#### Scenario: Unsupported pages and invalid orders
- **WHEN** a page other than a creator-template course page is opened, or a save submits an order with unknown, missing or repeated sections
- **THEN** the page shows no section move controls, and the write is rejected without changing the draft.

## MODIFIED Requirements

### Requirement: Place authored blocks between existing page sections
The writable editor SHALL support inserting and moving authored blocks directly at supported native section boundaries and between authored blocks in the page preview.

#### Scenario: Insert at a visible section boundary
- **WHEN** an administrator opens the block library from a preview insertion point and chooses a block
- **THEN** the working canvas displays the block at that point and its fields can be edited immediately.

#### Scenario: Move a block directly
- **WHEN** an administrator moves an authored block using its preview handle, or selects its destination without dragging
- **THEN** the canvas reflects that position, preserves all fields, styles and child identities, and leaves native sections in their current order. Native sections change order only through the section move controls.

#### Scenario: Cancel a move
- **WHEN** the gesture is canceled or the administrator chooses the original position
- **THEN** content and order remain unchanged.

#### Scenario: Publish an arranged page
- **WHEN** the arrangement is saved, reopened and explicitly published
- **THEN** the saved preview and the public HTML show the same order and each block appears once. Until publication visitors see the previous arrangement.

#### Scenario: Maintain existing pages and trusted boundaries
- **WHEN** an existing document has blocks without placement, the editor is read-only, or a submitted placement does not belong to the page
- **THEN** legacy blocks keep their former position, visitors and read-only viewers receive no placement controls, and unsupported placement writes are rejected.

### Requirement: Publish staging pages to production from the editor

The production editor SHALL let an administrator review published staging pages that are new on production or differ from it, and publish a chosen page to production. The staging editor SHALL hand a published page over to that production confirmation. Staging SHALL NOT receive production credentials, and a sync SHALL NOT change either environment's payment configuration.

#### Scenario: Review differences before syncing

- **WHEN** an administrator opens **Зміни зі staging** in the production editor
- **THEN** it lists each new or changed staging page with its changed blocks, a changed section order, the photos to copy, any production draft that publication would replace and any ticket that will sell through production checkout, and it reports how many pages already match.

#### Scenario: Publish a staging page to production

- **WHEN** the administrator confirms publication of a listed page
- **THEN** its photos are copied into the production marketing project, its staging image and link addresses become production addresses, its section order is carried over, the page passes production validation and becomes publicly visible on production, and the list no longer shows it as different.

#### Scenario: Start from the staging editor

- **WHEN** an administrator chooses **Опублікувати на проді** for a published staging page without unsaved changes or an unpublished draft
- **THEN** the production editor opens that page's confirmation, under the administrator's production session, and nothing is published until they confirm there.

#### Scenario: Content changes after review

- **WHEN** the staging page or the production page has changed since the list was loaded
- **THEN** the sync stops with a conflict and nothing is published, and the refreshed list shows the current difference.

#### Scenario: Keep payment settings per environment

- **WHEN** a workshop page bound to a ticket is synced
- **THEN** production sells the ticket through its own live WayForPay checkout, staging stays in mock payment mode, and synced content containing payment provider or staging addresses is rejected.

#### Scenario: Deny sync outside production administration

- **WHEN** a signed-out user, a non-administrator, a staging installation or an unconfigured editor requests the sync list or a sync
- **THEN** the request is refused without reading or writing production content, and production pages that exist only on production are never deleted.
