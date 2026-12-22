# payouts: test cases

- Module: payouts
- Prefix: POT
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| POT-TC001 | Verify: Cooks are paid weekly: delivered meals at the cook's price, minus commission and penalties. | POT-001 | unit | todo |
| POT-TC002 | Verify: Each payout has a statement with line items per meal. | POT-002 | integration | todo |
| POT-TC003 | Verify: A failed payout is retried safely (idempotent) and flagged to finance. | POT-003 | integration | todo |
| POT-TC004 | Verify: The payout day and cycle are settings. | POT-004 | integration | todo |
| POT-TC005 | Verify: GST and TDS treatment on payouts. | POT-005 | integration | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
