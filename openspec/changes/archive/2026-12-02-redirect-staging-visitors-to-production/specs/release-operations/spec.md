## ADDED Requirements

### Requirement: Staging visitor redirect

Staging SHALL permanently redirect visitor GET and HEAD requests to the production HTTPS host, preserving the original path and query. The verified owner address shall keep staging access. The IP exception shall use the connection address and the 301 shall carry private, no-store cache control.

#### Scenario: Visitor opens a staging page

- **WHEN** a request for a staging page comes from an address outside the owner allowlist
- **THEN** the response is a 301 to the same path and query on the production HTTPS host.

#### Scenario: Owner visits staging

- **WHEN** a request comes from the exact allowlisted address
- **THEN** the staging HTTPS request reaches its staging destination. A forwarded address supplied by a visitor grants no exception.

#### Scenario: Machine request or write method

- **WHEN** a caller uses a health probe, HTTP certificate challenge, historical payment callback, or a non-GET and non-HEAD request
- **THEN** the machine endpoints continue their existing routing, and other non-owner write requests receive a local denial.

## MODIFIED Requirements

### Requirement: Staging preview gallery
A staging application release SHALL preserve the independently served social-image review page under the staging visitor access policy.

#### Scenario: A new application release is activated
- **WHEN** a new application release is activated
- **THEN** the allowlisted owner can access the staging gallery with its indexability restrictions, and other visitors follow the staging redirect.
