# Design

## Context

`pay-widget.js` opens the full page on phones unless `straightWidget` is set. The hosted form already exists as the fallback when the widget cannot load. WayForPay signs a callback over values joined by semicolons, where a missing card value is an empty string.

## Goals / Non-Goals

**Goals:** working Apple Pay; every verified payment recorded once.

**Non-Goals:** a direct Apple Pay integration; changes to merchant settings or to Android and desktop Chrome checkout, where Google Pay completes in the window.

## Decisions

1. The browser is sent to the full page when it exposes `ApplePaySession` or is an iPhone, iPad or iPod. This covers Safari on Mac and in-app browsers, not only phones.
2. The existing hosted form submits the same signed fields. Returning with browser Back restores a usable form with a new order identity, because WayForPay does not accept one reference twice.
3. Null callback values are read as absent before validation. Required fields stay required.
4. The full page lets a buyer try another card for one order. An approval for a declined or expired order is accepted only after `CHECK_STATUS` confirms it, so a delayed notification cannot reopen a voided payment.

## Risks / Trade-offs

- [The buyer leaves the site to pay] → WayForPay returns them to the order status page, and the callback, not the return, confirms payment.
- [Queued notifications for expired orders are accepted after release] → They mark orders canceled and send no customer email.
