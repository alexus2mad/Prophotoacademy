# Design

## Context

- `src/app/layout.tsx` is the root layout for every route (public pages, checkout, account, learning, admin). It renders `<html>` and `<body>` and has no explicit `<head>`.
- Google Analytics is loaded only by the consent controller `src/components/behaviors/EcosystemMeasurement`, and only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set. Production does not set it today, so production shows no consent banner. This change leaves that controller unchanged.
- Public settings, including `NEXT_PUBLIC_SITE_URL`, are pinned per environment at build time by the release toolkit. Production builds carry `https://prophotoacademy.com.ua`, staging `https://staging.prophotoacademy.com.ua`, and review exports their own host.
- `next.config.ts` sends no Content-Security-Policy header, so an inline script and the Meta hosts are not blocked.

## Goals / Non-Goals

**Goals:**

- Pixel code in the production document head, byte-for-byte equivalent in behavior to the snippet the owner supplied.
- Correct `PageView` counts across App Router client navigation.

**Non-Goals:**

- Conversion events (`Lead`, `InitiateCheckout`, `Purchase`), Conversions API, or advanced matching.
- Any consent banner change or change to Google Analytics behavior.
- Excluding signed-in areas from the pixel. The owner asked for every page.

## Decisions

1. **Production gate on the pinned site URL.** A helper in `src/lib/meta-pixel.ts` enables the pixel only when the hostname of `NEXT_PUBLIC_SITE_URL` is `prophotoacademy.com.ua` or `www.prophotoacademy.com.ua`. Alternatives: a new `NEXT_PUBLIC_META_PIXEL_ID` variable would need runtime-env and pinning changes on both hosts for no extra value; `SEO_INDEXABLE` is about crawling, not ad measurement.
2. **Inline script in an explicit `<head>`.** The root layout renders `<head>` with a `<script>` whose content is the supplied snippet (pixel ID from the helper constant). This keeps the owner's requested placement and fires before hydration. Alternative `next/script` `beforeInteractive` also ends up in the head but adds framework indirection without a benefit here.
3. **`<noscript>` image at the start of `<body>`.** An `<img>` inside a head `<noscript>` is invalid HTML and React may move it; placing the same fallback first in the body gives the same request when JavaScript is off.
4. **Route-change page views in a nonvisual behavior.** `src/components/behaviors/MetaPixelPageView` watches the pathname and calls `fbq('track', 'PageView')` on each change after the first render, so the initial load is not double-counted. It follows the existing behavior pattern (component, `hooks.tsx`, `types.tsx`) and renders nothing.

## Risks / Trade-offs

- [Visitors are tracked without consent, contrary to the earlier rule] → Owner decision, recorded in the spec delta; revisit if the site targets EU visitors or adds a consent platform.
- [Signed-in page paths, such as lesson or admin URLs, reach Meta] → Paths only, no personal data is passed; acceptable under the owner's "every page" request and listed as a non-goal to change.
- [Ad blockers stop the script] → `fbq` calls are guarded, so navigation never throws.
- [Third-party script cost] → Loaded async by the snippet itself; no LCP impact expected; checked in production verification.

## Migration Plan

Standard release flow: staging, then production, at the same revision. Staging must show no pixel; production must show it. Rollback is reactivating the previous release, which removes the pixel.
