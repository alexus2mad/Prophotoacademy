## MODIFIED Requirements

### Requirement: Closed course available in recordings

A closed course SHALL remain unpurchasable and SHALL present «Доступно в записі» wherever a closed offering previously presented «Набір закрито», unless its offering states that no recordings are available.

#### Scenario: Viewing a closed course

- **WHEN** a visitor views the catalog entry, course page, packages or checkout of a closed course whose offering does not exclude recordings
- **THEN** the status reads «Доступно в записі», no purchase link is offered, and an inquiry about access remains available.

#### Scenario: Closed non-course program

- **WHEN** a closed offering belongs to a program other than a course
- **THEN** its status continues to read «Набір закрито».

#### Scenario: Closed course without recordings

- **WHEN** a visitor views the home page entry, Academy entry, course page, packages or checkout of a closed course whose offering states that no recordings are available
- **THEN** the status reads «Набір закрито», each package card shows «Набір закрито» in place of its purchase action, no purchase link is offered, checkout refuses the purchase, and the course inquiry about the next intake remains available.

## ADDED Requirements

### Requirement: Food course enrollment closed

The Food and Product Photography offering SHALL be closed without recordings, so the course cannot be bought and reads «Набір закрито».

#### Scenario: Visit the closed Food course

- **WHEN** a visitor opens the Food course, the home page or the Academy course list
- **THEN** Food reads «Набір закрито», its package cards keep their names, contents and full prices with «Набір закрито» instead of a purchase button, and no monthly installment amount is shown.

#### Scenario: Try to buy a Food package

- **WHEN** a visitor opens checkout or posts an order for any Food package
- **THEN** checkout shows «Набір закрито» without a payment form, and the order request is refused.
