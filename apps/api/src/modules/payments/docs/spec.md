# payments: spec

- Module: payments
- Prefix: PAY
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Collecting advances through a payment gateway port, webhook verification and dedupe, wallet credits and refunds.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| PAY-001 | Collect the monthly advance through a payment gateway (UPI first). Local mode uses a fake provider. | M | Y | Assumed |
| PAY-002 | Gateway webhooks are signature-verified and deduplicated. | M | Y | Assumed |
| PAY-003 | Refunds go to a wallet credit by default; refund to the original payment method is a policy option. | S | Y | Open |
| PAY-004 | Wallet credit is applied to the next billing cycle. | S | Y | Assumed |
| PAY-005 | Gateway settlement reports are reconciled with the ledger. | S | N | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-031: Refunds and credits go to the customer's wallet first. Wallet credit is used against the next billing cycle. | `refund.destination` | wallet |
| BR-032: Wallet credit does not expire. | `wallet.expiry_days` | none |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] PAY-001: Collect the monthly advance through a payment gateway (UPI first). Local mode uses a fake provider.
- [ ] PAY-002: Gateway webhooks are signature-verified and deduplicated.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-009 (P2): What happens when a customer cancels the subscription mid-month? Refund of the unused balance, a fee, or credit only?
- Q-028 (P1): How do advance payments flow: which bank or nodal account, which payment gateway, and which payment methods (UPI, cards, autopay)?
- Q-034 (P3): Does wallet credit expire?
