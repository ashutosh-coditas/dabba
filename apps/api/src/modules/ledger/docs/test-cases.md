# ledger: test cases

- Module: ledger
- Prefix: LED
- Status: built (D6.1)
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID        | Case                                                                                                     | Requirement | Type        | Status |
| --------- | -------------------------------------------------------------------------------------------------------- | ----------- | ----------- | ------ |
| LED-TC001 | Verify: All money movements are recorded in an append-only, double-entry ledger; every posting balances. Automated: `ledger-invariants.int.test.ts` (random event sequences keep the books balanced), `ledger.int.test.ts` (database guards: unbalanced, edit, delete), `ledger-event.test.ts` (every template balances). | LED-001 | property | done |
| LED-TC002 | Verify: Every posting carries an idempotency key, so a retry has no effect. Automated: `ledger.int.test.ts` (replay, key reuse, 10 simultaneous duplicates give one entry). | LED-002 | integration | done |
| LED-TC003 | Verify: An advance payment is held as a liability and recognised per delivered meal. Automated: `ledger.int.test.ts` (meal delivered splits the advance into cook payable and commission). | LED-003 | integration | done |
| LED-TC004 | Verify: Commission per meal is computed from a setting. Automated: `ledger.int.test.ts` (rate change applies to later meals). | LED-004 | integration | done |
| LED-TC005 | Verify: A month-end reconciliation report ties advances, refunds, payouts and commission to payments. Automated: `ledger-reconciliation.int.test.ts` (December scenario, IST period edges, bad periods), `ledger.e2e.test.ts`. | LED-005 | integration | done |
| LED-TC006 | Verify: Amounts are integer paise with a defined rounding rule. Automated: `money.test.ts` (half-up cases, extremes, large values, commission plus cook share equals price). | LED-006 | unit | done |
| LED-TC007 | Verify: Mistakes are corrected with reversing entries; manual adjustments need a reason and are audited. Automated: `ledger.int.test.ts` (reversal, double reversal, reason required, overdraw refused, manual adjustment audited). | LED-007 | integration | done |
| LED-TC008 | Verify: Finance can export ledger and reconciliation data as CSV.                                        | LED-008     | integration | todo   |

## Time-travel cases

Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases

Retries, duplicate events, simultaneous requests and partial failure. Covered automatically:

- Ten simultaneous identical postings create one entry.
- Wallet 100 and five simultaneous spends of 30: exactly three succeed, the balance ends at 10 and nothing negative is ever stored.
- Twenty simultaneous postings across shared accounts finish without a deadlock and the trial balance is zero.
- A failed posting leaves no partial entry.

Still to add: the external tie-out against gateway records (with payments, D6.3).
