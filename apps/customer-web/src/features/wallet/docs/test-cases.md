# wallet: test cases

- Module: wallet
- Prefix: WLT
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| WLT-TC001 | Verify: A meal skipped before the cutoff is credited back; the customer pays only for meals delivered. | SUB-006 | e2e | todo |
| WLT-TC002 | Verify: Refunds go to a wallet credit by default; refund to the original payment method is a policy option. | PAY-003 | e2e | todo |
| WLT-TC003 | Verify: Wallet credit is applied to the next billing cycle. | PAY-004 | e2e | todo |
| WLT-TC004 | Verify: An advance payment is held as a liability and recognised per delivered meal. | LED-003 | e2e | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
