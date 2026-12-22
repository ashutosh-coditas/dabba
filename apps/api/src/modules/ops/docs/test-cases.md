# ops: test cases

- Module: ops
- Prefix: OPS
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| OPS-TC001 | Verify: An exceptions board shows at-risk orders (cook not confirmed, pickup or delivery late) before customers call. | OPS-001 | unit | todo |
| OPS-TC002 | Verify: Alert thresholds are settings. | OPS-002 | unit | todo |
| OPS-TC003 | Verify: Manual overrides (reassign, refund, adjust) require a reason and are written to the audit log. | OPS-003 | unit | todo |
| OPS-TC004 | Verify: A daily summary: orders, on-time rate, cancellations, replacements, claims. | OPS-004 | unit | todo |
| OPS-TC005 | Verify: Cooks must confirm today's cooking by a set time; unconfirmed cooks appear on the board. | OPS-005 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
