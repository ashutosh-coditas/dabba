# earnings: spec

- Module: earnings
- Prefix: ERN
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Weekly earnings and statements with line items.

## Requirements
The screens deliver these requirements (shown through the app). Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| POT-001 | Cooks are paid weekly: delivered meals at the cook's price, minus commission and penalties. | M | Y | Confirmed |
| POT-002 | Each payout has a statement with line items per meal. | M | Y | Assumed |
| POT-004 | The payout day and cycle are settings. | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-033: Cooks are paid once a week for delivered meals, minus commission and penalties. | `payout.weekday` | Monday |
| BR-034: A payout covers the previous calendar week (Monday to Sunday) so every meal falls in exactly one payout. | `payout.period` | Monday to Sunday |

## Acceptance criteria
One per Must requirement the screen delivers. Detailed cases are in `test-cases.md`.

- [ ] POT-001: Cooks are paid weekly: delivered meals at the cook's price, minus commission and penalties.
- [ ] POT-002: Each payout has a statement with line items per meal.
- [ ] POT-004: The payout day and cycle are settings.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-033 (P2): Payout cycle: which weekday, and what is the cut-off for the week?
