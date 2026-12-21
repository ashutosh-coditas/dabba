---
name: ledger-change-checklist
description: Checklist for any change that moves, records or reports money in Dabba (ledger, payments, refunds, payouts, compensation, commission). Use before and after editing those modules or when the user mentions ledger, balance, refund, payout or reconciliation.
---

# Ledger change checklist

## Before coding
- [ ] Name the business event and who gains, loses or is owed money.
- [ ] Define the exact entries (account, debit or credit, amount in paise).
- [ ] Define the idempotency key for the event.
- [ ] Check the rule values come from settings (commission, cutoff, penalty), not code.

## While coding
- [ ] Amounts are integer paise. No floats, no implicit rounding. State the rounding rule.
- [ ] Entries are append-only. Corrections are reversing entries.
- [ ] All entries for one event post in a single database transaction and balance to zero.
- [ ] Retries and duplicate webhooks are no-ops.
- [ ] Every manual override writes an audit log row (who, when, why).

## Tests (all required)
- [ ] Balance invariant as a property test (random events, books always balance).
- [ ] Idempotency: same event twice gives one set of entries.
- [ ] Rounding and boundary amounts.
- [ ] Failure midway leaves no partial entries.
- [ ] Month-end reconciliation on generated data matches payments, refunds and payouts.

## After coding
- [ ] Update the module `spec.md`, `tasks.md` and `test-cases.md`.
- [ ] Update `docs/requirements/business-rules.md` if a rule changed.
- [ ] For payment, refund or payout paths, run a security review (`/review-security`) before merging.
- [ ] Mention the money impact in the PR description.
