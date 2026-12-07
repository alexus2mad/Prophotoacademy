# Design

## Context

`Offering.installmentMonths` already drives the monthly amounts on the Food page. The order summary is server-rendered; the promo result is in the client form.

## Goals / Non-Goals

**Goals:** the same amounts and wording on the page and at checkout.

**Non-Goals:** choosing a payment plan on our form. The buyer picks a bank or card at WayForPay.

## Decisions

1. Both places use `monthlyInstallment`, so the amounts cannot differ from the page.
2. The months are passed to the form for the promo result only. The server still computes the discount and the charge.
3. Zero-charge test enrollment keeps its own price text.

## Risks / Trade-offs

- [The summary keeps list prices after a promo code] → Existing behavior; the promo result states both discounted amounts next to the code.
