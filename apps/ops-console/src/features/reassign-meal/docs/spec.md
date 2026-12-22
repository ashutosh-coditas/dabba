# reassign-meal: spec

- Module: reassign-meal
- Prefix: RSM
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Reassign a meal by hand, with a required reason.

## Requirements
The screens deliver these requirements (shown through the app). Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| ASN-004 | Ops can override any assignment manually, with a reason. | M | Y | Assumed |
| ASN-002 | If a cook cannot cook, the system finds a replacement (capacity, diet, distance) and notifies the customer. | M | Y | Confirmed |
| OPS-003 | Manual overrides (reassign, refund, adjust) require a reason and are written to the audit log. | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-017: A replacement must serve the area, match the customer's diet and allergens, and have free capacity. | (fixed rule) | n/a |
| BR-018: Candidates are tried in this order: enrolled backup cooks, then other nearby cooks. | `assignment.replacement_order` | backup, then nearby |
| BR-019: Replacement search radius. | `assignment.replacement_radius_km` | 5 |
| BR-045: Manual overrides need a reason and are written to the audit log. | (fixed rule) | n/a |

## Acceptance criteria
One per Must requirement the screen delivers. Detailed cases are in `test-cases.md`.

- [ ] ASN-004: Ops can override any assignment manually, with a reason.
- [ ] ASN-002: If a cook cannot cook, the system finds a replacement (capacity, diet, distance) and notifies the customer.
- [ ] OPS-003: Manual overrides (reassign, refund, adjust) require a reason and are written to the audit log.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-017 (P1): Do we keep a pool of backup cooks? How many, and are they paid to be on standby?
