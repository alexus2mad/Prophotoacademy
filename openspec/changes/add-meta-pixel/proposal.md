# Proposal

## Why

The marketing team runs Meta ads for Academy courses and needs the Meta Pixel (ID `1375902409737408`) on the production site to measure visits and build audiences. The owner decided the pixel runs for every visitor, without an opt-in step.

## What Changes

- The production Academy site (`prophotoacademy.com.ua`) loads the Meta Pixel from the document `<head>` on every page and sends a `PageView` on the first load, plus the `<noscript>` image fallback.
- Client-side navigation between pages sends one further `PageView` per new path, so visits after the first page are counted.
- Staging, local development and review exports do not load the pixel, so test traffic does not reach the production ad account.
- The public-content consent requirement is narrowed: the opt-in rule continues to govern Google Analytics, and the Meta Pixel is a recorded exception that runs without consent. This is an owner decision that relaxes an existing privacy rule.

Decisions that extend the pasted snippet and need review before apply:

- Production-only loading (the snippet itself has no environment check).
- The extra `PageView` on client-side navigation (the snippet fires only on a full page load).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `public-content`: the "Cross-business attribution and consent" requirement gains a Meta Pixel exception and production-only scenarios.

## Impact

- Root layout `<head>` and a new nonvisual behavior for route-change page views.
- Third-party request to `connect.facebook.net` and `www.facebook.com` on every production page, including signed-in areas.
- No new dependency, environment variable or runtime configuration change. Release through the existing production flow.
