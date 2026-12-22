# assignment: spec

- Module: assignment
- Prefix: ASN
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Matching customers to cooks and finding replacements when a cook cannot cook, with a manual override for ops.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| ASN-001 | Matching considers delivery area, diet and allergens, and cook capacity. | M | Y | Confirmed |
| ASN-002 | If a cook cannot cook, the system finds a replacement (capacity, diet, distance) and notifies the customer. | M | Y | Confirmed |
| ASN-003 | If no replacement exists, the fallback policy applies (alternate meal, credit or refund). | M | Y | Open |
| ASN-004 | Ops can override any assignment manually, with a reason. | M | Y | Assumed |
| ASN-005 | New cooks get a visibility boost so they are not starved of orders. | W | N | Confirmed |
| ASN-006 | Ratings influence how many orders a cook receives. | W | N | Confirmed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-017: A replacement must serve the area, match the customer's diet and allergens, and have free capacity. | (fixed rule) | n/a |
| BR-018: Candidates are tried in this order: enrolled backup cooks, then other nearby cooks. | `assignment.replacement_order` | backup, then nearby |
| BR-019: Replacement search radius. | `assignment.replacement_radius_km` | 5 |
| BR-020: Allergens are a hard block: a replacement that conflicts is never offered, even if it means no replacement. | (fixed rule) | n/a |
| BR-021: If no replacement exists, the customer gets an alternate meal if available, otherwise a credit at the fallback rate. | `fallback.mode`, `fallback.credit_percent` | credit, 100 |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] ASN-001: Matching considers delivery area, diet and allergens, and cook capacity.
- [ ] ASN-002: If a cook cannot cook, the system finds a replacement (capacity, diet, distance) and notifies the customer.
- [ ] ASN-003: If no replacement exists, the fallback policy applies (alternate meal, credit or refund).
- [ ] ASN-004: Ops can override any assignment manually, with a reason.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-006 (P1): What exactly does "guaranteed lunch" mean: the delivery window, the on-time target, and what happens on a miss?
- Q-011 (P1): Are allergies a hard block or a warning shown to the customer?
- Q-017 (P1): Do we keep a pool of backup cooks? How many, and are they paid to be on standby?
- Q-019 (P3): How are new cooks given orders fairly alongside good cooks?
