# checkout-and-fulfillment Specification

## Purpose

Provide a reliable guest purchase journey with server-selected offers, explicit payment modes and purchase-specific learning rights.

## Requirements

### Requirement: A purchase selects an eligible offer

Checkout SHALL use the active content source and the server payment mode to validate the selected offering, program, package, eligibility, price and fulfillment.

#### Scenario: Available paid offer

- **WHEN** a visitor selects a purchasable package and submits valid contact details and purchase consent
- **THEN** the order uses that package's server price and currency and retains the selected offering and package identity.

#### Scenario: Unavailable package

- **WHEN** a caller follows a direct checkout URL or submits an explicitly closed, sold-out, archived, inquiry-only or mismatched package
- **THEN** the package cannot create an order, including when the caller enters directly instead of using a landing page.

#### Scenario: Enrollment after an intake starts

- **WHEN** a confirmed intake eligible for paid sales has already started
- **THEN** sales continue only where the configured late-enrollment rule permits it.

#### Scenario: Unrecognized payment mode

- **WHEN** the environment specifies an unsupported mode or live checkout lacks its required merchant configuration
- **THEN** checkout fails rather than issuing paid access for free.

#### Scenario: Direct diagnostic products

- **WHEN** the exact diagnostic offer and package are selected by direct link
- **THEN** the checkout demonstration is available only in mock mode. The one-hryvnia merchant diagnostic is a real product restricted to live mode and grants no lessons.

### Requirement: Mock and zero-charge enrollments

The Academy SHALL distinguish a demonstration order from an explicit zero-charge enrollment into a mapped course.

#### Scenario: Mock payment

- **WHEN** a mock buyer simulates an approved, pending, declined or canceled result
- **THEN** the order displays that demonstration state and cannot produce real access, a payment receipt or a provider transaction.

#### Scenario: Disabled course payment

- **WHEN** a guest enrolls with payment explicitly disabled for an eligible package mapped to published lessons
- **THEN** the order records zero due and the list price, creates or associates test access, and queues the confirmation with no money received.

#### Scenario: No test access through tickets

- **WHEN** a caller requests a product ticket or a course without published mapped lessons during zero-charge enrollment
- **THEN** the request does not grant test access.

#### Scenario: Repeated test enrollment

- **WHEN** the same normalized email enrolls again for the same offering and package
- **THEN** the existing test period and any revocation remain effective.

### Requirement: Checkout retries and discounts

A repeated identical checkout SHALL reuse the same order. Live discount eligibility and usage limits SHALL be checked when an order is created.

#### Scenario: Retried request

- **WHEN** the buyer retries with the same request key, status token and payload in the same mode
- **THEN** the response refers to the existing order; reusing that key for a different payload or token returns a conflict.

#### Scenario: Promo preview and reservation

- **WHEN** a buyer previews an active, in-date, program-eligible promo and starts checkout
- **THEN** the server revalidates and reserves usage atomically, rounds the discounted price down in whole hryvnias with a one-hryvnia minimum, and retains the original price.

#### Scenario: Unavailable promotion

- **WHEN** the code expires, reaches its usage limit, is disabled, or does not match the program
- **THEN** the order cannot claim that discount, even after an earlier successful preview.

### Requirement: Authoritative payment confirmation

Live fulfillment SHALL follow verified WayForPay status for a known local order, matching merchant, signature, amount and currency.

#### Scenario: Browser returns before confirmation

- **WHEN** the widget signals approval or the buyer reaches the thank-you page before the signed provider callback
- **THEN** the customer sees the stored order state and no learning rights are created by the redirect or widget signal.

#### Scenario: Paid mapped course

- **WHEN** the valid provider callback approves an order with a snapshotted published curriculum, lessons and access period
- **THEN** the payment, order transition, applicable grant and notification jobs commit together; repeating the callback creates no second entitlement or successful-payment notification.

#### Scenario: Unmapped course and standalone ticket

- **WHEN** an authorized live payment approves a course without a package rule or a standalone product
- **THEN** the former receives team-granted-access messaging and the latter a product payment confirmation. Neither receives an automatic lesson grant.

#### Scenario: Tokenized order status

- **WHEN** a buyer presents a valid status token
- **THEN** the status endpoint returns that order's display status, product, package, mode, access indicator and retry destination. The token cannot authorize lesson reads.

### Requirement: Access dates and refunds

A course grant SHALL retain its purchased release, lesson set and time window. Only a confirmed full refund SHALL revoke grants sourced from the refunded order.

#### Scenario: Cohort or self-paced start

- **WHEN** payment is confirmed for a mapped course
- **THEN** the grant starts at the later of confirmation and its configured intake start. An access period measured in months runs from that date; lifetime has no expiry.

#### Scenario: Full refund

- **WHEN** a refund callback is independently verified as covering the entire order
- **THEN** the order's grant is revoked, independent grants and learning history remain, and a duplicate approval cannot restore it.

#### Scenario: Partial or ambiguous refund

- **WHEN** provider status confirms a partial refund or fails to establish a refunded amount
- **THEN** partial refunds retain course access; an ambiguous confirmation is not accepted as a full refund. Merchant-wide refund submission and reconciliation belong to ps-booking.

### Requirement: Hosted payment for a published workshop ticket

For an editor-authored workshop bound to an eligible catalog ticket offer, the Academy SHALL require consent and validate and record the buyer's name, email and phone through Academy checkout before starting payment for the selected server-priced package. Each environment SHALL use its own provider settings.

#### Scenario: Direct purchase and retry

- **WHEN** a visitor submits valid contact details and consent for an eligible workshop ticket, or retries the same interrupted submission
- **THEN** the API records one order with those contacts and the catalog amount and currency, and a duplicate request reuses the order.

#### Scenario: Choose one of several formats

- **WHEN** a visitor submits Academy checkout for the online ticket
- **THEN** the order records the online package at its current catalog price.

#### Scenario: Ineligible or unpublished ticket

- **WHEN** mandatory contact or consent is missing, the offer is closed, the ticket is unbound, the page exists only as a draft, or the package does not belong to the offer
- **THEN** the request cannot create an order.

#### Scenario: Verified ticket confirmation

- **WHEN** WayForPay verifies payment for a workshop order
- **THEN** the purchase is accounted for once, normal ticket notifications use the recorded checkout contacts, and the order grants no course entitlement. Previously issued hosted orders still use their existing callback and contact handling.

#### Scenario: Staging purchase

- **WHEN** a visitor completes a workshop order in the staging simulator
- **THEN** the visitor can exercise the successful outcome without a real charge, ticket issuance, confirmation email, or live financial effects.

### Requirement: Dismissible shared Academy checkout

Academy SHALL show the selected package's existing checkout form and order summary in a shared accessible dialog with a visible close button. The checkout presentation SHALL omit a return-to-programs control.

#### Scenario: Open from an Academy offer

- **WHEN** a visitor opens an eligible course or workshop checkout from its landing or catalog
- **THEN** the dialog overlays the originating page and displays the selected package. Closing it with the cross, Escape, or browser Back returns the visitor to the originating page and its position.

#### Scenario: Open a direct checkout URL

- **WHEN** a visitor opens or reloads a checkout URL directly
- **THEN** the same dialog opens for that package. Its dismiss control returns to the associated program or workshop when known and otherwise to the Academy catalog.

#### Scenario: Proceed to the payment widget

- **WHEN** a buyer submits checkout and opens the WayForPay widget
- **THEN** the widget can receive focus and input. If the buyer closes it or payment is declined, the shared checkout dialog and its contact information are restored.

### Requirement: Checkout payment action wording

The checkout form SHALL label the ready action «Перейти до оплати» in live and mock payment modes. The mock form shall identify its test mode immediately above the action and associate the notice with the button.

#### Scenario: Ready checkout action

- **WHEN** a visitor views the live payment form or the mock payment form
- **THEN** the form displays «Перейти до оплати», and in mock mode the notice before it states that no payment is collected and no learning access is granted.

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

### Requirement: Return from the full payment page

A buyer returning from WayForPay's full payment page SHALL see the status page of their order, whichever form encoding the provider uses to return the browser.

#### Scenario: Provider returns the browser with a form

- **WHEN** WayForPay returns the buyer with a URL-encoded or multipart form POST to the order status address
- **THEN** the browser opens the same address with GET and shows the stored order status. The posted fields do not change the order.
