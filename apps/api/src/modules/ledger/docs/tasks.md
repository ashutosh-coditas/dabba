# ledger: tasks

- Module: ledger
- Prefix: LED
- Status: in progress
- Owner:
- Last updated: 2026-12-22

| ID       | Task                                                                                                                | Requirement | Phase | Status | PR  |
| -------- | ------------------------------------------------------------------------------------------------------------------- | ----------- | ----- | ------ | --- |
| LED-T001 | Implement LED-001: All money movements are recorded in an append-only, double-entry ledger; every posting balances. | LED-001     | D6    | done   |     |
| LED-T002 | Implement LED-002: Every posting carries an idempotency key, so a retry has no effect.                              | LED-002     | D6    | done   |     |
| LED-T003 | Implement LED-003: An advance payment is held as a liability and recognised per delivered meal.                     | LED-003     | D6    | done   |     |
| LED-T004 | Implement LED-004: Commission per meal is computed from a setting.                                                  | LED-004     | D6    | done   |     |
| LED-T005 | Implement LED-005: A month-end reconciliation report ties advances, refunds, payouts and commission to payments.    | LED-005     | D6    | done   |     |
| LED-T006 | Implement LED-006: Amounts are integer paise with a defined rounding rule.                                          | LED-006     | D6    | done   |     |
| LED-T007 | Implement LED-007: Mistakes are corrected with reversing entries; manual adjustments need a reason and are audited. | LED-007     | D6    | done   |     |
| LED-T008 | Implement LED-008: Finance can export ledger and reconciliation data as CSV.                                        | LED-008     | D8    | todo   |     |

Status values: todo, in progress, done, blocked, deferred.
Phase values are development phases from the plan (D5 to D9) or `later` (after the demo).
