# Design

## Context

`returnUrl` is `/thanks?token=…`. Pages cannot accept a multipart POST, and the status page needs only its token.

## Goals / Non-Goals

**Goals:** every return from the provider shows the order status.

**Non-Goals:** reading payment results from the browser.

## Decisions

1. The proxy answers a POST to `/thanks` with 303, so the browser requests the same address with GET. This keeps the `returnUrl` of orders already issued working.

## Risks / Trade-offs

- [A future Server Action on this page would be redirected] → The page has none; its controls use API routes.
