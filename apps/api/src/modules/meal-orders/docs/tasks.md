# meal-orders: tasks

- Module: meal-orders
- Prefix: ORD
- Status: draft
- Owner:
- Last updated: 2026-12-22

| ID | Task | Requirement | Phase | Status | PR |
|---|---|---|---|---|---|
| ORD-T001 | Implement ORD-001: Daily meal orders are generated from active subscriptions, taking skips, pauses and holidays into account. | ORD-001 | D6 | todo | |
| ORD-T002 | Implement ORD-002: Orders lock at the daily cutoff; after locking, customer changes follow SUB-007. | ORD-002 | D6 | todo | |
| ORD-T003 | Implement ORD-003: A meal order moves through defined states: scheduled, locked, cooking, picked up, delivered, failed, skipped, cancelled. | ORD-003 | D6 | todo | |
| ORD-T004 | Implement ORD-004: Capacity per cook per day is enforced atomically, so concurrent bookings cannot exceed it. | ORD-004 | D6 | todo | |
| ORD-T005 | Implement ORD-005: When a cook is full, new subscribers go to a waitlist or another cook. | ORD-005 | D6 | todo | |
| ORD-T006 | Implement ORD-006: Each order keeps a snapshot of diet and allergens at lock time. | ORD-006 | D6 | todo | |

Status values: todo, in progress, done, blocked, deferred.
Phase values are development phases from the plan (D5 to D9) or `later` (after the demo).
