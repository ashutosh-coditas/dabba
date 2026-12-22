# compensation: test cases

- Module: compensation
- Prefix: CMP
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| CMP-TC001 | Verify: A customer is compensated when food is late, wrong or missing. | CMP-001 | unit | todo |
| CMP-TC002 | Verify: Fault is attributed (cook, rider, platform, customer) by a rule table using timestamps and proof. Ops can override. | CMP-002 | unit | todo |
| CMP-TC003 | Verify: The cost is borne by the party at fault and posted to the ledger accordingly. | CMP-003 | integration | todo |
| CMP-TC004 | Verify: Compensation amounts by case (late, wrong, missing) are settings. | CMP-004 | unit | todo |
| CMP-TC005 | Verify: Claims have a time window. | CMP-005 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
