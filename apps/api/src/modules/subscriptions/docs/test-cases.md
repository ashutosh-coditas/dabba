# subscriptions: test cases

- Module: subscriptions
- Prefix: SUB
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| SUB-TC001 | Verify: A customer subscribes monthly to a cook's plan and pays in advance. | SUB-001 | unit | todo |
| SUB-TC002 | Verify: A customer can skip a day before the cutoff. | SUB-002 | unit | todo |
| SUB-TC003 | Verify: A customer can pause for a date range (for example holidays) before the cutoff. | SUB-003 | unit | todo |
| SUB-TC004 | Verify: A customer can redirect one day's delivery to another saved address before the cutoff. | SUB-004 | unit | todo |
| SUB-TC005 | Verify: The cutoff is a setting, not a constant. | SUB-005 | unit | todo |
| SUB-TC006 | Verify: A meal skipped before the cutoff is credited back; the customer pays only for meals delivered. | SUB-006 | unit | todo |
| SUB-TC007 | Verify: A skip after the cutoff is not refunded by default, except a limited number of sickness exceptions per month. | SUB-007 | unit | todo |
| SUB-TC008 | Verify: Plans follow a working-day calendar; no orders on holidays. | SUB-008 | unit | todo |
| SUB-TC009 | Verify: Members of a shared subscription can skip their own meal; only the owner can pause or cancel the whole subscription. | SUB-009 | unit | todo |
| SUB-TC010 | Verify: Cancelling a subscription refunds the unused balance according to policy. | SUB-010 | property | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
