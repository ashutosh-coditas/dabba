# payouts: spec

- Module: payouts
- Prefix: POT
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Weekly cook payout statements and posting payouts to the ledger.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| POT-001 | Cooks are paid weekly: delivered meals at the cook's price, minus commission and penalties. | M | Y | Confirmed |
| POT-002 | Each payout has a statement with line items per meal. | M | Y | Assumed |
| POT-003 | A failed payout is retried safely (idempotent) and flagged to finance. | S | N | Assumed |
| POT-004 | The payout day and cycle are settings. | M | Y | Assumed |
| POT-005 | GST and TDS treatment on payouts. | C | N | Open |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-033: Cooks are paid once a week for delivered meals, minus commission and penalties. | `payout.weekday` | Monday |
| BR-034: A payout covers the previous calendar week (Monday to Sunday) so every meal falls in exactly one payout. | `payout.period` | Monday to Sunday |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] POT-001: Cooks are paid weekly: delivered meals at the cook's price, minus commission and penalties.
- [ ] POT-002: Each payout has a statement with line items per meal.
- [ ] POT-004: The payout day and cycle are settings.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-031 (P1): GST on commission, TDS on cook payouts, and invoicing: what applies and who handles it?
- Q-033 (P2): Payout cycle: which weekday, and what is the cut-off for the week?
