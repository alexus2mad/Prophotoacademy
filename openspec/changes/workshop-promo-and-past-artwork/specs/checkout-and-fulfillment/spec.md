# Spec Delta

## ADDED Requirements

### Requirement: Promo codes on workshop tickets

Live checkout SHALL offer the same promo code field and discount rules for workshop tickets as for courses. Administrators SHALL be able to limit a code to a workshop.

#### Scenario: Discount a workshop ticket

- **WHEN** a buyer applies a valid code that covers the published workshop
- **THEN** the preview shows the discounted amount, and the order and payment use that amount while retaining the code and the original price.

#### Scenario: Code for another program

- **WHEN** a buyer submits a workshop order with a code that is unknown, unavailable or limited to other programs
- **THEN** the promo field reports the error and no order is created.

#### Scenario: Limit a code to a workshop

- **WHEN** an administrator creates a promo code
- **THEN** editor-created workshops with tickets appear among the selectable programs, and the saved scope is enforced at checkout.

#### Scenario: Workshop not on sale

- **WHEN** a promo preview names a workshop ticket whose page is unpublished or whose sale is closed
- **THEN** no discounted price is returned.
