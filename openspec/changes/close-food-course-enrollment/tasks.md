## 1. Closed course without recordings

- [x] 1.1 Add `recordingsAvailable?: boolean` to `Offering` and the Sanity offering schema
- [x] 1.2 Add `closedWithRecordings` in `src/lib/format.ts`; use it in `closedStatusLabel`, `programStatusLabel`, `programSchedule`, `programPresentation`, checkout copy and `ProgramPackages`
- [x] 1.3 Show «Набір закрито» in `PackageCard` instead of the purchase action for a closed course without recordings

## 2. Close Food

- [x] 2.1 Set the Food offering to closed with `recordingsAvailable: false`
- [x] 2.2 Update tests that assume Food is on sale; add tests for the closed Food page, home page, Academy list and checkout

## 3. Verify and release

- [x] 3.1 Run spec checks, architecture, typecheck, format and the full test suite
- [x] 3.2 Check the Food page, home page, Academy list and checkout in a local build
- [ ] 3.3 Deploy to production, then the same revision to staging; check both

## Verification evidence

- Full suite 110 files / 907 tests, typecheck, architecture (also fixed an inline type left in `tests/site-editor-section-controls.test.ts`), OpenSpec validation, coverage and agent rules pass.
- Local sandbox: the Food hero reads «Набір закрито» with «Наступний набір»; all three package cards show a centred «Набір закрито» status with full prices and no checkout links; the Academy list shows «Набір закрито» for Food and «Доступно в записі» for the other closed courses; Food checkout shows «Набір закрито» without a payment form.
- The live home page links only to `/academy` and shows no per-course status, so the Academy list carries the Food status.
