# payments: tasks

- Module: payments
- Prefix: PAY
- Status: draft
- Owner:
- Last updated: 2026-12-22

| ID | Task | Requirement | Phase | Status | PR |
|---|---|---|---|---|---|
| PAY-T001 | Implement PAY-001: Collect the monthly advance through a payment gateway (UPI first). Local mode uses a fake provider. | PAY-001 | D6 | todo | |
| PAY-T002 | Implement PAY-002: Gateway webhooks are signature-verified and deduplicated. | PAY-002 | D6 | todo | |
| PAY-T003 | Implement PAY-003: Refunds go to a wallet credit by default; refund to the original payment method is a policy option. | PAY-003 | D6 | blocked: open question | |
| PAY-T004 | Implement PAY-004: Wallet credit is applied to the next billing cycle. | PAY-004 | D6 | todo | |
| PAY-T005 | Implement PAY-005: Gateway settlement reports are reconciled with the ledger. | PAY-005 | later | todo | |

Status values: todo, in progress, done, blocked, deferred.
Phase values are development phases from the plan (D5 to D9) or `later` (after the demo).
