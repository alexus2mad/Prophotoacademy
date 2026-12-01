# Tasks

## 1. Pixel in the production head

- [x] 1.1 Add `src/lib/meta-pixel.ts` with the pixel ID, the production-host check on `NEXT_PUBLIC_SITE_URL`, and the head snippet; verify with `tests/meta-pixel.test.ts` that production and `www` hosts are enabled and staging, localhost and a review-export host are not
- [x] 1.2 Render `<head>` with the inline pixel script and the `<noscript>` image first in `<body>` from `src/app/layout.tsx`, only when enabled; verify in the same test file that rendered markup contains `fbq('init', '1375902409737408')` and the fallback image for production and contains neither otherwise

## 2. Client-side page views

- [x] 2.1 Add `src/components/behaviors/MetaPixelPageView` (component, `hooks.tsx`, `types.tsx`) that sends `PageView` on each pathname change after the first render, guarded when `fbq` is missing, and render it from the root layout when enabled; verify with a test that the first render sends nothing, a path change sends exactly one `PageView`, and a missing `fbq` does not throw
- [x] 2.2 Record the Meta Pixel and its production-only gate in `ARCHITECTURE.md` (behaviors paragraph); verify `pnpm format:check` passes for the file

## 3. Checks and release

- [x] 3.1 Run `pnpm format:check`, `pnpm architecture:check`, `pnpm typecheck`, `pnpm spec:check`, the new and affected tests, and `pnpm build`; verify all pass
- [ ] 3.2 Release staging then production with the existing flow; verify staging HTML has no `fbq` or `facebook.com/tr`, production HTML has the pixel init in `<head>` and the fallback image, and a production page load requests `connect.facebook.net/en_US/fbevents.js`
- [ ] 3.3 Record the release in `docs/releases/` and the active and rollback revisions in `docs/HOSTING.md`; verify `scripts/openspec/check-links.mjs` passes for the pushed range

## Workflow follow-up

- Archive the change after release and re-run strict validation and the coverage check.
