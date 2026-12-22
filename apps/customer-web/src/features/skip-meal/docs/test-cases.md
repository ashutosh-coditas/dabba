# skip-meal: test cases

- Module: skip-meal
- Prefix: SKP
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| SKP-TC001 | Verify: A customer can skip a day before the cutoff. | SUB-002 | e2e | todo |
| SKP-TC002 | Verify: A customer can pause for a date range (for example holidays) before the cutoff. | SUB-003 | e2e | todo |
| SKP-TC003 | Verify: A customer can redirect one day's delivery to another saved address before the cutoff. | SUB-004 | e2e | todo |
| SKP-TC004 | Verify: The cutoff is a setting, not a constant. | SUB-005 | e2e | todo |
| SKP-TC005 | Verify: A meal skipped before the cutoff is credited back; the customer pays only for meals delivered. | SUB-006 | e2e | todo |
| SKP-TC006 | Verify: A skip after the cutoff is not refunded by default, except a limited number of sickness exceptions per month. | SUB-007 | e2e | todo |
| SKP-TC007 | Verify: Plans follow a working-day calendar; no orders on holidays. | SUB-008 | e2e | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
