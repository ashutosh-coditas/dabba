# compensation: spec

- Module: compensation
- Prefix: CMP
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Claims for late, wrong or missing food, fault attribution from evidence, and charging the party at fault.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| CMP-001 | A customer is compensated when food is late, wrong or missing. | M | Y | Confirmed |
| CMP-002 | Fault is attributed (cook, rider, platform, customer) by a rule table using timestamps and proof. Ops can override. | M | Y | Confirmed |
| CMP-003 | The cost is borne by the party at fault and posted to the ledger accordingly. | M | Y | Confirmed |
| CMP-004 | Compensation amounts by case (late, wrong, missing) are settings. | M | Y | Open |
| CMP-005 | Claims have a time window. | S | N | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-015: A cook cancelling after the notice time is penalised. | `cook.late_cancel_penalty_paise` | 5000 |
| BR-025: A delivery is "on time" if delivered by the end of the window plus a grace period. | `delivery.grace_minutes` | 10 |
| BR-037: Compensation is a share of the meal price, by case. | `compensation.late_30_percent`, `.late_60_percent`, `.wrong_percent`, `.missing_percent` | 25, 50, 100, 100 |
| BR-038: "Late" is measured from the end of the delivery window, after the grace period (BR-025). | `compensation.late_thresholds_min` | 30 and 60 |
| BR-039: A customer must claim within a set time after the window. Automatic detection does not need a claim. | `compensation.claim_window_hours` | 3 |
| BR-040: Fault is decided from timestamps and proof by this table, and ops can override with a reason. | (see table below) | n/a |
| BR-041: The compensation is paid to the customer by the platform, then charged to the party at fault: deducted from the cook's payout or the rider's pay, or absorbed by the platform. | (fixed rule) | n/a |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] CMP-001: A customer is compensated when food is late, wrong or missing.
- [ ] CMP-002: Fault is attributed (cook, rider, platform, customer) by a rule table using timestamps and proof. Ops can override.
- [ ] CMP-003: The cost is borne by the party at fault and posted to the ledger accordingly.
- [ ] CMP-004: Compensation amounts by case (late, wrong, missing) are settings.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-016 (P2): Is there a penalty when a cook cancels late, and how much?
- Q-029 (P1): How should compensation amounts work for late, wrong and missing food?
- Q-030 (P2): Rider-versus-kitchen blame: who has the final say in a dispute?
