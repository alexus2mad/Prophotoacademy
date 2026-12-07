# Spec Delta

## ADDED Requirements

### Requirement: Food package monthly terms

The Food and Product Photography landing SHALL lead with monthly installment amounts derived from the actual package prices, and SHALL state the installment condition and each full package price beside them.

#### Scenario: Read the early price

- **WHEN** a visitor reaches the early price section while installments are offered
- **THEN** it shows from 1 580 UAH a month and states that the amount applies to a five-month installment plan.

#### Scenario: Read the package cards

- **WHEN** a visitor views the package cards with details closed
- **THEN** BASE shows two months of study and from 1 580 UAH a month, GOLD PRO three months and from 3 920, and VIP PRO four months and from 12 000, each with a small note giving the five-month condition and the full price of 7 900, 19 600 or 59 999 UAH.

#### Scenario: Installments are unavailable

- **WHEN** a package cannot be bought in installments
- **THEN** its card shows the full price without a monthly amount or installment condition.

#### Scenario: Pay for a package

- **WHEN** a visitor proceeds from a monthly amount to checkout
- **THEN** checkout shows and charges the full package price under the existing rules.
