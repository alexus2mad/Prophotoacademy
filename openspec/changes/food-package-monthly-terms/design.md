# Design

## Context

Food package cards and the early price section show the full catalog price. Short package summaries are editable in the visual editor and have published values that must survive.

## Goals / Non-Goals

**Goals:** show the owner's monthly terms without a second set of prices to maintain.

**Non-Goals:** changing charged amounts, bank installment terms, package names or other course pages.

## Decisions

1. `Offering.installmentMonths` and `Package.duration` are optional content fields. Only the Food offering sets them, so other courses keep their presentation.
2. The monthly amount is the package price divided by the months, rounded up to a whole hryvnia: 1 580, 3 920 and 12 000. It follows any later price change.
3. Monthly amounts appear only where installment methods are offered. A closed or test-enrollment package shows its full price.
4. The owner's note for the early price says «розтермінування на місяць». 1 580 is the five-month amount and the cards say five months, so the note says «на 5 місяців». Reported to the owner.
5. The comparison table and checkout keep full prices.

## Risks / Trade-offs

- [A visitor takes the monthly amount for the full price] → The full price is in the note directly under each card amount and at checkout.
