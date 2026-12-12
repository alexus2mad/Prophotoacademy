## Context

Closed enrollment already exists: `availability: "closed"` on an offering blocks sales everywhere (`isEnrollmentClosed`, `canEnroll`, `resolvePurchase`, `enrollmentOptions`). For courses the copy says «Доступно в записі» (`closedStatusLabel`, `programSchedule`, `programPresentation`, the checkout error). Food has not started, so that copy is wrong for it.

## Goals / Non-Goals

**Goals:** close Food; show «Набір закрито» on its page, package cards, home page and Academy list; keep other closed courses unchanged.

**Non-Goals:** an editor control for closing courses; changing prices or package content; removing the inquiry form.

## Decisions

- **Offering flag `recordingsAvailable?: boolean`.** Undefined means today's behaviour. `false` on a closed course switches every course-specific closed wording to the generic closed wording. One helper, `closedWithRecordings(program, offering)`, feeds `closedStatusLabel`, `programSchedule`, `programPresentation` and the checkout error. Alternative considered: derive it from the start date. Rejected because the label would change on its own on 17 December.
- **Package action.** When a package is closed and its course has no recordings, `PackageCard` shows a `package-status` «Набір закрито» instead of the «Наступний набір» inquiry button, as the owner asked. The page inquiry form and the hero/mobile next-intake action keep the inquiry path open. Other closed courses keep the per-package inquiry button.
- **Content.** Set `availability: "closed"` and `recordingsAvailable: false` on `offering-food-2026-12`. Package availability stays `open`, so prices and contents remain as they are and reopening is a one-line change.

## Risks / Trade-offs

- [The Food monthly price disappears] → intended: installments are only shown for purchasable packages; cards show full prices.
- [Release smoke checks expect a Food checkout] → update the release check to expect the closed state.
