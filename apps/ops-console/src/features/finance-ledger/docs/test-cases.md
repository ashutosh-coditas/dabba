# finance-ledger: test cases

- Module: finance-ledger
- Prefix: FNL
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| FNL-TC001 | Verify: A month-end reconciliation report ties advances, refunds, payouts and commission to payments. | LED-005 | e2e | todo |
| FNL-TC002 | Verify: Finance can export ledger and reconciliation data as CSV. | LED-008 | e2e | todo |
| FNL-TC003 | Verify: Each payout has a statement with line items per meal. | POT-002 | e2e | todo |
| FNL-TC004 | Verify: Mistakes are corrected with reversing entries; manual adjustments need a reason and are audited. | LED-007 | e2e | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
