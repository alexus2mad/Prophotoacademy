# Proposal

## Why

In the admin page editor administrators can insert blocks into a course page but cannot change the order of the page's built-in sections. On `/food-product-photography` the page has no added blocks, so nothing on it can move at all. Reordering a course landing today needs a code release.

## What Changes

- On creator-template course pages (`/food-product-photography`, `/content-creator`) an administrator can reorder the built-in sections (introduction, audience, benefits, student works, curriculum, steps, lecturers when present, reviews, packages, inquiry, studio banner) and the added blocks.
- Three ways to move a section: drag its handle in the page preview, use ↑/↓ in a new «Порядок розділів» outline in the side panel, or open the move dialog from the handle without dragging (keyboard and touch). Escape cancels.
- The first screen (hero) always stays first and has no move controls. Added blocks travel with the section they sit before.
- The order is stored in the page draft, appears in the preview immediately, and reaches visitors only on publication.
- The staging → production sync carries the order and lists it as a change.
- A page without a saved order renders exactly as today.
- Other pages (home, `/academy`, program-template courses, legal pages, custom landings) keep their fixed order. A section order submitted for them is rejected.
- **Modified behavior:** the existing scenario "Move a block directly" says moving a block leaves native sections in their designed order. That remains true for block moves; native sections now move only through the new section controls.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-page-editing`: adds a requirement for reordering built-in sections on supported pages, clarifies the block-move scenario, and adds the section order to what the staging → production sync reviews and publishes.

## Impact

- Page model: `SitePage` gains an optional section order (`src/lib/site-editor/types.tsx`, page schema, Sanity `sitePage` schema, `store.ts` view, `validation.ts`).
- New domain module `src/lib/site-editor/section-order.ts`; `placements.ts` returns slots in the stored order.
- Rendering: `StudioCreatorTemplate` renders regions in order; `StudioCreatorHero` and `StudioCreatorStory` are split so each region renders on its own. Public HTML is unchanged for pages without a saved order.
- Editor: side-panel outline, preview region handle and move dialog (`SiteContentEditor`, `SiteBlockInspector` hooks, `SiteEditorPreview`, placement drag helpers).
- Sync: `src/lib/site-editor/sync/*` and `SiteContentSync` report and copy the order.
- No change to payments, prices, learning content or access.
