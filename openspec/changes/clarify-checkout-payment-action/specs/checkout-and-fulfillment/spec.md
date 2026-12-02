## ADDED Requirements

### Requirement: Checkout payment action wording

The checkout form SHALL label the ready action «Перейти до оплати» in live and mock payment modes. The mock form shall identify its test mode immediately above the action and associate the notice with the button.

#### Scenario: Ready checkout action

- **WHEN** a visitor views the live payment form or the mock payment form
- **THEN** the form displays «Перейти до оплати», and in mock mode the notice before it states that no payment is collected and no learning access is granted.
