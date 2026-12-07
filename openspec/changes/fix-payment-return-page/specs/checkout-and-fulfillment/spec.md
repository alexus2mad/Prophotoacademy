# Spec Delta

## ADDED Requirements

### Requirement: Return from the full payment page

A buyer returning from WayForPay's full payment page SHALL see the status page of their order, whichever form encoding the provider uses to return the browser.

#### Scenario: Provider returns the browser with a form

- **WHEN** WayForPay returns the buyer with a URL-encoded or multipart form POST to the order status address
- **THEN** the browser opens the same address with GET and shows the stored order status. The posted fields do not change the order.
