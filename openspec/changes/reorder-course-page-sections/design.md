# Design

## Context

- `StudioCreatorTemplate.tsx` fixes the section order in JSX. Two organisms render several regions each: `StudioCreatorHero` renders the hero and the introduction (with `MarketingSlot id="intro"` between them), and `StudioCreatorStory` renders audience, benefits, curriculum and steps, with the Food gallery injected through `beforeCurriculum`.
- `placements.ts` names one slot per region; slot `X` means "just before region X". `/food-product-photography` has its own list there, and `/content-creator` uses the `creator` list. Added blocks store `placement` and are ordered by `block-position.ts`.
- `store.ts view()` rebuilds a saved page from the seed and copies only the title, field values and added blocks. A new page property must be copied there explicitly.
- `validateEdit` (`validation.ts`) checks the page against `pageSchema` and the seed: native sections keep seed ids, labels and field counts.
- The editor preview is an iframe of the server-rendered draft with page scripts disabled. Added blocks are mounted from the editor into slot hosts (`useSiteEditorPreview.guardFrame` → `SitePreviewSlot`); `connectPlacementDrag` handles block drags using `[data-canvas-grip]` and `[data-canvas-boundary]`.
- The sync (`src/lib/site-editor/sync/compare.ts`, `production.ts`) compares and copies sections; `SyncChanges` lists title, added, removed and changed sections.

## Goals / Non-Goals

**Goals:**
- Reorder every built-in region except the hero on creator-template course pages, in the draft, through drag, the side-panel outline and a keyboard/touch dialog.
- Unchanged HTML for pages without a saved order.
- Order survives save, reopen, publish and the staging → production sync.

**Non-Goals:**
- Reordering home, `/academy`, program-template courses, legal pages or custom landings.
- Reordering inside a region (cards, list items).
- New editable fields or prices (separate changes `edit-course-builtin-blocks` and `publish-prices-from-page-editor`).

## Decisions

1. **Store region ids, not section ids.** `SitePage.sectionOrder?: string[]` holds slot/region ids (`hero`, `intro`, `audience`, …, `studio-banner`, without `end`). Several editor sections belong to one region (reviews has a heading plus one section per review), and slot ids already exist and are stable. Alternative considered: ordering `page.sections` itself; rejected because sections ≠ visual regions and the store rebuilds sections from the seed.
2. **Pure order helpers.** To avoid an import cycle with `placements.ts`:
   - `src/lib/site-editor/section-order.ts` holds `normalizeSectionOrder` (drops unknown and repeated ids, inserts missing designed ids after their designed predecessor, forces `hero` first), `isCompleteSectionOrder` and `reorderRegions`.
   - `placements.ts` exports `reorderableRegions(page)` (designed slot ids minus `end` for creator-template course pages, otherwise `undefined`), `orderedRegions(page)`, `courseRegions(path)` and `regionSections(page, regionId)` (editor sections shown in a region, for selecting it from the outline).
   - `block-position.ts` exports `moveRegionTo(page, id, beforeId)`, which returns the same object when nothing changes (as `moveBlockTo` does).
   - Food has no lecturers block, so its placement list no longer names a `faculty` slot. That slot only ever rendered as an empty boundary before the reviews.
3. **`pagePlacements()` follows the order.** It returns slots in `orderedRegions` order, then `end`. `block-position.place()`, `blocksAtPlacement`, `SiteMoveBlockDialog` and the panel grouping then follow with no further change, and added blocks keep their `placement`, so they travel with their region.
4. **Template renders regions from a map.** `StudioCreatorTemplate` builds `Record<regionId, ReactNode>` and renders `orderedRegions(page)` as `<div data-site-region={id} className={styles.region}>` (`display: contents`) containing `<MarketingSlot id={id}/>` and the region. `StudioCreatorHero` (`part: 'hero' | 'intro'`) and `StudioCreatorStory` (`part: 'audience' | 'benefits' | 'curriculum' | 'steps'`) render one region per call, which keeps one component per folder and their CSS modules unchanged. Remove `beforeCurriculum` and the nested `MarketingSlot`s; only the template renders slots. `display: contents` keeps the box tree identical, so CSS is unaffected. Regions that render nothing (faculty without lecturers, packages without an offering) are omitted.
5. **Hero pinned.** It owns the page's only `h1`, the preloaded main image, the transparent header over the cover, and the anchors used by the hero actions. `validateEdit` rejects orders that do not start with `hero`.
6. **Validation.** `pageSchema` gains `sectionOrder: z.array(z.string().min(1).max(220)).max(60).optional()`. `validateEdit` rejects it when `reorderableRegions` is `undefined`, and otherwise requires an exact permutation of the designed regions with `hero` first. `store.ts view()` copies `normalizeSectionOrder(saved.sectionOrder, designed)` so a later release adding a region keeps older drafts valid. Sanity `sitePage` schema gets an array-of-strings field.
7. **Editor outline.** A new molecule `SiteSectionOrder` («Порядок розділів») lists regions in order with their added blocks nested. ↑/↓ reuse `SiteBlockActions` with `first`/`last`; the hero has none. Clicking a region selects its first section. `useBlockComposition` gains `moveRegion(id, beforeId)`; `SiteContentEditor` wires it like `onMoveTo`.
8. **Preview drag.** In `guardFrame`, collect `[data-site-region]` wrappers and portal a region bar (`SitePreviewRegion`: label + «Перемістити розділ» grip with `data-canvas-region-grip`) into each, except the hero. Each bar is also the drop target "before this region"; a grip-less bar after the last region is the end target. `placement-drag.ts` is generalized: the grip attribute picks the target set (`[data-canvas-region-boundary]` vs `[data-canvas-boundary]`) and the callback (`onMoveRegion` vs `onMoveTo`). A click without drag opens a new `SiteMoveSectionDialog` built like `SiteMoveBlockDialog`. Escape cancels as for blocks.
9. **Show the new order before saving.** The iframe holds saved server HTML, so a layout effect in the preview hook re-inserts the region wrappers in `orderedRegions(page)` order. Slot portal hosts live inside the wrappers and move with them. Rebinding is not needed because field elements are moved, not recreated.
10. **Sync.** `SyncChanges` gains `order: boolean`; `compare.ts` sets it when normalized orders differ; `production.ts` copies `sectionOrder` (validated by production `validateEdit`); `SiteContentSync` shows «Порядок розділів».

## Risks / Trade-offs

- [Same-tone bands can end up adjacent] → design consequence of free ordering; documented for designers in `docs/site-content-editor.md`.
- [Moving DOM nodes in the preview could desync bound fields] → nodes are moved, never cloned; covered by the preview placement script and a composition test.
- [Splitting organisms could change markup] → snapshot comparison of the rendered page for both creator pages without a saved order (tests `studio-food`, `studio-creator`).
- [Anchors (`#program-curriculum`, `#program-audience`) still work after reordering] → ids stay on their sections; only position changes.
- [Lecturers region absent on Food] → `reorderableRegions` omits regions that render nothing, so the outline never shows an empty region.
