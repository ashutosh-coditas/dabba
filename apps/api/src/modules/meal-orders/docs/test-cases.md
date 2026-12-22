# meal-orders: test cases

- Module: meal-orders
- Prefix: ORD
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| ORD-TC001 | Verify: Daily meal orders are generated from active subscriptions, taking skips, pauses and holidays into account. | ORD-001 | unit | todo |
| ORD-TC002 | Verify: Orders lock at the daily cutoff; after locking, customer changes follow SUB-007. | ORD-002 | unit | todo |
| ORD-TC003 | Verify: A meal order moves through defined states: scheduled, locked, cooking, picked up, delivered, failed, skipped, cancelled. | ORD-003 | unit | todo |
| ORD-TC004 | Verify: Capacity per cook per day is enforced atomically, so concurrent bookings cannot exceed it. | ORD-004 | integration | todo |
| ORD-TC005 | Verify: When a cook is full, new subscribers go to a waitlist or another cook. | ORD-005 | unit | todo |
| ORD-TC006 | Verify: Each order keeps a snapshot of diet and allergens at lock time. | ORD-006 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
