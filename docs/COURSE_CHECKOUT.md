# Course enrollment and payment activation

The owner requested payment-disabled enrollment on 12 October 2026. This is an explicit rollout mode, not a simulated successful payment. Account verification, published curriculum, package eligibility, media authorization and access administration remain in effect.

## Modes

| Server setting                | Result                                                                 |
| ----------------------------- | ---------------------------------------------------------------------- |
| `PAYMENT_MODE=mock` (default) | Checkout demonstration only, no learning access                        |
| `PAYMENT_MODE=disabled`       | Real test enrollment with zero amount due and no financial transaction |
| `PAYMENT_MODE=wayforpay`      | Provider checkout; only verified callbacks grant access                |

Never infer free access from missing provider keys. Unknown modes fail closed. Browser input cannot choose a mode, price, course rights or access duration. Existing orders retain their original mode.

## Food and product photography intake — 19 November 2026

The food course (`program-food`, now at `/food-product-photography`) opens
`offering-food-2026-12`: start 18 December 2026, BASE 7 900, GOLD PRO 19 600 and
VIP PRO 59 999 UAH. The course page shows these as five monthly installments;
checkout charges the full price. The packages have no curriculum rules yet, so production sells
them with team-granted access as described below. The closure that follows still
applies to Visual Content and Instagram.

## Temporary course-sales closure — 11 November 2026

The production design release closes all currently configured course intakes:
Visual Content, Commercial Content and Instagram use `availability: closed`.
Food Photography remains inquiry-only with no configured offering. Prices,
package IDs and learning content remain intact. Public pages show «Набір закрито»
and offer an inquiry about the next intake; they do not link to checkout.

`closed` is an explicit offering/package state in the shared content model and
Sanity editor. Both paid checkout and zero-charge test enrollment reject it.
Direct checkout URLs, checkout API requests and promo previews cannot bypass the
closure. `openAfterStart`, curriculum mappings or stale client enrollment props
cannot reopen an intake. To resume sales, an administrator must explicitly set
the intended offering to `open` or `limited` in the active content source and
review its dates, package availability and `joiningOpen` for an ongoing cohort.

This closure does not modify existing student access, progress or orders. A
verified callback for a payment already issued before closure still completes
normally. AI Artwork's two event tickets remain open and use production's
existing `wayforpay` configuration. Staging stays `mock`; no merchant credentials
or real-payment mode are copied to it.

Purchase notifications keep the existing production Make.com → Telegram flow.
Every real order queues `payment_start`; a verified successful provider callback
queues `payment_success`. AI Artwork tickets use the same stored-order contact,
package, amount and event payload as existing products. Each order/event has a
stable outbox ID and `Idempotency-Key`; delivery failures retry that same job.
Do not replace this integration with browser-triggered Telegram messages or
count a widget's approval event as a verified purchase. Verify the existing
production `MAKE_WEBHOOK_URL` and notification worker during release without
copying their configuration to staging.

## Editor-created workshop tickets

An intensive may select a reviewed offer from `src/lib/commerce/workshop-offers.ts`.
The offer owns the price, package, and eligible workshop path. Publishing the matching binding
opens its purchase action. Removing the binding closes new orders and previously issued
orders can still settle. Flash without fear offers offline participation for 3,700 UAH
and online participation for 2,500 UAH.
Its public page, date and inventory do not come from a second course record.

Each ticket card opens Academy checkout for that format. The form requires name, email,
phone and consent, and accepts promo codes like a course. A valid submission creates an
idempotent order at the catalog price, less any discount,
and provides the recorded contacts to WayForPay. Verified payments use the existing cashbox,
confirmation email and notification pipeline. Previously issued hosted orders keep
their order-specific callback verification. Staging uses the existing local payment simulator.

## Manager workflow

1. In Academy course authoring, supply lessons and required materials, then choose the completed lessons in the publishing dialog. Unselected outlines remain in the draft; empty modules are excluded from the immutable release. Selected lessons still undergo all text, quiz and media validation
2. In the course's package configuration, choose its published curriculum and lessons, then save the access period and optional intake start
3. Open the corresponding course landing page: eligible mapped packages now offer test enrollment while payment mode is disabled
4. Manage student access, extensions, revocation and restoration in Academy admin → Студенти

The test package card and checkout show the lesson titles from the package's assigned release and lesson IDs. This identifies the available teaching material without implying that an unfinished full curriculum is ready. The public query exposes titles only; private blocks, assets and quiz keys remain protected.

Test enrollment can exercise published material from an old/unverified intake without claiming that its historical dates are current. Sold-out and archived offerings/packages remain closed. Unpublished or unmapped packages cannot enroll. Mapping a package makes it eligible during the disabled rollout; publish and map only material intended for testers. Enabling paid mode restores the existing confirmed-intake, current-date and package availability checks.

## Student workflow

Choose a package → review zero amount due → submit contact details and consent → open the account → verify the checkout email if needed. A verified existing account receives access immediately. The return URL and order token are never credentials for protected lessons.

Order, grant, audit record and confirmation-email job commit in one database transaction. Email delivery failure does not delay access. Each test order has `mode=disabled`, `status=enrolled`, `amount=0` and the ordinary package price saved separately in `listAmount`. The grant has `source=test`; no provider transaction, payment event or cashbox receipt is created. Per-user history labels it “Тестовий запис без оплати”.

Exact submission retries return the same order. A new submission for the same email/offering/package cannot renew the test period or undo revocation. Email claiming and grant creation share an identity lock. Access dates, package lessons and curriculum version are snapshotted just as for a paid purchase. Existing test grants are not charged or revoked automatically when payments are enabled.

## Products, promo codes and Make.com

These follow the original Webflow site's payment flow, with prices and discounts decided by the server.

**Product packages.** A package with `kind: "product"` is a paid item without lessons: an event ticket such as Pro Photo Lab, or a service. It needs no package rule in course authoring and never creates a grant. Its verified payment is recorded as a transaction and payment event like any order; the buyer receives an “Оплату підтверджено” email and status page instead of a course link. Real product sales use `wayforpay` mode, under the ordinary paid-mode checks: confirmed intake (`verificationRequired: false`), `open`/`limited` availability and a start date that has not passed. `mock` exposes the same eligible packages for a clearly labeled checkout demonstration, without charging, issuing tickets, sending receipts or granting access. `disabled` continues to exclude products. To sell tickets for the next event, add an offering with those values and product packages to the content; the finished 26 September 2026 event stays archived.

**Courses with team-granted access.** In `wayforpay` mode a course package without a package rule is still sold, as on the original site: the verified payment is recorded and announced (Make.com/Telegram), and the buyer's email and status page say the team will open access. Managers then grant it through Academy admin → Студенти. Packages with a rule keep granting their assigned lessons automatically. Zero-charge test enrollment still requires published, mapped lessons.

**Selling after the start date.** Live cohorts stop accepting purchases after their start date. An offering marked `openAfterStart: true` (Sanity: "Keep selling after the start date") stays purchasable afterwards; its start date still shows. This flag alone does not establish whether delivery is recorded, self-paced or an ongoing cohort. Confirm late enrollment before enabling it. Package prices and availability come from the active environment's content, not a historical release or another environment.

**Studio-designed product pages.** Existing course pages reuse `ProgramPackages` and the production checkout service. AI Artwork resolves its real program by `slug: "ai-artwork"`, selects its offering and reads runtime `enrollmentOptions`. Eligible formats have distinct links to `/checkout?offering=...&package=...`; hero/mobile actions lead to the format selector without choosing a package. Missing or unavailable offers retain the inquiry flow. Design-reference prices never create orders on their own. Studio reservations continue through ps-booking, and equipment purchases remain with the equipment shop.

**Staging boundary.** Staging remains explicitly `mock` unless a separate rollout is approved and configured. Its mock controls use the same PostgreSQL/SQLite adapter as checkout; they cannot alter a stored real-payment order. Local status jobs are suppressed by the notification worker and never create financial records. Do not copy production merchant secrets or redirect checkout blindly: product prices/statuses may differ, and the historical staging WayForPay callback currently routes to production. See [staging isolation](STAGING_ISOLATION.md).

### Confirmed offers — 11 November 2026

The owner confirmed these offers and explicitly chose to keep staging test-only, preparing real WayForPay purchases for the production release. Both environments currently use the fixture content source; the committed offering data must ship with that release. This change does not activate production payments on staging or change either environment's credentials/callback routing.

| Offer | Confirmed terms | Purchase behavior |
| --- | --- | --- |
| AI Artwork (`offering-ai-artwork-2026-11-22`) | 22 November 2026, 11:00–16:00 Europe/Kyiv; offline 3,900 UAH, online 3,000 UAH | Two `kind: product` tickets; no automatic course access. The event has taken place and its offering is archived |
| Commercial Content (`offering-commercial-2026-11`) | Cohort began 6 November; new sales are now temporarily closed | Existing BASE/GOLD/PLATINUM IDs, amounts and rights preserved; `availability: closed` takes precedence over `openAfterStart`, and `joiningOpen` is false |
| Separate Food Photography (`food-photography`) | No new commercial terms approved | Inquiry-only, unchanged |

Event local times and IANA timezone are content fields shared by the intensive page and checkout. AI Artwork is a class, preserving the four main courses. Do not promise course access or recordings with its tickets. The existing verified-payment callback, purchase snapshots, idempotency and cashbox boundary remain authoritative. A mock approval is not a real payment or confirmation of event participation.

**Test payment.** `/checkout?offering=test-payment&package=test-1uah` charges a real 1 UAH for an end-to-end check of the merchant, callback, receipt email and cashbox. It is defined in code, linked from nowhere, never indexed, grants nothing, and exists only in `wayforpay` mode. Refund test payments from the WayForPay merchant cabinet.

**Checkout form.** Name, email and phone are required; Telegram and Instagram nicknames are optional and stored with the order for the academy's follow-up. Paying opens WayForPay's on-page widget (`pay-widget.js`), loaded only when the buyer submits. Browsers that can use Apple Pay (iPhone, iPad, Safari on Mac) open WayForPay's full payment page instead, because WayForPay does not complete Apple Pay inside the widget. The same page is the fallback when the widget cannot load, with the same signed fields. Callbacks for payments without a card, such as bank installments, carry null card details and are verified like any other. WayForPay returns the browser to `/thanks` with a form POST, which the proxy turns into a GET (303). On the full page a buyer may retry with another card; an approval after a declined or expired attempt is accepted once `CHECK_STATUS` confirms it. Closing or declining in the widget lets the buyer try again with a new order reference, because WayForPay does not accept a second payment for one reference.

**Promo codes.** Managers create codes in Academy admin → Промокоди: a percentage from 1 to 90, optional start and end days, an optional limit on paid uses and optional program scope, including editor-created workshops (none selected means every program and ticket). A code no order has used can be deleted (two clicks, audited); a used code can only be deactivated, because orders keep it. Creating a code never overwrites an existing one. Migration `202610170002` grants the runtime role delete on unused codes. The buyer can preview the discounted total; the order applies the code again inside its own transaction, under a per-code lock, and stores `promoCode`, `discountPercent`, the discounted `amount` and the full `listAmount`. A use is held by paid orders and by other buyers' checkouts from the last 30 minutes, so a buyer can retry an abandoned payment with a single-use code. Discounts round down to whole hryvnias, as on the original site, and never go below 1 UAH. Editing a code never changes existing orders.

**Make.com.** With `MAKE_WEBHOOK_URL` set, the outbox delivers the original site's events: `payment_start` when an order is created, `payment_approved`/`payment_declined`/`payment_pending` from the widget, and `payment_success`/`payment_decline`/`payment_refund` after a verified callback. Each event carries the original `formData` (name, phone, telegram, instagram, promocode, email) and `productData` shape, built from the stored order rather than from the browser. The scenario «Integration Webhooks, Telegram Bot» posts `payment_start` (Перехід до оплати), `payment_success` (Успішна оплата) and `payment_decline` (Оплату відхилено) to the registration chat; other events are ignored. Events are sent right after the request that queued them, with the five-minute timer as the retry. Widget events are hints for the scenario only: they never change an order or grant access. Each event is delivered once per order and retried with backoff. Without the URL, events stay in the outbox as local records.

## Real payment activation

Apply migrations `202610120001` (enrollment) and `202610170001` (promo codes) before deploying the matching releases. Configure `WAYFORPAY_MERCHANT_ACCOUNT`, `WAYFORPAY_MERCHANT_SECRET`, `WAYFORPAY_MERCHANT_DOMAIN` and the HTTPS Academy origin. Set `MAKE_WEBHOOK_URL` to the academy's Make.com payment scenario when its events are wanted; leave it unset on staging so test orders never reach the live scenario. Confirm current marketing intake dates/availability and package mappings, then set `PAYMENT_MODE=wayforpay` and restart the app. No front-end rebuild is needed for the mode change; checkout and course detail pages use runtime configuration.

Verify a provider test payment (the 1 UAH test product above), duplicate callback, failure and refund before accepting real charges. Preserve `/api/checkout`, `/api/payments/wayforpay/callback` and `/thanks`. A successful browser redirect still grants nothing. Cashbox/import/refund operations remain owned by ps-booking.

GitHub Pages cannot enroll students. The isolated local sandbox runs the real enrollment service against synthetic persisted data in disabled mode; provider callbacks, email dispatch and cashbox mutations remain blocked.
