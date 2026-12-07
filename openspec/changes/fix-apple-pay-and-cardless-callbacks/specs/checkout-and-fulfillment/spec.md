# Spec Delta

## ADDED Requirements

### Requirement: Payment page for Apple Pay browsers

Live checkout SHALL open WayForPay's full payment page in browsers that can use Apple Pay and keep the on-page window in other browsers.

#### Scenario: Pay from an Apple device

- **WHEN** a buyer submits checkout on an iPhone, an iPad or another browser that supports Apple Pay
- **THEN** the browser opens WayForPay's full payment page for that order with its signed amount, and returns to the order status page afterward.

#### Scenario: Return without paying

- **WHEN** that buyer uses browser Back from the payment page
- **THEN** the checkout form is usable again and the next attempt creates a new order.

#### Scenario: Pay from another browser

- **WHEN** a buyer submits checkout on Android or in a desktop browser without Apple Pay
- **THEN** the on-page WayForPay window opens as before.

### Requirement: Payments without card details

A verified WayForPay notification SHALL update its order when the payment has no card details, including bank installments and expired sessions.

#### Scenario: Bank installment payment

- **WHEN** a correctly signed approval arrives with empty card details
- **THEN** the order is approved and its receipt and notifications are sent once.

#### Scenario: Expired payment session

- **WHEN** a correctly signed expiry arrives with empty card details
- **THEN** the order is canceled without a customer email.

#### Scenario: Invalid notification

- **WHEN** a notification lacks a required field or its signature does not match
- **THEN** it is rejected, the order is unchanged and the log names the invalid fields without their values.

### Requirement: Successful retry of one order

An order declined or expired earlier SHALL be fulfilled when the provider independently confirms a later approval for it.

#### Scenario: Another card succeeds

- **WHEN** a buyer's first card is declined and another card succeeds for the same order
- **THEN** the order becomes approved and is fulfilled once after the provider status confirms the approval.

#### Scenario: Approval is not confirmed

- **WHEN** an approval arrives for a declined or expired order and the provider status does not confirm it
- **THEN** the order is not fulfilled.
