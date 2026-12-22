# subscriptions: spec

- Module: subscriptions
- Prefix: SUB
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Plans and subscriptions, skip, pause and redirect before the cutoff, credits for skipped meals, and the working-day calendar rules.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| SUB-001 | A customer subscribes monthly to a cook's plan and pays in advance. | M | Y | Confirmed |
| SUB-002 | A customer can skip a day before the cutoff. | M | Y | Confirmed |
| SUB-003 | A customer can pause for a date range (for example holidays) before the cutoff. | M | Y | Confirmed |
| SUB-004 | A customer can redirect one day's delivery to another saved address before the cutoff. | S | N | Confirmed |
| SUB-005 | The cutoff is a setting, not a constant. | M | Y | Confirmed |
| SUB-006 | A meal skipped before the cutoff is credited back; the customer pays only for meals delivered. | M | Y | Confirmed |
| SUB-007 | A skip after the cutoff is not refunded by default, except a limited number of sickness exceptions per month. | S | N | Open |
| SUB-008 | Plans follow a working-day calendar; no orders on holidays. | M | Y | Confirmed |
| SUB-009 | Members of a shared subscription can skip their own meal; only the owner can pause or cancel the whole subscription. | S | N | Assumed |
| SUB-010 | Cancelling a subscription refunds the unused balance according to policy. | S | N | Open |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-002: Deliveries run on working days only. Holidays come from the holiday calendar. | `calendar.working_days` | Monday to Friday |
| BR-003: The customer cutoff for skip, pause and redirect is a number of hours before the window start. | `order.cutoff_hours_before_window` | 12 |
| BR-005: A meal skipped or paused before the cutoff is credited back in full to the customer's wallet. | `skip.credit_percent_before_cutoff` | 100 |
| BR-006: A meal skipped after the cutoff is not credited. | `skip.credit_percent_after_cutoff` | 0 |
| BR-007: Sickness exception: a customer may skip after the cutoff and still get a credit, a limited number of times per month. | `skip.sickness_exceptions_per_month` | 2 |
| BR-008: A sickness exception credits only a share of the price, because the cook may already have bought ingredients. | `skip.sickness_credit_percent` | 50 |
| BR-009: A redirect to another saved address is allowed before the cutoff, within the same delivery area. | `redirect.same_area_only` | true |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] SUB-001: A customer subscribes monthly to a cook's plan and pays in advance.
- [ ] SUB-002: A customer can skip a day before the cutoff.
- [ ] SUB-003: A customer can pause for a date range (for example holidays) before the cutoff.
- [ ] SUB-005: The cutoff is a setting, not a constant.
- [ ] SUB-006: A meal skipped before the cutoff is credited back; the customer pays only for meals delivered.
- [ ] SUB-008: Plans follow a working-day calendar; no orders on holidays.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-007 (P1): What is the cutoff for skip, pause and redirect? Fixed time the night before, or hours before lunch?
- Q-008 (P1): After the cutoff, who pays for ingredients already bought: the customer, the cook or the platform?
- Q-009 (P2): What happens when a customer cancels the subscription mid-month? Refund of the unused balance, a fee, or credit only?
- Q-010 (P2): Shared subscriptions: who pays, who can skip, and can members have different diets?
