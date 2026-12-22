# delivery: spec

- Module: delivery
- Prefix: DLV
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Routes, pickups and drops, proof of delivery, offline-first rider sync, reception handover and steel-box tracking.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| DLV-001 | Riders get a route with pickups from several kitchens and drops, finishing before lunch. | M | Y | Confirmed |
| DLV-002 | Deliveries are batched by area or office (simple clustering, no route optimiser). | S | Y | Assumed |
| DLV-003 | Riders record pickup and delivery with timestamps and proof (photo, OTP or handover confirmation). | M | Y | Assumed |
| DLV-004 | The rider app works offline: actions are queued, synced later, idempotent, and the screen shows what is synced. | M | Y | Confirmed |
| DLV-005 | Offices that block riders at reception are supported: handover point and contact are recorded. | S | N | Confirmed |
| DLV-006 | Steel boxes are tracked: issued, returned, lost; deposit or loss fee applies. | S | Y | Open |
| DLV-007 | The delivery window is a setting. | M | Y | Assumed |
| DLV-008 | A failed delivery records a reason (customer unavailable, no access, cook late, other). | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-001: Lunch is delivered inside a daily window. | `delivery.window_start`, `delivery.window_end` | 12:00 and 13:00 |
| BR-023: A delivery needs proof: a photo, an OTP, or a handover confirmation at reception. | `delivery.proof_required` | true |
| BR-024: Offline actions are accepted when they reach the server in order and with their original timestamps, however late. | `delivery.offline_max_hours` | 12 |
| BR-026: Steel boxes carry a deposit. A box not returned within a number of days is charged as lost. | `box.deposit_paise`, `box.lost_after_days` | 30000 and 7 |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] DLV-001: Riders get a route with pickups from several kitchens and drops, finishing before lunch.
- [ ] DLV-003: Riders record pickup and delivery with timestamps and proof (photo, OTP or handover confirmation).
- [ ] DLV-004: The rider app works offline: actions are queued, synced later, idempotent, and the screen shows what is synced.
- [ ] DLV-007: The delivery window is a setting.
- [ ] DLV-008: A failed delivery records a reason (customer unavailable, no access, cook late, other).

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-006 (P1): What exactly does "guaranteed lunch" mean: the delivery window, the on-time target, and what happens on a miss?
- Q-020 (P2): How many riders, and how many deliveries per rider? Employees or gig workers?
- Q-021 (P2): Steel boxes: how many exist, what is the loss rate today, and what deposit or fee is acceptable?
- Q-022 (P2): Which offices block riders at reception, and how should handover work (contact person, locker, OTP)?
- Q-023 (P2): How is proof of delivery done today? Is a photo acceptable?
- Q-025 (P3): Which IT parks and basements have no network, and for how long?
