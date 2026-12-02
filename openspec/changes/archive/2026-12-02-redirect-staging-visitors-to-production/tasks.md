## Deployment

- [x] 1.1 Confirmed a single exact public source address through a tagged staging request and the nginx access log. The address is stored in the server-only include.
- [x] 1.2 Validated and gracefully reloaded nginx. Five owner pages returned 200. Thirteen non-owner HTTP and HTTPS page requests returned matching 301s, including a query with encoded characters and a request with spoofed forwarded-address headers. The public listener returned the same 301 with no-store. Health checks, certificate challenge routing and the legacy callback passed. Non-owner write requests returned 403.
- [x] 1.3 Recorded the running policy and backup in `docs/HOSTING.md` and verified the release specification.
