## Why

The owner wants visitors to use the production site while retaining staging access from their current public IP address.

## What Changes

- Permanently redirect staging page requests to the same production path and query string for other source addresses.
- Keep staging available from the verified owner address. Store the exact address in server configuration.
- Keep the health probe, certificate renewal and legacy WayForPay callback available to their existing callers.

## Capabilities

### Modified Capabilities

- `release-operations` covers the staging visitor redirect, owner exception and staging preview access.

## Impact

The staging nginx virtual hosts and the local owner-IP include. Production serves its existing application and content.
