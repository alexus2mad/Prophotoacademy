# Payment return page — 7 December 2026

## What changed

WayForPay's full page, used for Apple Pay since earlier that day, returns the buyer
with a multipart form POST. The status page answered it with a blank 409 response.
The proxy now redirects the POST to the same address with GET. The server log shows
one affected buyer, whose payment had been confirmed by the callback.

## Release

Production only. Production runs `69516d5b41ca6d189020d6dad1a846056fefc892` from the branch
`release/2026-12-07-payment-return`: the previous release
`58ca9fb679b59f311a7e5beb2af7a8d3eddc9a8f`, kept as the rollback, plus this change. Staging was not touched.
Candidate and public checks sent the same multipart return and reached the status page.
