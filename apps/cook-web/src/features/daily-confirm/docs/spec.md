# daily-confirm: spec

- Module: daily-confirm
- Prefix: DCF
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Prep list with allergens, confirm cooking, or say "I cannot cook today".

## Requirements
The screens deliver these requirements (shown through the app). Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| OPS-005 | Cooks must confirm today's cooking by a set time; unconfirmed cooks appear on the board. | M | Y | Assumed |
| CAT-005 | A cook can mark a day unavailable (sick, gas finished, festival), which triggers replacement. | M | Y | Confirmed |
| ORD-006 | Each order keeps a snapshot of diet and allergens at lock time. | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-013: A cook must confirm today's cooking by a set time. | `cook.confirm_by` | 08:00 |
| BR-014: A cook who is unavailable must say so by a set time to avoid a penalty. | `cook.unavailable_notice_by` | 08:00 |
| BR-015: A cook cancelling after the notice time is penalised. | `cook.late_cancel_penalty_paise` | 5000 |
| BR-020: Allergens are a hard block: a replacement that conflicts is never offered, even if it means no replacement. | (fixed rule) | n/a |
| BR-042: An order is "at risk" if the cook has not confirmed by the confirm time. | `ops.cook_confirm_by` | 08:00 |

## Acceptance criteria
One per Must requirement the screen delivers. Detailed cases are in `test-cases.md`.

- [ ] OPS-005: Cooks must confirm today's cooking by a set time; unconfirmed cooks appear on the board.
- [ ] CAT-005: A cook can mark a day unavailable (sick, gas finished, festival), which triggers replacement.
- [ ] ORD-006: Each order keeps a snapshot of diet and allergens at lock time.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-011 (P1): Are allergies a hard block or a warning shown to the customer?
- Q-016 (P2): Is there a penalty when a cook cancels late, and how much?
- Q-036 (P1): What counts as "a problem before the customer calls"? Which signals and thresholds?
