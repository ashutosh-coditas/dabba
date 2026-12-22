# earnings: test cases

- Module: earnings
- Prefix: ERN
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| ERN-TC001 | Verify: Cooks are paid weekly: delivered meals at the cook's price, minus commission and penalties. | POT-001 | e2e | todo |
| ERN-TC002 | Verify: Each payout has a statement with line items per meal. | POT-002 | e2e | todo |
| ERN-TC003 | Verify: The payout day and cycle are settings. | POT-004 | e2e | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
