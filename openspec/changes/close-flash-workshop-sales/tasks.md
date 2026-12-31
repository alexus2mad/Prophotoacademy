## 1. Close Flash sales

- [x] 1.1 Archive the Flash offering in `workshop-offers.ts`
- [x] 1.2 Add a ticket `status` and show «Продаж завершено» on ticket cards of an archived workshop
- [x] 1.3 Order past editor workshops after active ones with «Як це було» in the Academy list

## 2. Verify and release

- [x] 2.1 Update tests; run spec checks, architecture, typecheck, format and the full suite
- [x] 2.2 Check the Flash page, checkout and Academy list locally
- [x] 2.3 Deploy to production, then staging; check both

## Verification evidence

- Full suite, typecheck, architecture, OpenSpec validation and coverage pass. Seven Food layout tests had started failing after 17 December because their reopened Food copy was past its start date; they now set `openAfterStart`.
- Local sandbox: Flash and AI Artwork checkout read «Продаж завершено»; Food checkout still reads «Набір закрито». The sandbox has no published Flash page, so the page and the Academy list are covered by tests and by the release checks on each server.
