# finance-ledger: spec

- Module: finance-ledger
- Prefix: FNL
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Ledger drill-down, reconciliation report and CSV export.

## Requirements
The screens deliver these requirements (shown through the app). Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| LED-005 | A month-end reconciliation report ties advances, refunds, payouts and commission to payments. | M | Y | Confirmed |
| LED-008 | Finance can export ledger and reconciliation data as CSV. | S | Y | Assumed |
| POT-002 | Each payout has a statement with line items per meal. | M | Y | Assumed |
| LED-007 | Mistakes are corrected with reversing entries; manual adjustments need a reason and are audited. | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-035: Ledger entries are never edited or deleted. A mistake is corrected with a reversing entry and a reason. | (fixed rule) | n/a |

## Acceptance criteria
One per Must requirement the screen delivers. Detailed cases are in `test-cases.md`.

- [ ] LED-005: A month-end reconciliation report ties advances, refunds, payouts and commission to payments.
- [ ] POT-002: Each payout has a statement with line items per meal.
- [ ] LED-007: Mistakes are corrected with reversing entries; manual adjustments need a reason and are audited.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-031 (P1): GST on commission, TDS on cook payouts, and invoicing: what applies and who handles it?
- Q-032 (P2): Which accounting software and what month-end report format does finance need?
