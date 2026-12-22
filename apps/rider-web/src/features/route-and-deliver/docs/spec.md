# route-and-deliver: spec

- Module: route-and-deliver
- Prefix: RTD
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Route list, pickup and delivery with proof.

## Requirements
The screens deliver these requirements (shown through the app). Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| DLV-001 | Riders get a route with pickups from several kitchens and drops, finishing before lunch. | M | Y | Confirmed |
| DLV-002 | Deliveries are batched by area or office (simple clustering, no route optimiser). | S | Y | Assumed |
| DLV-003 | Riders record pickup and delivery with timestamps and proof (photo, OTP or handover confirmation). | M | Y | Assumed |
| DLV-005 | Offices that block riders at reception are supported: handover point and contact are recorded. | S | N | Confirmed |
| DLV-008 | A failed delivery records a reason (customer unavailable, no access, cook late, other). | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-023: A delivery needs proof: a photo, an OTP, or a handover confirmation at reception. | `delivery.proof_required` | true |

## Acceptance criteria
One per Must requirement the screen delivers. Detailed cases are in `test-cases.md`.

- [ ] DLV-001: Riders get a route with pickups from several kitchens and drops, finishing before lunch.
- [ ] DLV-003: Riders record pickup and delivery with timestamps and proof (photo, OTP or handover confirmation).
- [ ] DLV-008: A failed delivery records a reason (customer unavailable, no access, cook late, other).

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-020 (P2): How many riders, and how many deliveries per rider? Employees or gig workers?
- Q-022 (P2): Which offices block riders at reception, and how should handover work (contact person, locker, OTP)?
- Q-023 (P2): How is proof of delivery done today? Is a photo acceptable?
