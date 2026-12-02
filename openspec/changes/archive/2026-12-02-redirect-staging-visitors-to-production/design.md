## Routing

Match the nginx connection source address against the server-only exact-address include. Route other GET and HEAD requests to the fixed production HTTPS host using the raw request URI. Send the 301 with private, no-store cache control because the result depends on the source IP.

Scope the redirect to the staging virtual hosts. Preserve the health route, ACME HTTP challenge path and historical WayForPay callback. Return a local 403 for other methods from non-owners to keep form submissions and API writes on their original environment.

Test and reload nginx with a rollback copy. Verify the owner and general visitor paths with real requests from different addresses.
