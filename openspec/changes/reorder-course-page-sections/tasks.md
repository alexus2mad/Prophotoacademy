# Tasks

## 1. Section order model

- [x] 1.1 Add `sectionOrder` to `SitePage`, `pageSchema` and the Sanity `sitePage` schema. Verify with `pnpm typecheck`.
- [x] 1.2 Create `src/lib/site-editor/section-order.ts` (`reorderableRegions`, `orderedRegions`, `normalizeSectionOrder`, `moveRegion`, `regionSections`). Verify in new `tests/site-editor-section-order.test.ts`: designed order, unknown/repeated ids dropped, new region inserted after its predecessor, hero forced first, no-op move returns the same object, unsupported pages return `undefined`, Food (which has no lecturers block) has no lecturers region or slot.
- [x] 1.3 Make `pagePlacements()` return slots in the stored order. Verify in `tests/site-editor-section-order.test.ts` and the existing `tests/site-editor-block-position.test.ts` that blocks keep their slot and move with it.
- [x] 1.4 Copy the normalized order in `store.ts view()` and validate it in `validateEdit` (permutation, hero first, rejected on unsupported pages). Verify in new `tests/site-editor-section-order-store.test.ts` and `tests/site-editor-section-order.test.ts`: the order survives save, reopen and publish; invalid orders and orders on `/academy` are rejected with no change to the draft.

## 2. Rendering

- [x] 2.1 Give `StudioCreatorHero` (hero, intro) and `StudioCreatorStory` (audience, benefits, curriculum, steps) a `part` prop so each region renders on its own, removing nested `MarketingSlot`s and `beforeCurriculum`. Verify `pnpm architecture:check` and that the signed-out HTML of `/food-product-photography` and `/content-creator` without a saved order is unchanged (`tests/studio-food.test.ts`, `tests/studio-creator.test.ts`, `tests/food-course-introduction.test.ts`).
- [x] 2.2 Render `StudioCreatorTemplate` regions in `orderedRegions` order inside `display: contents` wrappers with `data-site-region`. Verify in `tests/site-editor-section-order.test.ts` that a saved order changes the server HTML order, each region appears once, slots stay before their region and anchors keep their ids.

## 3. Editor

- [x] 3.1 Add `moveRegion` to `useBlockComposition` and the «Порядок розділів» outline molecule with ↑/↓ (no controls on the hero). Verify in new `tests/site-editor-section-controls.test.ts`: moving updates the draft and status, the hero has no controls, read-only shows none.
- [x] 3.2 Add region bars, region boundaries and the region grip in the preview; generalize `placement-drag.ts`; add `SiteMoveSectionDialog` for click, tap and keyboard. Verify in `tests/site-editor-section-controls.test.ts` (dialog, bars) and in the browser (drag): grips are labelled, the dialog lists destinations, choosing the current position or Escape changes nothing.
- [x] 3.3 Re-insert region wrappers from the preview hook so the unsaved order shows in the preview. Verify in the browser (sandbox) at 1440px and 390px that the moved region and its added blocks show at the new position before saving and text editing still works inside it.

## 4. Sync

- [x] 4.1 Add `order` to `SyncChanges`, set it in `compare.ts`, copy `sectionOrder` in `production.ts`, and show «Порядок розділів» in `SiteContentSync`. Verify in `tests/site-content-sync.test.ts`: an order-only difference is listed and published, identical orders count as matching.

## 5. Documentation and verification

- [x] 5.1 Update `docs/site-content-editor.md` (moving sections, hero fixed, supported pages, adjacent band colours) and `.agents/skills/prophoto-editor/SKILL.md`; add `section-order.ts` to `openspec/coverage.json`. Verify with `pnpm spec:check`.
- [x] 5.2 Extend `scripts/sandbox/verify-preview-placement.mjs` with a region drag, an Escape cancel and a keyboard move, and run it against `pnpm sandbox:learning`. Verify the script passes for blocks and regions.
- [ ] 5.3 Run typecheck, architecture, formatting, the full test suite, the production build and the validated Pages export. Record results under Verification evidence below.
- [x] 5.4 In the sandbox, reorder `/food-product-photography`, save, reopen, publish and confirm the signed-out HTML order with JavaScript disabled. Record the result below.

## Workflow follow-up

- The owner asked to release to production first and then deploy the same revision to staging, so both environments run the same code.
- Archive with `pnpm spec archive reorder-course-page-sections --yes` after the scenarios are verified.

## Verification evidence

- Unit and integration: `tests/site-editor-section-order.test.ts`, `tests/site-editor-section-order-store.test.ts`, `tests/site-editor-section-controls.test.ts` and the order case in `tests/site-content-sync.test.ts` pass. The full suite passed: 109 files, 900 tests. TypeScript, the architecture check (1005 modules) and Prettier on every changed file (line endings ignored) pass. Strict validation passes for active (19) and archived (37) specs, as do the agent rule and coverage checks.
- HTML parity: before the template change, the signed-out HTML of `/food-product-photography` and `/content-creator` was captured plain, as an editor preview and with an added block. After the change, with the `data-site-region` wrappers unwrapped and React form ids normalized, all six renders are identical. The only difference from the previous release is the empty preview-only lecturers slot on Food, which has no lecturers block.
- Browser (local sandbox, Chrome): `node scripts/sandbox/verify-preview-placement.mjs` passed both parts: blocks (insert, canceled drag, mouse reorder) and sections (drag of «Як проходить навчання» before «Програма навчання», Escape cancel, keyboard move of «Пакети участі» through the dialog).
- End to end in the sandbox: on `/food-product-photography`, the outline moved «ProPhoto Studio» up three places; the preview showed it after «Як проходить навчання» before saving. After saving and reopening the order was kept. Signed-out HTML with JavaScript disabled kept the previous order until publication and showed the new order after it. The designed order was then restored and published. A heading inside «Для кого» was edited in the preview after that section moved. At 390px the section bar and its «Перемістити розділ» control fit and show the banner at its new place.
- Pages export: `pnpm pages:build` fails a type check in `src/app/(academy)/[slug]/page.tsx` (`archived` on `Program | EditorialPage`, injected by `scripts/build-pages.mjs` since 27 November). The same failure occurs without this change. The production build runs on the Linux builder during release.
