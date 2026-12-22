# ledger: test cases

- Module: ledger
- Prefix: LED
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| LED-TC001 | Verify: All money movements are recorded in an append-only, double-entry ledger; every posting balances. | LED-001 | property | todo |
| LED-TC002 | Verify: Every posting carries an idempotency key, so a retry has no effect. | LED-002 | property | todo |
| LED-TC003 | Verify: An advance payment is held as a liability and recognised per delivered meal. | LED-003 | unit | todo |
| LED-TC004 | Verify: Commission per meal is computed from a setting. | LED-004 | unit | todo |
| LED-TC005 | Verify: A month-end reconciliation report ties advances, refunds, payouts and commission to payments. | LED-005 | integration | todo |
| LED-TC006 | Verify: Amounts are integer paise with a defined rounding rule. | LED-006 | unit | todo |
| LED-TC007 | Verify: Mistakes are corrected with reversing entries; manual adjustments need a reason and are audited. | LED-007 | unit | todo |
| LED-TC008 | Verify: Finance can export ledger and reconciliation data as CSV. | LED-008 | integration | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
