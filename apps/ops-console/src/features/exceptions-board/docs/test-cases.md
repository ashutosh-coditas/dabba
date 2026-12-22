# exceptions-board: test cases

- Module: exceptions-board
- Prefix: EXB
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| EXB-TC001 | Verify: An exceptions board shows at-risk orders (cook not confirmed, pickup or delivery late) before customers call. | OPS-001 | e2e | todo |
| EXB-TC002 | Verify: Alert thresholds are settings. | OPS-002 | e2e | todo |
| EXB-TC003 | Verify: A daily summary: orders, on-time rate, cancellations, replacements, claims. | OPS-004 | e2e | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
