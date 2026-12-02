# release-operations Specification

## Purpose

Build, activate, verify and retain Academy releases with separate credentials, data and payment behavior for each environment.

## Requirements

### Requirement: Isolated candidates
Each environment SHALL build from committed source and its reviewed public configuration.

#### Scenario: Candidate inputs contain unsafe archive members or non-public keys
- **WHEN** an isolated builder receives unsafe archive members or disallowed environment keys
- **THEN** the candidate build rejects the input before using it.

### Requirement: Independent environments
Staging and production SHALL preserve independent data, runtime configuration and payment modes through release.

#### Scenario: The same verified change is delivered to both sites
- **WHEN** the same verified change is delivered to both sites
- **THEN** each uses its own build settings; staging remains test-only and production uses its live payment configuration.

### Requirement: Database readiness
The health endpoint SHALL expose readiness without disclosing database errors or caching a stale result.

#### Scenario: The required database migration cannot be found or the query fails
- **WHEN** the required database migration cannot be found or the query fails
- **THEN** the endpoint returns HTTP 503 and a false readiness result with no-store.

### Requirement: Rollback retention
A verified deployment SHALL retain the active release and one explicitly selected verified rollback release.

#### Scenario: The active target changes between a cleanup plan and application or the health check fails
- **WHEN** the active target changes between a cleanup plan and application or the health check fails
- **THEN** cleanup stops rather than removing a release under stale assumptions.

### Requirement: Backup and recovery
The documented recovery procedure SHALL verify encrypted backups and rehearse restoration independently of the live services.

#### Scenario: An export fails or verification does not finish successfully
- **WHEN** an export fails or verification does not finish successfully
- **THEN** operators follow the backup runbook to retain prior recovery points and investigate the failed run.

### Requirement: Staging preview gallery
A staging application release SHALL preserve the independently served social-image review page under the staging visitor access policy.

#### Scenario: A new application release is activated
- **WHEN** a new application release is activated
- **THEN** the allowlisted owner can access the staging gallery with its indexability restrictions, and other visitors follow the staging redirect.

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
