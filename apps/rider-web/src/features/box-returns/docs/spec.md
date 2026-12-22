# box-returns: spec

- Module: box-returns
- Prefix: BXR
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Record steel-box returns and losses.

## Requirements
The screens deliver these requirements (shown through the app). Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| DLV-006 | Steel boxes are tracked: issued, returned, lost; deposit or loss fee applies. | S | Y | Open |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-026: Steel boxes carry a deposit. A box not returned within a number of days is charged as lost. | `box.deposit_paise`, `box.lost_after_days` | 30000 and 7 |

## Acceptance criteria
One per Must requirement the screen delivers. Detailed cases are in `test-cases.md`.

- None marked Must.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-021 (P2): Steel boxes: how many exist, what is the loss rate today, and what deposit or fee is acceptable?
