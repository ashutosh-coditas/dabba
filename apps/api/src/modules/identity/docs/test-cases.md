# identity: test cases

- Module: identity
- Prefix: IDN
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| IDN-TC001 | Verify: Customers, cooks and riders sign in with a phone number and OTP (fake OTP in local mode). | IDN-001 | unit | todo |
| IDN-TC002 | Verify: Five roles with role-based access: customer, cook, rider, ops, finance. Every endpoint checks the role. | IDN-002 | unit | todo |
| IDN-TC003 | Verify: Ops and finance staff sign in with email and password. | IDN-003 | unit | todo |
| IDN-TC004 | Verify: Per-user language preference (English now, Hindi later). | IDN-004 | unit | todo |
| IDN-TC005 | Verify: Riders on shared phones can switch users safely; sessions expire. | IDN-005 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
