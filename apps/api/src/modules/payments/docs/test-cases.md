# payments: test cases

- Module: payments
- Prefix: PAY
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| PAY-TC001 | Verify: Collect the monthly advance through a payment gateway (UPI first). Local mode uses a fake provider. | PAY-001 | unit | todo |
| PAY-TC002 | Verify: Gateway webhooks are signature-verified and deduplicated. | PAY-002 | integration | todo |
| PAY-TC003 | Verify: Refunds go to a wallet credit by default; refund to the original payment method is a policy option. | PAY-003 | unit | todo |
| PAY-TC004 | Verify: Wallet credit is applied to the next billing cycle. | PAY-004 | unit | todo |
| PAY-TC005 | Verify: Gateway settlement reports are reconciled with the ledger. | PAY-005 | integration | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
