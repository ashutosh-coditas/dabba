# meal-orders: spec

- Module: meal-orders
- Prefix: ORD
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Daily meal orders generated from subscriptions, the daily lock, the order state machine and atomic cook capacity.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| ORD-001 | Daily meal orders are generated from active subscriptions, taking skips, pauses and holidays into account. | M | Y | Assumed |
| ORD-002 | Orders lock at the daily cutoff; after locking, customer changes follow SUB-007. | M | Y | Confirmed |
| ORD-003 | A meal order moves through defined states: scheduled, locked, cooking, picked up, delivered, failed, skipped, cancelled. | M | Y | Assumed |
| ORD-004 | Capacity per cook per day is enforced atomically, so concurrent bookings cannot exceed it. | M | Y | Confirmed |
| ORD-005 | When a cook is full, new subscribers go to a waitlist or another cook. | M | Y | Assumed |
| ORD-006 | Each order keeps a snapshot of diet and allergens at lock time. | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-003: The customer cutoff for skip, pause and redirect is a number of hours before the window start. | `order.cutoff_hours_before_window` | 12 |
| BR-004: Orders lock at the cutoff, once a day. After the lock, customer changes follow BR-010. | `order.lock_time` | derived from BR-003 |
| BR-010: After the lock, a customer cannot change the delivery address, except through ops. | `order.post_lock_changes` | ops only |
| BR-011: A cook sets her own daily capacity, up to a platform maximum. The system never assigns above it. | `cook.capacity_max` | 40 |
| BR-012: Capacity is checked and reserved in one atomic step. When full, a new subscriber is offered another cook or a waitlist. | `cook.waitlist_enabled` | true |
| BR-020: Allergens are a hard block: a replacement that conflicts is never offered, even if it means no replacement. | (fixed rule) | n/a |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] ORD-001: Daily meal orders are generated from active subscriptions, taking skips, pauses and holidays into account.
- [ ] ORD-002: Orders lock at the daily cutoff; after locking, customer changes follow SUB-007.
- [ ] ORD-003: A meal order moves through defined states: scheduled, locked, cooking, picked up, delivered, failed, skipped, cancelled.
- [ ] ORD-004: Capacity per cook per day is enforced atomically, so concurrent bookings cannot exceed it.
- [ ] ORD-005: When a cook is full, new subscribers go to a waitlist or another cook.
- [ ] ORD-006: Each order keeps a snapshot of diet and allergens at lock time.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-001 (P1): What is the real launch target: 15 cooks or 50, and 2,000 subscribers? (2,000 over 15 cooks is about 133 meals per cook per day.)
- Q-007 (P1): What is the cutoff for skip, pause and redirect? Fixed time the night before, or hours before lunch?
- Q-011 (P1): Are allergies a hard block or a warning shown to the customer?
- Q-015 (P1): What is the cook's maximum daily capacity, and how is it verified?
