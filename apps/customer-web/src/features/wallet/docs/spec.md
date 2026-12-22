# wallet: spec

- Module: wallet
- Prefix: WLT
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Wallet credits and debits with a reason for each line.

## Requirements
The screens deliver these requirements (shown through the app). Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| SUB-006 | A meal skipped before the cutoff is credited back; the customer pays only for meals delivered. | M | Y | Confirmed |
| PAY-003 | Refunds go to a wallet credit by default; refund to the original payment method is a policy option. | S | Y | Open |
| PAY-004 | Wallet credit is applied to the next billing cycle. | S | Y | Assumed |
| LED-003 | An advance payment is held as a liability and recognised per delivered meal. | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-005: A meal skipped or paused before the cutoff is credited back in full to the customer's wallet. | `skip.credit_percent_before_cutoff` | 100 |
| BR-029: The customer's advance is a liability. It becomes revenue only when a meal is delivered. | (fixed rule) | n/a |
| BR-031: Refunds and credits go to the customer's wallet first. Wallet credit is used against the next billing cycle. | `refund.destination` | wallet |
| BR-032: Wallet credit does not expire. | `wallet.expiry_days` | none |

## Acceptance criteria
One per Must requirement the screen delivers. Detailed cases are in `test-cases.md`.

- [ ] SUB-006: A meal skipped before the cutoff is credited back; the customer pays only for meals delivered.
- [ ] LED-003: An advance payment is held as a liability and recognised per delivered meal.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-009 (P2): What happens when a customer cancels the subscription mid-month? Refund of the unused balance, a fee, or credit only?
- Q-028 (P1): How do advance payments flow: which bank or nodal account, which payment gateway, and which payment methods (UPI, cards, autopay)?
- Q-034 (P3): Does wallet credit expire?
