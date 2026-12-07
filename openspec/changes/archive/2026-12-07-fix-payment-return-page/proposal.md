# Proposal

## Why

After paying on WayForPay's full page, buyers saw a blank page instead of their order status. WayForPay returns the browser with a multipart form POST, which Next.js handles as a Server Action and answers with a 409 text response.

## What Changes

- A form POST to the order status page redirects the browser to the same address with GET.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `checkout-and-fulfillment`: return from the full payment page.

## Impact

Request proxy only. The posted fields are ignored; the signed callback still confirms payment.
