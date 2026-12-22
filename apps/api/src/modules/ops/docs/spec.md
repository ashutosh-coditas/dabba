# ops: spec

- Module: ops
- Prefix: OPS
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
The exceptions board, alert thresholds, audited manual overrides and the daily summary.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| OPS-001 | An exceptions board shows at-risk orders (cook not confirmed, pickup or delivery late) before customers call. | M | Y | Confirmed |
| OPS-002 | Alert thresholds are settings. | M | Y | Assumed |
| OPS-003 | Manual overrides (reassign, refund, adjust) require a reason and are written to the audit log. | M | Y | Assumed |
| OPS-004 | A daily summary: orders, on-time rate, cancellations, replacements, claims. | S | Y | Assumed |
| OPS-005 | Cooks must confirm today's cooking by a set time; unconfirmed cooks appear on the board. | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-013: A cook must confirm today's cooking by a set time. | `cook.confirm_by` | 08:00 |
| BR-042: An order is "at risk" if the cook has not confirmed by the confirm time. | `ops.cook_confirm_by` | 08:00 |
| BR-043: An order is "at risk" if pickup is not recorded a set time after the pickup deadline. | `ops.pickup_late_minutes` | 15 |
| BR-044: An order is "at risk" if delivery is not recorded a set time after the window end. | `ops.delivery_late_minutes` | 10 |
| BR-045: Manual overrides need a reason and are written to the audit log. | (fixed rule) | n/a |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] OPS-001: An exceptions board shows at-risk orders (cook not confirmed, pickup or delivery late) before customers call.
- [ ] OPS-002: Alert thresholds are settings.
- [ ] OPS-003: Manual overrides (reassign, refund, adjust) require a reason and are written to the audit log.
- [ ] OPS-005: Cooks must confirm today's cooking by a set time; unconfirmed cooks appear on the board.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-036 (P1): What counts as "a problem before the customer calls"? Which signals and thresholds?
- Q-038 (P3): Who staffs ops and in which hours?
