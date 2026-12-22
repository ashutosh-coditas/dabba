# ledger: spec

- Module: ledger
- Prefix: LED
- Status: in progress
- Owner:
- Last updated: 2026-12-22

## Purpose

The append-only double-entry ledger: accounts, postings, idempotency, reversing entries and month-end reconciliation.

## Requirements

Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID      | Requirement                                                                                      | MoSCoW | Demo | Status    |
| ------- | ------------------------------------------------------------------------------------------------ | ------ | ---- | --------- |
| LED-001 | All money movements are recorded in an append-only, double-entry ledger; every posting balances. | M      | Y    | Confirmed |
| LED-002 | Every posting carries an idempotency key, so a retry has no effect.                              | M      | Y    | Assumed   |
| LED-003 | An advance payment is held as a liability and recognised per delivered meal.                     | M      | Y    | Assumed   |
| LED-004 | Commission per meal is computed from a setting.                                                  | M      | Y    | Confirmed |
| LED-005 | A month-end reconciliation report ties advances, refunds, payouts and commission to payments.    | M      | Y    | Confirmed |
| LED-006 | Amounts are integer paise with a defined rounding rule.                                          | M      | Y    | Assumed   |
| LED-007 | Mistakes are corrected with reversing entries; manual adjustments need a reason and are audited. | M      | Y    | Assumed   |
| LED-008 | Finance can export ledger and reconciliation data as CSV.                                        | S      | Y    | Assumed   |

## Business rules

Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule                                                                                                                                    | Setting key           | Default    |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ---------- |
| BR-027: All amounts are integer paise.                                                                                                  | (fixed rule)          | n/a        |
| BR-028: Rounding: round half up at line level, in paise. The rounding remainder goes to the platform account so entries always balance. | `money.rounding` (fixed to half up for now) | half up    |
| BR-029: The customer's advance is a liability. It becomes revenue only when a meal is delivered.                                        | (fixed rule)          | n/a        |
| BR-030: The platform's commission is a percentage of the meal price, charged on delivered meals.                                        | `commission.rate_bps` | 1000 (10%) |
| BR-035: Ledger entries are never edited or deleted. A mistake is corrected with a reversing entry and a reason.                         | (fixed rule)          | n/a        |
| BR-036: Every posting has an idempotency key. The same event posted twice has no second effect.                                         | (fixed rule)          | n/a        |

## Acceptance criteria

One per Must requirement. Detailed cases are in `test-cases.md`.

- [x] LED-001: All money movements are recorded in an append-only, double-entry ledger; every posting balances.
- [x] LED-002: Every posting carries an idempotency key, so a retry has no effect.
- [x] LED-003: An advance payment is held as a liability and recognised per delivered meal.
- [x] LED-004: Commission per meal is computed from a setting.
- [x] LED-005: A month-end reconciliation report ties advances, refunds, payouts and commission to payments.
- [x] LED-006: Amounts are integer paise with a defined rounding rule.
- [x] LED-007: Mistakes are corrected with reversing entries; manual adjustments need a reason and are audited.

## Built in D6.1

- Posting, idempotency, reversals, manual adjustments, balances, statements, trial balance and the reconciliation report are implemented and tested.
- The read endpoints are unauthenticated until identity and roles arrive in D6.2. Nothing writes over HTTP; other modules post through `LedgerService`.
- The reconciliation report is an internal-consistency report for now (debits equal credits, accounting equation, no negative customer balances). The tie-out to gateway records is added with payments (D6.3).
- Commission is `commission.rate_bps` (default 1000 = 10%, placeholder until Q-026 is answered). The rate in force when the event is recorded is used.
- The CSV export (LED-008) is planned for D8.

## Edge cases and exceptions

See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions

- Q-026 (P1): What is the commission, per meal or percentage, and does it differ by cook?
- Q-031 (P1): GST on commission, TDS on cook payouts, and invoicing: what applies and who handles it?
- Q-032 (P2): Which accounting software and what month-end report format does finance need?
