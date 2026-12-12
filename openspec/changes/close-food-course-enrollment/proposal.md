## Why

The academy is closing enrollment for the Food and Product Photography course (stream starting 17 December 2026). Visitors must no longer be able to buy a package, and the course must read «Набір закрито» on its page, the home page and the Academy course list.

Today a closed course reads «Доступно в записі», which promises recordings. Food has not started, so it has no recordings to offer.

## What Changes

- Close the Food offering in the catalog content. All packages stop selling on the page, in checkout and through the API.
- Add an optional offering flag, `recordingsAvailable: false`. A closed course with this flag reads «Набір закрито» and offers the next-intake inquiry instead of the recordings wording. Other closed courses keep «Доступно в записі».
- On the Food page, each package card shows a «Набір закрито» status where the buy button was. The page inquiry form and the next-intake action stay available.
- The home page and Academy course entries for Food show «Набір закрито».

## Capabilities

### New Capabilities

### Modified Capabilities

- `public-programs`: a closed course can declare that no recordings are available and then reads «Набір закрито»; its package cards show that status in place of the purchase action.

## Impact

- `content/academy.json` (Food offering), `src/lib/content/types.tsx`, Sanity offering schema.
- `src/lib/format.ts`, `src/lib/program-schedule.ts`, `src/lib/programs/selectors.ts`, `src/lib/checkout.ts`, `PackageCard`, `ProgramPackages`, checkout route.
- Tests that assume Food is on sale; release smoke checks for Food prices and checkout.
